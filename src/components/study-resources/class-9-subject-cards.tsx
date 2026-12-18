'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  FlaskConical,
  Globe,
  Landmark,
  Layers,
  type LucideIcon,
} from 'lucide-react';
import {
  CLASSES,
  getSubjectsForClass,
  type ClassId,
} from '@/lib/study-resources-data';
import { cn } from '@/lib/utils';

interface Class9SubjectCardsProps {
  onSelectSubject?: (subjectId: string) => void;
  selectedClass?: ClassId;
  onSelectClass?: (classId: ClassId) => void;
  linkPattern?: (subjectId: string) => string;
  breadcrumbSlot?: React.ReactNode;
  headerContent?: React.ReactNode;
}

const SUBJECT_ICON_MAP: Record<string, LucideIcon> = {
  maths: Calculator,
  science: FlaskConical,
  english: BookOpen,
  'social-science': Globe,
  'political-science': Landmark,
};

function getSubjectIcon(subjectId: string) {
  return SUBJECT_ICON_MAP[subjectId] || BookOpen;
}

export function Class9SubjectCards({
  onSelectSubject,
  selectedClass: propSelectedClass,
  onSelectClass,
  linkPattern,
  breadcrumbSlot,
  headerContent,
}: Class9SubjectCardsProps) {
  const [internalClass, setInternalClass] = useState<ClassId>('class-9');
  const activeClass = propSelectedClass || internalClass;

  const handleClassClick = (classId: ClassId) => {
    if (onSelectClass) onSelectClass(classId);
    else setInternalClass(classId);
  };

  const handleSubjectClick = (subjectId: string) => {
    if (onSelectSubject) onSelectSubject(subjectId);
  };

  const subjects = getSubjectsForClass(activeClass);
  const classNum = activeClass.replace('class-', '');
  const activeClassMeta = CLASSES.find((c) => c.id === activeClass);

  return (
    <div className="w-full space-y-4 sm:space-y-5">
      {/* ── BALANCED SOFT ICE-BLUE BANNER ── */}
      <div className="relative overflow-hidden rounded-[18px] sm:rounded-[20px] bg-gradient-to-br from-[#FAFCFF] via-[#F6F9FE] to-[#EFF5FD] dark:from-slate-900 dark:via-slate-900 dark:to-slate-800/80 border border-[#E5ECF6] dark:border-slate-800 px-4 py-4 sm:px-7 sm:py-5.5 shadow-[0_1px_2px_rgba(16,38,83,0.025)]">
        {/* Subtle bottom-right wave wash */}
        <svg
          aria-hidden="true"
          viewBox="0 0 600 220"
          preserveAspectRatio="none"
          className="pointer-events-none absolute right-0 bottom-0 w-[64%] h-[82%] text-[#E2ECFB]/45 dark:text-blue-950/20"
        >
          <path
            d="M 160 220 C 260 150, 390 120, 600 0 L 600 220 Z"
            fill="currentColor"
          />
        </svg>

        <div className="relative z-10">
          {breadcrumbSlot && <div className="mb-3 sm:mb-3.5">{breadcrumbSlot}</div>}

          <div
            className={cn(
              'flex flex-col gap-3.5 sm:gap-4',
              headerContent ? 'lg:flex-row lg:items-end lg:justify-between' : 'items-center'
            )}
          >
            {headerContent && <div className="min-w-0">{headerContent}</div>}

            {/* Clean Segmented Class Switcher */}
            <div
              role="tablist"
              aria-label="Select class"
              className="grid grid-cols-4 sm:inline-flex items-center p-1 rounded-full bg-white/95 dark:bg-slate-950 border border-[#E2EAF4] dark:border-slate-800 shadow-[0_1px_2px_rgba(16,38,83,0.03)] w-full lg:w-auto shrink-0 gap-0.5 sm:gap-1"
            >
              {CLASSES.map((cls) => {
                const isActive = activeClass === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleClassClick(cls.id)}
                    className={cn(
                      'relative flex items-center justify-center gap-1.5 px-2 sm:px-4 py-1.5 sm:py-1.5 rounded-full text-[11.5px] sm:text-[12.5px] transition-colors duration-150 cursor-pointer whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25',
                      isActive
                        ? 'bg-[#102653] dark:bg-blue-600 text-white font-semibold'
                        : 'text-[#52627A] hover:text-[#102653] hover:bg-[#F5F8FC] dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800/70 font-medium'
                    )}
                  >
                    {isActive && (
                      <span
                        className="hidden min-[390px]:inline-block w-1.5 h-1.5 rounded-full bg-[#E5B84B] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{cls.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── BALANCED META ROW ── */}
      {subjects.length > 0 && activeClassMeta && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-[3px] h-4 rounded-full bg-[#D4A74A] shrink-0" aria-hidden="true" />
            <h2 className="text-[14.5px] sm:text-[16.5px] font-bold text-[#102653] dark:text-white tracking-[-0.015em]">
              {activeClassMeta.name} Subjects
            </h2>
          </div>

          <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white dark:bg-slate-900 border border-[#E2EAF4] dark:border-slate-800 text-[11.5px] sm:text-[12px] font-medium text-[#475569] dark:text-slate-300 tabular-nums whitespace-nowrap">
            <Layers className="w-3.5 h-3.5 text-[#64748B] dark:text-blue-400 shrink-0 stroke-[1.75]" />
            <span>
              {subjects.length} {subjects.length === 1 ? 'Subject' : 'Subjects'}
            </span>
          </span>
        </div>
      )}

      {/* ── CALM, BALANCED SUBJECT CARDS GRID ── */}
      <div className="w-full">
        {subjects.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 w-full items-stretch">
            {subjects.map((subj) => {
              const SubjectIcon = getSubjectIcon(subj.id);
              const ctaText = subj.chapterCount
                ? `${subj.chapterCount} Chapters`
                : 'View Chapters';

              const cardInner = (
                <div className="group relative w-full h-full overflow-hidden bg-white dark:bg-slate-900 border border-[#E5ECF6] dark:border-slate-800 rounded-[16px] sm:rounded-[18px] p-3 sm:p-4.5 flex flex-col items-center justify-between shadow-[0_1px_2px_rgba(16,38,83,0.03)] hover:shadow-[0_8px_20px_-10px_rgba(16,38,83,0.1)] hover:border-[#C8D7EC] dark:hover:border-slate-700 transition-all duration-200 cursor-pointer">
                  {/* Subtle corner tint */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-10 -right-10 w-32 h-32 rounded-full bg-[#F3F7FE]/70 dark:bg-blue-950/15"
                  />

                  {/* Icon + Title */}
                  <div className="relative z-10 flex flex-col items-center w-full">
                    <div className="w-[48px] h-[48px] sm:w-[62px] sm:h-[62px] rounded-[13px] sm:rounded-[15px] bg-[#F3F7FD] dark:bg-blue-950/40 border border-[#E6EEF9] dark:border-blue-900/40 flex items-center justify-center mt-0.5 sm:mt-1 group-hover:bg-[#EBF2FC] transition-colors duration-200">
                      <SubjectIcon
                        className="w-6 h-6 sm:w-[30px] sm:h-[30px] text-[#1E56C5] dark:text-blue-400"
                        strokeWidth={1.6}
                      />
                    </div>

                    <h3 className="mt-2.5 sm:mt-3.5 text-[14.5px] sm:text-[17px] font-semibold sm:font-bold text-[#102653] dark:text-white tracking-[-0.012em] text-center leading-snug group-hover:text-[#1E56C5] dark:group-hover:text-blue-400 transition-colors">
                      {subj.name}
                    </h3>
                  </div>

                  {/* Restrained Warm Champagne Bar + Flat Muted Gold Arrow */}
                  <div className="relative z-10 mt-3 sm:mt-4 w-full rounded-[10px] sm:rounded-[12px] bg-[#FBF9F2] dark:bg-amber-950/25 border border-[#EFE9D5] dark:border-amber-900/40 group-hover:bg-[#F7F1DF] group-hover:border-[#E5D8B1] dark:group-hover:bg-amber-950/40 p-1 sm:p-1.5 flex items-center justify-between gap-1.5 transition-colors">
                    <span className="flex-1 text-center text-[11.5px] sm:text-[12.5px] font-medium sm:font-semibold text-[#1E335E] dark:text-amber-100 pl-1.5 sm:pl-2.5 truncate">
                      {ctaText}
                    </span>
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-[7px] sm:rounded-[9px] bg-[#F3E2AE] group-hover:bg-[#E7CA78] text-[#102653] flex items-center justify-center shrink-0 transition-colors duration-150">
                      <ArrowRight className="w-3.5 h-3.5 stroke-[1.9] group-hover:translate-x-0.5 transition-transform duration-150" />
                    </span>
                  </div>
                </div>
              );

              if (onSelectSubject) {
                return (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => handleSubjectClick(subj.id)}
                    className="w-full h-full text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 rounded-[16px] sm:rounded-[18px] flex flex-col items-stretch"
                  >
                    {cardInner}
                  </button>
                );
              }

              return (
                <Link
                  key={subj.id}
                  href={
                    linkPattern
                      ? linkPattern(subj.id)
                      : `/study-resources?class=${classNum}&subject=${subj.id}`
                  }
                  className="w-full h-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 rounded-[16px] sm:rounded-[18px] flex flex-col items-stretch"
                >
                  {cardInner}
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-[#E5ECF6] dark:border-slate-800 rounded-[18px] py-9 sm:py-11 px-6 text-center max-w-md mx-auto shadow-[0_1px_2px_rgba(16,38,83,0.03)]">
            <div className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#52627A] dark:text-slate-400 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#D4A74A]" aria-hidden="true" />
              <span>Curriculum in Progress</span>
            </div>
            <h3 className="text-[17px] sm:text-[19px] font-bold text-[#102653] dark:text-white tracking-tight">
              {activeClassMeta?.name} Notes Releasing Soon
            </h3>
            <p className="mt-1.5 text-[12.5px] sm:text-[13px] text-[#52627A] dark:text-slate-400 leading-relaxed">
              Revision notes and NCERT solutions for {activeClassMeta?.name} are currently being prepared by our educators.
            </p>
            <div className="mt-4">
              <button
                type="button"
                onClick={() => handleClassClick('class-9')}
                className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#102653] hover:bg-[#193875] text-white text-[12.5px] font-semibold transition-colors cursor-pointer"
              >
                <span>Explore Class 9 Notes</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.9]" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
