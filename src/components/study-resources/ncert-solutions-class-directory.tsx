'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useSearchParams, usePathname } from 'next/navigation';
import {
  CLASSES,
  type ClassId,
  type ChapterItem,
  getCatalogSubjectsForClass,
  getChaptersForSubject,
  normalizeClassId,
} from '@/lib/study-resources-data';
import {
  getNcertChapterSolutionDoc,
  hasNcertSolutionsForChapter,
} from '@/lib/ncert-solutions-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  TealEditorialGraphicBanner,
  buildClassDirectoryGroups,
} from '@/components/study-resources/editorial-directory-chrome';
import { EditorialSubjectDirectory } from '@/components/study-resources/editorial-subject-directory';
import { NcertSolutionsChapterPdfView } from '@/components/study-resources/ncert-solutions-chapter-pdf-view';
import { cn } from '@/lib/utils';

const NCERT_DIRECTORY_GROUPS = buildClassDirectoryGroups('NCERT Solutions');

const JUMP_LINKS = [
  {
    id: 'ncert-solutions-links',
    label: 'NCERT Solutions for Class 9 to 12',
  },
  {
    id: 'importance-of-ncert-solutions',
    label: 'Importance of NCERT Solutions',
  },
  {
    id: 'faq-ncert-solutions',
    label: 'Frequently Asked Questions on NCERT Solutions',
  },
] as const;

const IMPORTANCE_POINTS = [
  'NCERT Solutions provide accurate, step-by-step answers for every in-text and chapter-end textbook exercise.',
  'Structured in line with CBSE marking schemes, they teach students clear answer presentation, formulas, and logical steps.',
  'Detailed worked explanations make it easier to identify gaps and strengthen conceptual fundamentals during self-study.',
  'Before annual and board examinations, learners can revise complex numericals, proofs, and analytical questions efficiently.',
  'Every subject module covers the NCERT curriculum completely so students practise relevant question formats with confidence.',
] as const;

function resolveSubjectFromParams(
  cls: ClassId | null,
  rawSubject: string | null
): string | null {
  if (!cls || !rawSubject) return null;
  const clean = rawSubject.trim().toLowerCase();
  const valid = getCatalogSubjectsForClass(cls).find((s) => s.id === clean);
  return valid ? valid.id : null;
}

function resolveChapterFromParams(
  cls: ClassId | null,
  subjId: string | null,
  rawChapter: string | null
): ChapterItem | null {
  if (!cls || !subjId || !rawChapter) return null;
  const clean = rawChapter.trim().toLowerCase();
  const chapters = getChaptersForSubject(cls, subjId);
  return (
    chapters.find(
      (c) =>
        c.slug.toLowerCase() === clean ||
        c.id.toLowerCase() === clean ||
        String(Number(c.number)) === clean ||
        c.number.toLowerCase() === clean
    ) || null
  );
}

export function NcertSolutionsClassDirectory() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedClassId, setSelectedClassId] = useState<ClassId | null>(() =>
    normalizeClassId(searchParams.get('class'))
  );
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(() =>
    resolveSubjectFromParams(
      normalizeClassId(searchParams.get('class')),
      searchParams.get('subject')
    )
  );
  const [selectedChapterParam, setSelectedChapterParam] = useState<string | null>(
    () => searchParams.get('chapter')
  );
  const [selectedLanguage, setSelectedLanguage] = useState<'english' | 'hindi'>(() =>
    searchParams.get('lang')?.toLowerCase() === 'hindi' ? 'hindi' : 'english'
  );

  useEffect(() => {
    const cls = normalizeClassId(searchParams.get('class'));
    const subj = resolveSubjectFromParams(cls, searchParams.get('subject'));
    const ch = searchParams.get('chapter');
    const langParam = searchParams.get('lang')?.toLowerCase();
    setSelectedClassId(cls);
    setSelectedSubjectId(subj);
    setSelectedChapterParam(ch);
    setSelectedLanguage(langParam === 'hindi' ? 'hindi' : 'english');
  }, [searchParams]);

  const updateUrl = useCallback(
    (
      cls: ClassId | null,
      subj: string | null,
      chapterSlug: string | null,
      lang: 'english' | 'hindi' = 'english'
    ) => {
      const params = new URLSearchParams();
      if (cls) params.set('class', cls.replace('class-', ''));
      if (cls && subj) params.set('subject', subj);
      if (cls && subj && chapterSlug) params.set('chapter', chapterSlug);
      if (cls && subj && lang === 'hindi') params.set('lang', 'hindi');
      const query = params.toString();
      const nextUrl = query ? `${pathname}?${query}` : pathname;
      window.history.pushState(null, '', nextUrl);
    },
    [pathname]
  );

  const handleLanguageChange = useCallback(
    (nextLang: 'english' | 'hindi') => {
      setSelectedLanguage(nextLang);
      updateUrl(selectedClassId, selectedSubjectId, selectedChapterParam, nextLang);
    },
    [selectedClassId, selectedSubjectId, selectedChapterParam, updateUrl]
  );

  const handleResetAll = useCallback(() => {
    setSelectedClassId(null);
    setSelectedSubjectId(null);
    setSelectedChapterParam(null);
    updateUrl(null, null, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [updateUrl]);

  const handleBackToClass = useCallback(() => {
    setSelectedSubjectId(null);
    setSelectedChapterParam(null);
    updateUrl(selectedClassId, null, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedClassId, updateUrl]);

  const handleOpenSubject = useCallback(
    (subjectId: string, classId: ClassId) => {
      setSelectedClassId(classId);
      setSelectedSubjectId(subjectId);
      setSelectedChapterParam(null);
      updateUrl(classId, subjectId, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateUrl]
  );

  const handleOpenChapter = useCallback(
    (chapter: ChapterItem) => {
      if (!selectedClassId || !selectedSubjectId) return;
      setSelectedChapterParam(chapter.slug);
      updateUrl(selectedClassId, selectedSubjectId, chapter.slug);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [selectedClassId, selectedSubjectId, updateUrl]
  );

  const handleBackToSubjectChapters = useCallback(() => {
    setSelectedChapterParam(null);
    updateUrl(selectedClassId, selectedSubjectId, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedClassId, selectedSubjectId, updateUrl]);

  const activeClassObj = selectedClassId
    ? CLASSES.find((c) => c.id === selectedClassId) || null
    : null;

  const activeSubjectObj =
    selectedClassId && selectedSubjectId
      ? getCatalogSubjectsForClass(selectedClassId).find(
          (s) => s.id === selectedSubjectId
        ) || null
      : null;

  const subjectChapters =
    activeClassObj && activeSubjectObj
      ? getChaptersForSubject(activeClassObj.id, activeSubjectObj.id)
      : [];

  const activeChapterObj = resolveChapterFromParams(
    activeClassObj?.id || null,
    activeSubjectObj?.id || null,
    selectedChapterParam
  );

  const activeSolutionDoc =
    activeClassObj && activeSubjectObj && activeChapterObj
      ? getNcertChapterSolutionDoc(
          activeClassObj.id,
          activeSubjectObj.id,
          activeChapterObj.slug
        )
      : null;

  // Step 3: Chapter PDF Solutions Page
  if (activeClassObj && activeSubjectObj && activeChapterObj && activeSolutionDoc) {
    return (
      <NcertSolutionsChapterPdfView
        classItem={activeClassObj}
        subject={activeSubjectObj}
        chapter={activeChapterObj}
        solutionDoc={activeSolutionDoc}
        onBackToAllSolutions={handleResetAll}
        onBackToClass={handleBackToClass}
        onBackToSubjectChapters={handleBackToSubjectChapters}
      />
    );
  }

  // Step 2: Subject Chapter Name Directory Page (Matching Notes & PYQ Step 2)
  if (activeClassObj && activeSubjectObj) {
    return (
      <EditorialSubjectDirectory
        variant="ncert-solutions"
        classItem={activeClassObj}
        subject={activeSubjectObj}
        chapters={subjectChapters}
        activeLanguage={selectedLanguage}
        onLanguageChange={handleLanguageChange}
        isChapterEnabled={(chapter) =>
          selectedLanguage === 'english' &&
          hasNcertSolutionsForChapter(activeClassObj.id, activeSubjectObj.id, chapter.slug)
        }
        onSelectChapter={handleOpenChapter}
        onBackToRoot={handleResetAll}
        onBackToClass={handleBackToClass}
      />
    );
  }

  // Step 1: Class 9–12 Subject Directory Page
  const visibleGroups = selectedClassId
    ? NCERT_DIRECTORY_GROUPS.filter((g) => g.classId === selectedClassId)
    : NCERT_DIRECTORY_GROUPS;

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: 'NCERT Solutions',
      onClick: activeClassObj ? handleResetAll : undefined,
    },
    ...(activeClassObj ? [{ label: activeClassObj.name }] : []),
  ];

  return (
    <EditorialDirectoryShell
      navAriaLabel="NCERT Solutions sections"
      jumpLinks={JUMP_LINKS}
      breadcrumbs={breadcrumbs}
    >
      {/* Intro Paragraph 1 */}
      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          NCERT Solutions
        </strong>{' '}
        play a foundational role in strengthening daily textbook practice and exam readiness. While solving chapter exercises, students regularly rely on clear step-by-step explanations to verify formulas, methods, and reasoning. Organised systematically chapter by chapter, these solutions work seamlessly alongside{' '}
        <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
          CBSE Notes
        </Link>{' '}
        so learners can grasp concepts thoroughly and write accurate answers.
      </p>

      {/* Distinct Navy & Royal-Blue NCERT SOLUTIONS Hero Artwork with IDL Education Logo */}
      <TealEditorialGraphicBanner
        variant="solutions"
        primaryTitle="NCERT"
        badgeTitle="SOLUTIONS"
        ariaLabel="IDL Education NCERT Solutions visual banner"
        primaryTitleClassName="text-[36px] sm:text-[50px]"
        badgeTitleClassName="text-[13px] sm:text-[18px] tracking-[0.04em] px-3.5 sm:px-5"
      />

      {/* Intro Paragraph 2 */}
      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        Studying from structured NCERT Solutions enables students to prepare in a calm and systematic manner. Clear chapter-wise solutions save valuable practice time because learners can resolve doubts and verify exercise steps without confusion. Each explanation breaks problems down logically, while key summaries and formulas remain simple to review through{' '}
        <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
          Revision Notes
        </Link>{' '}
        for complete textbook mastery.
      </p>

      {/* Intro Paragraph 3 */}
      <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        Consistent problem practice paired with conceptual clarity makes a decisive difference in annual and board examinations. Building a disciplined routine, solving textbook questions independently first, and reviewing solution steps carefully builds lasting accuracy. To support learners across senior school stages, IDL Education provides organised chapter-wise NCERT Solutions for Classes 9, 10, 11 and 12—helping turn steady effort into strong exam results.
      </p>

      {/* ── MAIN CLASS DIRECTORY SECTION ── */}
      <section id="ncert-solutions-links" className="scroll-mt-36 mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className={EDITORIAL_HEADING_CLASS}>
            {activeClassObj
              ? `NCERT Solutions for ${activeClassObj.name}`
              : 'NCERT Solutions for Class 9 to 12'}
          </h1>

          {activeClassObj && (
            <button
              type="button"
              onClick={handleResetAll}
              className={cn('text-[13.5px] font-[500] cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
            >
              View all Classes 9–12
            </button>
          )}
        </div>

        <p className={cn('mt-2.5', EDITORIAL_PARAGRAPH_CLASS)}>
          Following prescribed NCERT textbooks across CBSE schools keeps students aligned with core board competencies and{' '}
          <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
            CBSE Notes
          </Link>
          . Browse the class-wise and stream-wise NCERT Solutions links for Classes 9 to 12 below.
        </p>

        {/* Class 9 -> Class 12 Bulleted Lists (with Science, Commerce & Humanities in Classes 11–12) */}
        <div className="mt-5 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.classId}>
              <h2 className="text-[16px] sm:text-[17px] font-[700] text-[#0B224D] dark:text-white leading-[1.4] tracking-[0] mb-2">
                {group.heading}
              </h2>
              <ul className="list-disc pl-7 space-y-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.64] marker:text-[#0B224D] dark:marker:text-slate-400">
                {group.links.map((item) => (
                  <li key={`${group.classId}-${item.label}`}>
                    <button
                      type="button"
                      onClick={() => handleOpenSubject(item.subjectId, group.classId)}
                      className={cn(
                        'text-left font-[500] cursor-pointer',
                        EDITORIAL_LINK_ACCENT_CLASS
                      )}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Post-list transition paragraph */}
        <p className={cn('mt-5', EDITORIAL_PARAGRAPH_CLASS)}>
          Having reliable textbook solutions organised by class and subject helps students double-check derivations, textbook exercises, and long-answer formats quickly in one place—saving precious time right before exams.
        </p>
      </section>

      {/* ── IMPORTANCE OF NCERT SOLUTIONS ── */}
      <section id="importance-of-ncert-solutions" className="scroll-mt-36 mt-7">
        <h2 className={cn('mb-3', EDITORIAL_HEADING_CLASS)}>
          Importance of NCERT Solutions
        </h2>

        <ol className="list-decimal pl-6 space-y-2 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
          {IMPORTANCE_POINTS.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ol>

        <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
          Regularly practising with structured NCERT Solutions alongside classroom study and self-assessment tests builds lasting conceptual clarity and exam confidence. With{' '}
          <strong className="font-[700] text-[#0B224D] dark:text-white">
            IDL Education
          </strong>
          , learners can strengthen daily preparation, verify textbook solutions systematically, and stay exam-ready across every subject.
        </p>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ── */}
      <section id="faq-ncert-solutions" className="scroll-mt-36 mt-7">
        <h2 className={cn('mb-4', EDITORIAL_HEADING_CLASS)}>
          Frequently Asked Questions on NCERT Solutions
        </h2>

        <div className="space-y-5">
          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
              Q1
            </span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                Where can I find class-wise NCERT Solutions?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Students can access class-wise NCERT Solutions for Classes 9 to 12 directly by choosing any subject link listed above. Coverage includes Maths, Science, English and Social Studies in Classes 9 and 10, and Science, Commerce and Humanities streams (Maths, Physics, Chemistry, Biology, Accountancy, Economics, Business Studies, Political Science, History, Geography and English) in Classes 11 and 12.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
              Q2
            </span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                Do NCERT Solutions help in board and annual exam preparation?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Yes, step-by-step NCERT Solutions are essential for thorough exam preparation. Practising textbook exercises alongside{' '}
                <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
                  CBSE Notes
                </Link>{' '}
                helps students master core concepts, avoid calculation mistakes, and write high-scoring answers.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
              Q3
            </span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                How should students study effectively using NCERT Solutions?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Students get the best results by attempting textbook questions independently first and then comparing their method and final answer with IDL Education&apos;s step-by-step solutions to reinforce weak areas quickly.
              </p>
            </div>
          </div>
        </div>
      </section>
    </EditorialDirectoryShell>
  );
}
