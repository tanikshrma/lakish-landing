'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  X,
  Youtube,
} from 'lucide-react';
import { scrollToConcernForm } from '@/lib/utils';
import type { SiteContent } from '@/lib/content';
import PartyLogo from './PartyLogo';

interface FooterProps {
  content: SiteContent;
  partyLogo: string | null;
  bjpLogo: string | null;
}

export default function Footer({ content, partyLogo, bjpLogo }: FooterProps) {
  const [legalModal, setLegalModal] = useState<'privacy' | 'disclaimer' | null>(
    null
  );
  const closeModalBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!legalModal) return;
    closeModalBtnRef.current?.focus();
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setLegalModal(null);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [legalModal]);

  return (
    <>
      {/* Spacious 4-Column Deep Navy Footer with BJP Saffron & Green Alliance Accent */}
      <footer className="bg-[#081735] text-[#E2E8F0]">
        <div
          className="h-[4px] w-full bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#138808]"
          aria-hidden="true"
        />
        <div className="mx-auto max-w-[1440px] px-5 py-14 sm:px-8 sm:py-16 md:px-10 lg:px-16 lg:py-24 xl:px-20">
          <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-12 xl:gap-14">
            {/* Col 1: Combined SAD + BJP Alliance Logos & Candidate Overview */}
            <div className="lg:col-span-4">
              <div className="flex flex-wrap items-center gap-4">
                <PartyLogo
                  logoSrc={partyLogo}
                  bjpLogoSrc={bjpLogo}
                  partyName={content.partyName}
                  size="md"
                  variant="dark"
                />
                <div>
                  <div className="text-[22px] font-extrabold text-white leading-tight">
                    {content.candidateName}
                  </div>
                  <div className="mt-0.5 text-[14px] font-bold text-[#FFB600]">
                    {content.partyName}
                  </div>
                </div>
              </div>
              <p className="mt-5 max-w-[40ch] text-[15px] leading-[1.72] text-[#E2E8F0]">
                {content.footer.aboutSummary}
              </p>
            </div>

            {/* Col 2: Quick Navigation & Ward Sections */}
            <div className="lg:col-span-3">
              <h2 className="text-[15px] font-extrabold tracking-wide text-white pb-3 border-b border-white/20">
                {content.footer.quickLinksTitle}
              </h2>
              <ul className="mt-5 grid grid-cols-1 gap-y-3.5 text-[15px] leading-[1.6] sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1 xl:grid-cols-2">
                <li>
                  <a href="#home" className="hover:text-[#FFB600] transition-colors">
                    {content.nav.home}
                  </a>
                </li>
                <li>
                  <a href="#about" className="hover:text-[#FFB600] transition-colors">
                    {content.nav.about}
                  </a>
                </li>
                <li>
                  <a href="#updates" className="hover:text-[#FFB600] transition-colors">
                    {content.nav.updates}
                  </a>
                </li>
                <li>
                  <a href="#profile-ledger" className="hover:text-[#FFB600] transition-colors">
                    {content.profileLedger.heading}
                  </a>
                </li>
                <li>
                  <a href="#priorities" className="hover:text-[#FFB600] transition-colors">
                    {content.priorities.kicker}
                  </a>
                </li>
                <li>
                  <a
                    href="#ward-info"
                    className="hover:text-[#FFB600] transition-colors"
                  >
                    {content.nav.wardInfo}
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:text-[#FFB600] transition-colors">
                    {content.nav.gallery}
                  </a>
                </li>
                <li>
                  <a
                    href="#concern-form"
                    onClick={scrollToConcernForm}
                    className="hover:text-[#FFB600] transition-colors"
                  >
                    {content.hero.primaryCta}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-[#FFB600] transition-colors">
                    {content.faq.kicker}
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 3: Official Election & Civic Resources */}
            <div className="lg:col-span-2">
              <h2 className="text-[15px] font-extrabold tracking-wide text-white pb-3 border-b border-white/20">
                {content.footer.wardResourcesTitle}
              </h2>
              <ul className="mt-5 space-y-3.5 text-[15px] leading-[1.6]">
                <li>
                  <a
                    href="#voting"
                    className="hover:text-[#FFB600] transition-colors"
                  >
                    {content.nav.voting}
                  </a>
                </li>
                <li>
                  <a
                    href="https://sec.chd.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#FFB600] transition-colors"
                  >
                    <span>SEC Chandigarh</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://voters.eci.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#FFB600] transition-colors"
                  >
                    <span>ECI Voters’ Portal</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="https://mcchandigarh.gov.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[#FFB600] transition-colors"
                  >
                    <span>MC Chandigarh</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </li>
                <li>
                  <a
                    href="tel:1950"
                    className="font-bold text-[#FFB600] hover:text-white transition-colors"
                  >
                    Helpline: 1950
                  </a>
                </li>
              </ul>
            </div>

            {/* Col 4: Contact Details & Social Channels */}
            <div className="lg:col-span-3">
              <h2 className="text-[15px] font-extrabold tracking-wide text-white pb-3 border-b border-white/20">
                {content.footer.contactTitle}
              </h2>

              <div className="mt-5 space-y-4 text-[15px] leading-[1.65]">
                <p className="flex items-start gap-3">
                  <MapPin
                    className="mt-1 h-4 w-4 shrink-0 text-[#FFB600]"
                    aria-hidden="true"
                  />
                  <span>{content.utilityBar.location}</span>
                </p>
                <p className="flex items-start gap-3">
                  <Mail
                    className="mt-1 h-4 w-4 shrink-0 text-[#FFB600]"
                    aria-hidden="true"
                  />
                  <a
                    href={`mailto:${content.utilityBar.email}`}
                    className="hover:text-[#FFB600] break-all transition-colors"
                  >
                    {content.utilityBar.email}
                  </a>
                </p>
              </div>

              <div
                className="mt-6 flex items-center gap-3.5"
                aria-label="Social media channels"
              >
                <a
                  href="#contact"
                  aria-label="Facebook"
                  title="Facebook"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/25 bg-[#10245C] text-white hover:border-[#FF8A00] hover:bg-[#FF8A00] hover:text-[#081735] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
                >
                  <Facebook className="h-5 w-5" aria-hidden="true" />
                </a>
                <a
                  href="#contact"
                  aria-label="Instagram"
                  title="Instagram"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/25 bg-[#10245C] text-white hover:border-[#FF8A00] hover:bg-[#FF8A00] hover:text-[#081735] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
                >
                  <Instagram className="h-5 w-5" aria-hidden="true" />
                </a>
                <a
                  href="#contact"
                  aria-label="YouTube"
                  title="YouTube"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-white/25 bg-[#10245C] text-white hover:border-[#FF8A00] hover:bg-[#FF8A00] hover:text-[#081735] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
                >
                  <Youtube className="h-5 w-5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="bg-[#051026] border-t border-white/15">
          <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-4 px-5 py-5 text-[14px] text-[#CBD5E1] sm:flex-row sm:items-center sm:px-8 md:px-10 lg:px-16 xl:px-20">
            <p>{content.footer.copyright}</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setLegalModal('privacy')}
                className="min-h-[44px] hover:text-[#FFB600] underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
              >
                {content.footer.privacyLink}
              </button>
              <span aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => setLegalModal('disclaimer')}
                className="min-h-[44px] hover:text-[#FFB600] underline underline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
              >
                {content.footer.disclaimerLink}
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy & Disclaimer Accessible Modal */}
      {legalModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="legal-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#081735]/85 p-5"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-[4px] border-t-4 border-[#FF8A00] bg-white p-6 text-[#0F172A] sm:p-9"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DCE2EA] pb-5">
              <h3
                id="legal-modal-title"
                className="text-[22px] font-extrabold text-[#10245C]"
              >
                {legalModal === 'privacy'
                  ? content.footer.privacyModalTitle
                  : content.footer.disclaimerModalTitle}
              </h3>
              <button
                ref={closeModalBtnRef}
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label={content.footer.closeModal}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[4px] border border-[#CBD5E1] text-[#10245C] hover:bg-[#F3F3F3] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 space-y-5 text-[16px] leading-[1.72] text-[#334155]">
              {(legalModal === 'privacy'
                ? content.footer.privacyModalParagraphs
                : content.footer.disclaimerModalParagraphs
              ).map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-8 flex justify-end border-t border-[#DCE2EA] pt-5">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="min-h-[44px] rounded-[4px] bg-[#10245C] px-6 py-2.5 text-[14px] font-extrabold text-white hover:bg-[#19479B] transition-colors"
              >
                {content.footer.closeModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
