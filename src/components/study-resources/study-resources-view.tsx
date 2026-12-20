'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams, usePathname } from 'next/navigation';
import Autoplay from 'embla-carousel-autoplay';
import {
  ArrowLeft,
  ChevronRight,
} from 'lucide-react';
import {
  type ClassId,
  type SubjectItem,
  type ChapterItem,
  CLASSES,
  getSubjectsForClass,
  getCatalogSubjectsForClass,
  getChaptersForSubject,
  normalizeClassId,
} from '@/lib/study-resources-data';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import {
  StudyResourceBreadcrumb,
  type StudyResourceBreadcrumbItem,
} from '@/components/study-resources/study-resource-breadcrumb';
import { cn } from '@/lib/utils';

type NotesLanguage = 'english' | 'hindi';
type LanguageFilter = NotesLanguage | null;

const FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-900';

const HERO_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FACC15] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0F244D]';

const LIST_ROW_FOCUS_RING =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#155EEF]';

const NOTES_LIST_ROW_BASE_CLASS =
  'group relative w-full min-h-[56px] sm:min-h-[60px] px-4 sm:px-6 py-3.5 text-left transition-colors duration-150 flex items-center justify-between gap-4 cursor-pointer';

const NOTES_UNIFIED_SHEET_CLASS =
  'w-full rounded-[10px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden';

/**
 * Shared row body for both subject cards and chapter cards on the Notes canvas.
 */
function NotesInteractiveRowCardBody({
  number,
  label,
  highlighted = false,
}: {
  number: number;
  label: string;
  highlighted?: boolean;
}) {
  return (
    <>
      <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className={cn(
            'w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[12.5px] sm:text-[13px] font-bold tabular-nums shrink-0 transition-colors duration-150',
            highlighted
              ? 'bg-[#155EEF] text-white'
              : 'bg-[#0F244D] dark:bg-slate-100 text-white dark:text-[#0F244D] group-hover:bg-[#155EEF] dark:group-hover:bg-[#155EEF] dark:group-hover:text-white'
          )}
        >
          {number}
        </span>
        <span
          className={cn(
            'min-w-0 flex-1 text-[15.5px] sm:text-[17px] font-semibold leading-snug tracking-[-0.01em] transition-colors duration-150',
            highlighted
              ? 'text-[#155EEF] dark:text-blue-300'
              : 'text-[#0F244D] dark:text-slate-100 group-hover:text-[#155EEF] dark:group-hover:text-blue-400'
          )}
        >
          {label}
        </span>
      </div>

      <span
        className={cn(
          'inline-flex items-center gap-1 shrink-0 text-[12px] sm:text-[12.5px] font-bold tracking-[0.04em] uppercase transition-colors duration-150 whitespace-nowrap',
          highlighted
            ? 'text-[#155EEF] dark:text-blue-300'
            : 'text-[#155EEF] dark:text-blue-400 group-hover:text-[#0F244D] dark:group-hover:text-blue-300'
        )}
      >
        <span>READ NOTES</span>
        <ChevronRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
      </span>
    </>
  );
}

function DisabledNotesRow({
  number,
  label,
}: {
  number: number;
  label: string;
}) {
  return (
    <div
      aria-disabled="true"
      className="w-full min-h-[54px] sm:min-h-[58px] px-4 sm:px-6 py-3.5 bg-[#FAFCFF] dark:bg-slate-900/40 flex items-center justify-between gap-4 cursor-default select-none"
    >
      <div className="flex items-center gap-3 sm:gap-3.5 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#E2E8F0]/75 dark:bg-slate-800 text-[#64748B] dark:text-slate-400 flex items-center justify-center text-[12.5px] sm:text-[13px] font-bold tabular-nums shrink-0"
        >
          {number}
        </span>
        <span className="min-w-0 flex-1 text-[15px] sm:text-[16px] font-medium leading-snug tracking-[-0.01em] text-[#64748B] dark:text-slate-400">
          {label}
        </span>
      </div>
      <span className="shrink-0 text-[12px] font-semibold tracking-[0.04em] uppercase text-[#94A3B8] dark:text-slate-500 whitespace-nowrap">
        COMING SOON
      </span>
    </div>
  );
}

function subjectHasAvailableNotes(classId: ClassId, subj: SubjectItem): boolean {
  return (
    subj.hasNotes !== false &&
    getChaptersForSubject(classId, subj.id).length > 0
  );
}

const ALL_CATALOG_SUBJECT_GROUPS = CLASSES.map((cls) => ({
  cls,
  subjects: getCatalogSubjectsForClass(cls.id),
}));

function findSubjectClass(subjectId: string): ClassId | null {
  const normalized = subjectId.trim().toLowerCase();
  for (const cls of CLASSES) {
    if (getSubjectsForClass(cls.id).some((s) => s.id === normalized)) {
      return cls.id;
    }
  }
  return null;
}

function VerticalAccentBar({ className }: { className?: string }) {
  return (
    <span
      className={cn('w-[3px] rounded-full bg-[#155EEF] shrink-0', className)}
      aria-hidden="true"
    />
  );
}

function NotesOverviewDescription() {
  return (
    <div className="max-w-[82ch] space-y-3 text-[15px] sm:text-[16.5px] font-normal text-[#334155] dark:text-slate-300 leading-[1.72]">
      <p>
        CBSE Notes cover every major chapter from the latest NCERT and CBSE syllabus, breaking complex concepts down into clear, structured explanations. Crafted by IDL&apos;s subject experts, each chapter helps students build strong fundamentals and gain thorough understanding before school and board exams.
      </p>
      <p>
        These chapter-wise notes include crisp definitions, important formulas, labeled diagrams, key points, and worked examples for faster recall and effective revision. Available in both English and Hindi mediums, they make daily study and last-minute exam preparation simple, organized, and stress-free.
      </p>
    </div>
  );
}

const SUBJECT_OVERVIEW_FIRST_PARAGRAPH: Record<string, (cls: string) => string> = {
  'political-science': (cls) =>
    `CBSE ${cls} Political Science Notes cover every chapter from the latest NCERT and CBSE syllabus, breaking down contemporary world politics, institutional frameworks, key treaties, and ideological shifts into clear, structured explanations. Crafted by IDL’s subject experts, each chapter helps students build strong analytical clarity and prepare thoroughly for school and board exams.`,
  maths: (cls) =>
    `CBSE ${cls} Maths Notes cover every chapter from the latest NCERT and CBSE syllabus, simplifying core mathematical concepts, theorems, axioms, and problem-solving methods into clear step-by-step explanations. Designed by IDL’s subject experts, each chapter helps students strengthen conceptual accuracy and build speed before school and board exams.`,
  science: (cls) =>
    `CBSE ${cls} Science Notes cover Physics, Chemistry, and Biology chapters from the latest NCERT and CBSE syllabus, turning complex scientific laws, chemical reactions, and biological processes into clear, structured explanations. Prepared by IDL’s subject experts, each chapter helps students master core fundamentals and perform confidently in exams.`,
  physics: (cls) =>
    `CBSE ${cls} Physics Notes cover every unit from the latest NCERT and CBSE syllabus, breaking down laws of motion, fields, optics, electronics, and derivations into clear, structured explanations. Crafted by IDL’s subject experts, each chapter strengthens conceptual intuition and numerical accuracy for board and competitive exams.`,
  chemistry: (cls) =>
    `CBSE ${cls} Chemistry Notes cover Physical, Organic, and Inorganic chapters from the latest NCERT and CBSE syllabus, organizing reaction mechanisms, periodic trends, equations, and numerical concepts into clear explanations. Crafted by IDL’s subject experts, each chapter helps students revise systematically before school and board exams.`,
  biology: (cls) =>
    `CBSE ${cls} Biology Notes cover every unit from the latest NCERT and CBSE syllabus, presenting genetics, physiology, ecology, and cellular mechanisms in clear, structured explanations. Prepared by IDL’s subject experts, each chapter supports deeper conceptual understanding and accurate answer presentation in exams.`,
  accountancy: (cls) =>
    `CBSE ${cls} Accountancy Notes cover every chapter from the latest NCERT and CBSE syllabus, explaining journal entries, financial statements, partnerships, and company accounts in a clear, step-by-step format. Crafted by IDL’s subject experts, each chapter helps students avoid accounting errors and excel in board examinations.`,
  economics: (cls) =>
    `CBSE ${cls} Economics Notes cover every topic from the latest NCERT and CBSE syllabus, simplifying microeconomic theory, macroeconomic aggregates, policy frameworks, and data interpretation into clear explanations. Designed by IDL’s subject experts, each chapter helps students connect theory with real-world examples for top exam scores.`,
  'business-studies': (cls) =>
    `CBSE ${cls} Business Studies Notes cover management principles, business environment, marketing, and financial decisions from the latest NCERT and CBSE syllabus in structured, easy-to-follow explanations. Prepared by IDL’s subject experts, each chapter helps students grasp case-study concepts and write crisp, high-scoring answers.`,
  history: (cls) =>
    `CBSE ${cls} History Notes cover major themes, civilizations, movements, and source-based topics from the latest NCERT and CBSE syllabus in clear, chronological explanations. Crafted by IDL’s subject experts, each chapter helps students connect historical events cleanly and prepare thoroughly for board exams.`,
  geography: (cls) =>
    `CBSE ${cls} Geography Notes cover human and physical geography chapters from the latest NCERT and CBSE syllabus, explaining resources, demographics, landforms, and spatial patterns in clear, structured detail. Prepared by IDL’s subject experts, each chapter builds strong conceptual and map-based exam readiness.`,
  english: (cls) =>
    `CBSE ${cls} English Notes cover prose, poetry, and supplementary chapters from the latest NCERT and CBSE syllabus, presenting clear summaries, themes, character sketches, and poetic devices. Designed by IDL’s subject experts, each chapter helps students write well-structured, expressive answers in school and board exams.`,
  'social-science': (cls) =>
    `CBSE ${cls} Social Studies Notes cover History, Geography, Political Science, and Economics chapters from the latest NCERT and CBSE syllabus in clear, well-organized explanations. Crafted by IDL’s subject experts, each chapter builds strong conceptual clarity across events, maps, civic institutions, and economic ideas.`,
};

const SUBJECT_OVERVIEW_SECOND_PARAGRAPH: Record<string, string> = {
  'political-science':
    'These chapter-wise notes include visual mind maps, chronological timelines, comparison tables, 1/2/4/6-mark practice questions, MCQs, and assertion–reason sets for faster recall. Available in both English and Hindi mediums, they make daily study and last-minute board exam revision simple, organized, and stress-free.',
  maths:
    'These chapter-wise notes include crisp definitions, essential formula sheets, geometric illustrations, key theorems, and worked examples for faster recall and structured practice. They help make daily revision and pre-exam preparation clear, systematic, and stress-free.',
};

function SubjectOverviewDescription({
  classNameLabel,
  subject,
  isAllSubjects,
}: {
  classNameLabel: string;
  subject: SubjectItem | null;
  isAllSubjects: boolean;
}) {
  if (isAllSubjects || !subject) {
    return (
      <div className="max-w-[82ch] space-y-3 text-[15px] sm:text-[16.5px] font-normal text-[#334155] dark:text-slate-300 leading-[1.72]">
        <p>
          CBSE {classNameLabel} Chapter-Wise Notes bring together every subject from the latest NCERT and CBSE syllabus in one organized directory, breaking complex topics into clear, structured explanations crafted by IDL&apos;s subject experts. Students can jump straight into any subject section below to build strong fundamentals and prepare effectively for exams.
        </p>
        <p>
          Each subject module is designed with crisp definitions, key formulas or timelines, labeled diagrams, practice questions, and quick-revision summaries for faster recall. Available across English and Hindi mediums where published, these notes keep daily study and exam preparation focused and stress-free.
        </p>
      </div>
    );
  }

  const firstParaBuilder = SUBJECT_OVERVIEW_FIRST_PARAGRAPH[subject.id];
  const firstParagraph = firstParaBuilder
    ? firstParaBuilder(classNameLabel)
    : `CBSE ${classNameLabel} ${subject.name} Notes cover every chapter from the latest NCERT and CBSE syllabus, breaking complex concepts down into clear, structured explanations. Crafted by IDL’s subject experts, each chapter helps students build strong fundamentals and gain thorough understanding before school and board exams.`;

  const secondParagraph =
    SUBJECT_OVERVIEW_SECOND_PARAGRAPH[subject.id] ||
    `These chapter-wise ${subject.name} notes include crisp definitions, key highlights, structured flowcharts, important examples, and exam-focused revision points for faster recall and effective preparation. Designed for clarity in both daily study and last-minute revision, they make preparing for ${classNameLabel} exams organized and stress-free.`;

  return (
    <div className="max-w-[82ch] space-y-3 text-[15px] sm:text-[16.5px] font-normal text-[#334155] dark:text-slate-300 leading-[1.72]">
      <p>{firstParagraph}</p>
      <p>{secondParagraph}</p>
    </div>
  );
}

interface HeroBannerSlide {
  id: string;
  image: string;
  alt: string;
  quoteLead: string;
  quoteAccent: string;
  ariaTitle: string;
}

const HERO_BANNER_SLIDES: HeroBannerSlide[] = [
  {
    id: 'cbse-notes',
    image: '/images/study-resources/notes-hero-slide-1.png',
    alt: 'Smiling Class 10 girl student in IDL Education navy blue T-shirt holding study books',
    quoteLead: '“Every great result begins with strong concepts — ',
    quoteAccent: 'learn daily, revise smartly, and shine in every exam.”',
    ariaTitle: 'Study quote with Class 10 girl student',
  },
  {
    id: 'idl-courses',
    image: '/images/study-resources/notes-hero-slide-1.png',
    alt: 'Smiling Class 10 girl student in IDL Education navy blue T-shirt holding study books',
    quoteLead: '“Success is built page by page, day by day — ',
    quoteAccent: 'keep your focus sharp and aim for excellence.”',
    ariaTitle: 'Board exam quote with Class 10 girl student',
  },
];

function LuminousNotesHeroBackground() {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {/* Cohesive deep IDL Navy gradient matched to page navy headings & dark surface */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(125deg, #081736 0%, #0C1F45 45%, #0F244D 75%, #14326E 100%)',
        }}
      />
      {/* Subtle royal-blue studio luminosity centered behind right student halo */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 46% 85% at 84% 52%, rgba(21, 94, 239, 0.24) 0%, rgba(21, 94, 239, 0.06) 58%, transparent 82%)',
        }}
      />
      {/* Top edge subtle rim light */}
      <div
        className="absolute top-0 left-0 right-0 h-[1px]"
        style={{
          background:
            'linear-gradient(to right, transparent, rgba(147, 197, 253, 0.35) 50%, transparent)',
        }}
      />
      {/* Crisp bottom horizon hairline */}
      <div
        className="absolute bottom-0 inset-x-0 h-[1px]"
        style={{
          background:
            'linear-gradient(to right, transparent, rgba(191, 219, 254, 0.25) 50%, transparent)',
        }}
      />
    </div>
  );
}

function NotesPromoBanner() {
  const [api, setApi] = useState<CarouselApi>();
  const [activeIndex, setActiveIndex] = useState(0);
  const autoplay = useRef(
    Autoplay({
      delay: 4800,
      stopOnInteraction: false,
      stopOnMouseEnter: true,
    })
  );

  useEffect(() => {
    if (!api) return;
    const handleSelect = () => {
      setActiveIndex(api.selectedScrollSnap());
    };
    handleSelect();
    api.on('select', handleSelect);
    api.on('reInit', handleSelect);
    return () => {
      api.off('select', handleSelect);
      api.off('reInit', handleSelect);
    };
  }, [api]);

  return (
    <div className="relative overflow-hidden rounded-[10px] border border-[#1E3B75] bg-[#0F244D]">
      <Carousel
        setApi={setApi}
        opts={{ loop: true }}
        plugins={[autoplay.current]}
        className="w-full"
      >
        <CarouselContent className="ml-0">
          {HERO_BANNER_SLIDES.map((slide, index) => (
            <CarouselItem key={slide.id} className="pl-0">
              <div className="relative w-full h-[205px] sm:h-[225px] md:h-[235px] lg:h-[245px] overflow-hidden select-none bg-[#0F244D]">
                <LuminousNotesHeroBackground />

                {/* Right: Single proportion-matched Class 10 cartoon student (no circular outline) */}
                <div className="pointer-events-none absolute bottom-0 right-1 sm:right-5 md:right-7 lg:right-10 h-[86%] sm:h-[92%] lg:h-[96%] aspect-square z-[5]">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={index === 0}
                    sizes="(max-width: 640px) 180px, 240px"
                    className="object-contain object-bottom"
                  />
                </div>

                {/* Left: Clean 2-4 line inspirational study quote only */}
                <div className="relative z-10 h-full w-full flex items-center px-4 sm:px-8 lg:px-11 pb-4 sm:pb-3">
                  <div className="w-[57%] sm:w-[63%] max-w-[540px] min-w-0">
                    <blockquote className="pl-3 sm:pl-4 border-l-[3px] border-[#FACC15] text-[13px] min-[390px]:text-[14px] sm:text-[19px] lg:text-[23px] font-semibold tracking-[-0.015em] leading-[1.45] sm:leading-[1.42]">
                      <span className="text-white">{slide.quoteLead}</span>
                      <span className="text-[#FDE047]">{slide.quoteAccent}</span>
                    </blockquote>
                  </div>
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div
        role="tablist"
        aria-label="Banner slides"
        className="absolute bottom-2.5 sm:bottom-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5"
      >
        {HERO_BANNER_SLIDES.map((slide, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Show slide ${index + 1}: ${slide.ariaTitle}`}
              onClick={() => api?.scrollTo(index)}
              className={cn(
                'h-1.5 rounded-full transition-all duration-200 cursor-pointer',
                HERO_FOCUS_RING,
                isActive
                  ? 'w-5 bg-[#FACC15]'
                  : 'w-1.5 bg-white/40 hover:bg-white/75'
              )}
            />
          );
        })}
      </div>
    </div>
  );
}

interface InlineFilterLinkItem {
  id: string;
  label: string;
  isActive: boolean;
  disabled?: boolean;
  onClick: () => void;
}

function InlineLinksFilterBar({
  ariaLabel,
  items,
  className,
}: {
  ariaLabel: string;
  items: InlineFilterLinkItem[];
  className?: string;
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        'pt-3.5 mt-1 border-t border-[#E2E8F0] dark:border-slate-800 w-full min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className
      )}
    >
      <div className="flex items-center flex-nowrap whitespace-nowrap py-0.5 text-[13.5px] sm:text-[14.5px]">
        {items.map((item, idx) => (
          <React.Fragment key={item.id}>
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="h-3.5 w-px bg-[#CBD5E1] dark:bg-slate-700 mx-2 sm:mx-3 shrink-0"
              />
            )}
            <button
              type="button"
              disabled={item.disabled}
              aria-disabled={item.disabled || undefined}
              onClick={item.disabled ? undefined : item.onClick}
              aria-pressed={!item.disabled ? item.isActive : undefined}
              className={cn(
                'rounded-[6px] text-[13.5px] sm:text-[14.5px] transition-colors whitespace-nowrap shrink-0 leading-tight',
                item.disabled
                  ? 'px-1.5 py-1 font-medium text-[#94A3B8] dark:text-slate-600 cursor-not-allowed select-none'
                  : cn(
                      'cursor-pointer',
                      FOCUS_RING,
                      item.isActive
                        ? 'px-2.5 py-1 font-semibold text-[#155EEF] dark:text-blue-300 bg-[#EFF5FF] dark:bg-blue-950/60 border border-[#DBEAFE] dark:border-blue-800'
                        : 'px-1.5 py-1 font-medium text-[#475569] dark:text-slate-300 hover:text-[#0F244D] dark:hover:text-white'
                    )
              )}
            >
              {item.label}
            </button>
          </React.Fragment>
        ))}
      </div>
    </nav>
  );
}

function SubjectWiseLinksBar({
  selectedClass,
  openedSubject,
  openedLanguage,
  subjects,
  onOpenSubject,
  onSelectAllSubjects,
}: {
  selectedClass: ClassId;
  openedSubject: SubjectItem | null;
  openedLanguage: NotesLanguage;
  subjects: SubjectItem[];
  onOpenSubject: (subjectId: string, clsId: ClassId, lang: NotesLanguage) => void;
  onSelectAllSubjects: () => void;
}) {
  const items: InlineFilterLinkItem[] = [
    {
      id: 'all',
      label: 'All',
      isActive: openedSubject === null,
      onClick: onSelectAllSubjects,
    },
    ...subjects.map((subj) => {
      const hasAvailableNotes = subjectHasAvailableNotes(selectedClass, subj);
      return {
        id: subj.id,
        label: subj.name,
        isActive: hasAvailableNotes && openedSubject !== null && subj.id === openedSubject.id,
        disabled: !hasAvailableNotes,
        onClick: () => {
          if (hasAvailableNotes) {
            onOpenSubject(subj.id, selectedClass, openedLanguage);
          }
        },
      };
    }),
  ];

  return (
    <InlineLinksFilterBar
      ariaLabel="Switch Subject"
      items={items}
    />
  );
}

function ClassWiseLinksBar({
  selectedClass,
  onSelectClass,
  onResetFilters,
}: {
  selectedClass: ClassId | null;
  onSelectClass: (cls: ClassId) => void;
  onResetFilters: () => void;
}) {
  const items: InlineFilterLinkItem[] = [
    {
      id: 'all',
      label: 'All',
      isActive: selectedClass === null,
      onClick: onResetFilters,
    },
    ...CLASSES.map((cls) => ({
      id: cls.id,
      label: cls.name,
      isActive: cls.id === selectedClass,
      onClick: () => onSelectClass(cls.id),
    })),
  ];

  return (
    <InlineLinksFilterBar
      ariaLabel="CBSE Class-wise Notes"
      items={items}
    />
  );
}

function SubjectLanguageBlock({
  classId,
  classNameLabel,
  subjects,
  language,
  highlightedSubject,
  onOpenSubject,
}: {
  classId: ClassId;
  classNameLabel: string;
  subjects: SubjectItem[];
  language: NotesLanguage;
  highlightedSubject: string | null;
  onOpenSubject: (subjectId: string, clsId: ClassId, lang: NotesLanguage) => void;
}) {
  return (
    <div className="divide-y divide-[#E2E8F0]/75 dark:divide-slate-800/80">
      {subjects.map((subj, idx) => {
        const subjectNumber = idx + 1;
        const isInteractive = subjectHasAvailableNotes(classId, subj);
        const isHighlighted = isInteractive && highlightedSubject === subj.id;
        const label = `${classNameLabel} ${subj.name} Notes`;

        if (!isInteractive) {
          return (
            <DisabledNotesRow
              key={`${classId}-${language}-${subj.id}`}
              number={subjectNumber}
              label={label}
            />
          );
        }

        return (
          <button
            key={`${classId}-${language}-${subj.id}`}
            type="button"
            data-highlighted={isHighlighted ? 'true' : undefined}
            onClick={() => onOpenSubject(subj.id, classId, language)}
            className={cn(
              NOTES_LIST_ROW_BASE_CLASS,
              LIST_ROW_FOCUS_RING,
              isHighlighted
                ? 'bg-[#F0F6FF] dark:bg-blue-950/50'
                : 'bg-white dark:bg-slate-900 hover:bg-[#F5F9FF] dark:hover:bg-slate-800/70'
            )}
          >
            <NotesInteractiveRowCardBody
              number={subjectNumber}
              label={label}
              highlighted={isHighlighted}
            />
          </button>
        );
      })}
    </div>
  );
}

function ClassSubjectSections({
  classId,
  classNameLabel,
  subjects,
  activeLanguage,
  highlightedSubject,
  onOpenSubject,
  onSwitchToClass,
}: {
  classId: ClassId;
  classNameLabel: string;
  subjects: SubjectItem[];
  activeLanguage: NotesLanguage;
  highlightedSubject: string | null;
  onOpenSubject: (subjectId: string, clsId: ClassId, lang: NotesLanguage) => void;
  onSwitchToClass: (cls: ClassId | null) => void;
}) {
  if (subjects.length === 0) {
    return (
      <div className="px-4 sm:px-5 py-4 sm:py-5 bg-white dark:bg-slate-900/40 space-y-2.5">
        <p className="text-[14px] font-semibold text-[#0F244D] dark:text-white">
          {classNameLabel} Revision Notes Releasing Soon
        </p>
        <p className="text-[13px] text-[#64748B] dark:text-slate-400 leading-relaxed">
          Chapter-wise NCERT revision notes for {classNameLabel} are currently being prepared by IDL Education educators. Explore published notes below:
        </p>
        <div className="flex flex-wrap items-center gap-3.5 pt-0.5">
          <button
            type="button"
            onClick={() => onSwitchToClass('class-9')}
            className="text-[13px] font-semibold text-[#155EEF] hover:text-[#0F244D] transition-colors cursor-pointer"
          >
            CBSE Class 9 Notes &rarr;
          </button>
          <button
            type="button"
            onClick={() => onSwitchToClass('class-12')}
            className="text-[13px] font-semibold text-[#155EEF] hover:text-[#0F244D] transition-colors cursor-pointer"
          >
            CBSE Class 12 Notes &rarr;
          </button>
          <button
            type="button"
            onClick={() => onSwitchToClass(null)}
            className="text-[13px] font-semibold text-[#64748B] hover:text-[#0F244D] transition-colors cursor-pointer"
          >
            All Classes
          </button>
        </div>
      </div>
    );
  }

  return (
    <SubjectLanguageBlock
      classId={classId}
      classNameLabel={classNameLabel}
      subjects={subjects}
      language={activeLanguage}
      highlightedSubject={highlightedSubject}
      onOpenSubject={onOpenSubject}
    />
  );
}

function DirectorySectionHeaderBand({
  title,
  headingId,
  as = 'h2',
}: {
  title: string;
  headingId?: string;
  as?: 'h2' | 'div';
}) {
  const Tag = as;
  return (
    <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#F4F7FC] dark:bg-slate-800/75 border-b border-[#E2E8F0] dark:border-slate-800 flex items-center gap-3">
      <VerticalAccentBar className="w-[3px] h-5 sm:h-6" />
      <Tag
        id={headingId}
        className="text-[18px] sm:text-[21px] lg:text-[22px] font-bold text-[#0F244D] dark:text-white tracking-[-0.015em] leading-snug"
      >
        {title}
      </Tag>
    </div>
  );
}

function SubjectChaptersBlock({
  classId,
  classNameLabel,
  subject,
  chapters,
  activeLanguage,
}: {
  classId: ClassId;
  classNameLabel: string;
  subject: SubjectItem;
  chapters: ChapterItem[];
  activeLanguage: NotesLanguage;
}) {
  const showChapterRows = subject.hasNotes !== false && chapters.length > 0;

  return (
    <div>
      <DirectorySectionHeaderBand
        title={`CBSE ${classNameLabel} ${subject.name} Chapter-Wise Notes`}
      />
      {showChapterRows ? (
        <div className="divide-y divide-[#E2E8F0]/75 dark:divide-slate-800/80">
          {chapters.map((chapter, idx) => {
            const chapterNum = Number(chapter.number) || idx + 1;
            const isChapterEnabled = chapter.hasNotes !== false;

            if (!isChapterEnabled) {
              return (
                <DisabledNotesRow
                  key={chapter.id}
                  number={chapterNum}
                  label={chapter.name}
                />
              );
            }

            const chapterHref = `/study-resources/${classId}/${subject.id}/${chapter.slug}?lang=${activeLanguage}`;
            return (
              <Link
                key={chapter.id}
                href={chapterHref}
                className={cn(
                  NOTES_LIST_ROW_BASE_CLASS,
                  LIST_ROW_FOCUS_RING,
                  'bg-white dark:bg-slate-900 hover:bg-[#F5F9FF] dark:hover:bg-slate-800/70'
                )}
              >
                <NotesInteractiveRowCardBody
                  number={chapterNum}
                  label={chapter.name}
                />
              </Link>
            );
          })}
        </div>
      ) : (
        <div
          aria-disabled="true"
          className="w-full min-h-[54px] sm:min-h-[58px] px-4 sm:px-6 py-3.5 bg-[#FAFCFF] dark:bg-slate-900/40 flex items-center justify-between gap-4 cursor-default select-none"
        >
          <span className="min-w-0 flex-1 text-[15px] sm:text-[16px] font-medium leading-snug tracking-[-0.01em] text-[#64748B] dark:text-slate-400">
            {subject.name} chapter-wise notes
          </span>
          <span className="shrink-0 text-[12px] font-semibold tracking-[0.04em] uppercase text-[#94A3B8] dark:text-slate-500 whitespace-nowrap">
            COMING SOON
          </span>
        </div>
      )}
    </div>
  );
}

function ClassDirectorySection({
  headingId,
  classId,
  classNameLabel,
  subjects,
  activeLanguage,
  highlightedSubject,
  onOpenSubject,
  onSwitchToClass,
}: {
  headingId: string;
  classId: ClassId;
  classNameLabel: string;
  subjects: SubjectItem[];
  activeLanguage: NotesLanguage;
  highlightedSubject: string | null;
  onOpenSubject: (subjectId: string, clsId: ClassId, lang: NotesLanguage) => void;
  onSwitchToClass: (cls: ClassId | null) => void;
}) {
  return (
    <section aria-labelledby={headingId}>
      <DirectorySectionHeaderBand
        headingId={headingId}
        title={`CBSE ${classNameLabel} Subject-Wise Notes`}
      />

      <ClassSubjectSections
        classId={classId}
        classNameLabel={classNameLabel}
        subjects={subjects}
        activeLanguage={activeLanguage}
        highlightedSubject={highlightedSubject}
        onOpenSubject={onOpenSubject}
        onSwitchToClass={onSwitchToClass}
      />
    </section>
  );
}

export function StudyResourcesView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedClass, setSelectedClass] = useState<ClassId | null>(() => {
    const fromClass = normalizeClassId(searchParams.get('class'));
    if (fromClass) return fromClass;
    const subjParam = searchParams.get('subject') || searchParams.get('highlight');
    return subjParam ? findSubjectClass(subjParam) : null;
  });

  const [highlightedSubject, setHighlightedSubject] = useState<string | null>(() => {
    const h = searchParams.get('highlight');
    return h ? h.trim().toLowerCase() : null;
  });

  const [openedSubjectId, setOpenedSubjectId] = useState<string | null>(() => {
    const subjectFromUrl = searchParams.get('subject');
    if (!subjectFromUrl) return null;
    const normalizedSubj = subjectFromUrl.trim().toLowerCase();
    const fromClass =
      normalizeClassId(searchParams.get('class')) ||
      (normalizedSubj !== 'all' ? findSubjectClass(normalizedSubj) : null);
    if (!fromClass) return null;
    if (normalizedSubj === 'all') return 'all';
    const validSubj = getSubjectsForClass(fromClass).find(
      (s) => s.id === normalizedSubj
    );
    return validSubj ? validSubj.id : null;
  });

  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>(() => {
    const l = searchParams.get('lang')?.toLowerCase();
    if (l === 'english' || l === 'hindi') return l;
    return null;
  });

  useEffect(() => {
    const subjectFromUrl = searchParams.get('subject');
    const normalizedSubj = subjectFromUrl?.trim().toLowerCase() || null;
    const highlightFromUrl = searchParams.get('highlight')?.trim().toLowerCase() || null;
    const resolvedClass =
      normalizeClassId(searchParams.get('class')) ||
      (normalizedSubj && normalizedSubj !== 'all' ? findSubjectClass(normalizedSubj) : null) ||
      (highlightFromUrl ? findSubjectClass(highlightFromUrl) : null);

    const langParam = searchParams.get('lang')?.toLowerCase();
    const nextLang: LanguageFilter =
      langParam === 'english' || langParam === 'hindi' ? langParam : null;

    setSelectedClass(resolvedClass);
    setLanguageFilter(nextLang);
    setHighlightedSubject(highlightFromUrl);

    if (resolvedClass && normalizedSubj === 'all') {
      setOpenedSubjectId('all');
    } else if (resolvedClass && normalizedSubj) {
      const validSubj = getSubjectsForClass(resolvedClass).find(
        (s) => s.id === normalizedSubj
      );
      setOpenedSubjectId(validSubj ? validSubj.id : null);
    } else {
      setOpenedSubjectId(null);
    }
  }, [searchParams]);

  const updateUrl = useCallback(
    (
      cls: ClassId | null,
      subj: string | null,
      lang: LanguageFilter,
      highlight: string | null
    ) => {
      const params = new URLSearchParams();
      if (cls) {
        params.set('class', cls.replace('class-', ''));
      }
      if (subj) {
        params.set('subject', subj);
      }
      if (highlight && !subj) {
        params.set('highlight', highlight);
      }
      if (lang) {
        params.set('lang', lang);
      }
      const query = params.toString();
      const newUrl = query ? `${pathname}?${query}` : pathname;
      window.history.pushState(null, '', newUrl);
    },
    [pathname]
  );

  const handleSelectClass = (classId: ClassId | null) => {
    setSelectedClass(classId);
    setOpenedSubjectId(null);
    const keepHighlight =
      classId && highlightedSubject
        ? getSubjectsForClass(classId).some((s) => s.id === highlightedSubject)
          ? highlightedSubject
          : null
        : highlightedSubject;
    setHighlightedSubject(keepHighlight);
    updateUrl(classId, null, languageFilter, keepHighlight);
  };

  const handleOpenSubject = (
    subjectId: string,
    clsId: ClassId,
    lang: NotesLanguage
  ) => {
    const isSameSubject = openedSubjectId === subjectId && selectedClass === clsId;
    setSelectedClass(clsId);
    setOpenedSubjectId(subjectId);
    setHighlightedSubject(subjectId);
    setLanguageFilter(lang);
    updateUrl(clsId, subjectId, lang, null);
    if (!isSameSubject) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleResetFilters = () => {
    setSelectedClass(null);
    setOpenedSubjectId(null);
    setHighlightedSubject(null);
    setLanguageFilter(null);
    updateUrl(null, null, null, null);
  };

  const handleShowAllSubjects = () => {
    if (!selectedClass) return;
    setOpenedSubjectId('all');
    setHighlightedSubject(null);
    updateUrl(selectedClass, 'all', languageFilter, null);
  };

  const handleResetToClass = () => {
    setOpenedSubjectId(null);
    updateUrl(selectedClass, null, languageFilter, highlightedSubject);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentClass = selectedClass
    ? CLASSES.find((c) => c.id === selectedClass) || null
    : null;
  const subjectsForActiveClass = selectedClass
    ? getSubjectsForClass(selectedClass)
    : [];
  const catalogSubjectsForActiveClass = selectedClass
    ? getCatalogSubjectsForClass(selectedClass)
    : [];
  const isAllSubjectsChapterView = Boolean(currentClass && openedSubjectId === 'all');
  const currentSubject =
    selectedClass && openedSubjectId && openedSubjectId !== 'all'
      ? subjectsForActiveClass.find((s) => s.id === openedSubjectId) || null
      : null;
  const activeChapterLanguage: NotesLanguage =
    languageFilter === 'hindi' ? 'hindi' : 'english';
  const currentChapters: ChapterItem[] =
    currentClass && currentSubject
      ? getChaptersForSubject(currentClass.id, currentSubject.id)
      : [];

  const breadcrumbItems: StudyResourceBreadcrumbItem[] = [
    { label: 'Notes', onClick: currentClass ? handleResetFilters : undefined },
  ];
  if (currentClass) {
    breadcrumbItems.push({
      label: currentClass.name,
      onClick: currentSubject || isAllSubjectsChapterView ? handleResetToClass : undefined,
    });
  }
  if (isAllSubjectsChapterView) {
    breadcrumbItems.push({ label: 'All Subjects' });
  } else if (currentSubject) {
    breadcrumbItems.push({ label: currentSubject.name });
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F244D] dark:text-slate-100 selection:bg-blue-100 selection:text-[#0F244D] pt-4 pb-24 sm:pt-6 sm:pb-20 overflow-x-hidden">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-5 sm:space-y-6">
        <StudyResourceBreadcrumb
          items={breadcrumbItems}
          lastItemClassName="font-semibold text-[#0F244D] dark:text-white"
        />

        <NotesPromoBanner />

        <main className="w-full min-w-0">
            {!currentClass || (!currentSubject && !isAllSubjectsChapterView) ? (
              <>
                <section
                  aria-labelledby="notes-overview-heading"
                  className="pt-1 pb-5 sm:pb-6 space-y-3 min-w-0"
                >
                  <h1
                    id="notes-overview-heading"
                    className="text-[25px] sm:text-[31px] lg:text-[34px] font-bold text-[#0F244D] dark:text-white tracking-[-0.025em] leading-[1.2]"
                  >
                    {currentClass
                      ? `CBSE Notes \u2013 Class ${currentClass.classNumber}th`
                      : 'CBSE Notes \u2013 Class 6th\u201312th'}
                  </h1>

                  <NotesOverviewDescription />

                  <ClassWiseLinksBar
                    selectedClass={selectedClass}
                    onSelectClass={handleSelectClass}
                    onResetFilters={handleResetFilters}
                  />
                </section>

                <div className="pt-2 sm:pt-3">
                  <div className={cn(NOTES_UNIFIED_SHEET_CLASS, 'divide-y divide-[#E2E8F0] dark:divide-slate-800')}>
                    {!currentClass ? (
                      ALL_CATALOG_SUBJECT_GROUPS.map(({ cls, subjects }) => (
                        <ClassDirectorySection
                          key={cls.id}
                          headingId={`notes-group-${cls.id}`}
                          classId={cls.id}
                          classNameLabel={cls.name}
                          subjects={subjects}
                          activeLanguage={activeChapterLanguage}
                          highlightedSubject={highlightedSubject}
                          onOpenSubject={handleOpenSubject}
                          onSwitchToClass={handleSelectClass}
                        />
                      ))
                    ) : (
                      <ClassDirectorySection
                        headingId="subject-wise-notes-heading"
                        classId={currentClass.id}
                        classNameLabel={currentClass.name}
                        subjects={catalogSubjectsForActiveClass}
                        activeLanguage={activeChapterLanguage}
                        highlightedSubject={highlightedSubject}
                        onOpenSubject={handleOpenSubject}
                        onSwitchToClass={handleSelectClass}
                      />
                    )}
                  </div>
                </div>
              </>
            ) : isAllSubjectsChapterView || currentChapters.length > 0 ? (
              <section
                aria-labelledby="chapter-notes-heading"
              >
                <div className="pt-1 pb-5 sm:pb-6 space-y-3 min-w-0">
                  <h1
                    id="chapter-notes-heading"
                    className="text-[25px] sm:text-[31px] lg:text-[34px] font-bold text-[#0F244D] dark:text-white tracking-[-0.025em] leading-[1.2]"
                  >
                    {currentSubject
                      ? `CBSE ${currentClass.name} ${currentSubject.name} Notes`
                      : `CBSE ${currentClass.name} Chapter-Wise Notes`}
                  </h1>

                  <SubjectOverviewDescription
                    classNameLabel={currentClass.name}
                    subject={currentSubject}
                    isAllSubjects={isAllSubjectsChapterView}
                  />

                  {catalogSubjectsForActiveClass.length > 0 && (
                    <SubjectWiseLinksBar
                      selectedClass={currentClass.id}
                      openedSubject={currentSubject}
                      openedLanguage={activeChapterLanguage}
                      subjects={catalogSubjectsForActiveClass}
                      onOpenSubject={handleOpenSubject}
                      onSelectAllSubjects={handleShowAllSubjects}
                    />
                  )}
                </div>

                <div className="pt-2 sm:pt-3">
                  {isAllSubjectsChapterView ? (
                    <div className={cn(NOTES_UNIFIED_SHEET_CLASS, 'divide-y divide-[#E2E8F0] dark:divide-slate-800')}>
                      {catalogSubjectsForActiveClass.map((subj) => (
                        <SubjectChaptersBlock
                          key={subj.id}
                          classId={currentClass.id}
                          classNameLabel={currentClass.name}
                          subject={subj}
                          chapters={getChaptersForSubject(currentClass.id, subj.id)}
                          activeLanguage={activeChapterLanguage}
                        />
                      ))}
                    </div>
                  ) : currentSubject ? (
                    <div className={NOTES_UNIFIED_SHEET_CLASS}>
                      <SubjectChaptersBlock
                        classId={currentClass.id}
                        classNameLabel={currentClass.name}
                        subject={currentSubject}
                        chapters={currentChapters}
                        activeLanguage={activeChapterLanguage}
                      />
                    </div>
                  ) : null}
                </div>
              </section>
            ) : (
              <section aria-labelledby="chapter-notes-placeholder-heading" className="pt-1 space-y-5">
                <h1
                  id="chapter-notes-placeholder-heading"
                  className="text-[25px] sm:text-[31px] lg:text-[34px] font-bold text-[#0F244D] dark:text-white tracking-[-0.025em] leading-[1.2]"
                >
                  CBSE {currentClass.name} {currentSubject?.name} Notes
                </h1>

                <div className={cn(NOTES_UNIFIED_SHEET_CLASS, 'p-6 sm:p-8 text-center space-y-3')}>
                  <p className="text-[14px] font-semibold text-[#0F244D] dark:text-white">
                    Chapter-wise notes for {currentSubject?.name} will be added shortly.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetToClass}
                    className={cn(
                      'inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#0F244D] hover:bg-[#193875] text-white text-[12.5px] font-semibold cursor-pointer transition-colors',
                      FOCUS_RING
                    )}
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Back to {currentClass.name} Subjects</span>
                  </button>
                </div>
              </section>
            )}
          </main>
        </div>
      </div>
    );
  }
