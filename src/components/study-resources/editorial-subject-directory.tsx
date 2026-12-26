'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  scrollToEditorialAnchor,
  type EditorialJumpLink,
} from '@/components/study-resources/editorial-directory-chrome';
import { cn } from '@/lib/utils';

export type SubjectDirectoryVariant = 'notes' | 'ncert-solutions';
type NotesLanguage = 'english' | 'hindi';

interface FaqItem {
  q: string;
  a: string;
}

function getIntroLead(variant: SubjectDirectoryVariant, subject: SubjectItem): string {
  const isNcert = variant === 'ncert-solutions';
  switch (subject.id) {
    case 'maths':
      return isNcert
        ? 'provides complete step-by-step exercise answers covering numbers, algebraic concepts, coordinate geometry, and logical proofs. Mathematics connects directly to analytical reasoning, and learners can verify every problem-solving step easily using structured '
        : 'is an essential study guide focused on numbers, algebraic expressions, coordinate geometry, and practical problem-solving. Mathematics connects directly to everyday reasoning and logical patterns, and learners can master every theorem and formula smoothly with structured ';
    case 'science':
      return isNcert
        ? 'brings together textbook exercise explanations across physics, chemistry, and biology into clear, student-friendly steps. By linking scientific laws, chemical equations, and life processes with worked answers, learners study effectively using structured '
        : 'brings together core principles from physics, chemistry, and biology into clear, student-friendly explanations. By connecting laws, chemical reactions, and life processes with real-world examples, students can build strong scientific understanding with structured ';
    case 'english':
      return isNcert
        ? 'helps students master textbook comprehension questions, prose interpretation, poetry analysis, and writing answers clearly. Thoughtfully drafted for confident exam presentation, learners can review every exercise effortlessly with structured '
        : 'helps students explore prose lessons, poetry themes, literary devices, and character analysis with clarity. Thoughtfully summarised for confident exam writing and comprehension, learners can review each chapter effortlessly with structured ';
    case 'social-science':
      return isNcert
        ? 'organises textbook exercise answers across history, geography, civics, and economics in crisp, exam-ready points. Clear analytical explanations help students frame accurate board answers easily using structured '
        : 'organises key timelines from history, geographical concepts, civic institutions, and economic fundamentals in one place. Clear chronological explanations help learners remember important events and arguments easily using structured ';
    case 'political-science':
      return isNcert
        ? 'provides clear textbook exercise answers unpacking global politics, regional centres of power, international organisations, and South Asian affairs. Students can revise analytical answers and exam formats thoroughly using structured '
        : 'unpacks contemporary global politics, regional centres of power, security frameworks, and democratic developments with clear analytical flow. Learners can revise key agreements, events, and concepts effectively with structured ';
    default:
      return isNcert
        ? 'presents every textbook exercise solution in clear, accurate steps crafted for conceptual clarity and strong exam presentation. Learners can prepare thoroughly for school and board assessments using structured '
        : 'presents every syllabus unit in clear, accessible points crafted for steady understanding and fast revision. Learners can prepare thoroughly for school and board assessments using structured ';
  }
}

function getClosingReflection(
  variant: SubjectDirectoryVariant,
  className: string,
  subject: SubjectItem
): string {
  const target = variant === 'ncert-solutions' ? 'NCERT Solutions' : 'Notes';
  switch (subject.id) {
    case 'maths':
      return `Mastering ${className} Mathematics becomes much easier when worked exercise steps, theorems, and formulas are organised clearly in one place alongside daily practice.`;
    case 'political-science':
      return `Preparing ${className} Political Science ${target} effectively involves linking key treaties, institutional frameworks, and balanced analytical arguments.`;
    case 'science':
    case 'physics':
    case 'chemistry':
    case 'biology':
      return `Studying ${subject.name} systematically requires connecting definitions, laws, reactions, and labelled reasoning clearly.`;
    default:
      return `Revising ${className} ${subject.name} becomes far more manageable when textbook answers and core concepts are summarised cleanly.`;
  }
}

function getSubjectFaqs(
  variant: SubjectDirectoryVariant,
  className: string,
  subject: SubjectItem
): FaqItem[] {
  if (variant === 'ncert-solutions') {
    return [
      {
        q: `What are the main benefits of studying ${className} ${subject.name} with NCERT Solutions?`,
        a: `Chapter-wise NCERT Solutions present accurate, step-by-step explanations for every textbook exercise so students can verify methods cleanly, clear doubts independently, and build strong exam writing skills.`,
      },
      {
        q: `How should students use these ${subject.name} solutions for daily study?`,
        a: `Attempt textbook exercises on your own first, then compare your working and reasoning against the IDL Education PDF solutions to spot conceptual gaps early and improve speed.`,
      },
      {
        q: `Do ${className} ${subject.name} NCERT Solutions follow the latest CBSE syllabus?`,
        a: `Yes, all chapter titles and structured exercise solutions at IDL Education are aligned closely with the current ${className} NCERT curriculum.`,
      },
    ];
  }

  if (subject.id === 'maths') {
    return [
      {
        q: `What are the main benefits of revising ${className} Maths with chapter notes?`,
        a: `Chapter-wise notes gather important formulas, geometric theorems, algebraic identities, and solved rules together so students can revise complex chapters quickly without flipping through the entire textbook before exams.`,
      },
      {
        q: 'How should students use these Maths notes for daily study?',
        a: `Start by reading the key concepts and formulas in a chapter summary, verify each step through example problems, and then solve textbook exercises regularly to strengthen speed and accuracy.`,
      },
      {
        q: `Do ${className} Maths notes cover the latest NCERT chapters?`,
        a: `Yes, all chapter titles and structured revision topics at IDL Education are aligned directly with the current ${className} NCERT Mathematics curriculum.`,
      },
    ];
  }

  if (subject.id === 'political-science') {
    return [
      {
        q: `How do ${className} Political Science notes help in board exam preparation?`,
        a: `Each chapter note includes concise explanations, visual mind maps, chronological timelines, comparison tables, and structured practice questions in both English and Hindi mediums for thorough revision.`,
      },
      {
        q: 'Are important dates, treaties, and alliances covered chapter-wise?',
        a: `Yes, major alliances, international organisations, regional centres of power, and key agreements are highlighted clearly in timeline and summary blocks inside every chapter.`,
      },
      {
        q: 'Can students switch between English and Hindi mediums while reading?',
        a: `Yes, published Political Science chapter notes include an instant English and Hindi toggle at the top of the chapter page so students can study in their preferred medium.`,
      },
    ];
  }

  return [
    {
      q: `How are ${className} ${subject.name} notes structured at IDL Education?`,
      a: `Notes are organised chapter by chapter according to the prescribed NCERT syllabus, focusing on core definitions, key principles, structured summaries, and exam-relevant takeaways.`,
    },
    {
      q: `Can these ${subject.name} notes help in quick revision before school or board exams?`,
      a: `Yes, concise chapter summaries make it easy to review all major topics rapidly during tests and final revision without re-reading entire textbook chapters from scratch.`,
    },
    {
      q: `Are ${className} ${subject.name} notes suitable for self-study throughout the year?`,
      a: `Students who maintain a steady study routine as well as learners looking for clear concept reinforcement before finals can both rely on these structured notes to prepare effectively.`,
    },
  ];
}

export function EditorialSubjectDirectory({
  variant,
  classItem,
  subject,
  chapters,
  activeLanguage = 'english',
  onLanguageChange,
  breadcrumbRightAction,
  topNotice,
  isChapterEnabled,
  getChapterHref,
  onSelectChapter,
  onBackToRoot,
  onBackToClass,
}: {
  variant: SubjectDirectoryVariant;
  classItem: ClassItem;
  subject: SubjectItem;
  chapters: ChapterItem[];
  activeLanguage?: NotesLanguage;
  onLanguageChange?: (lang: NotesLanguage) => void;
  breadcrumbRightAction?: React.ReactNode;
  topNotice?: React.ReactNode;
  isChapterEnabled: (chapter: ChapterItem) => boolean;
  getChapterHref?: (chapter: ChapterItem) => string;
  onSelectChapter?: (chapter: ChapterItem) => void;
  onBackToRoot: () => void;
  onBackToClass: () => void;
}) {
  const isNcert = variant === 'ncert-solutions';
  const resourceTypeWord = isNcert ? 'NCERT Solutions' : 'CBSE Notes';
  const lowerResourceWord = isNcert ? 'solutions' : 'notes';

  const faqHeadingLabel = isNcert
    ? `Frequently Asked Questions on NCERT Solutions Class ${classItem.classNumber} ${subject.name}`
    : `Frequently Asked Questions on CBSE ${classItem.name} ${subject.name} Notes`;

  const introLead = getIntroLead(variant, subject);
  const reflectionLead = getClosingReflection(variant, classItem.name, subject);
  const faqs = getSubjectFaqs(variant, classItem.name, subject);

  const jumpLinks: EditorialJumpLink[] = [
    {
      id: 'subject-faq',
      label: faqHeadingLabel,
    },
    {
      id: 'all-class-items',
      label: isNcert ? `All ${classItem.name} Solutions` : `All ${classItem.name} Notes`,
      onClick: onBackToClass,
    },
    {
      id: 'all-classes-root',
      label: isNcert ? 'NCERT Solutions Class 9–12' : 'CBSE Notes Class 9–12',
      onClick: onBackToRoot,
    },
  ];

  const tableHeading = isNcert
    ? `NCERT ${subject.name} Solutions For ${classItem.name}`
    : `CBSE ${subject.name} Notes For ${classItem.name}`;

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: isNcert ? 'NCERT Solutions' : 'Notes',
      onClick: onBackToRoot,
    },
    {
      label: classItem.name,
      onClick: onBackToClass,
    },
    { label: subject.name },
  ];

  const _unusedLang = activeLanguage;
  void _unusedLang;

  const rootRef = useRef<HTMLDivElement>(null);

  // On mobile (< 768px), dock floating WhatsApp and AI widgets beside the footer Follow IDL row
  // so they never overlap chapter titles, text, or FAQs on Notes or NCERT Solutions subject pages.
  const syncFloatingWidgets = useCallback(() => {
    if (typeof window === 'undefined') return;
    const waBtn = document.getElementById('whatsapp-floating-btn');
    const aiBtn = document.getElementById('idl-ai-floating-btn');
    const resetInline = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty('position');
      el.style.removeProperty('top');
      el.style.removeProperty('right');
      el.style.removeProperty('bottom');
    };

    if (window.innerWidth >= 768) {
      resetInline(waBtn);
      resetInline(aiBtn);
      return;
    }

    const footerEl = document.querySelector('footer');
    const socialAnchor = footerEl?.querySelector(
      '[data-footer-social-slot]'
    ) as HTMLElement | null;
    const anchorEl = socialAnchor || footerEl;
    if (!anchorEl) return;

    const r = anchorEl.getBoundingClientRect();
    const targetTop = Math.round(
      window.scrollY + r.bottom - (socialAnchor ? 48 : 88)
    );

    if (waBtn) {
      waBtn.style.position = 'absolute';
      waBtn.style.top = `${targetTop}px`;
      waBtn.style.right = '16px';
      waBtn.style.bottom = 'auto';
    }
    if (aiBtn) {
      aiBtn.style.position = 'absolute';
      aiBtn.style.top = `${targetTop + 10}px`;
      aiBtn.style.right = '74px';
      aiBtn.style.bottom = 'auto';
    }
  }, []);

  useEffect(() => {
    syncFloatingWidgets();
    const rafId = window.requestAnimationFrame(syncFloatingWidgets);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(syncFloatingWidgets)
        : null;
    const footerEl = document.querySelector('footer');
    if (resizeObserver && rootRef.current) resizeObserver.observe(rootRef.current);
    if (resizeObserver && footerEl) resizeObserver.observe(footerEl);

    const mutationObserver = new MutationObserver(syncFloatingWidgets);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener('resize', syncFloatingWidgets);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener('resize', syncFloatingWidgets);
      [
        document.getElementById('whatsapp-floating-btn'),
        document.getElementById('idl-ai-floating-btn'),
      ].forEach((el) => {
        if (!el) return;
        el.style.removeProperty('position');
        el.style.removeProperty('top');
        el.style.removeProperty('right');
        el.style.removeProperty('bottom');
      });
    };
  }, [syncFloatingWidgets]);

  return (
    <div ref={rootRef}>
      <EditorialDirectoryShell
      navAriaLabel={`${resourceTypeWord} subject navigation`}
      jumpLinks={jumpLinks}
      breadcrumbs={breadcrumbs}
      breadcrumbRightAction={breadcrumbRightAction}
    >
      {topNotice}
      {/* ── INTRODUCTORY EDITORIAL PARAGRAPHS ── */}
      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          {isNcert
            ? `NCERT Solutions for ${classItem.name} ${subject.name}`
            : `CBSE ${classItem.name} ${subject.name} Notes`}
        </strong>{' '}
        {introLead}
        <button
          type="button"
          onClick={onBackToRoot}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          {resourceTypeWord}
        </button>{' '}
        provided at IDL Education.
      </p>

      <p className={cn('mt-3.5 sm:mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        Students can access{' '}
        <button
          type="button"
          onClick={() => scrollToEditorialAnchor('subject-chapters-table')}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          {isNcert
            ? `NCERT ${classItem.name} ${subject.name} solutions`
            : `CBSE ${classItem.name} notes`}
        </button>{' '}
        {isNcert ? 'chapter by chapter using the links provided in the table below.' : `for ${subject.name} chapter by chapter using the links provided in the table below.`}
      </p>

      {/* Clean Standalone Language Buttons (Matches PYQ Step 2 — No Box, No Label) */}
      {onLanguageChange && (
        <div
          role="group"
          aria-label={`Select ${resourceTypeWord} language`}
          className="mt-5 flex items-center gap-2"
        >
          {(['english', 'hindi'] as const).map((lang) => {
            const isSelected = activeLanguage === lang;
            return (
              <button
                key={lang}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onLanguageChange(lang)}
                className={cn(
                  isNcert
                    ? 'h-8 min-w-[78px] px-4 rounded-full text-[12.5px] font-[600] whitespace-nowrap transition-colors cursor-pointer flex items-center justify-center border'
                    : 'h-[34px] min-w-[76px] px-3.5 rounded-[7px] text-[13px] leading-none whitespace-nowrap transition-colors duration-150 cursor-pointer inline-flex items-center justify-center border focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/35 focus-visible:ring-offset-1',
                  lang === 'hindi' && 'font-hindi',
                  isSelected
                    ? isNcert
                      ? 'bg-[#123B82] text-white border-[#123B82] shadow-sm'
                      : 'bg-[#0B224D] dark:bg-blue-600 text-white border-[#0B224D] dark:border-blue-500 font-[600] shadow-[0_1px_2px_rgba(11,34,77,0.12)]'
                    : isNcert
                      ? 'bg-white dark:bg-slate-900 text-[#334155] dark:text-slate-200 border-[#DCE6F5] dark:border-slate-700 hover:border-[#123B82] hover:text-[#123B82]'
                      : 'bg-[#F5F8FC] dark:bg-slate-800/80 text-[#1E355E] dark:text-slate-200 border-[#DCE6F5] dark:border-slate-700 font-[500] hover:bg-[#EAF1FB] hover:border-[#BDD0EC] hover:text-[#0B224D]'
                )}
              >
                {lang === 'hindi' ? 'हिन्दी' : 'English'}
              </button>
            );
          })}
        </div>
      )}

      {/* ── CHAPTER-WISE DIRECTORY TABLE ── */}
      <div
        id="subject-chapters-table"
        className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-4 sm:mt-5 mb-6 sm:mb-7 overflow-hidden rounded-[10px] border border-[#E6ECF5] dark:border-slate-800 bg-white dark:bg-slate-900"
      >
        <div className="bg-[#F7F9FC] dark:bg-slate-800/55 border-b border-[#E8EEF6] dark:border-slate-700/70 px-4 sm:px-5 py-3.5 text-left">
          <h1 className="text-[15.5px] sm:text-[16.5px] font-[700] text-[#0B224D] dark:text-white tracking-[-0.005em] leading-[1.35] [text-wrap:wrap]">
            {tableHeading}
          </h1>
        </div>

        {chapters.length > 0 ? (
          <div className="divide-y divide-[#EEF2F8] dark:divide-slate-800/70 bg-white dark:bg-slate-900">
            {chapters.map((chapter, idx) => {
              const chapterNum = Number(chapter.number) || idx + 1;
              const enabled = isChapterEnabled(chapter);
              const href = getChapterHref ? getChapterHref(chapter) : undefined;
              const enabledRowClass =
                'group w-full min-h-[50px] text-left flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.52] text-[#155EEF] dark:text-blue-400 hover:bg-[#F5F8FD] dark:hover:bg-slate-800/60 hover:text-[#0E44B8] focus:outline-none focus-visible:bg-[#F3F7FD] focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-[#155EEF]/30 transition-colors duration-150';

              if (enabled && href) {
                return (
                  <Link
                    key={chapter.id}
                    href={href}
                    className={enabledRowClass}
                  >
                    <span className="min-w-0 flex-1 break-words [text-wrap:wrap]">
                      Chapter {chapterNum} – {chapter.name}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 shrink-0 text-[#7B97C4] group-hover:text-[#155EEF] group-hover:translate-x-0.5 transition-all duration-150"
                      aria-hidden="true"
                    />
                  </Link>
                );
              }

              if (enabled && onSelectChapter) {
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => onSelectChapter(chapter)}
                    className={cn(enabledRowClass, 'cursor-pointer')}
                  >
                    <span className="min-w-0 flex-1 break-words [text-wrap:wrap]">
                      Chapter {chapterNum} – {chapter.name}
                    </span>
                    <ChevronRight
                      className="w-4 h-4 shrink-0 text-[#7B97C4] group-hover:text-[#155EEF] group-hover:translate-x-0.5 transition-all duration-150"
                      aria-hidden="true"
                    />
                  </button>
                );
              }

              return (
                <div
                  key={chapter.id}
                  aria-disabled="true"
                  className="min-h-[50px] flex items-center px-4 sm:px-5 py-3.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.52] text-[#5B6B82] dark:text-slate-400 select-none cursor-default"
                >
                  <span className="min-w-0 flex-1 break-words [text-wrap:wrap]">
                    Chapter {chapterNum} – {chapter.name}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 px-4 sm:px-5 py-5 flex flex-wrap items-center justify-between gap-3">
            <span className="text-[14px] sm:text-[14.5px] font-[500] text-[#475E82] dark:text-slate-300">
              Chapter-wise {lowerResourceWord} for {classItem.name} {subject.name} will be published soon.
            </span>
            <button
              type="button"
              onClick={onBackToClass}
              className={cn('text-[13.5px] font-[500] cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
            >
              Browse other {classItem.name} subjects
            </button>
          </div>
        )}
      </div>

      {/* ── CLOSING OVERVIEW PARAGRAPHS ── */}
      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        {reflectionLead} These CBSE {classItem.name} {lowerResourceWord} are prepared carefully in alignment with the{' '}
        <button
          type="button"
          onClick={onBackToClass}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          CBSE {classItem.name} syllabus
        </button>
        .
      </p>

      <p className={cn('mt-3.5 sm:mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        With an aim to make {isNcert ? 'exercise practice' : 'revision'} clear and approachable, we at{' '}
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          IDL Education
        </strong>{' '}
        provide structured {classItem.name} {subject.name} {lowerResourceWord} to support effective learning and confident exam performance. Prepared by experienced educators for{' '}
        <button
          type="button"
          onClick={onBackToClass}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          CBSE {classItem.name}
        </button>
        , these guides use direct, student-friendly language so learners can grasp essential ideas quickly and prepare before exams.
      </p>

      {/* ── FREQUENTLY ASKED QUESTIONS ── */}
      <section id="subject-faq" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-8 sm:mt-9">
        <h2 className={cn('mb-4 sm:mb-5', EDITORIAL_HEADING_CLASS)}>
          {faqHeadingLabel}
        </h2>

        <div className="space-y-6">
          {faqs.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3 items-start"
            >
              <span className="whitespace-nowrap text-[15px] sm:text-[15.5px] font-[600] leading-[1.5] tabular-nums text-[#475E82] dark:text-slate-400">
                Q{idx + 1}
              </span>
              <div className="min-w-0">
                <h3 className="w-full [text-wrap:wrap] text-[15px] sm:text-[15.5px] font-[600] text-[#0F2952] dark:text-white leading-[1.5] tracking-[0]">
                  {item.q}
                </h3>
                <p className={cn('mt-1.5 w-full', EDITORIAL_PARAGRAPH_CLASS)}>
                  {item.a}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </EditorialDirectoryShell>
    </div>
  );
}
