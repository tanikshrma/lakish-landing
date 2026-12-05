'use client';

import { useEffect, useState } from 'react';
import { Mail, MapPin, Menu, X } from 'lucide-react';
import { scrollToConcernForm } from '@/lib/utils';
import type { LanguageCode, SiteContent } from '@/lib/content';
import PartyLogo from './PartyLogo';

interface HeaderProps {
  content: SiteContent;
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  partyLogo: string | null;
  bjpLogo: string | null;
}

const LANGUAGES: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ' },
];

export default function Header({
  content,
  language,
  onLanguageChange,
  partyLogo,
  bjpLogo,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  const navItems = [
    { id: 'home', href: '#home', label: content.nav.home },
    { id: 'about', href: '#about', label: content.nav.about },
    { id: 'updates', href: '#updates', label: content.nav.updates },
    { id: 'ward-info', href: '#ward-info', label: content.nav.wardInfo },
    { id: 'gallery', href: '#gallery', label: content.nav.gallery },
    { id: 'voting', href: '#voting', label: content.nav.voting },
    { id: 'contact', href: '#contact', label: content.nav.contact },
  ];

  useEffect(() => {
    const sectionIds = [
      'home',
      'about',
      'updates',
      'ward-info',
      'gallery',
      'voting',
      'contact',
    ];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveSection(id);
            }
          });
        },
        { rootMargin: '-28% 0px -56% 0px', threshold: 0 }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') setMobileOpen(false);
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  return (
    <>
      {/* Level 1: Desktop Utility Bar — Hidden on Mobile */}
      <div className="hidden lg:block bg-[#081735] text-[#E2E8F0] border-b border-white/10">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#138808]" aria-hidden="true" />
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-2 text-[13px] sm:px-8 md:px-10 lg:px-16 xl:px-20">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
            <span className="inline-flex items-center gap-2 font-semibold text-white">
              <MapPin
                className="h-3.5 w-3.5 text-[#FF8A00] shrink-0"
                aria-hidden="true"
              />
              <span>{content.utilityBar.location}</span>
            </span>

            <a
              href={`mailto:${content.utilityBar.email}`}
              className="hidden md:inline-flex items-center gap-2 text-[#CBD5E1] hover:text-[#FFB600] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFB600]"
            >
              <Mail
                className="h-3.5 w-3.5 text-[#16A34A] shrink-0"
                aria-hidden="true"
              />
              <span>{content.utilityBar.email}</span>
            </a>
          </div>

          <div
            className="inline-flex max-w-full items-center gap-0.5 rounded-[4px] bg-[#F1F3F6] p-1 sm:gap-1"
            role="group"
            aria-label={content.utilityBar.languageLabel}
          >
            {LANGUAGES.map((lang) => {
              const isActive = language === lang.code;
              const fontClass =
                lang.code === 'pa'
                  ? 'lang-pa'
                  : lang.code === 'hi'
                    ? 'lang-hi'
                    : '';
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code)}
                  aria-pressed={isActive}
                  className={`min-h-[34px] rounded-[4px] px-3 py-1 text-[13px] font-bold transition-colors whitespace-nowrap shrink-0 sm:px-4 sm:text-[14px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C] ${fontClass} ${
                    isActive
                      ? 'bg-[#FF6B00] text-white'
                      : 'text-[#0F1E46] hover:bg-white/80'
                  }`}
                >
                  {lang.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Level 2: Spacious Sticky White Navigation Header with BJP Saffron & Green Alliance Bar */}
      <header className="sticky top-0 z-40 bg-white shadow-[0_2px_10px_rgba(8,23,53,0.06)]">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8 md:px-10 lg:h-[88px] lg:px-16 xl:px-20">
          {/* Candidate & Combined SAD + BJP Alliance Logo Lockup */}
          <a
            href="#home"
            className="flex items-center gap-3 min-w-0 sm:gap-3.5 lg:shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
          >
            <PartyLogo
              logoSrc={partyLogo}
              bjpLogoSrc={bjpLogo}
              partyName={content.partyName}
              size="sm"
              variant="light"
            />
            <div className="min-w-0 leading-tight">
              <div className="text-[20px] font-extrabold tracking-tight text-[#10245C] sm:text-[22px] lg:text-[25px]">
                {content.candidateName}
              </div>
              <div className="mt-0.5 flex items-center gap-1.5 text-[12px] font-bold sm:text-[13px]">
                <span className="text-[#C2410C]">
                  {language === 'pa'
                    ? 'ਵਾਰਡ ਨੰ. 32'
                    : language === 'hi'
                      ? 'वार्ड नं. 32'
                      : 'Ward No. 32'}
                </span>
                <span className="text-[#94A3B8]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#138808]">
                  {language === 'pa'
                    ? 'ਅਕਾਲੀ ਦਲ – ਭਾਜਪਾ'
                    : language === 'hi'
                      ? 'अकाली दल – भाजपा'
                      : 'SAD – BJP'}
                </span>
              </div>
            </div>
          </a>

          {/* Well-Spaced Primary Navigation */}
          <nav
            className="hidden lg:flex items-center gap-5 xl:gap-7"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-2.5 text-[14px] xl:text-[15px] font-bold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C] ${
                    isActive
                      ? 'text-[#C2410C]'
                      : 'text-[#334155] hover:text-[#C2410C]'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-0 -bottom-[2px] h-[3px] bg-gradient-to-r from-[#FF6B00] to-[#138808]"
                      aria-hidden="true"
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Clean Single Action CTA + Accessible Mobile Menu Button */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#concern-form"
              onClick={scrollToConcernForm}
              className="hidden xl:inline-flex min-h-[44px] items-center justify-center rounded-[4px] bg-[#FF6B00] px-5 py-2.5 text-[14px] font-extrabold text-white shadow-xs hover:bg-[#E05A00] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
            >
              {content.hero.primaryCta}
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-primary-nav"
              aria-label={
                mobileOpen ? content.nav.menuClose : content.nav.menuOpen
              }
              className="inline-flex h-11 w-11 items-center justify-center rounded-[4px] border border-[#10245C]/30 text-[#10245C] hover:bg-[#F3F3F3] transition-colors lg:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C]"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Hamburger Drawer */}
        {mobileOpen && (
          <nav
            id="mobile-primary-nav"
            aria-label="Mobile navigation"
            className="border-t border-[#DCE2EA] bg-white lg:hidden"
          >
            <div className="mx-auto max-w-[1440px] divide-y divide-[#F1F5F9] px-5 py-3 sm:px-8 md:px-10">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    aria-current={isActive ? 'location' : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[52px] items-center justify-between py-3 text-[16px] font-bold ${
                      isActive ? 'text-[#10245C]' : 'text-[#334155]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        className="h-2.5 w-2.5 bg-[#FF8A00]"
                        aria-hidden="true"
                      />
                    )}
                  </a>
                );
              })}

              <div className="py-4 space-y-3">
                <div
                  className="inline-flex w-full items-center justify-between gap-1 rounded-[4px] bg-[#F1F3F6] p-1"
                  role="group"
                  aria-label={content.utilityBar.languageLabel}
                >
                  {LANGUAGES.map((lang) => {
                    const isActive = language === lang.code;
                    const fontClass =
                      lang.code === 'pa'
                        ? 'lang-pa'
                        : lang.code === 'hi'
                          ? 'lang-hi'
                          : '';
                    return (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => {
                          onLanguageChange(lang.code);
                          setMobileOpen(false);
                        }}
                        aria-pressed={isActive}
                        className={`flex-1 min-h-[38px] rounded-[4px] px-3 py-1.5 text-[14px] font-bold transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10245C] ${fontClass} ${
                          isActive
                            ? 'bg-[#FF6B00] text-white'
                            : 'text-[#0F1E46] hover:bg-white/80'
                        }`}
                      >
                        {lang.label}
                      </button>
                    );
                  })}
                </div>

                <a
                  href="#concern-form"
                  onClick={(e) => {
                    setMobileOpen(false);
                    scrollToConcernForm(e);
                  }}
                  className="flex min-h-[50px] w-full items-center justify-center rounded-[4px] bg-[#FF6B00] px-6 py-3 text-[15px] font-extrabold text-white"
                >
                  {content.hero.primaryCta}
                </a>
              </div>
            </div>
          </nav>
        )}

        {/* Signature BJP Saffron & Green Alliance Bottom Border */}
        <div
          className="h-[3px] w-full bg-gradient-to-r from-[#FF6B00] via-[#FF8A00] to-[#138808]"
          aria-hidden="true"
        />
      </header>
    </>
  );
}
