'use client';

import React, { useEffect, useRef, useState } from 'react';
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
      className="relative overflow-hidden rounded-[6px] border border-[#17356E] px-5 py-6 sm:px-8 sm:py-6 lg:px-10 lg:py-7 text-white"
      style={{
        background:
          'linear-gradient(125deg, #0D2047 0%, #14336E 58%, #1A438F 100%)',
      }}
    >
      {/* Subtle tonal sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, transparent 55%, rgba(255, 255, 255, 0.04) 100%)',
        }}
      />

      {/* Clean banner surface without unnecessary decorative circles */}

      <div className="relative z-10 flex items-center justify-between gap-4 sm:gap-6">
        <div className="min-w-0 flex-1 space-y-2 sm:space-y-1.5">
          <div className="min-w-0 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.01em] text-[#FDE047] leading-[1.4] whitespace-normal sm:truncate">
            {eyebrow}
          </div>

          <h1 className="text-[22px] sm:text-[26px] lg:text-[30px] font-bold text-white tracking-[-0.02em] leading-[1.22]">
            {title}
          </h1>
        </div>

        {/* Compact EN / हिं pill centered vertically on both mobile and desktop */}
        <div className="flex items-center justify-end shrink-0">
          <div
            role="group"
            aria-label={isHindi ? 'माध्यम चुनें' : 'Select notes language'}
            className="inline-flex items-center p-1 sm:p-0.5 rounded-full bg-white/10 border border-white/15 shrink-0"
          >
            <button
              type="button"
              onClick={() => onLanguageChange('english')}
              aria-pressed={!isHindi}
              aria-label="English"
              className={cn(
                'h-8 sm:h-[30px] min-w-[40px] sm:min-w-[42px] px-2.5 rounded-full inline-flex items-center justify-center text-[11.5px] font-semibold leading-none transition-colors cursor-pointer text-center touch-manipulation',
                HERO_TOGGLE_FOCUS_RING,
                !isHindi
                  ? 'bg-white text-[#0F244D] shadow-sm'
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
                'h-8 sm:h-[30px] min-w-[40px] sm:min-w-[42px] px-2.5 rounded-full inline-flex items-center justify-center text-[11.5px] font-semibold leading-none transition-colors cursor-pointer text-center font-hindi touch-manipulation',
                HERO_TOGGLE_FOCUS_RING,
                isHindi
                  ? 'bg-white text-[#0F244D] shadow-sm'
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
      ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2'
      : items.length >= 4
        ? 'grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2'
        : 'space-y-1.5';

  return (
    <nav
      aria-label={isHindi ? 'विषय सूची' : 'Table of contents'}
      className="w-full rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-[#FCFDFF] dark:bg-slate-900 overflow-hidden"
    >
      <div className="px-4 py-2.5 sm:px-5 sm:py-2.5 bg-[#F8FAFC] dark:bg-slate-800/70 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center justify-between gap-4 text-[14.5px] sm:text-[15px]">
        <div className="flex items-center gap-2.5">
          <ChapterAccentBar className="w-[3px] h-4" />
          <span className="font-bold text-[#0F244D] dark:text-white tracking-[-0.015em]">
            {isHindi ? 'विषय सूची' : 'Contents'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsVisible((prev) => !prev)}
          aria-expanded={isVisible}
          className={cn(
            'inline-flex items-center rounded-[4px] border border-[#E2E8F0] dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] font-medium text-[#475569] dark:text-slate-300 hover:text-[#0F244D] hover:border-[#CBD5E1] transition-colors cursor-pointer select-none leading-tight',
            CHAPTER_FOCUS_RING
          )}
        >
          {isVisible ? (isHindi ? 'hide' : 'hide') : isHindi ? 'show' : 'show'}
        </button>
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
                    'w-full text-left flex items-baseline gap-2.5 text-[13.5px] sm:text-[14px] leading-[1.45] py-0.5 font-medium transition-colors cursor-pointer rounded',
                    CHAPTER_FOCUS_RING,
                    isActive
                      ? 'text-[#155EEF] dark:text-blue-300'
                      : 'text-[#0F244D] dark:text-slate-200 hover:text-[#155EEF] dark:hover:text-blue-300'
                  )}
                >
                  <span
                    className={cn(
                      'tabular-nums font-semibold shrink-0 w-[1.4rem] text-right',
                      isActive
                        ? 'text-[#155EEF] dark:text-blue-300'
                        : 'text-[#0F244D]/70 dark:text-slate-400'
                    )}
                  >
                    {item.number}
                  </span>
                  <span>{item.label}</span>
                </button>

                {item.children && item.children.length > 0 && (
                  <ul className="mt-1 ml-7 space-y-1 border-l border-[#E2E8F0] dark:border-slate-700 pl-3">
                    {item.children.map((child) => (
                      <li key={child.id}>
                        <button
                          type="button"
                          onClick={() => onSelectSection(child.id)}
                          className={cn(
                            'text-left text-[13px] font-medium text-[#0F244D]/80 dark:text-slate-300 hover:text-[#155EEF] dark:hover:text-blue-300 transition-colors cursor-pointer rounded py-0.5',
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
    <div className="rounded-[6px] bg-[#F4F7FC] dark:bg-slate-800/75 border border-[#E2E8F0] dark:border-slate-700/80 px-4 py-3 sm:px-5 sm:py-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <span
          aria-hidden="true"
          className="w-6 h-6 sm:w-7 sm:h-7 rounded-[5px] bg-[#0F244D] dark:bg-blue-600 text-white text-[12px] sm:text-[12.5px] font-bold flex items-center justify-center shrink-0 tabular-nums"
        >
          {number}
        </span>
        <div className="min-w-0">
          <HeadingTag className="text-[18px] sm:text-[21px] font-bold text-[#0F244D] dark:text-white tracking-[-0.015em] leading-snug">
            {title}
          </HeadingTag>
        </div>
      </div>

      {(eyebrow || rightSlot) && (
        <div className="flex items-center gap-3 shrink-0">
          {eyebrow && (
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#475569] dark:text-slate-400">
              {eyebrow}
            </span>
          )}
          {rightSlot}
        </div>
      )}
    </div>
  );
}

/** Shared typography and container tokens for unified textbook readability. */
export const CHAPTER_PROSE_CLASS =
  'text-[16px] sm:text-[17px] lg:text-[17.5px] leading-[1.76] font-normal text-[#1E293B] dark:text-slate-200 max-w-[72ch]';

export const CHAPTER_STRONG_CLASS =
  'font-semibold text-[#0F244D] dark:text-white';

export const CHAPTER_CARD_SURFACE =
  'rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900';

export const CHAPTER_TABLE_WRAPPER =
  'overflow-x-auto rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900';

export const CHAPTER_TABLE_HEAD =
  'bg-[#0F244D] dark:bg-slate-800 text-white text-[13px] sm:text-[13.5px] font-semibold tracking-[0.01em]';

export const CHAPTER_QA_CARD =
  'rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5';

export const CHAPTER_QA_BADGE =
  'inline-flex items-center justify-center rounded-[4px] bg-[#0F244D] dark:bg-blue-600 text-white text-[11px] font-bold px-2 py-0.5 tabular-nums shrink-0';

export const CHAPTER_MARKS_PILL =
  'inline-flex items-center justify-center rounded-[4px] bg-[#F4F8FF] dark:bg-slate-800 border border-[#DBEAFE] dark:border-slate-700 text-[#0F244D] dark:text-blue-200 text-[11.5px] font-semibold px-2.5 py-0.5 min-w-[66px] text-center shrink-0 tabular-nums';

export const MIND_MAP_NODE_NAVY =
  'rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-t-[2.5px] border-t-[#0F244D] bg-white dark:bg-slate-900 p-3.5 text-left';

export const MIND_MAP_NODE_BLUE =
  'rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-t-[2.5px] border-t-[#3B82F6] bg-white dark:bg-slate-900 p-3.5 text-left';

export const MIND_MAP_NODE_GOLD =
  'rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-t-[2.5px] border-t-[#D97706] bg-white dark:bg-slate-900 p-3.5 text-left';

export const MIND_MAP_CENTER_BOX =
  'rounded-[6px] border border-[#0F244D] dark:border-blue-500 bg-[#0F244D] dark:bg-slate-800 px-5 py-4 text-center text-white';

/** Compact IDL-branded keyword/topic pills above section prose. */
export function ChapterKeywordTags({
  tags,
  label,
  className,
}: {
  tags: readonly string[];
  label?: string;
  className?: string;
}) {
  return (
    <div
      aria-label={label}
      className={cn('flex flex-wrap items-center gap-2', className)}
    >
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center h-7 rounded-full bg-[#F4F8FF] dark:bg-slate-800 border border-[#DBEAFE] dark:border-slate-700 px-3 text-[12px] font-medium text-[#0F244D] dark:text-blue-200 hover:bg-[#E8F0FE] transition-colors"
        >
          {tag}
        </span>
      ))}
    </div>
  );
}

/** Subtle light-blue definition / concept callout box. */
export function ChapterDefinitionBox({
  label,
  badge,
  children,
  className,
}: {
  label: string;
  badge?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/70 p-4 sm:p-5',
        className
      )}
    >
      <div className="flex items-center justify-between gap-3 mb-2 pb-1.5 border-b border-[#E2E8F0]/80 dark:border-slate-700/70">
        <span className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#155EEF] dark:text-blue-300">
          {label}
        </span>
        {badge && (
          <span className="inline-flex items-center rounded-[4px] bg-white dark:bg-blue-950 border border-[#DBEAFE] dark:border-blue-800 px-2 py-0.5 text-[11px] font-medium text-[#0F244D] dark:text-blue-200 shrink-0 leading-tight">
            {badge}
          </span>
        )}
      </div>
      <div className={CHAPTER_PROSE_CLASS}>{children}</div>
    </div>
  );
}

/** Consistent section header bar for non-numbered textbook sections (Recap, Practice Qs, MCQs, Answer Key). */
export function ChapterRevisionSectionHeading({
  title,
  eyebrow,
  as = 'h3',
}: {
  title: string;
  eyebrow?: string;
  as?: 'h2' | 'h3';
}) {
  const HeadingTag = as;
  return (
    <div className="rounded-[6px] bg-[#F4F7FC] dark:bg-slate-800/75 border border-[#E2E8F0] dark:border-slate-700/80 px-4 py-3 sm:px-5 sm:py-3 mb-4 flex flex-wrap items-center justify-between gap-2.5">
      <div className="flex items-center gap-3 min-w-0">
        <ChapterAccentBar className="w-[3px] h-6" />
        <HeadingTag className="text-[18px] sm:text-[21px] font-bold text-[#0F244D] dark:text-white tracking-[-0.015em] leading-snug">
          {title}
        </HeadingTag>
      </div>
      {eyebrow && (
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#475569] dark:text-slate-400">
          {eyebrow}
        </span>
      )}
    </div>
  );
}

/** Selective warm-gold or calm navy callout reserved for Exam Tips, Warnings, and Worth Noting facts. */
export function ChapterExamTipBox({
  label,
  tone = 'gold',
  children,
  className,
}: {
  label: string;
  tone?: 'gold' | 'navy';
  children: React.ReactNode;
  className?: string;
}) {
  const isGold = tone === 'gold';
  return (
    <div
      className={cn(
        'rounded-[6px] border border-l-[3px] p-4 sm:p-5',
        isGold
          ? 'border-[#F3E2B3] dark:border-amber-700/50 border-l-[#D97706] bg-[#FFFDF5] dark:bg-amber-950/20'
          : 'border-[#DBEAFE] dark:border-slate-700 border-l-[#0F244D] bg-[#F4F8FF] dark:bg-slate-800/70',
        className
      )}
    >
      <div
        className={cn(
          'text-[11px] font-bold uppercase tracking-[0.07em] mb-1.5',
          isGold
            ? 'text-[#92400E] dark:text-amber-300'
            : 'text-[#0F244D] dark:text-blue-300'
        )}
      >
        {label}
      </div>
      <div className={CHAPTER_PROSE_CLASS}>{children}</div>
    </div>
  );
}

/** Clean academic outer frame for the Chapter Mind Map overview diagram. */
export function ChapterMindMapFrame({
  heading,
  subtitle,
  children,
  className,
}: {
  heading: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/80 p-4 sm:p-5 lg:p-6',
        className
      )}
    >
      <div className="text-center mb-4 sm:mb-5">
        <h2 className="text-[18px] sm:text-[21px] font-bold text-[#0F244D] dark:text-white tracking-[-0.015em]">
          {heading}
        </h2>
        {subtitle && (
          <p className="mt-1 text-[13px] font-normal text-[#475569] dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

export interface ChapterMindMapNodeItem {
  title: string;
  desc: string;
}

const MIND_MAP_BOX_TONES = [
  MIND_MAP_NODE_NAVY,
  MIND_MAP_NODE_BLUE,
  MIND_MAP_NODE_GOLD,
] as const;

/** Unified 6-node symmetrical Chapter Mind Map in IDL academic navy/blue palette with selective gold emphasis. */
export function ChapterMindMapDiagram({
  heading,
  centerLines,
  centerMobileTitle,
  nodes,
}: {
  heading: string;
  centerLines: readonly string[];
  centerMobileTitle: string;
  nodes: readonly ChapterMindMapNodeItem[];
}) {
  const leftNodes = nodes.slice(0, 3);
  const rightNodes = nodes.slice(3, 6);

  return (
    <ChapterMindMapFrame heading={heading}>
      {/* Desktop Mind Map Diagram (md+) */}
      <div className="hidden md:grid md:grid-cols-12 gap-3 lg:gap-4 items-center">
        {/* Left Column (Boxes 1, 2, 3) */}
        <div className="col-span-4 grid grid-rows-3 gap-3.5 h-[276px]">
          {leftNodes.map((node, idx) => {
            const boxClass = idx === 0 ? MIND_MAP_NODE_NAVY : MIND_MAP_NODE_BLUE;
            return (
              <div
                key={node.title}
                className={`${boxClass} flex flex-col justify-center`}
              >
                <div className="font-bold text-[13.5px] sm:text-[14px] text-[#0F244D] dark:text-white mb-1 leading-snug">
                  {node.title}
                </div>
                <div className="text-[12.5px] sm:text-[13px] text-[#475569] dark:text-slate-300 font-normal leading-snug">
                  {node.desc}
                </div>
              </div>
            );
          })}
        </div>

        {/* Center Connector & Core Node (Cols 5-8) */}
        <div className="col-span-4 h-[276px] flex items-center justify-center relative px-2">
          <svg
            aria-hidden="true"
            className="absolute inset-0 w-full h-full pointer-events-none"
            viewBox="0 0 240 276"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Left branches to center */}
            <path
              d="M 0 41 H 36 V 138 H 58"
              stroke="#60A5FA"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 0 138 H 58"
              stroke="#1E3A8A"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M 0 235 H 36 V 138 H 58"
              stroke="#60A5FA"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Right branches from center */}
            <path
              d="M 182 138 H 204 V 41 H 240"
              stroke="#60A5FA"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 182 138 H 240"
              stroke="#1E3A8A"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <path
              d="M 182 138 H 204 V 235 H 240"
              stroke="#D97706"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>

          {/* Prominent Central Node */}
          <div className={`${MIND_MAP_CENTER_BOX} border-t-[3px] border-t-[#FACC15] relative z-10 w-[166px] lg:w-[184px]`}>
            <div className="font-bold text-[15px] lg:text-[16px] leading-snug">
              {centerLines.map((line) => (
                <div key={line}>{line}</div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (Boxes 4, 5, 6) */}
        <div className="col-span-4 grid grid-rows-3 gap-3.5 h-[276px]">
          {rightNodes.map((node, idx) => {
            const boxClass =
              idx === 0
                ? MIND_MAP_NODE_NAVY
                : idx === 1
                  ? MIND_MAP_NODE_BLUE
                  : MIND_MAP_NODE_GOLD;
            return (
              <div
                key={node.title}
                className={`${boxClass} flex flex-col justify-center`}
              >
                <div className="font-bold text-[13.5px] sm:text-[14px] text-[#0F244D] dark:text-white mb-1 leading-snug">
                  {node.title}
                </div>
                <div className="text-[12.5px] sm:text-[13px] text-[#475569] dark:text-slate-300 font-normal leading-snug">
                  {node.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile Mind Map Layout (<md) */}
      <div className="md:hidden space-y-3">
        <div className={`${MIND_MAP_CENTER_BOX} border-t-[3px] border-t-[#FACC15]`}>
          <div className="font-bold text-[16px]">{centerMobileTitle}</div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {nodes.map((node, idx) => {
            const boxClass =
              idx === 5
                ? MIND_MAP_NODE_GOLD
                : idx === 0 || idx === 3
                  ? MIND_MAP_NODE_NAVY
                  : MIND_MAP_NODE_BLUE;
            return (
              <div key={node.title} className={boxClass}>
                <div className="font-bold text-[13.5px] text-[#0F244D] dark:text-white mb-1">
                  {node.title}
                </div>
                <div className="text-[13px] text-[#475569] dark:text-slate-300 font-normal leading-snug">
                  {node.desc}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </ChapterMindMapFrame>
  );
}

/** Connected academic timeline container replacing fragmented step boxes. */
export function ChapterTimelineList({
  items,
}: {
  items: readonly { date: string; text: string; tone?: 'navy' | 'blue' | 'gold' }[];
}) {
  return (
    <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 divide-y divide-[#F1F5F9] dark:divide-slate-800 overflow-hidden">
      {items.map((item, idx) => {
        const isGold = item.tone === 'gold';
        const dotClass = isGold
          ? 'bg-[#D97706]'
          : item.tone === 'navy'
            ? 'bg-[#0F244D] dark:bg-blue-400'
            : 'bg-[#155EEF]';
        const dateClass = isGold
          ? 'text-[#92400E] dark:text-amber-300'
          : 'text-[#0F244D] dark:text-blue-200';

        return (
          <div
            key={idx}
            className="px-4 py-3.5 sm:px-5 sm:py-4 flex items-start gap-3.5 even:bg-[#FAFCFF] dark:even:bg-slate-800/30"
          >
            <div className="flex flex-col items-center shrink-0 pt-2" aria-hidden="true">
              <span className={`w-2 h-2 rounded-full ${dotClass}`} />
            </div>
            <div className="flex-1 min-w-0 sm:flex sm:items-baseline sm:gap-5">
              <div className={`font-semibold text-[14px] sm:text-[14.5px] sm:w-[148px] shrink-0 mb-0.5 sm:mb-0 ${dateClass}`}>
                {item.date}
              </div>
              <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.65]">
                {item.text}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Uniform numbered feature/subtopic cards grid used across chapter sections. */
export function ChapterNumberedFeatureCards({
  items,
  spanLastIfOdd = false,
}: {
  items: readonly { title: string; desc: React.ReactNode }[];
  spanLastIfOdd?: boolean;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
      {items.map((card, idx) => {
        const isOddLast = spanLastIfOdd && items.length % 2 === 1 && idx === items.length - 1;
        return (
          <div
            key={card.title}
            className={cn(
              CHAPTER_CARD_SURFACE,
              'p-4 sm:p-5',
              isOddLast && 'md:col-span-2'
            )}
          >
            <div className="flex items-center gap-2.5 mb-2">
              <span className="w-6 h-6 rounded-[4px] bg-[#0F244D] dark:bg-blue-600 text-white text-[12px] font-bold flex items-center justify-center shrink-0 tabular-nums font-sans">
                {idx + 1}
              </span>
              <h4 className="font-bold text-[#0F244D] dark:text-white text-[15.5px] sm:text-[16px]">
                {card.title}
              </h4>
            </div>
            <p className="text-[15px] sm:text-[16px] text-[#334155] dark:text-slate-300 font-normal leading-[1.7]">
              {card.desc}
            </p>
          </div>
        );
      })}
    </div>
  );
}

/** Calm exam-night Quick Recap summary block in IDL light-blue surface. */
export function ChapterQuickRecapCard({
  heading,
  points,
}: {
  heading: string;
  points: readonly string[];
}) {
  return (
    <>
      <ChapterRevisionSectionHeading title={heading} />
      <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#0F244D] bg-[#F5F8FF] dark:bg-slate-800/60 p-4 sm:p-5">
        <ul className="space-y-3 text-[15.5px] sm:text-[16.5px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.74] max-w-[72ch]">
          {points.map((point, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] dark:bg-blue-400 mt-2.5 shrink-0" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** Uniform numbered question list card with muted navy mark indicators. */
export function ChapterPracticeQuestionList({
  heading,
  items,
}: {
  heading: string;
  items: readonly { q: string; marks: string }[];
}) {
  return (
    <>
      <ChapterRevisionSectionHeading title={heading} />
      <div className={`${CHAPTER_QA_CARD} divide-y divide-[#E2E8F0] dark:divide-slate-800 p-0`}>
        {items.map((item, idx) => (
          <div
            key={idx}
            className="flex items-start sm:items-center justify-between gap-4 px-4 py-3.5 sm:px-5 text-[15.5px] sm:text-[16.5px]"
          >
            <div className="text-[#1E293B] dark:text-slate-200 font-normal leading-[1.65]">
              <span className="font-semibold text-[#0F244D] dark:text-blue-300 mr-2 tabular-nums font-sans">
                {idx + 1}.
              </span>
              <span>{item.q}</span>
            </div>
            <span className={CHAPTER_MARKS_PILL}>{item.marks}</span>
          </div>
        ))}
      </div>
    </>
  );
}

function splitMcqOptionLabel(option: string): { label: string | null; text: string } {
  const match = option.match(/^(\([^)]+\))\s*(.+)$/);
  if (!match) {
    return { label: null, text: option };
  }
  return { label: match[1], text: match[2] };
}

/** Compact examination-style MCQ list with subtle separators, royal-blue labels, and 2x2 desktop options. */
export function ChapterMcqList({
  heading,
  markLabel,
  items,
}: {
  heading: string;
  markLabel: string;
  items: readonly { q: string; options: readonly string[] }[];
}) {
  return (
    <>
      <ChapterRevisionSectionHeading title={heading} />
      <div className="space-y-3.5 sm:space-y-4">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-[8px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-2.5 sm:px-3.5 sm:py-3"
          >
            {/* Question header: 30px royal-blue indicator, semibold navy question, compact marks badge */}
            <div className="flex items-start sm:items-center justify-between gap-2.5">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <span className="w-[30px] h-[30px] rounded-[6px] bg-[#F4F8FF] dark:bg-blue-950/60 border border-[#DBEAFE] dark:border-blue-800/70 text-[#155EEF] dark:text-blue-300 text-[13px] font-bold flex items-center justify-center shrink-0 tabular-nums font-sans">
                  {idx + 1}
                </span>
                <p className="text-[15.5px] sm:text-[16.5px] font-semibold text-[#0F244D] dark:text-white leading-snug max-w-[68ch]">
                  {item.q}
                </p>
              </div>
              <span className="inline-flex items-center justify-center rounded-[5px] bg-[#F8FAFC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 px-2 py-0.5 text-[12px] font-medium text-[#475569] dark:text-slate-300 shrink-0 tabular-nums">
                {markLabel}
              </span>
            </div>

            {/* Answer options: compact 2-column desktop layout, single-column mobile stack */}
            <div className="mt-2.5 sm:pl-[40px] grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5 items-stretch">
              {item.options.map((opt, oIdx) => {
                const { label, text } = splitMcqOptionLabel(opt);
                return (
                  <div
                    key={oIdx}
                    className="min-h-[40px] sm:min-h-[42px] flex items-center gap-2 rounded-[6px] border border-[#E2E8F0]/90 dark:border-slate-700/80 bg-[#FAFCFF] dark:bg-slate-800/50 px-2.5 py-1.5 sm:px-3 transition-colors hover:bg-[#EFF5FF] dark:hover:bg-slate-800 hover:border-[#BFDBFE] dark:hover:border-blue-500/60"
                  >
                    {label && (
                      <span className="text-[13.5px] sm:text-[14px] font-semibold text-[#155EEF] dark:text-blue-300 shrink-0 leading-none">
                        {label}
                      </span>
                    )}
                    <span className="text-[14px] sm:text-[14.5px] font-normal text-[#0F244D] dark:text-slate-200 leading-snug min-w-0 break-words">
                      {text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/** Uniform Assertion & Reason block with distinct navy Assertion and royal-blue Reason labels. */
export function ChapterAssertionReasonList({
  heading,
  optionsGuide,
  assertionLabel,
  reasonLabel,
  markLabel,
  items,
}: {
  heading: string;
  optionsGuide: React.ReactNode;
  assertionLabel: string;
  reasonLabel: string;
  markLabel: string;
  items: readonly { a: string; r: string }[];
}) {
  return (
    <>
      <ChapterRevisionSectionHeading title={heading} />
      <p className="text-[14.5px] sm:text-[15px] text-[#475569] dark:text-slate-300 font-normal mb-4 leading-relaxed max-w-[72ch]">
        {optionsGuide}
      </p>
      <div className="space-y-3.5">
        {items.map((item, idx) => (
          <div
            key={idx}
            className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-[#FAFCFF] dark:bg-slate-800/50 p-4 sm:p-5 flex items-start justify-between gap-4"
          >
            <div className="text-[15px] sm:text-[16px] space-y-2 text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <div>
                <span className="font-semibold text-[#0F244D] dark:text-blue-300 mr-2 tabular-nums font-sans">
                  {idx + 1}.
                </span>
                <strong className="font-semibold text-[#0F244D] dark:text-white">
                  {assertionLabel}
                </strong>{' '}
                {item.a}
              </div>
              <div className="pl-5 text-[#334155] dark:text-slate-300">
                <strong className="font-semibold text-[#155EEF] dark:text-blue-300">
                  {reasonLabel}
                </strong>{' '}
                {item.r}
              </div>
            </div>
            <span className={CHAPTER_MARKS_PILL}>{markLabel}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** Calm Official Answer Key card in light-blue highlight surface. */
export function ChapterAnswerKeyCard({
  heading,
  children,
}: {
  heading: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <ChapterRevisionSectionHeading title={heading} />
      <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-4 sm:p-5">
        <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-relaxed flex items-center flex-wrap gap-x-3 gap-y-2">
          {children}
        </div>
      </div>
    </>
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

interface StudyKitTierStyle {
  buttonId: string;
  cardColSpanClass?: string;
  headerStyle: React.CSSProperties;
  orbStyle: React.CSSProperties;
}

const STUDY_KIT_TIER_STYLES: Record<StudyKitOptionType, StudyKitTierStyle> = {
  short: {
    buttonId: 'download-short-notes-btn',
    headerStyle: {
      background: 'linear-gradient(145deg, #6E9DF5 0%, #5285EE 100%)',
    },
    orbStyle: {
      background:
        'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #DBEAFE 38%, #7FB0FA 78%, #4F84EB 100%)',
    },
  },
  'chapter-detailed': {
    buttonId: 'buy-chapter-detailed-btn',
    headerStyle: {
      background: 'linear-gradient(145deg, #356CE0 0%, #2457C5 100%)',
    },
    orbStyle: {
      background:
        'radial-gradient(circle at 32% 28%, #EFF6FF 0%, #93C5FD 38%, #3B7AF0 78%, #1E50BA 100%)',
    },
  },
  'full-book': {
    buttonId: 'buy-full-book-btn',
    cardColSpanClass: 'md:col-span-2 lg:col-span-1',
    headerStyle: {
      background: 'linear-gradient(145deg, #132F63 0%, #0C2047 100%)',
    },
    orbStyle: {
      background:
        'radial-gradient(circle at 32% 28%, #DBEAFE 0%, #60A5FA 34%, #1D4ED8 72%, #0B204B 100%)',
    },
  },
};

interface StudyKitFeatureRow {
  label: string;
  included: boolean;
}

interface StudyKitOptionCopy {
  id: StudyKitOptionType;
  bandLabel: string;
  title: string;
  subtitle: string;
  buttonLabel: string;
  features: StudyKitFeatureRow[];
}

function getStudyKitCopy({
  isHindi,
  formattedChapterEn,
  formattedChapterHi,
  bookSubjectEn,
  bookSubjectHi,
}: {
  isHindi: boolean;
  formattedChapterEn: string;
  formattedChapterHi: string;
  bookSubjectEn: string;
  bookSubjectHi: string;
}): StudyKitOptionCopy[] {
  if (isHindi) {
    return [
      {
        id: 'short',
        bandLabel: 'निःशुल्क पैक',
        title: 'शॉर्ट नोट्स',
        subtitle: `केवल ${formattedChapterHi} के त्वरित रिवीज़न हेतु संक्षिप्त नोट्स।`,
        buttonLabel: 'शॉर्ट नोट्स लें',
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
        title: 'विस्तृत नोट्स',
        subtitle: `${formattedChapterHi} की विस्तृत NCERT व्याख्या एवं प्रश्न-उत्तर।`,
        buttonLabel: 'अध्याय खरीदें',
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

  const options = getStudyKitCopy({
    isHindi,
    formattedChapterEn,
    formattedChapterHi,
    bookSubjectEn,
    bookSubjectHi,
  });

  const trackRef = useRef<HTMLDivElement>(null);
  const centerCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const centerCard = centerCardRef.current;
    if (!track || !centerCard || window.innerWidth >= 768) return;

    const targetLeft =
      centerCard.offsetLeft - (track.clientWidth - centerCard.clientWidth) / 2;
    track.scrollLeft = Math.max(0, targetLeft);
  }, []);

  return (
    <div className={cn(isHindi && 'font-hindi', className)}>
      {showSectionHeader && (
        <div className="text-center max-w-2xl mx-auto mb-4 md:mb-6">
          <h2 className="text-[21px] sm:text-[26px] font-extrabold text-[#0F244D] dark:text-white tracking-[-0.02em]">
            {isHindi ? 'नोट्स डाउनलोड करें' : 'Download Notes'}
          </h2>
          <p className="mt-1 md:mt-1.5 text-[13px] sm:text-[14.5px] text-[#64748B] dark:text-slate-400 leading-relaxed">
            {isHindi
              ? 'अपनी तैयारी के लिए शॉर्ट नोट्स, विस्तृत नोट्स या पूरी किताब चुनें।'
              : 'Pick short revision notes, detailed chapter notes, or the full book.'}
          </p>
        </div>
      )}

      {/* Horizontal snap-scroll track on mobile (<md) centered on Chapter Pack with left/right peek; unchanged grid on desktop (md+) */}
      <div
        ref={trackRef}
        className="-mx-4 sm:-mx-7 md:mx-0 flex flex-nowrap gap-3 overflow-x-auto snap-x snap-mandatory touch-pan-x no-scrollbar pt-1 pb-1.5 md:pb-0 md:pt-1 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-6 md:overflow-visible items-stretch"
      >
        {/* Leading spacer so first and center cards can snap cleanly into the horizontal center */}
        <div
          aria-hidden="true"
          className="w-[calc(10%-12px)] sm:w-[calc((100%-330px)/2-12px)] shrink-0 md:hidden"
        />

        {options.map((option) => {
          const theme = STUDY_KIT_TIER_STYLES[option.id];
          const isCenterCard = option.id === 'chapter-detailed';

          return (
            <div
              key={option.id}
              ref={isCenterCard ? centerCardRef : undefined}
              className={cn(
                'w-[80%] sm:w-[330px] shrink-0 snap-center md:w-auto md:shrink relative overflow-hidden rounded-[14px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col justify-between shadow-[0_6px_20px_-12px_rgba(15,36,77,0.1)]',
                theme.cardColSpanClass
              )}
            >
              {/* Smooth Colored Header with Single Clean Earth Sphere */}
              <div
                style={theme.headerStyle}
                className="relative h-[82px] md:h-[96px] px-4 pt-3.5 pb-5 md:px-5 md:pt-4 md:pb-6 flex items-start justify-between overflow-hidden"
              >
                <div className="relative z-10 text-[16px] md:text-[18px] font-semibold text-white tracking-[-0.01em] pr-16 md:pr-24 leading-snug">
                  {option.bandLabel}
                </div>

                {/* Single Clean Spherical Earth Illustration (No Rings or Dotted Orbits) */}
                <div
                  aria-hidden="true"
                  style={theme.orbStyle}
                  className="pointer-events-none absolute -bottom-4 right-3.5 w-[64px] h-[64px] md:-bottom-5 md:right-5 md:w-[76px] md:h-[76px] rounded-full shadow-[inset_-5px_-8px_14px_rgba(7,20,46,0.28),0_2px_12px_rgba(255,255,255,0.14)]"
                />
              </div>

              {/* Crisp White Content Body with Smooth Curved Upper Transition */}
              <div className="relative z-10 -mt-3 rounded-t-[13px] bg-white dark:bg-slate-900 px-4 pt-4 pb-4 md:px-6 md:pt-5 md:pb-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-[19px] md:text-[23px] font-bold tracking-[-0.02em] leading-snug text-[#0F244D] dark:text-white">
                    {option.title}
                  </h3>

                  <p className="mt-1 pb-3 md:mt-1.5 md:pb-4 lg:min-h-[46px] text-[12.5px] md:text-[13px] text-[#64748B] dark:text-slate-400 leading-[1.5]">
                    {option.subtitle}
                  </p>

                  <ul className="space-y-2 md:space-y-2.5 text-[12.5px] md:text-[13px]">
                    {option.features.map((feat) => (
                      <li key={feat.label} className="flex items-center gap-2 md:gap-2.5">
                        <span
                          aria-hidden="true"
                          className={cn(
                            'text-[12px] font-bold leading-none shrink-0 w-3.5 text-center',
                            feat.included
                              ? 'text-[#0F244D] dark:text-blue-400'
                              : 'text-[#CBD5E1] dark:text-slate-600'
                          )}
                        >
                          ✓
                        </span>
                        <span
                          className={cn(
                            'leading-[1.4]',
                            feat.included
                              ? 'text-[#334155] dark:text-slate-200 font-medium'
                              : 'text-[#94A3B8] dark:text-slate-500'
                          )}
                        >
                          {feat.label}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 md:pt-5 mt-auto">
                  <button
                    type="button"
                    id={theme.buttonId}
                    onClick={() => onSelectOption(option.id)}
                    className={cn(
                      'w-full h-10 px-4 rounded-full bg-[#155EEF] hover:bg-[#104CC9] text-white text-[13px] font-semibold tracking-[0.01em] transition-colors flex items-center justify-center cursor-pointer shadow-[0_1px_3px_rgba(15,36,77,0.12)] active:scale-[0.99]',
                      CHAPTER_FOCUS_RING
                    )}
                  >
                    {option.buttonLabel}
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Trailing spacer so the third card can snap centered with matching inset */}
        <div
          aria-hidden="true"
          className="w-[calc(10%-12px)] sm:w-[calc((100%-330px)/2-12px)] shrink-0 md:hidden"
        />
      </div>
    </div>
  );
}
