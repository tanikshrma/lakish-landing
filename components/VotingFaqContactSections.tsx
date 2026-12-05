'use client';

import { useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Info,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
} from 'lucide-react';
import type { LanguageCode, SiteContent } from '@/lib/content';
import { scrollToConcernForm } from '@/lib/utils';

interface VotingFaqContactSectionsProps {
  content: SiteContent;
  language: LanguageCode;
}

const ELECTION_SYMBOL_COPY: Record<
  LanguageCode,
  { kicker: string; name: string }
> = {
  en: { kicker: 'ELECTION SYMBOL', name: 'Balance (Tarazu)' },
  hi: { kicker: 'चुनाव चिह्न', name: 'तराज़ू (Balance)' },
  pa: { kicker: 'ਚੋਣ ਨਿਸ਼ਾਨ', name: 'ਤੱਕੜੀ (Tarazu)' },
};

export default function VotingFaqContactSections({
  content,
  language,
}: VotingFaqContactSectionsProps) {
  const symbolCopy = ELECTION_SYMBOL_COPY[language];
  const [openFaqId, setOpenFaqId] = useState<string | null>(
    content.faq.items[0]?.id ?? null
  );
  const faqTriggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function handleFaqKeyDown(
    e: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    const total = content.faq.items.length;
    if (total === 0) return;

    let nextIndex: number | null = null;
    if (e.key === 'ArrowDown') {
      nextIndex = (index + 1) % total;
    } else if (e.key === 'ArrowUp') {
      nextIndex = (index - 1 + total) % total;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      faqTriggerRefs.current[nextIndex]?.focus();
    }
  }

  return (
    <>
      {/* Voting Information — Clearly Separated Official Election Portals vs Explanatory Voter Guidance */}
      <section
        id="voting"
        className="bg-[#FFF9F3] py-14 sm:py-16 lg:py-24 xl:py-[104px] border-b border-[#E5E7EB]"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 md:px-10 lg:px-16 xl:px-20">
          <div className="flex flex-col justify-between gap-4 border-b border-[#FDBA74]/60 pb-7 lg:flex-row lg:items-end">
            <div>
              <p className="text-[14px] font-extrabold tracking-wide text-[#C2410C] sm:text-[15px]">
                {content.voting.kicker}
              </p>
              <h2 className="mt-2 text-[clamp(2rem,3vw,2.75rem)] font-extrabold tracking-tight text-[#10245C] leading-[1.14] text-balance">
                {content.voting.heading}
              </h2>
            </div>
            <p className="max-w-[54ch] text-[16px] leading-[1.7] text-[#334155] sm:text-[17px]">
              {content.voting.subheading}
            </p>
          </div>

          {/* Statutory Notice + Official Election Symbol Card */}
          <div className="mt-9 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex items-start gap-4 rounded-[4px] border border-[#FDBA74]/70 bg-white px-6 py-6 sm:px-8 sm:py-7 lg:col-span-8">
              <Info
                className="mt-1 h-5 w-5 shrink-0 text-[#C2410C]"
                aria-hidden="true"
              />
              <div className="max-w-[74ch]">
                <h3 className="text-[18px] font-extrabold text-[#10245C] sm:text-[19px]">
                  {content.voting.officialBannerTitle}
                </h3>
                <p className="mt-2 text-[16px] leading-[1.7] text-[#334155]">
                  {content.voting.officialBannerNote}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-5 rounded-[4px] border border-[#FDBA74]/70 bg-white px-6 py-6 sm:px-7 lg:col-span-4">
              <div
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#FF6B00]/50 bg-[#FFF8F1] text-[#C2410C]"
                aria-hidden="true"
              >
                <Scale className="h-7 w-7" strokeWidth={1.9} />
              </div>
              <div className="min-w-0">
                <p className="text-[12px] font-extrabold uppercase tracking-[0.14em] text-[#138808] sm:text-[13px]">
                  {symbolCopy.kicker}
                </p>
                <p className="mt-0.5 text-[22px] font-extrabold tracking-tight text-[#10245C] sm:text-[24px] leading-tight">
                  {symbolCopy.name}
                </p>
              </div>
            </div>
          </div>

          {/* Spacious 2-Column Split: Official Authority Portals vs Candidate-Provided Checklist */}
          <div className="mt-10 grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
            {/* Left 7 Cols: Official Government & Election Authority Portals */}
            <div className="lg:col-span-7 overflow-hidden rounded-[4px] border border-[#FDBA74]/70 bg-white">
              <div className="relative flex items-center gap-3 bg-[#10245C] px-6 py-5 text-white sm:px-8">
                <ShieldCheck
                  className="h-5 w-5 text-[#4ADE80] shrink-0"
                  aria-hidden="true"
                />
                <h3 className="text-[clamp(1.375rem,1.8vw,1.625rem)] font-extrabold">
                  {content.voting.officialResourcesTitle}
                </h3>
                <div
                  className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#138808]"
                  aria-hidden="true"
                />
              </div>

              <div className="divide-y divide-[#DCE2EA]">
                {content.voting.officialResources.map((resource) => (
                  <div key={resource.url} className="p-6 sm:p-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-[13px] font-extrabold tracking-wide text-[#19479B] sm:text-[14px]">
                          {resource.authority}
                        </p>
                        <h4 className="mt-1.5 text-[20px] font-extrabold leading-snug text-[#10245C] sm:text-[22px]">
                          {resource.title}
                        </h4>
                      </div>
                      <a
                        href={resource.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-[4px] bg-[#10245C] px-5 py-2.5 text-[14px] font-extrabold text-white hover:bg-[#19479B] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
                      >
                        <span>{resource.urlLabel}</span>
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                    <p className="mt-3.5 max-w-[62ch] text-[16px] leading-[1.7] text-[#334155]">
                      {resource.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Official 1950 National Voters' Helpline Strip */}
              <div className="flex flex-col justify-between gap-5 border-t-[3px] border-[#FF6B00] bg-[#081735] px-6 py-6 text-white sm:flex-row sm:items-center sm:px-8 sm:py-7">
                <div className="max-w-[46ch]">
                  <p className="text-[15px] font-extrabold text-[#FF8A00]">
                    {content.voting.helplineTitle}
                  </p>
                  <p className="mt-1.5 text-[15px] leading-[1.65] text-[#E2E8F0]">
                    {content.voting.helplineNote}
                  </p>
                </div>
                <a
                  href={`tel:${content.voting.helplineNumber}`}
                  className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FF6B00] px-7 py-3 text-[22px] font-extrabold tabular-nums text-white hover:bg-[#E05A00] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <Phone className="h-5 w-5" aria-hidden="true" />
                  <span>{content.voting.helplineNumber}</span>
                </a>
              </div>
            </div>

            {/* Right 5 Cols: Explanatory Voter Readiness Guidance */}
            <div className="lg:col-span-5 overflow-hidden rounded-[4px] border border-[#FDBA74]/70 bg-white">
              <div className="border-b border-[#FDBA74]/50 bg-[#FFF8F1] px-6 py-6 sm:px-8">
                <p className="text-[13px] font-extrabold tracking-wide text-[#138808] sm:text-[14px]">
                  {content.voting.guidanceBadge}
                </p>
                <h3 className="mt-1.5 text-[clamp(1.375rem,1.8vw,1.625rem)] font-extrabold text-[#10245C]">
                  {content.voting.guidanceTitle}
                </h3>
                <p className="mt-2 text-[15px] leading-[1.68] text-[#475569]">
                  {content.voting.guidanceIntro}
                </p>
              </div>

              <ol className="divide-y divide-[#DCE2EA] px-6 sm:px-8">
                {content.voting.checklist.map((item, idx) => (
                  <li key={item.title} className="py-6">
                    <div className="flex items-baseline gap-4">
                      <span className="shrink-0 text-[18px] font-extrabold tabular-nums text-[#FF6B00]">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      <div>
                        <h4 className="text-[17px] font-extrabold leading-snug text-[#10245C] sm:text-[18px]">
                          {item.title}
                        </h4>
                        <p className="mt-2 text-[15px] leading-[1.7] text-[#334155] sm:text-[16px]">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions — Spacious Accordion Padding & Accessible Keyboard Navigation */}
      <section
        id="faq"
        className="bg-white py-14 sm:py-16 lg:py-24 xl:py-[104px] border-b border-[#E5E7EB]"
      >
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 md:px-10 lg:px-16 xl:px-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14 xl:gap-16">
            <div className="lg:col-span-4">
              <p className="text-[14px] font-extrabold tracking-wide text-[#C2410C] sm:text-[15px]">
                {content.faq.kicker}
              </p>
              <h2 className="mt-2 text-[clamp(2rem,3vw,2.75rem)] font-extrabold tracking-tight text-[#10245C] leading-[1.14] text-balance">
                {content.faq.heading}
              </h2>
              <p className="mt-4 max-w-[44ch] text-[16px] leading-[1.7] text-[#475569] sm:text-[17px]">
                {content.faq.subheading}
              </p>
            </div>

            <div className="lg:col-span-8">
              <div className="divide-y divide-[#DCE2EA] border-t-2 border-b border-[#FF6B00]">
                {content.faq.items.map((item, index) => {
                  const isOpen = openFaqId === item.id;
                  const panelId = `${item.id}-panel`;
                  const triggerId = `${item.id}-trigger`;
                  return (
                    <div key={item.id}>
                      <h3>
                        <button
                          ref={(el) => {
                            faqTriggerRefs.current[index] = el;
                          }}
                          id={triggerId}
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panelId}
                          onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                          onKeyDown={(e) => handleFaqKeyDown(e, index)}
                          className="flex w-full min-h-[68px] items-center justify-between gap-6 py-6 text-left text-[17px] font-extrabold leading-[1.4] text-[#10245C] hover:text-[#19479B] transition-colors sm:py-7 sm:text-[20px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
                        >
                          <span className="flex items-baseline gap-4">
                            <span className="text-[15px] font-extrabold tabular-nums text-[#B45309]">
                              {String(index + 1).padStart(2, '0')}.
                            </span>
                            <span>{item.question}</span>
                          </span>
                          <ChevronDown
                            className={`h-5 w-5 shrink-0 text-[#FF8A00] transition-transform duration-150 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                      </h3>
                      {isOpen && (
                        <div
                          id={panelId}
                          role="region"
                          aria-labelledby={triggerId}
                          className="max-w-[66ch] pb-7 pl-9 pr-4 text-[16px] leading-[1.72] text-[#334155] sm:pb-8 sm:text-[17px]"
                        >
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Band directly above Deep Navy Footer — Rich BJP Saffron & Deep Navy Alliance Accent */}
      <section id="contact" className="bg-[#10245C] text-white border-t-4 border-[#FF6B00]">
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 md:px-10 lg:px-16 lg:py-20 xl:px-20">
          <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="text-[14px] font-extrabold tracking-wide text-[#FF8A00]">
                {content.contact.kicker}
              </p>
              <h2 className="mt-1.5 text-[clamp(1.625rem,2.4vw,2.125rem)] font-extrabold text-white leading-tight">
                {content.contact.heading}
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.68] text-[#EEF2F8]">
                {content.utilityBar.helplineLabel}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3 lg:col-span-8">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-1 h-5 w-5 shrink-0 text-[#FF8A00]"
                  aria-hidden="true"
                />
                <div className="text-[15px] leading-[1.68]">
                  <p className="font-extrabold text-[#FFB600]">
                    {content.contact.officeRows[4]?.label}
                  </p>
                  <p className="mt-1 text-white">
                    {content.contact.officeRows[4]?.value}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail
                  className="mt-1 h-5 w-5 shrink-0 text-[#4ADE80]"
                  aria-hidden="true"
                />
                <div className="text-[15px] leading-[1.68]">
                  <p className="font-extrabold text-[#FFB600]">
                    {content.contact.officeRows[3]?.label}
                  </p>
                  <a
                    href={`mailto:${content.utilityBar.email}`}
                    className="mt-1 inline-block text-white underline underline-offset-4 hover:text-[#FFB600] break-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {content.utilityBar.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="mt-1 h-5 w-5 shrink-0 text-[#FF8A00]"
                  aria-hidden="true"
                />
                <div className="text-[15px] leading-[1.68]">
                  <p className="font-extrabold text-[#FFB600]">
                    {content.voting.helplineTitle}
                  </p>
                  <a
                    href={`tel:${content.voting.helplineNumber}`}
                    className="mt-1 inline-block text-[22px] font-extrabold leading-none tabular-nums text-white hover:text-[#FFB600] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {content.voting.helplineNumber}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-7">
            <p className="max-w-[60ch] text-[15px] leading-[1.65] text-[#EEF2F8]">
              {content.contact.channelsNote}
            </p>
            <a
              href="#concern-form"
              onClick={scrollToConcernForm}
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-[4px] bg-[#FF6B00] px-7 py-3 text-[15px] font-extrabold text-white hover:bg-[#E05A00] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>{content.contact.directConcernCta}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
