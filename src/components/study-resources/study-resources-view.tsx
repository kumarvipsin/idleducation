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
  'group relative w-full min-h-[54px] sm:min-h-[58px] px-4 sm:px-5 py-3 text-left transition-colors duration-150 flex items-center justify-between gap-3 cursor-pointer';

const NOTES_UNIFIED_SHEET_CLASS =
  'w-full max-w-[760px] rounded-2xl border border-[#EEF2F7] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden';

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
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className={cn(
            'w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-[12px] sm:text-[13px] font-bold tabular-nums shrink-0 transition-colors duration-150',
            highlighted
              ? 'bg-[#155EEF] text-white'
              : 'bg-[#0F244D] dark:bg-slate-100 text-white dark:text-[#0F244D] group-hover:bg-[#155EEF] dark:group-hover:bg-[#155EEF] dark:group-hover:text-white'
          )}
        >
          {number}
        </span>
        <span
          className={cn(
            'min-w-0 flex-1 text-[13.5px] sm:text-[14.5px] font-semibold leading-snug tracking-[-0.01em] transition-colors duration-150',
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
          'inline-flex items-center gap-1 shrink-0 text-[10.5px] sm:text-[11px] font-bold tracking-[0.06em] uppercase transition-colors duration-150 whitespace-nowrap',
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
      className="w-full min-h-[52px] sm:min-h-[54px] px-4 sm:px-5 py-3 bg-white dark:bg-slate-900/40 flex items-center justify-between gap-3 cursor-default select-none"
    >
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
        <span
          aria-hidden="true"
          className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#F1F5F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-400 flex items-center justify-center text-[12px] sm:text-[13px] font-bold tabular-nums shrink-0"
        >
          {number}
        </span>
        <span className="min-w-0 flex-1 text-[13.5px] sm:text-[14.5px] font-medium leading-snug tracking-[-0.01em] text-[#64748B] dark:text-slate-400">
          {label}
        </span>
      </div>
      <span className="shrink-0 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.06em] uppercase text-[#94A3B8] dark:text-slate-500 whitespace-nowrap">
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
    <div className="space-y-3 text-[14.5px] sm:text-[15.5px] font-normal text-[#475569] dark:text-slate-400 leading-[1.7]">
      <p>
        CBSE Notes cover every major chapter from the latest NCERT and CBSE syllabus, breaking complex concepts down into clear, structured explanations. Crafted by IDL&apos;s subject experts, each chapter helps students build strong fundamentals and gain thorough understanding before school and board exams.
      </p>
      <p>
        These chapter-wise notes include crisp definitions, important formulas, labeled diagrams, key points, and worked examples for faster recall and effective revision. Available in both English and Hindi mediums, they make daily study and last-minute exam preparation simple, organized, and stress-free.
      </p>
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
    image: '/images/study-resources/notes-hero-slide-2.png',
    alt: 'Smiling Class 10 boy student in IDL Education navy blue T-shirt holding study books',
    quoteLead: '“Success is built page by page, day by day — ',
    quoteAccent: 'keep your focus sharp and aim for excellence.”',
    ariaTitle: 'Board exam quote with Class 10 boy student',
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
    <div className="relative overflow-hidden rounded-2xl border border-[#1E3B75] bg-[#0F244D]">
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
        'pt-2.5 border-t border-[#F1F5F9] dark:border-slate-800 w-full min-w-0 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className
      )}
    >
      <div className="flex items-center flex-nowrap whitespace-nowrap py-0.5 text-[14px] sm:text-[15.5px]">
        {items.map((item, idx) => (
          <React.Fragment key={item.id}>
            {idx > 0 && (
              <span
                aria-hidden="true"
                className="h-4 w-px bg-[#CBD5E1] dark:bg-slate-700 mx-2.5 sm:mx-4 shrink-0"
              />
            )}
            <button
              type="button"
              disabled={item.disabled}
              aria-disabled={item.disabled || undefined}
              onClick={item.disabled ? undefined : item.onClick}
              aria-pressed={!item.disabled ? item.isActive : undefined}
              className={cn(
                'py-0.5 rounded px-0.5 text-[14px] sm:text-[15.5px] transition-colors whitespace-nowrap shrink-0',
                item.disabled
                  ? 'font-medium text-[#94A3B8] dark:text-slate-600 cursor-not-allowed select-none'
                  : cn(
                      'cursor-pointer',
                      FOCUS_RING,
                      item.isActive
                        ? 'font-semibold text-[#155EEF] dark:text-blue-400 underline underline-offset-[6px] decoration-2 decoration-[#155EEF]'
                        : 'font-medium text-[#64748B] dark:text-slate-400 hover:text-[#0F244D] dark:hover:text-white'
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
    <div className="divide-y divide-[#F4F6FA] dark:divide-slate-800/80">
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
    <div className="px-4 sm:px-5 py-3 sm:py-3.5 bg-[#FCFDFF] dark:bg-slate-800/70 border-b border-[#F1F5F9] dark:border-slate-800 flex items-center gap-2.5">
      <VerticalAccentBar className="w-[3px] h-4 sm:h-5" />
      <Tag
        id={headingId}
        className="text-[15px] sm:text-[17.5px] font-bold text-[#0F244D] dark:text-white tracking-[-0.015em] leading-snug"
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
        <div className="divide-y divide-[#F4F6FA] dark:divide-slate-800/80">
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
          className="w-full min-h-[52px] sm:min-h-[54px] px-4 sm:px-5 py-3 bg-white dark:bg-slate-900/40 flex items-center justify-between gap-3 cursor-default select-none"
        >
          <span className="min-w-0 flex-1 text-[13.5px] sm:text-[14.5px] font-medium leading-snug tracking-[-0.01em] text-[#64748B] dark:text-slate-400">
            {subject.name} chapter-wise notes
          </span>
          <span className="shrink-0 text-[10.5px] sm:text-[11px] font-semibold tracking-[0.06em] uppercase text-[#94A3B8] dark:text-slate-500 whitespace-nowrap">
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
    <div className="min-h-screen bg-white dark:bg-slate-950 text-[#0F244D] dark:text-slate-100 selection:bg-blue-100 selection:text-[#0F244D] pt-4 pb-24 sm:pt-6 sm:pb-20 overflow-x-hidden">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 w-full space-y-4 sm:space-y-5">
        <StudyResourceBreadcrumb
          items={breadcrumbItems}
          lastItemClassName="font-semibold text-[#0F244D] dark:text-white"
        />

        <NotesPromoBanner />

        <main className="w-full min-w-0 divide-y divide-[#F1F5F9] dark:divide-slate-800">
            {!currentClass || (!currentSubject && !isAllSubjectsChapterView) ? (
              <>
                <section
                  aria-labelledby="notes-overview-heading"
                  className="pt-1 pb-5 sm:pb-6 space-y-2.5 min-w-0"
                >
                  <h1
                    id="notes-overview-heading"
                    className="text-[20px] sm:text-[27px] lg:text-[31px] font-bold text-[#0F244D] dark:text-white tracking-[-0.025em] leading-[1.2]"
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

                <div className="pt-5 sm:pt-6">
                  <div className={cn(NOTES_UNIFIED_SHEET_CLASS, 'divide-y divide-[#EEF2F7] dark:divide-slate-800')}>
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
                className="divide-y divide-[#F1F5F9] dark:divide-slate-800"
              >
                <div className="pt-1 pb-5 sm:pb-6 space-y-2.5 min-w-0">
                  <h1
                    id="chapter-notes-heading"
                    className="text-[20px] sm:text-[27px] lg:text-[31px] font-bold text-[#0F244D] dark:text-white tracking-[-0.025em] leading-[1.2]"
                  >
                    {currentSubject
                      ? `CBSE ${currentClass.name} ${currentSubject.name} Notes`
                      : `CBSE ${currentClass.name} Chapter-Wise Notes`}
                  </h1>

                  <p className="text-[14.5px] sm:text-[15.5px] font-normal text-[#475569] dark:text-slate-400 leading-[1.55]">
                    {currentSubject
                      ? `Select any chapter below to read detailed ${activeChapterLanguage === 'hindi' ? 'Hindi' : 'English'} NCERT revision notes and exam summaries.`
                      : `Browse all ${currentClass.name} subjects and chapters below, or select a specific subject tab.`}
                  </p>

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

                <div className="pt-5 sm:pt-6">
                  {isAllSubjectsChapterView ? (
                    <div className={cn(NOTES_UNIFIED_SHEET_CLASS, 'divide-y divide-[#EEF2F7] dark:divide-slate-800')}>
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
              <section aria-labelledby="chapter-notes-placeholder-heading" className="pt-1 space-y-4">
                <h1
                  id="chapter-notes-placeholder-heading"
                  className="text-[21px] sm:text-[25px] font-bold text-[#0F244D] dark:text-white tracking-[-0.02em]"
                >
                  CBSE {currentClass.name} {currentSubject?.name} Notes
                </h1>

                <div className={cn(NOTES_UNIFIED_SHEET_CLASS, 'p-6 text-center space-y-3')}>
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
