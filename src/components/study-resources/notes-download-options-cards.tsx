'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export type StudyKitOptionType = 'short' | 'chapter-detailed' | 'full-book';
export type NotesLanguage = 'english' | 'hindi';

export interface NotesSelectionPayload {
  tier: StudyKitOptionType;
  language: NotesLanguage;
}

export interface NotesDownloadOptionsCardsProps {
  variant?: 'notes' | 'ncert-solutions';
  selectedLanguage?: NotesLanguage;
  availableLanguages?: readonly NotesLanguage[];
  onLanguageChange?: (language: NotesLanguage) => void;
  chapterNumber?: string | number;
  subjectName?: string;
  showSectionHeader?: boolean;
  showCardLanguageToggle?: boolean;
  onSelectOption: (payload: NotesSelectionPayload) => void;
  className?: string;
}

const OPTION_IDS: readonly StudyKitOptionType[] = [
  'short',
  'chapter-detailed',
  'full-book',
];

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900';

interface StudyKitTierStyle {
  buttonId: string;
  headerStyle: React.CSSProperties;
  orbStyle: React.CSSProperties;
  cardActiveBorderClass: string;
  cardInactiveBorderClass: string;
  checkClass: string;
  buttonClass: string;
  activeDotClass: string;
  tierTagClass: string;
}

const STUDY_KIT_TIER_STYLES: Record<StudyKitOptionType, StudyKitTierStyle> = {
  short: {
    buttonId: 'download-short-notes-btn',
    headerStyle: {
      background: 'linear-gradient(145deg, #5C86C4 0%, #436BA6 100%)',
    },
    orbStyle: {
      background:
        'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #E0ECFF 38%, #93B8EA 76%, #456EA8 100%)',
    },
    cardActiveBorderClass:
      'border-[#B8CBE6] dark:border-slate-600 shadow-[0_12px_28px_-14px_rgba(67,107,166,0.24)]',
    cardInactiveBorderClass:
      'border-[#E2EAF5] dark:border-slate-800 shadow-[0_4px_14px_-10px_rgba(11,34,77,0.10)]',
    checkClass: 'text-[#3F69A6] dark:text-sky-300',
    buttonClass:
      'bg-[#EFF5FF] hover:bg-[#DCE9FE] text-[#1E40AF] border border-[#BFDBFE] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-blue-200 dark:border-slate-600 shadow-none',
    activeDotClass: 'bg-[#4D77B5]',
    tierTagClass: 'bg-white/20 text-white border border-white/30',
  },
  'chapter-detailed': {
    buttonId: 'buy-chapter-detailed-btn',
    headerStyle: {
      background: 'linear-gradient(145deg, #1E58DE 0%, #123FA8 100%)',
    },
    orbStyle: {
      background:
        'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #BFDBFE 36%, #3B82F6 74%, #1A47B8 100%)',
    },
    cardActiveBorderClass:
      'border-[#93C5FD] dark:border-blue-500/70 shadow-[0_14px_32px_-14px_rgba(21,94,239,0.32)]',
    cardInactiveBorderClass:
      'border-[#D6E4FA] dark:border-slate-800 shadow-[0_4px_14px_-10px_rgba(21,94,239,0.14)]',
    checkClass: 'text-[#155EEF] dark:text-blue-400',
    buttonClass:
      'bg-[#155EEF] hover:bg-[#0E44B8] text-white shadow-[0_3px_10px_rgba(21,94,239,0.28)]',
    activeDotClass: 'bg-[#155EEF]',
    tierTagClass: 'bg-white/20 text-white border border-white/35',
  },
  'full-book': {
    buttonId: 'buy-full-book-btn',
    headerStyle: {
      background: 'linear-gradient(145deg, #0D224D 0%, #071533 100%)',
    },
    orbStyle: {
      background:
        'radial-gradient(circle at 32% 28%, #FFFBEB 0%, #FDE68A 32%, #EAB308 70%, #854D0E 100%)',
    },
    cardActiveBorderClass:
      'border-[#EAB308]/80 dark:border-amber-400/70 shadow-[0_16px_36px_-14px_rgba(11,34,77,0.36)]',
    cardInactiveBorderClass:
      'border-[#FDE68A]/90 dark:border-amber-500/40 shadow-[0_6px_18px_-12px_rgba(11,34,77,0.22)]',
    checkClass: 'text-[#B45309] dark:text-amber-400',
    buttonClass:
      'bg-[linear-gradient(135deg,#FACC15_0%,#EAB308_55%,#CA8A04_100%)] hover:brightness-105 text-[#0B224D] font-[700] shadow-[0_4px_14px_rgba(202,138,4,0.32)]',
    activeDotClass: 'bg-[#D97706]',
    tierTagClass: 'bg-[#FACC15] text-[#0B224D] border border-[#FDE047]',
  },
};

interface StudyKitFeatureRow {
  label: string;
  included: boolean;
}

interface StudyKitOptionCopy {
  id: StudyKitOptionType;
  bandLabel: string;
  tierTag: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  features: StudyKitFeatureRow[];
}

function getStudyKitCopy({
  variant,
  isHindi,
  formattedChapterEn,
  formattedChapterHi,
  bookSubjectEn,
  bookSubjectHi,
}: {
  variant: 'notes' | 'ncert-solutions';
  isHindi: boolean;
  formattedChapterEn: string;
  formattedChapterHi: string;
  bookSubjectEn: string;
  bookSubjectHi: string;
}): StudyKitOptionCopy[] {
  if (variant === 'ncert-solutions') {
    if (isHindi) {
      return [
        {
          id: 'short',
          bandLabel: 'निःशुल्क हल',
          tierTag: 'मुफ़्त',
          title: 'NCERT प्रश्न-उत्तर',
          subtitle: `केवल ${formattedChapterHi} के NCERT पाठ्यपुस्तक प्रश्न-उत्तर।`,
          buttonLabel: 'निःशुल्क डाउनलोड करें',
          features: [
            { label: 'NCERT अभ्यास प्रश्न-उत्तर', included: true },
            { label: 'पिछले वर्षों के प्रश्न (PYQ)', included: false },
            { label: 'टॉपिक-वार अतिरिक्त प्रश्न', included: false },
            { label: 'पूरी किताब के सभी अध्याय', included: false },
          ],
        },
        {
          id: 'chapter-detailed',
          bandLabel: 'अध्याय पैक',
          tierTag: 'लोकप्रिय',
          title: 'NCERT + अतिरिक्त प्रश्न',
          subtitle: `${formattedChapterHi} के NCERT, PYQ व शिक्षक द्वारा बनाए प्रश्न।`,
          buttonLabel: 'अध्याय पैक खरीदें',
          features: [
            { label: 'NCERT अभ्यास प्रश्न-उत्तर', included: true },
            { label: 'पिछले वर्षों के प्रश्न (PYQ)', included: true },
            { label: 'टॉपिक-वार अतिरिक्त प्रश्न', included: true },
            { label: 'पूरी किताब के सभी अध्याय', included: false },
          ],
        },
        {
          id: 'full-book',
          bandLabel: 'पूरी किताब',
          tierTag: 'सर्वश्रेष्ठ',
          title: 'सभी अध्याय',
          subtitle: `${bookSubjectHi} के सभी अध्यायों के NCERT, PYQ व टॉपिक प्रश्न।`,
          buttonLabel: 'पूरी किताब खरीदें',
          features: [
            { label: 'NCERT अभ्यास प्रश्न-उत्तर', included: true },
            { label: 'पिछले वर्षों के प्रश्न (PYQ)', included: true },
            { label: 'टॉपिक-वार अतिरिक्त प्रश्न', included: true },
            { label: 'पूरी किताब के सभी अध्याय', included: true },
          ],
        },
      ];
    }

    return [
      {
        id: 'short',
        bandLabel: 'Free Solutions',
        tierTag: 'Free',
        title: 'NCERT Solutions',
        subtitle: `Textbook exercise Q&A for ${formattedChapterEn} only.`,
        buttonLabel: 'Download Free',
        features: [
          { label: 'NCERT exercise Q&A', included: true },
          { label: 'Previous year questions (PYQs)', included: false },
          { label: 'Teacher-made topic questions', included: false },
          { label: 'All book chapters PDF', included: false },
        ],
      },
      {
        id: 'chapter-detailed',
        bandLabel: 'Chapter Pack',
        tierTag: 'Popular',
        title: 'NCERT + Extra Q&A',
        subtitle: `NCERT, PYQs & teacher-made topic Qs for ${formattedChapterEn}.`,
        buttonLabel: 'Buy Chapter Pack',
        features: [
          { label: 'NCERT exercise Q&A', included: true },
          { label: 'Previous year questions (PYQs)', included: true },
          { label: 'Teacher-made topic questions', included: true },
          { label: 'All book chapters PDF', included: false },
        ],
      },
      {
        id: 'full-book',
        bandLabel: 'Full Book',
        tierTag: 'Best Value',
        title: 'All Chapters',
        subtitle: `NCERT, PYQs & topic Qs for all ${bookSubjectEn} chapters.`,
        buttonLabel: 'Buy Full Book',
        features: [
          { label: 'NCERT exercise Q&A', included: true },
          { label: 'Previous year questions (PYQs)', included: true },
          { label: 'Teacher-made topic questions', included: true },
          { label: 'All book chapters PDF', included: true },
        ],
      },
    ];
  }

  if (isHindi) {
    return [
      {
        id: 'short',
        bandLabel: 'निःशुल्क पैक',
        tierTag: 'मुफ़्त',
        title: 'शॉर्ट नोट्स',
        subtitle: `केवल ${formattedChapterHi} के त्वरित रिवीज़न हेतु संक्षिप्त नोट्स।`,
        buttonLabel: 'निःशुल्क डाउनलोड करें',
        features: [
          { label: 'त्वरित रिवीज़न बिंदु', included: true },
          { label: 'संपूर्ण अध्याय व्याख्या', included: false },
          { label: 'अभ्यास प्रश्न व MCQ', included: false },
          { label: 'पूरी किताब के सभी अध्याय', included: false },
        ],
      },
      {
        id: 'chapter-detailed',
        bandLabel: 'अध्याय पैक',
        tierTag: 'लोकप्रिय',
        title: 'विस्तृत नोट्स',
        subtitle: `${formattedChapterHi} की विस्तृत NCERT व्याख्या एवं प्रश्न-उत्तर।`,
        buttonLabel: 'अध्याय नोट्स खरीदें',
        features: [
          { label: 'त्वरित रिवीज़न बिंदु', included: true },
          { label: 'संपूर्ण अध्याय व्याख्या', included: true },
          { label: 'अभ्यास प्रश्न व MCQ', included: true },
          { label: 'पूरी किताब के सभी अध्याय', included: false },
        ],
      },
      {
        id: 'full-book',
        bandLabel: 'पूरी किताब',
        tierTag: 'सर्वश्रेष्ठ',
        title: 'सभी अध्याय',
        subtitle: `${bookSubjectHi} के सभी अध्यायों के विस्तृत नोट्स एक साथ।`,
        buttonLabel: 'पूरी किताब खरीदें',
        features: [
          { label: 'त्वरित रिवीज़न बिंदु', included: true },
          { label: 'संपूर्ण अध्याय व्याख्या', included: true },
          { label: 'अभ्यास प्रश्न व MCQ', included: true },
          { label: 'पूरी किताब के सभी अध्याय', included: true },
        ],
      },
    ];
  }

  return [
    {
      id: 'short',
      bandLabel: 'Free Notes',
      tierTag: 'Free',
      title: 'Short Notes',
      subtitle: `Quick revision summary for ${formattedChapterEn} only.`,
      buttonLabel: 'Download Free',
      features: [
        { label: 'Quick revision points', included: true },
        { label: 'Full chapter explanations', included: false },
        { label: 'Practice Q&A & MCQs', included: false },
        { label: 'All book chapters PDF', included: false },
      ],
    },
    {
      id: 'chapter-detailed',
      bandLabel: 'Chapter Pack',
      tierTag: 'Popular',
      title: 'Detailed Notes',
      subtitle: `Full NCERT explanations & Q&A for ${formattedChapterEn}.`,
      buttonLabel: 'Buy Chapter Notes',
      features: [
        { label: 'Quick revision points', included: true },
        { label: 'Full chapter explanations', included: true },
        { label: 'Practice Q&A & MCQs', included: true },
        { label: 'All book chapters PDF', included: false },
      ],
    },
    {
      id: 'full-book',
      bandLabel: 'Full Book',
      tierTag: 'Best Value',
      title: 'All Chapters',
      subtitle: `Detailed notes for all chapters of ${bookSubjectEn}.`,
      buttonLabel: 'Buy Full Book',
      features: [
        { label: 'Quick revision points', included: true },
        { label: 'Full chapter explanations', included: true },
        { label: 'Practice Q&A & MCQs', included: true },
        { label: 'All book chapters PDF', included: true },
      ],
    },
  ];
}

/**
 * Spacious centered horizontal card carousel (mobile-style visual balance on both
 * mobile & desktop) with fixed identical card dimensions across English & Hindi
 * and independent per-card Medium toggles.
 */
export function NotesDownloadOptionsCards({
  variant = 'notes',
  selectedLanguage = 'english',
  availableLanguages = ['english', 'hindi'],
  onLanguageChange,
  chapterNumber,
  subjectName,
  showSectionHeader = true,
  showCardLanguageToggle = true,
  onSelectOption,
  className,
}: NotesDownloadOptionsCardsProps) {
  const isSectionHindi = selectedLanguage === 'hindi';
  const showLanguageToggle =
    showCardLanguageToggle &&
    availableLanguages.includes('english') &&
    availableLanguages.includes('hindi');

  // When per-card toggles are shown, each card maintains its own language independently
  // and top preview syncs Card 1 ('short') only. When hidden, all cards follow selectedLanguage.
  const [cardLanguages, setCardLanguages] = useState<Record<StudyKitOptionType, NotesLanguage>>({
    short: selectedLanguage,
    'chapter-detailed': selectedLanguage,
    'full-book': selectedLanguage,
  });

  const [activeIndex, setActiveIndex] = useState<number>(1);
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    setCardLanguages((prev) => {
      if (!showCardLanguageToggle) {
        if (
          prev.short === selectedLanguage &&
          prev['chapter-detailed'] === selectedLanguage &&
          prev['full-book'] === selectedLanguage
        ) {
          return prev;
        }
        return {
          short: selectedLanguage,
          'chapter-detailed': selectedLanguage,
          'full-book': selectedLanguage,
        };
      }
      return prev.short === selectedLanguage ? prev : { ...prev, short: selectedLanguage };
    });
  }, [selectedLanguage, showCardLanguageToggle]);

  const scrollToCardIndex = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const track = trackRef.current;
    const card = cardRefs.current[index];
    if (!track || !card) return;
    const targetLeft = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
    track.scrollTo({ left: Math.max(0, targetLeft), behavior });
    setActiveIndex(index);
  }, []);

  // Center on Chapter Pack ('chapter-detailed') immediately on mount for balanced left/right peek
  useEffect(() => {
    scrollToCardIndex(1, 'auto');
  }, [scrollToCardIndex]);

  // Keep activeIndex accurate when user swipes or scrolls horizontally
  const handleTrackScroll = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let nearestIdx = 1;
    let nearestDist = Infinity;

    cardRefs.current.forEach((card, idx) => {
      if (!card) return;
      const cardCenter = card.offsetLeft + card.clientWidth / 2;
      const dist = Math.abs(cardCenter - trackCenter);
      if (dist < nearestDist) {
        nearestDist = dist;
        nearestIdx = idx;
      }
    });

    setActiveIndex(nearestIdx);
  }, []);

  const handleCardLanguageChange = (tier: StudyKitOptionType, nextLang: NotesLanguage) => {
    setCardLanguages((prev) => ({ ...prev, [tier]: nextLang }));
    if (tier === 'short') {
      onLanguageChange?.(nextLang);
    }
  };

  const formattedChapterEn = chapterNumber ? `Chapter ${chapterNumber}` : 'this chapter';
  const formattedChapterHi = chapterNumber ? `अध्याय ${chapterNumber}` : 'इस अध्याय';
  const bookSubjectEn = subjectName || 'this subject';
  const bookSubjectHi = subjectName || 'इस विषय';

  const optionsEn = getStudyKitCopy({
    variant,
    isHindi: false,
    formattedChapterEn,
    formattedChapterHi,
    bookSubjectEn,
    bookSubjectHi,
  });
  const optionsHi = getStudyKitCopy({
    variant,
    isHindi: true,
    formattedChapterEn,
    formattedChapterHi,
    bookSubjectEn,
    bookSubjectHi,
  });

  const isSolutionsVariant = variant === 'ncert-solutions';
  const sectionTitle = isSolutionsVariant
    ? isSectionHindi
      ? 'NCERT समाधान डाउनलोड करें'
      : 'Download NCERT Solutions'
    : isSectionHindi
      ? 'नोट्स डाउनलोड करें'
      : 'Download Notes';
  const sectionSubtitle = isSolutionsVariant
    ? isSectionHindi
      ? 'NCERT हल, PYQ व अतिरिक्त टॉपिक प्रश्न, या पूरी किताब चुनें।'
      : 'Pick free NCERT answers, extra PYQ & topic questions, or the full book.'
    : isSectionHindi
      ? 'अपनी तैयारी के लिए शॉर्ट नोट्स, विस्तृत नोट्स या पूरी किताब चुनें।'
      : 'Pick short revision notes, detailed chapter notes, or the full book.';

  return (
    <div className={cn(isSectionHindi && 'font-hindi', className)}>
      {showSectionHeader && (
        <div className="text-center max-w-xl mx-auto mb-5">
          <h2 className="text-[21px] sm:text-[24px] font-[700] text-[#0B224D] dark:text-white tracking-[-0.01em]">
            {sectionTitle}
          </h2>
          <p className="mt-1 text-[13.5px] sm:text-[14.5px] text-[#64748B] dark:text-slate-400 leading-relaxed">
            {sectionSubtitle}
          </p>
        </div>
      )}

      {/* Spacious Centered Carousel Track (Mobile-Style Balance Across All Screen Sizes) */}
      <div className="relative -mx-5 sm:-mx-8">
        {/* Soft Left & Right Edge Fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-white/95 via-white/45 dark:from-slate-900/95 dark:via-slate-900/45 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none hidden sm:block absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-white/95 via-white/45 dark:from-slate-900/95 dark:via-slate-900/45 to-transparent z-10"
        />

        {/* Desktop Prev / Next Arrow Controls */}
        <button
          type="button"
          aria-label="Previous notes card"
          disabled={activeIndex === 0}
          onClick={() => scrollToCardIndex(Math.max(0, activeIndex - 1))}
          className={cn(
            'hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-[#DCE6F5] dark:border-slate-700 text-[#0B224D] dark:text-white shadow-[0_4px_12px_rgba(11,34,77,0.12)] hover:text-[#155EEF] hover:border-[#B6CEF2] disabled:opacity-35 disabled:cursor-not-allowed transition-all absolute left-3 top-1/2 -translate-y-1/2 z-20 cursor-pointer',
            FOCUS_RING
          )}
        >
          <ChevronLeft className="w-4 h-4 stroke-[2.4]" />
        </button>

        <button
          type="button"
          aria-label="Next notes card"
          disabled={activeIndex === OPTION_IDS.length - 1}
          onClick={() => scrollToCardIndex(Math.min(OPTION_IDS.length - 1, activeIndex + 1))}
          className={cn(
            'hidden sm:flex items-center justify-center w-9 h-9 rounded-full bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm border border-[#DCE6F5] dark:border-slate-700 text-[#0B224D] dark:text-white shadow-[0_4px_12px_rgba(11,34,77,0.12)] hover:text-[#155EEF] hover:border-[#B6CEF2] disabled:opacity-35 disabled:cursor-not-allowed transition-all absolute right-3 top-1/2 -translate-y-1/2 z-20 cursor-pointer',
            FOCUS_RING
          )}
        >
          <ChevronRight className="w-4 h-4 stroke-[2.4]" />
        </button>

        {/* Scroll Track */}
        <div
          ref={trackRef}
          onScroll={handleTrackScroll}
          className="flex flex-nowrap gap-4 overflow-x-auto snap-x snap-mandatory touch-pan-x no-scrollbar px-[max(9%,calc((100%-332px)/2))] sm:px-[calc((100%-332px)/2)] py-4 -my-2 items-stretch"
        >
          {OPTION_IDS.map((optionId, idx) => {
            const cardLang = cardLanguages[optionId];
            const cardIsHindi = cardLang === 'hindi';
            const sourceList = cardIsHindi ? optionsHi : optionsEn;
            const option = sourceList.find((item) => item.id === optionId)!;
            const theme = STUDY_KIT_TIER_STYLES[option.id];
            const isActive = activeIndex === idx;

            return (
              <div
                key={option.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                onClick={() => {
                  if (!isActive) scrollToCardIndex(idx);
                }}
                className={cn(
                  // Fixed identical outer dimensions across English & Hindi and all three tiers
                  'w-[82vw] max-w-[332px] sm:w-[332px] h-[444px] min-h-[444px] max-h-[444px] shrink-0 snap-center relative overflow-hidden rounded-[14px] border bg-white dark:bg-slate-900 flex flex-col transition-all duration-200',
                  isActive
                    ? cn(theme.cardActiveBorderClass, 'scale-100')
                    : cn(
                        theme.cardInactiveBorderClass,
                        'opacity-[0.90] sm:opacity-[0.82] scale-[0.97] sm:scale-[0.95] origin-center hover:opacity-100 cursor-pointer'
                      ),
                  cardIsHindi && 'font-hindi'
                )}
              >
                {/* Fixed-Height Smooth Colored Header with Single Clean Orb & Tier Pill */}
                <div
                  style={theme.headerStyle}
                  className={cn(
                    'relative h-[88px] shrink-0 px-5 pt-4 pb-5 flex items-start justify-between overflow-hidden',
                    option.id === 'full-book' && 'border-t-[3px] border-t-[#FACC15]'
                  )}
                >
                  <div className="relative z-10 flex items-center gap-2 pr-16 min-w-0">
                    <span className="text-[16.5px] font-[600] text-white tracking-[-0.01em] leading-[1.3] whitespace-nowrap">
                      {option.bandLabel}
                    </span>
                    <span
                      className={cn(
                        'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-[700] tracking-[0.02em] leading-none whitespace-nowrap shrink-0',
                        theme.tierTagClass
                      )}
                    >
                      {option.tierTag}
                    </span>
                  </div>

                  {/* Single Clean Tier-Matched Spherical Orb */}
                  <div
                    aria-hidden="true"
                    style={theme.orbStyle}
                    className="pointer-events-none absolute -bottom-4 right-4 w-[68px] h-[68px] rounded-full shadow-[inset_-5px_-8px_14px_rgba(7,20,46,0.28),0_2px_12px_rgba(255,255,255,0.14)]"
                  />
                </div>

                {/* Fixed-Height White Content Body (Zero Shift Between EN & HI) */}
                <div className="relative z-10 -mt-3 flex-1 rounded-t-[13px] bg-white dark:bg-slate-900 px-5 sm:px-6 pt-5 pb-5 flex flex-col overflow-hidden">
                  {/* Fixed Title Row */}
                  <h3 className="h-[30px] shrink-0 text-[21px] font-[700] tracking-[-0.015em] leading-[1.3] text-[#0B224D] dark:text-white truncate">
                    {option.title}
                  </h3>

                  {/* Fixed 2-Line Subtitle Slot */}
                  <p className="mt-1.5 h-[44px] shrink-0 text-[13px] text-[#64748B] dark:text-slate-400 leading-[1.48] overflow-hidden">
                    {option.subtitle}
                  </p>

                  {/* Fixed 4-Row Feature List */}
                  <ul className="mt-3.5 shrink-0 space-y-2.5 text-[13px]">
                    {option.features.map((feat) => (
                      <li
                        key={feat.label}
                        className="h-[21px] flex items-center gap-2.5 overflow-hidden"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            'text-[12px] font-[700] leading-none shrink-0 w-3.5 text-center',
                            feat.included
                              ? theme.checkClass
                              : 'text-[#CBD5E1] dark:text-slate-600'
                          )}
                        >
                          ✓
                        </span>
                        <span
                          className={cn(
                            'leading-[1.35] truncate',
                            feat.included
                              ? 'text-[#334155] dark:text-slate-200 font-[500]'
                              : 'text-[#94A3B8] dark:text-slate-500'
                          )}
                        >
                          {feat.label}
                        </span>
                      </li>
                    ))}
                  </ul>

                  {/* Bottom Aligned Medium Toggle + CTA Button */}
                  <div className="mt-auto pt-3 space-y-3 shrink-0">
                    {showLanguageToggle ? (
                      <div className="pt-2.5 border-t border-[#F1F5F9] dark:border-slate-800 h-[38px] flex items-center justify-between gap-2">
                        <span className="text-[12px] font-[500] text-[#64748B] dark:text-slate-400 leading-none">
                          {cardIsHindi ? 'माध्यम' : 'Medium'}
                        </span>
                        <div
                          role="group"
                          aria-label={`${option.title} language`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center p-0.5 rounded-full bg-[#F1F5FB] dark:bg-slate-800 border border-[#DCE6F5] dark:border-slate-700"
                        >
                          <button
                            type="button"
                            onClick={() => handleCardLanguageChange(option.id, 'english')}
                            aria-pressed={cardLang === 'english'}
                            className={cn(
                              'h-6 min-w-[36px] px-2.5 rounded-full text-[11px] font-[600] leading-none transition-colors cursor-pointer',
                              FOCUS_RING,
                              cardLang === 'english'
                                ? 'bg-[#0B224D] text-white shadow-sm'
                                : 'text-[#475569] dark:text-slate-300 hover:text-[#155EEF]'
                            )}
                          >
                            EN
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCardLanguageChange(option.id, 'hindi')}
                            aria-pressed={cardLang === 'hindi'}
                            className={cn(
                              'h-6 min-w-[36px] px-2.5 rounded-full text-[11px] font-[600] font-hindi leading-none transition-colors cursor-pointer',
                              FOCUS_RING,
                              cardLang === 'hindi'
                                ? 'bg-[#0B224D] text-white shadow-sm'
                                : 'text-[#475569] dark:text-slate-300 hover:text-[#155EEF]'
                            )}
                          >
                            हिं
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="h-[38px]" aria-hidden="true" />
                    )}

                    <button
                      type="button"
                      id={theme.buttonId}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectOption({
                          tier: option.id,
                          language: cardLang,
                        });
                      }}
                      className={cn(
                        'w-full h-[42px] px-4 rounded-full text-[13.5px] font-[600] tracking-[0.01em] transition-all flex items-center justify-center cursor-pointer active:scale-[0.99] whitespace-nowrap',
                        theme.buttonClass,
                        FOCUS_RING
                      )}
                    >
                      {option.buttonLabel}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Subtle Interactive Card Indicators (Free Notes · Chapter Pack · Full Book) */}
      <div
        role="tablist"
        aria-label="Choose notes card"
        className="mt-3.5 flex items-center justify-center gap-2"
      >
        {OPTION_IDS.map((optionId, idx) => {
          const isActive = activeIndex === idx;
          const label =
            optionId === 'short'
              ? isSolutionsVariant
                ? isSectionHindi
                  ? 'निःशुल्क हल'
                  : 'Free Solutions'
                : isSectionHindi
                  ? 'निःशुल्क नोट्स'
                  : 'Free Notes'
              : optionId === 'chapter-detailed'
                ? isSectionHindi
                  ? 'अध्याय पैक'
                  : 'Chapter Pack'
                : isSectionHindi
                  ? 'पूरी किताब'
                  : 'Full Book';
          return (
            <button
              key={optionId}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={label}
              onClick={() => scrollToCardIndex(idx)}
              className={cn(
                'h-2 rounded-full transition-all duration-200 cursor-pointer',
                FOCUS_RING,
                isActive
                  ? cn('w-6', STUDY_KIT_TIER_STYLES[optionId].activeDotClass)
                  : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8] dark:bg-slate-600'
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
