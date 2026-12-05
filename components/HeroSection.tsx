'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import {
  ArrowRight,
  Calendar,
  MessageSquarePlus,
  ShieldAlert,
  UserRound,
  Vote,
} from 'lucide-react';
import { scrollToConcernForm } from '@/lib/utils';
import type { LanguageCode, SiteContent } from '@/lib/content';

interface HeroSectionProps {
  content: SiteContent;
  language: LanguageCode;
  heroPortrait: string | null;
  heroMobilePortrait: string | null;
  heroAvenuePhoto: string;
}

const POLLING_DATE_ISO = '2026-12-23';

function getDaysUntilPollingIST(): {
  days: number;
  status: 'upcoming' | 'today' | 'passed';
} {
  const istTodayStr = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  const todayUtc = Date.parse(`${istTodayStr}T00:00:00Z`);
  const pollingUtc = Date.parse(`${POLLING_DATE_ISO}T00:00:00Z`);
  const diffDays = Math.round((pollingUtc - todayUtc) / (24 * 60 * 60 * 1000));

  if (diffDays > 0) return { days: diffDays, status: 'upcoming' };
  if (diffDays === 0) return { days: 0, status: 'today' };
  return { days: 0, status: 'passed' };
}

const HERO_LOCALE_COPY: Record<
  LanguageCode,
  {
    electionKicker: string;
    wardLabel: string;
    sectorsText: string;
    allianceText: string;
    civicSummary: string;
    pollingLabel: string;
    pollingDateText: string;
    pollingDisclaimer: string;
    daysToGoLabel: string;
    pollingTodayLabel: string;
    pollingConcludedLabel: string;
  }
> = {
  en: {
    electionKicker: 'CHANDIGARH MUNICIPAL CORPORATION ELECTION 2026',
    wardLabel: 'Ward No. 32',
    sectorsText: 'Sector 44 & Sector 51, Chandigarh',
    allianceText: 'Joint Candidate · Shiromani Akali Dal & BJP',
    civicSummary:
      'Dedicated municipal representation for Sector 44 & Sector 51—focused on internal roads, water pressure, stormwater drainage, clean parks, and responsive civic follow-up.',
    pollingLabel: 'POLLING DAY',
    pollingDateText: 'Wednesday, 23 December 2026',
    pollingDisclaimer: 'Confirm with the official State Election Commission notice',
    daysToGoLabel: 'days to go',
    pollingTodayLabel: 'Polling Day Today',
    pollingConcludedLabel: 'Polling Completed',
  },
  hi: {
    electionKicker: 'चंडीगढ़ नगर निगम चुनाव 2026',
    wardLabel: 'वार्ड नं. 32',
    sectorsText: 'सेक्टर 44 एवं सेक्टर 51, चंडीगढ़',
    allianceText: 'संयुक्त उम्मीदवार · शिरोमणि अकाली दल एवं भाजपा',
    civicSummary:
      'सेक्टर 44 और सेक्टर 51 के लिए समर्पित नगर निगम प्रतिनिधित्व—सड़क, पेयजल प्रेशर, जल निकासी, स्वच्छ पार्क और त्वरित शिकायत समाधान पर केंद्रित।',
    pollingLabel: 'मतदान दिवस',
    pollingDateText: 'बुधवार, 23 दिसंबर 2026',
    pollingDisclaimer: 'आधिकारिक राज्य चुनाव आयोग की अधिसूचना से पुष्टि करें',
    daysToGoLabel: 'दिन शेष',
    pollingTodayLabel: 'आज मतदान दिवस',
    pollingConcludedLabel: 'मतदान संपन्न',
  },
  pa: {
    electionKicker: 'ਚੰਡੀਗੜ੍ਹ ਨਗਰ ਨਿਗਮ ਚੋਣਾਂ 2026',
    wardLabel: 'ਵਾਰਡ ਨੰ. 32',
    sectorsText: 'ਸੈਕਟਰ 44 ਅਤੇ ਸੈਕਟਰ 51, ਚੰਡੀਗੜ੍ਹ',
    allianceText: 'ਸਾਂਝੇ ਉਮੀਦਵਾਰ · ਸ਼੍ਰੋਮਣੀ ਅਕਾਲੀ ਦਲ ਅਤੇ ਭਾਜਪਾ',
    civicSummary:
      'ਸੈਕਟਰ 44 ਅਤੇ ਸੈਕਟਰ 51 ਲਈ ਸਮਰਪਿਤ ਨਗਰ ਨਿਗਮ ਨੁਮਾਇੰਦਗੀ—ਅੰਦਰੂਨੀ ਸੜਕਾਂ, ਪਾਣੀ ਦੇ ਪ੍ਰੈਸ਼ਰ, ਨਿਕਾਸੀ, ਸਾਫ਼ ਪਾਰਕਾਂ ਅਤੇ ਤੁਰੰਤ ਹੱਲ ’ਤੇ ਕੇਂਦਰਿਤ।',
    pollingLabel: 'ਵੋਟਿੰਗ ਦਿਨ',
    pollingDateText: 'ਬੁੱਧਵਾਰ, 23 ਦਸੰਬਰ 2026',
    pollingDisclaimer: 'ਅਧਿਕਾਰਤ ਰਾਜ ਚੋਣ ਕਮਿਸ਼ਨ ਦੇ ਨੋਟਿਸ ਨਾਲ ਪੁਸ਼ਟੀ ਕਰੋ',
    daysToGoLabel: 'ਦਿਨ ਬਾਕੀ',
    pollingTodayLabel: 'ਅੱਜ ਵੋਟਿੰਗ ਦਿਨ',
    pollingConcludedLabel: 'ਵੋਟਿੰਗ ਮੁਕੰਮਲ',
  },
};

export default function HeroSection({
  content,
  language,
  heroPortrait,
  heroMobilePortrait,
  heroAvenuePhoto,
}: HeroSectionProps) {
  const desktopBanner = heroPortrait || heroAvenuePhoto || '/images/hero-desktop.webp';
  const mobileBanner = heroMobilePortrait || '/images/hero-mobile.webp';
  const prefersReducedMotion = useReducedMotion();

  const copy = HERO_LOCALE_COPY[language];
  const countdown = getDaysUntilPollingIST();

  const motionProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.35, ease: [0.16, 1, 0.3, 1] as const },
      };

  return (
    <section id="home" className="relative bg-[#071430]">
      <div className="relative flex min-h-[calc(100svh-76px)] w-full items-center overflow-hidden bg-[#071430] lg:min-h-[calc(100svh-130px)]">
        {/* Full-Bleed Responsive Backdrop */}
        <div className="absolute inset-0 h-full w-full bg-[#071430]">
          <picture className="block h-full w-full bg-[#071430]">
            <source
              media="(min-width: 1024px)"
              srcSet={desktopBanner}
              type="image/webp"
            />
            <img
              src={mobileBanner}
              alt={content.hero.portraitCaption}
              width={887}
              height={1774}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center lg:object-[76%_top] xl:object-[80%_top]"
            />
          </picture>

          {/* Mobile & Tablet Readability Scrim */}
          <div
            className="lg:hidden absolute inset-0 bg-gradient-to-b from-[#071430]/90 via-[#071430]/78 to-[#071430]/92 pointer-events-none"
            aria-hidden="true"
          />

          {/* Desktop Left-Side Contrast Veil — preserves portrait clarity on the right */}
          <div
            className="hidden lg:block absolute inset-0 bg-gradient-to-r from-[#071430]/95 via-[#071430]/78 via-[43%] to-transparent pointer-events-none"
            aria-hidden="true"
          />

          {/* Subtle Bottom Edge Grounding */}
          <div
            className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#071430]/70 to-transparent pointer-events-none"
            aria-hidden="true"
          />
        </div>

        {/* Hero Foreground Content */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center px-5 py-8 sm:px-8 sm:py-10 md:px-10 lg:min-h-[calc(100svh-130px)] lg:px-16 lg:py-12 xl:px-20 xl:py-14">
          <motion.div
            {...motionProps}
            className="w-full max-w-[590px] text-white"
          >
            {/* Election Kicker */}
            <div className="flex items-center gap-2.5">
              <span
                className="inline-block h-[2.5px] w-7 shrink-0 bg-gradient-to-r from-[#FF6B00] to-[#138808]"
                aria-hidden="true"
              />
              <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#FFB600] sm:text-[12.5px]">
                {copy.electionKicker}
              </p>
            </div>

            {/* Candidate Identity Lockup */}
            <div className="mt-3.5 sm:mt-4">
              <div className="min-w-0">
                <h1 className="text-[clamp(2.65rem,7.5vw,4.75rem)] font-extrabold tracking-[-0.025em] text-white leading-[1.0]">
                  {content.hero.headline}
                </h1>

                <p className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1 text-[16px] leading-snug sm:mt-2.5 sm:text-[21px]">
                  <span className="font-extrabold text-[#FFB600]">
                    {copy.wardLabel}
                  </span>
                  <span className="text-white/45" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-bold text-white">
                    {copy.sectorsText}
                  </span>
                </p>
              </div>
            </div>

            {/* Joint Candidate Alliance Row (Combined SAD + BJP Lockup) */}
            <div className="mt-4 inline-flex flex-wrap items-center gap-3 rounded-[6px] border border-[#FF6B00]/45 bg-[#0A1D4D]/70 px-3 py-2 backdrop-blur-sm sm:mt-5">
              <div className="flex items-center gap-2 shrink-0">
                <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white p-1 ring-1 ring-white/30 sm:h-11 sm:w-11">
                  <Image
                    src="/images/sad-logo.webp"
                    alt="Shiromani Akali Dal logo"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                    referrerPolicy="no-referrer"
                    priority
                  />
                </span>
                <span
                  className="h-6 w-[1.5px] bg-gradient-to-b from-[#FF6B00] to-[#138808]"
                  aria-hidden="true"
                />
                <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-white p-1 ring-2 ring-[#FF6B00]/75 sm:h-11 sm:w-11">
                  <Image
                    src="/images/bjp-logo.webp"
                    alt="Bharatiya Janata Party logo"
                    width={44}
                    height={44}
                    className="h-full w-full object-contain"
                    referrerPolicy="no-referrer"
                    priority
                  />
                </span>
              </div>
              <p className="pr-1 text-[14px] font-bold text-white sm:text-[15.5px]">
                {copy.allianceText}
              </p>
            </div>

            {/* Concise Civic Proposition */}
            <p className="mt-4 max-w-[54ch] text-[15px] leading-[1.62] text-slate-200/95 sm:mt-5 sm:text-[16.5px]">
              {copy.civicSummary}
            </p>

            {/* Polling Day & Dynamic IST Countdown Module */}
            <div className="mt-5 rounded-[6px] border border-white/15 bg-[#0A1D4D]/75 px-4 py-3.5 backdrop-blur-md sm:mt-6 sm:px-5 sm:py-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center sm:gap-5">
                <div className="flex items-start gap-3 min-w-0">
                  <Calendar
                    className="mt-0.5 h-5 w-5 shrink-0 text-[#FFB600]"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[10.5px] font-bold tracking-[0.14em] text-slate-300 sm:text-[11px]">
                      {copy.pollingLabel}
                    </p>
                    <p className="mt-0.5 text-[16px] font-extrabold text-white sm:text-[19px] leading-snug">
                      {copy.pollingDateText}
                    </p>
                  </div>
                </div>

                {/* Dynamic IST Countdown */}
                <div
                  suppressHydrationWarning
                  className="flex shrink-0 items-baseline gap-2 border-t border-white/15 pt-2.5 sm:flex-col sm:items-center sm:justify-center sm:border-t-0 sm:border-l sm:pl-5 sm:pt-0 sm:text-center"
                >
                  {countdown.status === 'upcoming' ? (
                    <>
                      <span
                        suppressHydrationWarning
                        className="text-[26px] font-extrabold leading-none tabular-nums text-[#FFB600] sm:text-[34px]"
                      >
                        {countdown.days}
                      </span>
                      <span className="text-[12px] font-semibold text-slate-200 whitespace-nowrap sm:text-[12.5px]">
                        {copy.daysToGoLabel}
                      </span>
                    </>
                  ) : (
                    <span
                      suppressHydrationWarning
                      className="text-[13px] font-extrabold text-[#FFB600] whitespace-nowrap sm:text-[14px]"
                    >
                      {countdown.status === 'today'
                        ? copy.pollingTodayLabel
                        : copy.pollingConcludedLabel}
                    </span>
                  )}
                </div>
              </div>

              <p className="mt-2.5 flex items-center gap-1.5 border-t border-white/10 pt-2 text-[11.5px] leading-snug text-slate-300 sm:text-[12.5px]">
                <ShieldAlert
                  className="h-3.5 w-3.5 shrink-0 text-[#FFB600]"
                  aria-hidden="true"
                />
                <span>{copy.pollingDisclaimer}</span>
              </p>
            </div>

            {/* Clear Primary & Secondary Action Hierarchy */}
            <div className="mt-5 flex flex-wrap items-center gap-3 sm:mt-7 sm:gap-4">
              <a
                href="#concern-form"
                onClick={scrollToConcernForm}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] bg-[#FF6B00] px-5 py-2.5 text-[14.5px] font-extrabold text-white shadow-sm hover:bg-[#E05A00] transition-colors whitespace-nowrap shrink-0 sm:min-h-[50px] sm:px-6 sm:text-[15.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageSquarePlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{content.hero.primaryCta}</span>
              </a>

              <a
                href="#about"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-[4px] border border-white/35 bg-[#081735]/50 px-5 py-2.5 text-[14.5px] font-bold text-white hover:bg-white hover:text-[#081735] transition-colors whitespace-nowrap shrink-0 sm:min-h-[50px] sm:px-6 sm:text-[15.5px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
              >
                <UserRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{content.hero.tertiaryLink}</span>
              </a>

              <a
                href="#voting"
                className="inline-flex min-h-[44px] items-center gap-1.5 px-1.5 py-2 text-[14px] font-bold text-[#E2E8F0] underline decoration-white/35 underline-offset-4 hover:text-[#FFB600] hover:decoration-[#FFB600] transition-colors whitespace-nowrap shrink-0 sm:text-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
              >
                <Vote className="h-4 w-4 shrink-0 text-[#FF8A00]" aria-hidden="true" />
                <span>{content.hero.secondaryCta}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Saffron & Green Alliance Accent Bar */}
      <div
        className="h-[4px] w-full bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#138808]"
        aria-hidden="true"
      />
    </section>
  );
}
