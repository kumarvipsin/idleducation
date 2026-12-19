'use client';

import React, { useState } from 'react';
import { BookOpen, Check, Download, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChapterContentNavChild {
  id: string;
  label: string;
}

export interface ChapterContentNavItem {
  id: string;
  number: string;
  label: string;
  children?: ChapterContentNavChild[];
}

export const CHAPTER_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900';

export const HERO_TOGGLE_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#163A7D]';

export function ChapterAccentBar({ className }: { className?: string }) {
  return (
    <span
      className={cn('w-[3px] rounded-full bg-[#155EEF] shrink-0', className)}
      aria-hidden="true"
    />
  );
}

/**
 * Standalone IDL-branded Deep Navy Blue header banner for the chapter reader page.
 */
export function ChapterSinglePageBanner({
  eyebrow,
  title,
  language,
  onLanguageChange,
  isHindi,
}: {
  eyebrow: string;
  title: string;
  language: 'english' | 'hindi';
  onLanguageChange: (lang: 'english' | 'hindi') => void;
  isHindi: boolean;
}) {
  return (
    <header
      className="relative overflow-hidden rounded-[6px] border border-[#1E3B75] px-4 py-4 sm:px-8 sm:py-7 lg:px-10 lg:py-8 text-white"
      style={{
        background:
          'linear-gradient(120deg, #0F2754 0%, #163A7D 54%, #1E4B9E 100%)',
      }}
    >
      {/* Subtle diagonal studio luminosity */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 95% at 88% 20%, rgba(59, 130, 246, 0.2) 0%, rgba(96, 165, 250, 0.08) 50%, transparent 78%)',
        }}
      />

      {/* Height-matched 100% curved semi-circle framing the language toggle cleanly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-px -bottom-px right-0 w-[130px] sm:w-[170px] lg:w-[180px] rounded-l-full border-y border-l border-white/15 bg-white/[0.06]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 right-2 sm:right-6 w-28 h-28 sm:w-40 sm:h-40 rounded-full bg-[#3B82F6]/15 blur-2xl"
      />

      <div className="relative z-10 flex items-center justify-between gap-3 sm:gap-6">
        <div className="min-w-0 flex-1 space-y-1.5 sm:space-y-2">
          <div className="min-w-0 text-[10px] sm:text-[11.5px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#FACC15] truncate">
            {eyebrow}
          </div>

          <h1 className="text-[19px] sm:text-[28px] lg:text-[32px] font-bold text-white tracking-[-0.02em] leading-[1.24]">
            {title}
          </h1>
        </div>

        {/* Short EN / हिं pill centered vertically on both mobile and desktop */}
        <div className="flex items-center justify-end shrink-0">
          <div
            role="group"
            aria-label={isHindi ? 'माध्यम चुनें' : 'Select notes language'}
            className="inline-flex items-center p-1 rounded-full bg-white/10 border border-white/15 shrink-0"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('english')}
              aria-pressed={!isHindi}
              aria-label="English"
              className={cn(
                'h-7 sm:h-8 min-w-[40px] sm:min-w-[46px] px-2.5 sm:px-3 rounded-full inline-flex items-center justify-center text-[11.5px] sm:text-[12px] font-semibold leading-none transition-colors cursor-pointer text-center',
                HERO_TOGGLE_FOCUS_RING,
                !isHindi
                  ? 'bg-white text-[#0F2754] shadow-sm'
                  : 'text-slate-200 hover:text-white'
              )}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onLanguageChange('hindi')}
              aria-pressed={isHindi}
              aria-label="Hindi"
              className={cn(
                'h-7 sm:h-8 min-w-[40px] sm:min-w-[46px] px-2.5 sm:px-3 rounded-full inline-flex items-center justify-center text-[11.5px] sm:text-[12px] font-semibold leading-none transition-colors cursor-pointer text-center font-hindi',
                HERO_TOGGLE_FOCUS_RING,
                isHindi
                  ? 'bg-white text-[#0F2754] shadow-sm'
                  : 'text-slate-200 hover:text-white'
              )}
            >
              हिं
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * Compact inline collapsible Contents block placed at the start of the notes sheet.
 */
export function ChapterContentsBox({
  items,
  activeSection,
  onSelectSection,
  isHindi,
}: {
  items: ChapterContentNavItem[];
  activeSection: string;
  onSelectSection: (id: string) => void;
  isHindi: boolean;
}) {
  const [isVisible, setIsVisible] = useState(true);

  const gridColumnsClass =
    items.length >= 10
      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2'
      : items.length >= 4
        ? 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2'
        : 'space-y-1.5';

  return (
    <nav
      aria-label={isHindi ? 'विषय सूची' : 'Table of contents'}
      className="w-full rounded-[6px] border border-[#EEF2F7] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
    >
      <div className="px-4 py-2.5 sm:px-5 sm:py-3 bg-[#FCFDFF] dark:bg-slate-800/70 border-b border-[#F1F5F9] dark:border-slate-800 flex items-center justify-between gap-4 text-[14.5px] sm:text-[15px]">
        <div className="flex items-center gap-2.5">
          <ChapterAccentBar className="w-[3px] h-4" />
          <span className="font-bold text-[#0F244D] dark:text-white tracking-[-0.015em]">
            {isHindi ? 'विषय सूची' : 'Contents'}
          </span>
        </div>
        <span className="text-[12.5px] text-[#64748B] dark:text-slate-400 select-none">
          [
          <button
            type="button"
            onClick={() => setIsVisible((prev) => !prev)}
            aria-expanded={isVisible}
            className={cn(
              'mx-1 text-[#155EEF] dark:text-blue-400 hover:underline font-medium cursor-pointer rounded',
              CHAPTER_FOCUS_RING
            )}
          >
            {isVisible ? (isHindi ? 'hide' : 'hide') : isHindi ? 'show' : 'show'}
          </button>
          ]
        </span>
      </div>

      {isVisible && (
        <ol className={cn('px-4 py-3.5 sm:px-5 sm:py-4 text-[13.5px] sm:text-[14px]', gridColumnsClass)}>
          {items.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <li key={item.id} className="leading-snug">
                <button
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={cn(
                    'text-left transition-colors cursor-pointer rounded hover:underline underline-offset-2',
                    CHAPTER_FOCUS_RING,
                    isActive
                      ? 'font-semibold text-[#0F244D] dark:text-blue-300'
                      : 'font-normal text-[#155EEF] dark:text-blue-400 hover:text-[#0F244D] dark:hover:text-blue-300'
                  )}
                >
                  <span className="tabular-nums mr-1.5">{item.number}</span>
                  <span>{item.label}</span>
                </button>

                {item.children && item.children.length > 0 && (
                  <ul className="mt-1 ml-5 space-y-1 border-l border-[#E2E8F0] dark:border-slate-700 pl-3">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <button
                          type="button"
                          onClick={() => onSelectSection(child.id)}
                          className={cn(
                            'text-left text-[13px] text-[#155EEF] dark:text-blue-400 hover:text-[#0F244D] dark:hover:text-blue-300 hover:underline underline-offset-2 cursor-pointer rounded',
                            CHAPTER_FOCUS_RING
                          )}
                        >
                          {child.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </nav>
  );
}

/**
 * Full-width soft tinted section heading bar matching sample notes flow in IDL colors.
 */
export function ChapterNumberedSectionBar({
  number,
  title,
  eyebrow,
  rightSlot,
  as = 'h2',
}: {
  number: number | string;
  title: string;
  eyebrow?: string;
  rightSlot?: React.ReactNode;
  as?: 'h2' | 'h3';
}) {
  const HeadingTag = as;

  return (
    <div className="rounded-[5px] bg-[#FCFDFF] dark:bg-slate-900 border border-[#EEF2F7] dark:border-slate-800 px-3.5 py-2.5 sm:px-4 sm:py-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#0F244D] dark:bg-slate-100 text-white dark:text-[#0F244D] text-[12px] sm:text-[13px] font-bold flex items-center justify-center shrink-0 tabular-nums"
        >
          {number}
        </span>
        <div className="min-w-0">
          <HeadingTag className="text-[16px] sm:text-[18.5px] font-bold text-[#0F244D] dark:text-blue-100 tracking-[-0.01em] leading-snug">
            {title}
          </HeadingTag>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        {eyebrow && (
          <span className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#475569] dark:text-slate-400">
            {eyebrow}
          </span>
        )}
        {rightSlot}
      </div>
    </div>
  );
}

export type StudyKitOptionType = 'short' | 'chapter-detailed' | 'full-book';

export interface ChapterStudyKitOptionsProps {
  isHindi?: boolean;
  chapterNumber?: string | number;
  subjectName?: string;
  showSectionHeader?: boolean;
  onSelectOption: (option: StudyKitOptionType) => void;
  className?: string;
}

/**
 * Shared 3-option Notes & Study Kit selector across all chapter readers:
 * 1) This Chapter Short Notes (Free), 2) This Chapter Detailed Notes (Buy),
 * 3) Complete Book All-Chapters Detailed Notes (Buy).
 */
export function ChapterStudyKitOptions({
  isHindi = false,
  chapterNumber,
  subjectName,
  showSectionHeader = false,
  onSelectOption,
  className,
}: ChapterStudyKitOptionsProps) {
  const formattedChapterEn = chapterNumber ? `Chapter ${chapterNumber}` : 'this chapter';
  const formattedChapterHi = chapterNumber ? `अध्याय ${chapterNumber}` : 'इस अध्याय';
  const bookSubjectEn = subjectName || 'this subject';
  const bookSubjectHi = subjectName || 'इस विषय';

  const options: Array<{
    id: StudyKitOptionType;
    buttonId: string;
    eyebrow: string;
    eyebrowClass: string;
    badge: string;
    badgeClass: string;
    cardClass: string;
    title: string;
    subtitle: string;
    bullets: string[];
    checkClass: string;
    buttonLabel: string;
    buttonClass: string;
    footerNote: string;
    icon: React.ReactNode;
  }> = isHindi
    ? [
        {
          id: 'short',
          buttonId: 'download-short-notes-btn',
          eyebrow: 'त्वरित रिवीज़न',
          eyebrowClass: 'text-[#64748B] dark:text-slate-400',
          badge: 'निःशुल्क PDF',
          badgeClass:
            'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
          cardClass:
            'bg-[#FCFDFF] dark:bg-slate-800/40 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#BFDBFE]',
          title: 'अध्याय के शॉर्ट नोट्स',
          subtitle: `केवल ${formattedChapterHi} के त्वरित रिवीज़न के लिए संक्षिप्त नोट्स।`,
          bullets: [
            'मुख्य अवधारणाएं और सटीक परिभाषाएं',
            'महत्वपूर्ण तिथियाँ, सूत्र व प्रमुख बिंदु',
            'परीक्षा से पहले झटपट रिवीज़न सारांश',
            `केवल ${formattedChapterHi} के लिए तुरंत PDF`,
          ],
          checkClass: 'text-[#155EEF]',
          buttonLabel: 'शॉर्ट नोट्स PDF लें (निःशुल्क)',
          buttonClass:
            'border border-[#155EEF] bg-white dark:bg-slate-900 text-[#155EEF] hover:bg-[#EFF6FF] dark:hover:bg-blue-950/50',
          footerNote: 'निःशुल्क • केवल इस अध्याय के शॉर्ट नोट्स',
          icon: <Download className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'chapter-detailed',
          buttonId: 'buy-chapter-detailed-btn',
          eyebrow: 'सिंगल अध्याय',
          eyebrowClass: 'text-[#155EEF] dark:text-blue-400',
          badge: 'विस्तृत नोट्स',
          badgeClass:
            'bg-[#EFF6FF] dark:bg-blue-950 text-[#155EEF] dark:text-blue-300 border border-[#BFDBFE] dark:border-blue-800',
          cardClass:
            'bg-white dark:bg-slate-900 border border-[#93C5FD] dark:border-blue-800 hover:border-[#155EEF]',
          title: 'अध्याय के विस्तृत नोट्स',
          subtitle: `${formattedChapterHi} की पूरी तैयारी के लिए विस्तृत नोट्स व प्रश्न-उत्तर।`,
          bullets: [
            'प्रत्येक टॉपिक की विस्तृत NCERT व्याख्या',
            'माइंड मैप, आरेख व तुलना तालिकाएं',
            '1, 2, 4 व 6 अंक के महत्वपूर्ण अभ्यास प्रश्न',
            'MCQ व अभिकथन-कारण उत्तर कुंजी सहित',
            `केवल ${formattedChapterHi} की प्रिंटेबल विस्तृत PDF`,
          ],
          checkClass: 'text-emerald-600',
          buttonLabel: 'अध्याय के विस्तृत नोट्स खरीदें',
          buttonClass: 'bg-[#155EEF] hover:bg-[#0B4BD6] text-white',
          footerNote: 'केवल यह अध्याय • विस्तृत अध्ययन सामग्री',
          icon: <FileText className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'full-book',
          buttonId: 'buy-full-book-btn',
          eyebrow: 'सम्पूर्ण पुस्तक बंडल',
          eyebrowClass: 'text-[#0F244D] dark:text-blue-300',
          badge: 'सभी अध्याय',
          badgeClass:
            'bg-[#0F244D] dark:bg-[#155EEF] text-[#FACC15] dark:text-white border border-[#0F244D] dark:border-blue-500',
          cardClass:
            'md:col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 border-2 border-[#0F244D] dark:border-[#3B82F6]',
          title: 'पूरी किताब के सभी नोट्स',
          subtitle: `${bookSubjectHi} की पूरी पुस्तक के सभी अध्यायों के विस्तृत नोट्स एक साथ।`,
          bullets: [
            'किताब के हर अध्याय के संपूर्ण विस्तृत नोट्स',
            'सभी अध्यायों के माइंड मैप व टाइमलाइन',
            'पूरी पुस्तक का MCQ व अभिकथन-कारण बैंक',
            'बोर्ड परीक्षा 1, 2, 4 व 6 अंक प्रश्नोत्तर',
            'संपूर्ण प्रिंटेबल बुक बंडल व अपडेट्स शामिल',
          ],
          checkClass: 'text-emerald-600',
          buttonLabel: 'पूरी किताब के नोट्स खरीदें',
          buttonClass: 'bg-[#0F244D] hover:bg-[#155EEF] text-white',
          footerNote: 'सम्पूर्ण पुस्तक • हर अध्याय के विस्तृत नोट्स',
          icon: <BookOpen className="w-4 h-4 text-[#FACC15] shrink-0" />,
        },
      ]
    : [
        {
          id: 'short',
          buttonId: 'download-short-notes-btn',
          eyebrow: 'Quick Revision',
          eyebrowClass: 'text-[#64748B] dark:text-slate-400',
          badge: 'FREE PDF',
          badgeClass:
            'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800',
          cardClass:
            'bg-[#FCFDFF] dark:bg-slate-800/40 border border-[#E2E8F0] dark:border-slate-800 hover:border-[#BFDBFE]',
          title: 'Chapter Short Notes',
          subtitle: `Concise revision notes for ${formattedChapterEn} only.`,
          bullets: [
            'Essential concepts & crisp definitions',
            'Important terms, dates & formulas',
            'Exam-night quick recap bullets',
            `Instant access for ${formattedChapterEn}`,
          ],
          checkClass: 'text-[#155EEF]',
          buttonLabel: 'Download Short Notes (Free)',
          buttonClass:
            'border border-[#155EEF] bg-white dark:bg-slate-900 text-[#155EEF] hover:bg-[#EFF6FF] dark:hover:bg-blue-950/50',
          footerNote: 'Free • This chapter quick revision',
          icon: <Download className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'chapter-detailed',
          buttonId: 'buy-chapter-detailed-btn',
          eyebrow: 'Single Chapter',
          eyebrowClass: 'text-[#155EEF] dark:text-blue-400',
          badge: 'DETAILED NOTES',
          badgeClass:
            'bg-[#EFF6FF] dark:bg-blue-950 text-[#155EEF] dark:text-blue-300 border border-[#BFDBFE] dark:border-blue-800',
          cardClass:
            'bg-white dark:bg-slate-900 border border-[#93C5FD] dark:border-blue-800 hover:border-[#155EEF]',
          title: 'Chapter Detailed Notes',
          subtitle: `Complete explanations & exam Q&A for ${formattedChapterEn} only.`,
          bullets: [
            'Detailed topic-by-topic NCERT notes',
            'Diagrams, comparison tables & mind maps',
            '1, 2, 4 & 6 Marks solved practice questions',
            'MCQs & Assertion–Reason with answer key',
            `Complete printable PDF for ${formattedChapterEn}`,
          ],
          checkClass: 'text-emerald-600',
          buttonLabel: 'Buy Chapter Detailed Notes',
          buttonClass: 'bg-[#155EEF] hover:bg-[#0B4BD6] text-white',
          footerNote: 'Single Chapter • Full detailed study kit',
          icon: <FileText className="w-4 h-4 shrink-0" />,
        },
        {
          id: 'full-book',
          buttonId: 'buy-full-book-btn',
          eyebrow: 'Complete Book Bundle',
          eyebrowClass: 'text-[#0F244D] dark:text-blue-300',
          badge: 'ALL CHAPTERS',
          badgeClass:
            'bg-[#0F244D] dark:bg-[#155EEF] text-[#FACC15] dark:text-white border border-[#0F244D] dark:border-blue-500',
          cardClass:
            'md:col-span-2 lg:col-span-1 bg-white dark:bg-slate-900 border-2 border-[#0F244D] dark:border-[#3B82F6]',
          title: 'Complete Book Notes',
          subtitle: `Detailed notes for all chapters of ${bookSubjectEn} in one pack.`,
          bullets: [
            'Every chapter covered with detailed PDFs',
            'All chapter mind maps, flowcharts & tables',
            'Full book MCQ & Assertion–Reason bank',
            'Board 1, 2, 4 & 6 Marks complete solutions',
            'Best-value all-chapters printable bundle',
          ],
          checkClass: 'text-emerald-600',
          buttonLabel: 'Buy Complete Book Notes',
          buttonClass: 'bg-[#0F244D] hover:bg-[#155EEF] text-white',
          footerNote: 'Complete Book • All chapters included',
          icon: <BookOpen className="w-4 h-4 text-[#FACC15] shrink-0" />,
        },
      ];

  return (
    <div className={cn(isHindi && 'font-hindi', className)}>
      {showSectionHeader && (
        <div className="text-center max-w-2xl mx-auto mb-5">
          <div className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.06em] text-[#155EEF] dark:text-blue-400 mb-1">
            {isHindi ? 'स्टडी किट एवं नोट्स विकल्प' : 'STUDY KIT & NOTES OPTIONS'}
          </div>
          <h2 className="text-2xl sm:text-[26px] font-extrabold text-[#0F244D] dark:text-white tracking-tight">
            {isHindi ? 'अपना नोट्स पैक चुनें' : 'Choose Your Notes Format'}
          </h2>
          <p className="mt-1.5 text-[13px] sm:text-sm text-[#64748B] dark:text-slate-400">
            {isHindi
              ? 'केवल इस अध्याय के शॉर्ट नोट्स, इस अध्याय के विस्तृत नोट्स, या पूरी किताब के सभी अध्यायों के विस्तृत नोट्स चुनें।'
              : 'Choose short revision notes for this chapter, detailed notes for this chapter, or the complete book bundle for all chapters.'}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 items-stretch pt-1">
      {options.map((option) => (
        <div
          key={option.id}
          className={cn(
            'rounded-[6px] p-5 flex flex-col justify-between transition-colors',
            option.cardClass
          )}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span
                className={cn(
                  'text-[11px] font-bold uppercase tracking-[0.06em]',
                  option.eyebrowClass
                )}
              >
                {option.eyebrow}
              </span>
              <span
                className={cn(
                  'px-2.5 py-0.5 rounded-[4px] text-[10px] font-bold uppercase tracking-[0.06em] shrink-0',
                  option.badgeClass
                )}
              >
                {option.badge}
              </span>
            </div>

            <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0F244D] dark:text-white leading-snug">
              {option.title}
            </h3>

            <p className="mt-1 text-[13px] text-[#64748B] dark:text-slate-400 leading-normal">
              {option.subtitle}
            </p>

            <ul className="mt-4 space-y-2.5 text-[13px] text-[#334155] dark:text-slate-300">
              {option.bullets.map((bullet) => (
                <li key={bullet} className="flex items-start gap-2.5">
                  <Check
                    className={cn(
                      'w-4 h-4 shrink-0 stroke-[2.25] mt-0.5',
                      option.checkClass
                    )}
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-4 mt-5 border-t border-[#F1F5F9] dark:border-slate-800">
            <button
              type="button"
              id={option.buttonId}
              onClick={() => onSelectOption(option.id)}
              className={cn(
                'w-full min-h-11 py-2 px-3 rounded-[5px] font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer text-center active:scale-[0.99]',
                CHAPTER_FOCUS_RING,
                option.buttonClass
              )}
            >
              {option.icon}
              <span>{option.buttonLabel}</span>
            </button>
            <p className="mt-2 text-center text-[11px] text-[#94A3B8] font-medium">
              {option.footerNote}
            </p>
          </div>
        </div>
      ))}
      </div>
    </div>
  );
}
