'use client';

import {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from 'react';
import { SITE_CONTENT, type LanguageCode } from '@/lib/content';
import type { SiteAssetManifest } from '@/lib/assets';
import { scrollToConcernForm } from '@/lib/utils';
import Header from './Header';
import HeroSection from './HeroSection';
import {
  KnowYourCandidateSection,
  ProfileHorizontalBand,
} from './CandidateProfileSections';
import PublicUpdatesThreeColSection from './PublicUpdatesThreeColSection';
import WardSections from './WardSections';
import GalleryMediaSection from './GalleryMediaSection';
import ConcernSection from './ConcernSection';
import VotingFaqContactSections from './VotingFaqContactSections';
import Footer from './Footer';

interface LandingPageClientProps {
  assets: SiteAssetManifest;
}

const LANG_STORAGE_KEY = 'lakish_preferred_lang';
const LANG_EVENT = 'lakish-lang-change';

function isValidLanguage(value: string | null): value is LanguageCode {
  return value === 'en' || value === 'hi' || value === 'pa';
}

function subscribeLanguage(onStoreChange: () => void) {
  window.addEventListener(LANG_EVENT, onStoreChange);
  window.addEventListener('storage', onStoreChange);
  return () => {
    window.removeEventListener(LANG_EVENT, onStoreChange);
    window.removeEventListener('storage', onStoreChange);
  };
}

function getClientLanguageSnapshot(): LanguageCode {
  try {
    const saved = window.sessionStorage.getItem(LANG_STORAGE_KEY);
    if (isValidLanguage(saved)) return saved;
  } catch {
    // Ignore storage restrictions
  }
  return 'en';
}

function getServerLanguageSnapshot(): LanguageCode {
  return 'en';
}

export default function LandingPageClient({ assets }: LandingPageClientProps) {
  const language = useSyncExternalStore(
    subscribeLanguage,
    getClientLanguageSnapshot,
    getServerLanguageSnapshot
  );
  const [preselectedLocality, setPreselectedLocality] =
    useState<string>('sector-44');

  const content = SITE_CONTENT[language];

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const handleLanguageChange = useCallback((nextLang: LanguageCode) => {
    try {
      window.sessionStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage access restrictions
    }
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  const handleSelectLocalityForConcern = useCallback(
    (localityId: 'sector-44' | 'sector-51') => {
      setPreselectedLocality(localityId);
      scrollToConcernForm();
    },
    []
  );

  const scriptClass =
    language === 'pa' ? 'lang-pa' : language === 'hi' ? 'lang-hi' : '';

  return (
    <div className={`min-h-screen flex flex-col bg-white ${scriptClass}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-[4px] focus:bg-[#FF8A00] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-[#081735]"
      >
        Skip to main content
      </a>

      {/* Header & Navigation */}
      <Header
        content={content}
        language={language}
        onLanguageChange={handleLanguageChange}
        partyLogo={assets.partyLogo}
        bjpLogo={assets.bjpLogo}
      />

      <main id="main-content" className="flex-1">
        {/* Full-Width Desktop & Mobile Hero Banner + Quick Navigation Strip */}
        <HeroSection
          content={content}
          language={language}
          heroPortrait={assets.heroPortrait}
          heroMobilePortrait={assets.heroMobilePortrait}
          heroAvenuePhoto={assets.wardPhotos.heroAvenue}
        />

        {/* Know Your Candidate — Editorial Biography Section */}
        <KnowYourCandidateSection
          content={content}
          language={language}
          biographyPortrait={assets.biographyPortrait}
          parkCivicPhoto={assets.wardPhotos.parkCivic}
        />

        {/* Public Updates & Ward No. 32 Constituency Overview */}
        <PublicUpdatesThreeColSection
          content={content}
          updateImages={assets.updateImages}
          onSelectLocalityForConcern={handleSelectLocalityForConcern}
        />

        {/* Education, Profession & Public Profile */}
        <ProfileHorizontalBand content={content} />

        {/* What Ward No. 32 Needs First */}
        <WardSections content={content} />

        {/* Photo Gallery & Media */}
        <GalleryMediaSection
          content={content}
          language={language}
          galleryPhotos={assets.galleryPhotos}
          videos={assets.videos}
        />

        {/* Share Your Concern Form */}
        <ConcernSection
          content={content}
          language={language}
          selectedLocality={preselectedLocality}
          onLocalityChange={setPreselectedLocality}
        />

        {/* Voting Information, FAQs & Contact Band */}
        <VotingFaqContactSections content={content} language={language} />
      </main>

      {/* Deep Navy Footer */}
      <Footer
        content={content}
        partyLogo={assets.partyLogo}
        bjpLogo={assets.bjpLogo}
      />
    </div>
  );
}
