'use client';

import React, { useState } from 'react';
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
 * Flush IDL-branded Deep Navy Blue top banner for the single-page chapter document.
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
      className="relative overflow-hidden px-4 py-4 sm:px-8 sm:py-7 lg:px-10 lg:py-8 text-white"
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

      {/* Soft translucent corner highlights */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-14 w-44 h-44 sm:w-56 sm:h-56 rounded-full border border-white/10 bg-white/5"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-8 -top-16 w-32 h-32 sm:w-44 sm:h-44 rounded-full bg-[#FACC15]/10 blur-2xl"
      />

      <div className="relative z-10 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 sm:gap-x-6 sm:gap-y-1.5">
        <div className="min-w-0 text-[10px] sm:text-[11.5px] font-bold uppercase tracking-[0.06em] sm:tracking-[0.08em] text-[#FACC15] truncate">
          {eyebrow}
        </div>

        {/* Short EN / हिं pill on mobile (eyebrow row) and desktop (right center) */}
        <div className="sm:row-span-2 flex items-center justify-end shrink-0">
          <div
            role="group"
            aria-label={isHindi ? 'माध्यम चुनें' : 'Select notes language'}
            className="inline-flex items-center p-0.5 sm:p-1 rounded-full bg-white/10 border border-white/15 shrink-0"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('english')}
              aria-pressed={!isHindi}
              aria-label="English"
              className={cn(
                'min-w-[40px] sm:min-w-[46px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11.5px] sm:text-[12px] font-semibold transition-colors cursor-pointer text-center',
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
                'min-w-[40px] sm:min-w-[46px] px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11.5px] sm:text-[12px] font-semibold transition-colors cursor-pointer text-center font-hindi',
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

        <h1 className="col-span-2 sm:col-span-1 text-[20px] sm:text-[28px] lg:text-[32px] font-bold text-white tracking-[-0.02em] leading-[1.24]">
          {title}
        </h1>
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

  return (
    <nav
      aria-label={isHindi ? 'विषय सूची' : 'Table of contents'}
      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 px-4 py-3.5 sm:px-5 sm:py-4 sm:inline-block sm:min-w-[300px] sm:max-w-[440px]"
    >
      <div className="flex items-center gap-2 text-[14.5px] sm:text-[15px]">
        <span className="font-bold text-[#0F244D] dark:text-white">
          {isHindi ? 'विषय सूची' : 'Contents'}
        </span>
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
        <ol className="mt-2.5 space-y-1.5 text-[13.5px] sm:text-[14px]">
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
    <div className="rounded-xl bg-[#F0F5FF] dark:bg-blue-950/35 border border-[#DBEAFE] dark:border-blue-900/50 px-3.5 py-2.5 sm:px-4 sm:py-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="w-7 h-7 rounded-lg bg-[#155EEF] dark:bg-blue-600 text-white text-[13px] font-bold flex items-center justify-center shrink-0 tabular-nums shadow-sm"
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
