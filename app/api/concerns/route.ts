import { NextRequest, NextResponse } from 'next/server';
import crypto from 'node:crypto';
import { FieldValue } from 'firebase-admin/firestore';
import { CONCERN_CONSTRAINTS } from '@/lib/firebase';
import { getAdminFirestore, isFirebaseAdminConfigured } from '@/lib/firebase-admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

interface ConcernPayload {
  name?: unknown;
  contact?: unknown;
  locality?: unknown;
  category?: unknown;
  message?: unknown;
  consent?: unknown;
  language?: unknown;
  website?: unknown; // Invisible anti-spam honeypot field
}

interface StoredDedupeEntry {
  referenceId: string;
  submittedAt: string;
  dedupeHash: string;
  createdAtMs: number;
}

const VALID_LOCALITIES = new Set<string>(CONCERN_CONSTRAINTS.validLocalities);
const VALID_CATEGORIES = new Set<string>(CONCERN_CONSTRAINTS.validCategories);
const VALID_LANGUAGES = new Set<string>(CONCERN_CONSTRAINTS.validLanguages);

const MAX_BODY_BYTES = 16 * 1024; // 16 KB ceiling
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;
const DEDUPE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

const recentSubmissions: StoredDedupeEntry[] = [];
const rateLimitBuckets = new Map<string, number[]>();

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate',
};

function stripControlChars(input: string): string {
  return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

function sanitizeString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return stripControlChars(value).replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function sanitizeMultiline(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return stripControlChars(value).trim().slice(0, maxLength);
}

function isValidContact(contact: string): boolean {
  if (
    contact.length < CONCERN_CONSTRAINTS.contactMin ||
    contact.length > CONCERN_CONSTRAINTS.contactMax
  ) {
    return false;
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (emailRegex.test(contact)) return true;

  const digitsOnly = contact.replace(/[\s\-()+]/g, '');
  // Mobile with optional 91/0 prefix, or landline (0172...), or standard 10-11 digits
  const indianPhoneRegex = /^(?:(?:91|0)?[6-9]\d{9}|0\d{9,10}|\d{10,11})$/;
  return indianPhoneRegex.test(digitsOnly);
}

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

function isOriginAllowed(req: NextRequest): boolean {
  const origin = req.headers.get('origin') || req.headers.get('referer');
  if (!origin) return true;

  // Browser standard same-site / same-origin indicator
  const secFetchSite = req.headers.get('sec-fetch-site');
  if (secFetchSite === 'same-origin' || secFetchSite === 'same-site') {
    return true;
  }

  try {
    const originUrl = new URL(origin);
    const originHost = originUrl.host.toLowerCase();
    const originHostname = originUrl.hostname.toLowerCase();

    const rawRequestHost = (
      req.headers.get('x-forwarded-host') ||
      req.headers.get('host') ||
      ''
    )
      .split(',')[0]
      ?.trim()
      .toLowerCase();

    const requestHostname = rawRequestHost.split(':')[0];

    // Same-host matching (with or without port)
    if (
      rawRequestHost &&
      (originHost === rawRequestHost || originHostname === requestHostname)
    ) {
      return true;
    }

    // Local development
    if (
      originHostname === 'localhost' ||
      originHostname === '127.0.0.1' ||
      originHostname.endsWith('.local')
    ) {
      return true;
    }

    // AI Studio / Google Cloud Run preview environments
    if (
      originHostname.endsWith('.run.app') ||
      originHostname === 'aistudio.google.com' ||
      originHostname.endsWith('.google.com')
    ) {
      return true;
    }

    // Vercel production & preview branch deployments
    if (
      originHostname === 'vercel.app' ||
      originHostname.endsWith('.vercel.app')
    ) {
      return true;
    }

    // Official production domain
    if (
      originHostname === 'lakish.net' ||
      originHostname.endsWith('.lakish.net')
    ) {
      return true;
    }

    // Configured environment URL
    const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
    if (configuredSiteUrl) {
      try {
        const configuredHost = new URL(configuredSiteUrl).hostname.toLowerCase();
        if (originHostname === configuredHost) {
          return true;
        }
      } catch {
        // Ignore malformed optional env URL
      }
    }

    const vercelUrl = process.env.VERCEL_URL?.trim();
    if (vercelUrl) {
      const vercelHost = vercelUrl
        .replace(/^https?:\/\//i, '')
        .split('/')[0]
        .split(':')[0]
        .toLowerCase();
      if (originHostname === vercelHost) {
        return true;
      }
    }

    return false;
  } catch {
    return false;
  }
}

function parseSafeWebhookUrl(rawUrl: string | undefined): string | null {
  if (!rawUrl) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.')
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function checkRateLimit(clientKey: string, now: number): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  if (rateLimitBuckets.size > 500) {
    for (const [key, timestamps] of rateLimitBuckets.entries()) {
      const active = timestamps.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
      if (active.length === 0) {
        rateLimitBuckets.delete(key);
      } else {
        rateLimitBuckets.set(key, active);
      }
    }
  }

  const existing = rateLimitBuckets.get(clientKey) ?? [];
  const recent = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);

  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((RATE_LIMIT_WINDOW_MS - (now - oldest)) / 1000)
    );
    rateLimitBuckets.set(clientKey, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(now);
  rateLimitBuckets.set(clientKey, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

export async function GET() {
  return NextResponse.json(
    { ok: false, error: 'Method not allowed.' },
    {
      status: 405,
      headers: {
        ...NO_STORE_HEADERS,
        Allow: 'POST',
      },
    }
  );
}

export async function POST(req: NextRequest) {
  if (!isOriginAllowed(req)) {
    return NextResponse.json(
      { ok: false, persisted: false, error: 'Forbidden request origin.' },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return NextResponse.json(
      { ok: false, persisted: false, error: 'Content-Type must be application/json.' },
      { status: 415, headers: NO_STORE_HEADERS }
    );
  }

  const contentLengthHeader = req.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { ok: false, persisted: false, error: 'Request payload is too large.' },
        { status: 413, headers: NO_STORE_HEADERS }
      );
    }
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return NextResponse.json(
      { ok: false, persisted: false, error: 'Invalid request payload.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (Buffer.byteLength(rawText, 'utf8') > MAX_BODY_BYTES) {
    return NextResponse.json(
      { ok: false, persisted: false, error: 'Request payload is too large.' },
      { status: 413, headers: NO_STORE_HEADERS }
    );
  }

  let body: ConcernPayload;
  try {
    body = JSON.parse(rawText) as ConcernPayload;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      throw new Error('Malformed JSON object');
    }
  } catch {
    return NextResponse.json(
      { ok: false, persisted: false, error: 'Invalid request payload.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Anti-spam honeypot check
  const honeypot = sanitizeString(body.website, 100);
  if (honeypot.length > 0) {
    return NextResponse.json(
      { ok: false, persisted: false, error: 'Submission rejected.' },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const now = Date.now();
  const clientIp = getClientIp(req);
  const rateCheck = checkRateLimit(clientIp, now);
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: 'Too many submissions. Please wait before submitting again.',
      },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          'Retry-After': String(rateCheck.retryAfterSeconds),
        },
      }
    );
  }

  // Strict data minimization: parse and allowlist only civic grievance fields
  const name = sanitizeString(body.name, CONCERN_CONSTRAINTS.nameMax);
  const contact = sanitizeString(body.contact, CONCERN_CONSTRAINTS.contactMax);
  const locality = sanitizeString(body.locality, 40);
  const category = sanitizeString(body.category, 40);
  const message = sanitizeMultiline(body.message, CONCERN_CONSTRAINTS.messageMax);
  const consent = body.consent === true;
  const rawLang = sanitizeString(body.language, 10).toLowerCase();
  const language = VALID_LANGUAGES.has(rawLang) ? rawLang : 'en';

  const fieldErrors: Record<string, string> = {};

  if (name.length < CONCERN_CONSTRAINTS.nameMin) {
    fieldErrors.name = 'nameRequired';
  }
  if (!contact) {
    fieldErrors.contact = 'contactRequired';
  } else if (!isValidContact(contact)) {
    fieldErrors.contact = 'contactInvalid';
  }
  if (!VALID_LOCALITIES.has(locality)) {
    fieldErrors.locality = 'invalidLocality';
  }
  if (!VALID_CATEGORIES.has(category)) {
    fieldErrors.category = 'invalidCategory';
  }
  if (!message) {
    fieldErrors.message = 'messageRequired';
  } else if (message.length < CONCERN_CONSTRAINTS.messageMin) {
    fieldErrors.message = 'messageShort';
  }
  if (!consent) {
    fieldErrors.consent = 'consentRequired';
  }

  if (Object.keys(fieldErrors).length > 0) {
    return NextResponse.json(
      { ok: false, persisted: false, fieldErrors },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: 'Database service is not configured yet. Please try again later.',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    );
  }

  // Deduplicate identical submissions within 10 minutes
  const dedupeHash = crypto
    .createHash('sha256')
    .update(`${contact.toLowerCase()}|${locality}|${category}|${message.toLowerCase()}`)
    .digest('hex');

  const duplicate = recentSubmissions.find(
    (entry) =>
      entry.dedupeHash === dedupeHash && now - entry.createdAtMs < DEDUPE_WINDOW_MS
  );

  if (duplicate) {
    return NextResponse.json(
      {
        ok: true,
        referenceId: duplicate.referenceId,
        submittedAt: duplicate.submittedAt,
        persisted: true,
        deduplicated: true,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const referenceId = `W32-${new Date().getFullYear()}-${randomSuffix}`;
  const submittedAt = new Date().toISOString();

  // Persist to Firestore (default) database strictly via server-side Admin SDK
  try {
    await getAdminFirestore()
      .collection('concerns')
      .doc(referenceId)
      .create({
        referenceId,
        name,
        contact,
        locality,
        category,
        message,
        consent: true,
        language,
        status: 'new',
        submittedAt,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
  } catch (err) {
    console.error(
      'Firestore concern persistence failed:',
      err instanceof Error ? err.message : 'Unknown error'
    );
    return NextResponse.json(
      {
        ok: false,
        persisted: false,
        error: 'Unable to save your submission to the database right now. Please try again shortly.',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }

  // Optional webhook forwarding (best-effort after confirmed DB persistence)
  const webhookUrl = parseSafeWebhookUrl(process.env.CONCERN_WEBHOOK_URL);
  if (webhookUrl) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      const webhookSecret = process.env.CONCERN_WEBHOOK_SECRET?.trim();
      if (webhookSecret) {
        headers.Authorization = `Bearer ${webhookSecret}`;
      }
      await fetch(webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          referenceId,
          name,
          contact,
          locality,
          category,
          message,
          language,
          submittedAt,
          ward: 'Ward No. 32, Chandigarh',
        }),
        signal: controller.signal,
      });
    } catch {
      // Do not fail confirmed database save if optional webhook fails
    } finally {
      clearTimeout(timeout);
    }
  }

  recentSubmissions.unshift({
    referenceId,
    submittedAt,
    dedupeHash,
    createdAtMs: now,
  });
  if (recentSubmissions.length > 200) {
    recentSubmissions.length = 200;
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      submittedAt,
      persisted: true,
    },
    { status: 201, headers: NO_STORE_HEADERS }
  );
}
