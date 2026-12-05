'use client';

import { useState } from 'react';
import { CheckCircle2, Lock, Send, AlertCircle, Clock } from 'lucide-react';
import {
  CONCERN_CONSTRAINTS,
  type ConcernCategory,
  type ConcernLanguage,
  type ConcernLocality,
} from '@/lib/firebase';
import type { LanguageCode, SiteContent } from '@/lib/content';

interface ConcernSectionProps {
  content: SiteContent;
  language: LanguageCode;
  selectedLocality: string;
  onLocalityChange: (locality: string) => void;
}

interface FieldErrors {
  name?: string;
  contact?: string;
  message?: string;
  consent?: string;
  general?: string;
}

export default function ConcernSection({
  content,
  language,
  selectedLocality,
  onLocalityChange,
}: ConcernSectionProps) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [category, setCategory] = useState('roads');
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // Invisible honeypot

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [savedReferenceId, setSavedReferenceId] = useState<string | null>(null);

  const locality = selectedLocality || 'sector-44';
  const formText = content.concern.form;

  function validateClient(): FieldErrors {
    const nextErrors: FieldErrors = {};
    const trimmedName = name.trim();
    const trimmedContact = contact.trim();
    const trimmedMessage = message.trim();

    if (
      trimmedName.length < CONCERN_CONSTRAINTS.nameMin ||
      trimmedName.length > CONCERN_CONSTRAINTS.nameMax
    ) {
      nextErrors.name = formText.errors.nameRequired;
    }

    if (!trimmedContact) {
      nextErrors.contact = formText.errors.contactRequired;
    } else if (
      trimmedContact.length < CONCERN_CONSTRAINTS.contactMin ||
      trimmedContact.length > CONCERN_CONSTRAINTS.contactMax
    ) {
      nextErrors.contact = formText.errors.contactInvalid;
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(trimmedContact)) {
        const digitsOnly = trimmedContact.replace(/[\s\-()+]/g, '');
        const indianPhoneRegex = /^(?:(?:91|0)?[6-9]\d{9}|0\d{9,10}|\d{10,11})$/;
        if (!indianPhoneRegex.test(digitsOnly)) {
          nextErrors.contact = formText.errors.contactInvalid;
        }
      }
    }

    if (!trimmedMessage) {
      nextErrors.message = formText.errors.messageRequired;
    } else if (trimmedMessage.length < CONCERN_CONSTRAINTS.messageMin) {
      nextErrors.message = formText.errors.messageShort;
    }

    if (!consent) {
      nextErrors.consent = formText.errors.consentRequired;
    }

    return nextErrors;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;

    const validationErrors = validateClient();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorFieldId = validationErrors.name
        ? 'concern-name'
        : validationErrors.contact
          ? 'concern-contact'
          : validationErrors.message
            ? 'concern-message'
            : null;
      if (firstErrorFieldId) {
        document.getElementById(firstErrorFieldId)?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const cleanName = name.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, CONCERN_CONSTRAINTS.nameMax);
      const cleanContact = contact.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim().slice(0, CONCERN_CONSTRAINTS.contactMax);
      const cleanMessage = message.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, CONCERN_CONSTRAINTS.messageMax);
      const cleanLocality: ConcernLocality = CONCERN_CONSTRAINTS.validLocalities.includes(
        locality as ConcernLocality
      )
        ? (locality as ConcernLocality)
        : 'sector-44';
      const cleanCategory: ConcernCategory = CONCERN_CONSTRAINTS.validCategories.includes(
        category as ConcernCategory
      )
        ? (category as ConcernCategory)
        : 'other';
      const cleanLanguage: ConcernLanguage = CONCERN_CONSTRAINTS.validLanguages.includes(
        language as ConcernLanguage
      )
        ? (language as ConcernLanguage)
        : 'en';

      const res = await fetch('/api/concerns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          contact: cleanContact,
          locality: cleanLocality,
          category: cleanCategory,
          message: cleanMessage,
          consent,
          language: cleanLanguage,
          website,
        }),
      });

      const data = (await res.json()) as {
        ok?: boolean;
        persisted?: boolean;
        referenceId?: string;
        submittedAt?: string;
        deduplicated?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!res.ok || !data.ok || data.persisted !== true || !data.referenceId) {
        const mapped: FieldErrors = {};
        if (data.fieldErrors) {
          if (data.fieldErrors.name) mapped.name = formText.errors.nameRequired;
          if (data.fieldErrors.contact === 'contactRequired') {
            mapped.contact = formText.errors.contactRequired;
          } else if (data.fieldErrors.contact) {
            mapped.contact = formText.errors.contactInvalid;
          }
          if (data.fieldErrors.message === 'messageRequired') {
            mapped.message = formText.errors.messageRequired;
          } else if (data.fieldErrors.message) {
            mapped.message = formText.errors.messageShort;
          }
          if (data.fieldErrors.consent) {
            mapped.consent = formText.errors.consentRequired;
          }
        }
        if (Object.keys(mapped).length === 0) {
          mapped.general = data.error || formText.errors.genericError;
        }
        setErrors(mapped);
        return;
      }

      const refId = data.referenceId.trim().slice(0, CONCERN_CONSTRAINTS.referenceIdMax);
      setSavedReferenceId(refId);
      setSubmitted(true);
      setName('');
      setContact('');
      setMessage('');
      setConsent(false);
      setWebsite('');
    } catch {
      setErrors({ general: formText.errors.genericError });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    /* Share Your Concern — Spacious 2-Column Editorial Layout with 52px Inputs & 24px Field Spacing */
    <section
      id="concern"
      className="bg-[#FFF9F3] py-14 sm:py-16 lg:py-24 xl:py-[104px] border-b border-[#E5E7EB]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 md:px-10 lg:px-16 xl:px-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
          {/* Left 5 Cols: Editorial Introduction, Steps & Privacy Information */}
          <div className="lg:col-span-5">
            <p className="text-[14px] font-extrabold tracking-wide text-[#C2410C] sm:text-[15px]">
              {content.concern.kicker}
            </p>
            <h2 className="mt-2 text-[clamp(2rem,3vw,2.75rem)] font-extrabold tracking-tight text-[#10245C] leading-[1.14] text-balance">
              {content.concern.heading}
            </h2>
            <p className="mt-5 max-w-[54ch] text-[16px] leading-[1.72] text-[#334155] sm:text-[17px] lg:text-[18px]">
              {content.concern.description}
            </p>

            <div className="mt-9 border-t border-[#FDBA74]/60 pt-8">
              <h3 className="text-[clamp(1.375rem,1.8vw,1.625rem)] font-extrabold text-[#10245C]">
                {content.concern.instructionsTitle}
              </h3>
              <ol className="mt-5 space-y-5">
                {content.concern.instructions.map((step, index) => (
                  <li
                    key={index}
                    className="flex items-baseline gap-3.5 text-[16px] leading-[1.7] text-[#334155]"
                  >
                    <span className="shrink-0 text-[18px] font-extrabold tabular-nums text-[#FF6B00]">
                      {String(index + 1).padStart(2, '0')}.
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="mt-9 space-y-5 border-t border-[#FDBA74]/60 pt-8 text-[15px] leading-[1.7] text-[#334155]">
              <div className="flex items-start gap-3.5">
                <Clock
                  className="mt-1 h-5 w-5 shrink-0 text-[#C2410C]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-extrabold text-[#10245C]">
                    {content.constituencyShort}
                  </p>
                  <p className="mt-1">{content.utilityBar.helplineLabel}</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Lock
                  className="mt-1 h-5 w-5 shrink-0 text-[#138808]"
                  aria-hidden="true"
                />
                <p>{content.concern.privacyNote}</p>
              </div>
            </div>
          </div>

          {/* Right 7 Cols: Official Concern Submission Form */}
          <div className="lg:col-span-7">
            <div
              id="concern-form"
              className="scroll-mt-24 sm:scroll-mt-28 overflow-hidden rounded-[4px] border border-[#FDBA74]/70 bg-white"
            >
              <div className="relative flex flex-wrap items-center justify-between gap-3 bg-[#10245C] px-6 py-5 text-white sm:px-9">
                <h3 className="text-[clamp(1.375rem,1.8vw,1.625rem)] font-extrabold text-white">
                  {formText.title}
                </h3>
                <span className="text-[14px] font-extrabold tracking-wide text-[#FFB600] whitespace-nowrap">
                  Ward No. 32
                </span>
                <div
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#138808]"
                  aria-hidden="true"
                />
              </div>

              <div className="p-6 sm:p-9 lg:p-10">
                {submitted ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="flex flex-col items-center rounded-[4px] bg-[#FAF8F3] border border-[#DCE2EA] px-6 py-10 text-center sm:px-10 sm:py-12"
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#DCFCE7] text-[#15803D]">
                      <CheckCircle2
                        className="h-12 w-12 text-[#15803D]"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </div>

                    <h4 className="mt-6 text-[24px] font-extrabold text-[#10245C] sm:text-[28px]">
                      {formText.successTitle}
                    </h4>

                    <p className="mt-3 max-w-[48ch] text-[16px] leading-[1.7] text-[#334155] sm:text-[17px]">
                      {formText.successBody}
                    </p>

                    {savedReferenceId && (
                      <div className="mt-5 inline-flex items-center gap-2 rounded-[4px] border border-[#FDBA74] bg-white px-4 py-2 text-[14px] font-extrabold text-[#10245C]">
                        <span>Reference ID:</span>
                        <span className="font-mono tracking-wider text-[#C2410C]">
                          {savedReferenceId}
                        </span>
                      </div>
                    )}

                    <div className="mt-8">
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitted(false);
                          setSavedReferenceId(null);
                        }}
                        className="inline-flex min-h-[52px] items-center justify-center rounded-[4px] bg-[#10245C] px-8 py-3.5 text-[15px] font-extrabold text-white hover:bg-[#19479B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
                      >
                        {formText.resetLabel}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    {/* Invisible anti-spam honeypot field */}
                    <div className="sr-only" aria-hidden="true">
                      <label htmlFor="concern-website">Leave this field blank</label>
                      <input
                        id="concern-website"
                        name="website"
                        type="text"
                        tabIndex={-1}
                        autoComplete="off"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                      />
                    </div>
                    {errors.general && (
                      <div
                        role="alert"
                        className="flex items-start gap-3 rounded-[4px] border border-[#B91C1C]/40 bg-[#FEF2F2] px-5 py-4 text-[15px] font-semibold text-[#991B1B]"
                      >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                        <span>{errors.general}</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="concern-name"
                          className="block text-[15px] font-extrabold text-[#10245C]"
                        >
                          {formText.nameLabel} <span className="text-[#B91C1C]">*</span>
                        </label>
                        <input
                          id="concern-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          minLength={CONCERN_CONSTRAINTS.nameMin}
                          maxLength={CONCERN_CONSTRAINTS.nameMax}
                          required
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            setErrors((prev) => ({
                              ...prev,
                              name: undefined,
                              general: undefined,
                            }));
                          }}
                          placeholder={formText.namePlaceholder}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? 'concern-name-error' : undefined}
                          className={`mt-2 block w-full min-h-[52px] rounded-[4px] border px-4 py-3 text-[16px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#10245C] focus:border-[#10245C] ${
                            errors.name
                              ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                              : 'border-[#94A3B8] bg-white'
                          }`}
                        />
                        {errors.name && (
                          <p
                            id="concern-name-error"
                            role="alert"
                            className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-[#B91C1C]"
                          >
                            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{errors.name}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="concern-contact"
                          className="block text-[15px] font-extrabold text-[#10245C]"
                        >
                          {formText.contactLabel} <span className="text-[#B91C1C]">*</span>
                        </label>
                        <input
                          id="concern-contact"
                          name="contact"
                          type="text"
                          autoComplete="tel"
                          minLength={CONCERN_CONSTRAINTS.contactMin}
                          maxLength={CONCERN_CONSTRAINTS.contactMax}
                          required
                          value={contact}
                          onChange={(e) => {
                            setContact(e.target.value);
                            setErrors((prev) => ({
                              ...prev,
                              contact: undefined,
                              general: undefined,
                            }));
                          }}
                          placeholder={formText.contactPlaceholder}
                          aria-invalid={Boolean(errors.contact)}
                          aria-describedby={
                            errors.contact ? 'concern-contact-error' : undefined
                          }
                          className={`mt-2 block w-full min-h-[52px] rounded-[4px] border px-4 py-3 text-[16px] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#10245C] focus:border-[#10245C] ${
                            errors.contact
                              ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                              : 'border-[#94A3B8] bg-white'
                          }`}
                        />
                        {errors.contact && (
                          <p
                            id="concern-contact-error"
                            role="alert"
                            className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-[#B91C1C]"
                          >
                            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{errors.contact}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="concern-locality"
                          className="block text-[15px] font-extrabold text-[#10245C]"
                        >
                          {formText.localityLabel}
                        </label>
                        <select
                          id="concern-locality"
                          name="locality"
                          required
                          value={locality}
                          onChange={(e) => onLocalityChange(e.target.value)}
                          className="mt-2 block w-full min-h-[52px] rounded-[4px] border border-[#94A3B8] bg-white px-4 py-3 text-[16px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#10245C] focus:border-[#10245C]"
                        >
                          {formText.localityOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label
                          htmlFor="concern-category"
                          className="block text-[15px] font-extrabold text-[#10245C]"
                        >
                          {formText.categoryLabel}
                        </label>
                        <select
                          id="concern-category"
                          name="category"
                          required
                          value={category}
                          onChange={(e) => setCategory(e.target.value)}
                          className="mt-2 block w-full min-h-[52px] rounded-[4px] border border-[#94A3B8] bg-white px-4 py-3 text-[16px] text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#10245C] focus:border-[#10245C]"
                        >
                          {formText.categoryOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <label
                          htmlFor="concern-message"
                          className="block text-[15px] font-extrabold text-[#10245C]"
                        >
                          {formText.messageLabel} <span className="text-[#B91C1C]">*</span>
                        </label>
                        <span className="text-[13px] font-semibold tabular-nums text-[#475569]">
                          {message.length}/{CONCERN_CONSTRAINTS.messageMax}
                        </span>
                      </div>
                      <textarea
                        id="concern-message"
                        name="message"
                        rows={5}
                        minLength={CONCERN_CONSTRAINTS.messageMin}
                        maxLength={CONCERN_CONSTRAINTS.messageMax}
                        required
                        value={message}
                        onChange={(e) => {
                          setMessage(e.target.value);
                          setErrors((prev) => ({
                            ...prev,
                            message: undefined,
                            general: undefined,
                          }));
                        }}
                        placeholder={formText.messagePlaceholder}
                        aria-invalid={Boolean(errors.message)}
                        aria-describedby={
                          errors.message ? 'concern-message-error' : undefined
                        }
                        className={`mt-2 block w-full min-h-[152px] rounded-[4px] border px-4 py-3.5 text-[16px] leading-[1.65] text-[#0F172A] placeholder:text-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#10245C] focus:border-[#10245C] ${
                          errors.message
                            ? 'border-[#B91C1C] bg-[#FEF2F2]/40'
                            : 'border-[#94A3B8] bg-white'
                        }`}
                      />
                      {errors.message && (
                        <p
                          id="concern-message-error"
                          role="alert"
                          className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-[#B91C1C]"
                        >
                          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{errors.message}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="flex items-start gap-3.5 cursor-pointer">
                        <input
                          type="checkbox"
                          required
                          checked={consent}
                          onChange={(e) => {
                            setConsent(e.target.checked);
                            setErrors((prev) => ({
                              ...prev,
                              consent: undefined,
                              general: undefined,
                            }));
                          }}
                          aria-invalid={Boolean(errors.consent)}
                          aria-describedby={
                            errors.consent ? 'concern-consent-error' : undefined
                          }
                          className="mt-1 h-4.5 w-4.5 shrink-0 accent-[#10245C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
                        />
                        <span className="text-[15px] leading-[1.65] text-[#334155]">
                          {formText.consentLabel}
                        </span>
                      </label>
                      {errors.consent && (
                        <p
                          id="concern-consent-error"
                          role="alert"
                          className="mt-2 flex items-center gap-1.5 text-[13px] font-bold text-[#B91C1C]"
                        >
                          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span>{errors.consent}</span>
                        </p>
                      )}
                    </div>

                    <div className="pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-[4px] bg-[#FF6B00] px-9 py-3.5 text-[16px] font-extrabold text-white hover:bg-[#E05A00] disabled:opacity-65 transition-colors sm:w-auto focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
                      >
                        <Send className="h-4 w-4" aria-hidden="true" />
                        <span>
                          {submitting ? formText.submittingLabel : formText.submitLabel}
                        </span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
