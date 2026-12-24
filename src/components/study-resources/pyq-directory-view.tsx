'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Download } from 'lucide-react';
import { getPreviousYearQuestions, getSignedUrlForPdf } from '@/app/actions';
import type { TPreviousYearQuestion } from '@/app/actions/types';
import { SAMPLE_PYQ_DOCUMENTS } from '@/lib/pyq-sample-data';
import {
  buildPyqClassGroups,
  normalizePyqDocuments,
  slugifyPyqToken,
  type NormalizedPyqPaper,
  type PyqLanguage,
} from '@/lib/pyq-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  TealEditorialGraphicBanner,
  type EditorialJumpLink,
} from '@/components/study-resources/editorial-directory-chrome';
import { PdfCanvasViewer } from '@/components/study-resources/pdf-canvas-viewer';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const IMPORTANCE_POINTS = [
  'Previous Year Question Papers reveal exact CBSE exam patterns, section weightage, and recurring high-value topics.',
  'Practising full papers under a 3-hour timer improves writing speed, question selection, and time management.',
  'Comparing multiple sets (Set 1, Set 2, Set 3) helps students prepare for varied question framing inside the exam hall.',
  'Solving English and Hindi medium board papers builds confidence with official terminology and structured answers.',
  'Combining PYQs with NCERT Solutions and chapter-wise Notes creates a complete, stress-free revision plan.',
] as const;

export function PyqDirectoryView() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const [rawDocs, setRawDocs] = useState<TPreviousYearQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingSampleData, setUsingSampleData] = useState(false);

  const [selectedClassSlug, setSelectedClassSlug] = useState<string | null>(() =>
    searchParams.get('class') ? slugifyPyqToken(`class-${searchParams.get('class')?.replace(/^class-/i, '')}`) : null
  );
  const [selectedSubjectSlug, setSelectedSubjectSlug] = useState<string | null>(() =>
    searchParams.get('subject') ? slugifyPyqToken(searchParams.get('subject') || '') : null
  );
  const [selectedPaperId, setSelectedPaperId] = useState<string | null>(() =>
    searchParams.get('paper') || null
  );

  // Step 2 clean single active language state
  const [selectedLanguage, setSelectedLanguage] = useState<PyqLanguage>('english');

  // Step 3 resolved PDF URL
  const [resolvedPdfUrl, setResolvedPdfUrl] = useState<string>('');
  const [resolvingPdf, setResolvingPdf] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const result = await getPreviousYearQuestions();
        const liveDocs =
          result.success && Array.isArray(result.data) && result.data.length > 0
            ? (result.data as TPreviousYearQuestion[])
            : [];
        if (!active) return;
        setUsingSampleData(liveDocs.length === 0);
        setRawDocs(liveDocs.length > 0 ? liveDocs : SAMPLE_PYQ_DOCUMENTS);
      } catch {
        if (!active) return;
        setUsingSampleData(true);
        setRawDocs(SAMPLE_PYQ_DOCUMENTS);
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const rawClass = searchParams.get('class');
    const rawSubj = searchParams.get('subject');
    const rawPaper = searchParams.get('paper');
    setSelectedClassSlug(
      rawClass ? slugifyPyqToken(`class-${rawClass.replace(/^class-/i, '')}`) : null
    );
    setSelectedSubjectSlug(rawSubj ? slugifyPyqToken(rawSubj) : null);
    setSelectedPaperId(rawPaper || null);
  }, [searchParams]);

  const allPapers = useMemo(() => normalizePyqDocuments(rawDocs), [rawDocs]);
  const classGroups = useMemo(() => buildPyqClassGroups(allPapers), [allPapers]);

  const updateUrl = useCallback(
    (clsSlug: string | null, subjSlug: string | null, paperId: string | null) => {
      const params = new URLSearchParams();
      if (clsSlug) params.set('class', clsSlug.replace(/^class-/, ''));
      if (clsSlug && subjSlug) params.set('subject', subjSlug);
      if (clsSlug && subjSlug && paperId) params.set('paper', paperId);
      const query = params.toString();
      const nextUrl = query ? `${pathname}?${query}` : pathname;
      window.history.pushState(null, '', nextUrl);
    },
    [pathname]
  );

  const handleResetAll = useCallback(() => {
    setSelectedClassSlug(null);
    setSelectedSubjectSlug(null);
    setSelectedPaperId(null);
    setSelectedLanguage('english');
    updateUrl(null, null, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [updateUrl]);

  const handleSelectClass = useCallback(
    (clsSlug: string) => {
      setSelectedClassSlug(clsSlug);
      setSelectedSubjectSlug(null);
      setSelectedPaperId(null);
      setSelectedLanguage('english');
      updateUrl(clsSlug, null, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateUrl]
  );

  const handleSelectSubject = useCallback(
    (clsSlug: string, subjSlug: string) => {
      setSelectedClassSlug(clsSlug);
      setSelectedSubjectSlug(subjSlug);
      setSelectedPaperId(null);
      setSelectedLanguage('english');
      updateUrl(clsSlug, subjSlug, null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateUrl]
  );

  const handleSelectPaper = useCallback(
    (paper: NormalizedPyqPaper) => {
      setSelectedClassSlug(paper.classSlug);
      setSelectedSubjectSlug(paper.subjectSlug);
      setSelectedPaperId(paper.id);
      updateUrl(paper.classSlug, paper.subjectSlug, paper.id);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateUrl]
  );

  const handleBackToSubject = useCallback(() => {
    setSelectedPaperId(null);
    updateUrl(selectedClassSlug, selectedSubjectSlug, null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [selectedClassSlug, selectedSubjectSlug, updateUrl]);

  const activeClassGroup = useMemo(
    () => classGroups.find((g) => g.classSlug === selectedClassSlug) || null,
    [classGroups, selectedClassSlug]
  );

  const subjectPapers = useMemo(() => {
    if (!selectedClassSlug || !selectedSubjectSlug) return [];
    return allPapers.filter(
      (p) => p.classSlug === selectedClassSlug && p.subjectSlug === selectedSubjectSlug
    );
  }, [allPapers, selectedClassSlug, selectedSubjectSlug]);

  const activeSubjectName = subjectPapers[0]?.subjectName || '';

  const activePaper = useMemo(() => {
    if (!selectedPaperId) return null;
    return allPapers.find((p) => p.id === selectedPaperId) || null;
  }, [allPapers, selectedPaperId]);

  useEffect(() => {
    if (!activePaper?.pdfUrl) {
      setResolvedPdfUrl('');
      return;
    }
    let cancelled = false;
    setResolvingPdf(true);
    getSignedUrlForPdf(activePaper.pdfUrl)
      .then((res) => {
        if (cancelled) return;
        setResolvedPdfUrl(res.success && res.url ? res.url : activePaper.pdfUrl);
      })
      .catch(() => {
        if (!cancelled) setResolvedPdfUrl(activePaper.pdfUrl);
      })
      .finally(() => {
        if (!cancelled) setResolvingPdf(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activePaper]);

  const handleDownloadActivePdf = async () => {
    const url = resolvedPdfUrl || activePaper?.pdfUrl;
    if (!url || !activePaper) {
      toast({
        variant: 'destructive',
        title: 'PDF Unavailable',
        description: 'No PDF file is attached to this question paper yet.',
      });
      return;
    }

    const link = document.createElement('a');
    link.href = url;
    link.download = `${activePaper.classSlug}-${activePaper.year}-${activePaper.subjectSlug}-${slugifyPyqToken(activePaper.rawTitle)}.pdf`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Loading Skeleton (clean editorial white card)
  if (loading) {
    return (
      <EditorialDirectoryShell
        navAriaLabel="PYQ navigation"
        jumpLinks={[{ id: 'pyq-links', label: 'Loading Papers...' }]}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Previous Year Papers' }]}
      >
        <div className="space-y-4 py-4 animate-pulse">
          <div className="h-5 w-3/4 rounded bg-[#E6ECF5]" />
          <div className="h-48 w-full rounded-[6px] bg-[#E6ECF5]" />
          <div className="h-4 w-full rounded bg-[#E6ECF5]" />
          <div className="h-4 w-5/6 rounded bg-[#E6ECF5]" />
        </div>
      </EditorialDirectoryShell>
    );
  }

  // ── STEP 3: FULL-WIDTH PAPER PDF VIEWER ──
  if (activePaper) {
    const jumpLinks: EditorialJumpLink[] = [
      { id: 'pyq-pdf-preview', label: `${activePaper.year} Paper Preview` },
      {
        id: 'back-to-subject',
        label: `All ${activePaper.exam} ${activePaper.subjectName} Papers`,
        onClick: handleBackToSubject,
      },
      {
        id: 'back-to-root',
        label: 'All PYQ Classes',
        onClick: handleResetAll,
      },
    ];

    const breadcrumbs = [
      { label: 'Home', href: '/' },
      { label: 'Previous Year Papers', onClick: handleResetAll },
      { label: activePaper.exam, onClick: () => handleSelectClass(activePaper.classSlug) },
      { label: activePaper.subjectName, onClick: handleBackToSubject },
      { label: `${activePaper.year} • ${activePaper.displayTitle}` },
    ];

    return (
      <EditorialDirectoryShell
        navAriaLabel="PYQ Paper Navigation"
        jumpLinks={jumpLinks}
        breadcrumbs={breadcrumbs}
      >
        {usingSampleData && (
          <div className="mb-4 rounded-[6px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[12px] font-[500] text-[#92400E]">
            Preview Mode: Showing sample test question paper while live backend PYQ papers are empty.
          </div>
        )}

        <h1 className={EDITORIAL_HEADING_CLASS}>
          CBSE {activePaper.exam} {activePaper.subjectName} Question Paper {activePaper.year} – {activePaper.displayTitle}
        </h1>

        <p className={cn('mt-3.5', EDITORIAL_PARAGRAPH_CLASS)}>
          Practise this official-pattern{' '}
          <strong className="font-[700] text-[#0B224D] dark:text-white">
            CBSE {activePaper.exam} {activePaper.subjectName} {activePaper.year} Question Paper
          </strong>{' '}
          to understand exam framing, mark distribution, and important recurring concepts. Pair it with{' '}
          <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
            NCERT Solutions
          </Link>{' '}
          and{' '}
          <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
            CBSE Notes
          </Link>{' '}
          for thorough board revision.
        </p>

        {/* Clean Single Heading Row + One Download PDF Button */}
        <section id="pyq-pdf-preview" className="scroll-mt-36 mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[17.5px] sm:text-[19.5px] font-[700] text-[#0B224D] dark:text-white leading-[1.35]">
              {activePaper.year} {activePaper.subjectName} Paper – {activePaper.displayTitle}
            </h2>
            <button
              type="button"
              onClick={handleDownloadActivePdf}
              disabled={!resolvedPdfUrl}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#155EEF] hover:bg-[#0E44B8] disabled:opacity-60 text-white text-[13px] font-[600] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
          </div>

          <div className="mt-3.5 -mx-5 sm:-mx-8">
            {resolvingPdf ? (
              <div className="h-[460px] flex flex-col items-center justify-center gap-3 border-y border-[#CBD5E1] bg-white text-[13.5px] font-[500] text-[#475E82]">
                <div className="w-7 h-7 rounded-full border-2 border-[#39247D] border-t-transparent animate-spin" />
                <span>Loading PDF preview...</span>
              </div>
            ) : resolvedPdfUrl ? (
              <PdfCanvasViewer
                url={resolvedPdfUrl}
                title={`CBSE ${activePaper.exam} ${activePaper.subjectName} ${activePaper.year} ${activePaper.rawTitle}`}
                onDownload={handleDownloadActivePdf}
              />
            ) : (
              <div className="h-[260px] flex items-center justify-center border-y border-[#CBD5E1] bg-white text-[13.5px] text-[#64748B]">
                PDF file is not available for this paper yet.
              </div>
            )}
          </div>
        </section>

        {/* Concise Balanced Practice Note (Replaces FAQ) */}
        <div className="mt-6 pt-5 border-t border-[#E5ECF6] dark:border-slate-800 space-y-2">
          <p className={EDITORIAL_PARAGRAPH_CLASS}>
            Attempt this{' '}
            <strong className="font-[700] text-[#0B224D] dark:text-white">
              {activePaper.exam} {activePaper.subjectName} ({activePaper.year})
            </strong>{' '}
            question paper in one timed sitting under exam conditions before checking solutions. Reviewing difficult questions afterward with{' '}
            <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
              NCERT Solutions
            </Link>{' '}
            and{' '}
            <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
              CBSE Notes
            </Link>{' '}
            helps improve speed, accuracy, and answer presentation.
          </p>
        </div>
      </EditorialDirectoryShell>
    );
  }

  // ── STEP 2: SUBJECT PAPERS LIST (Single Language Mode + Strict Grid Alignment) ──
  if (selectedClassSlug && selectedSubjectSlug && subjectPapers.length > 0) {
    const className = activeClassGroup?.exam || subjectPapers[0].exam;
    const availableLanguages = Array.from(
      new Set(subjectPapers.map((p) => p.language))
    ).sort((a, b) => (a === 'english' ? -1 : b === 'english' ? 1 : a.localeCompare(b)));

    const activeLang: PyqLanguage = availableLanguages.includes(selectedLanguage)
      ? selectedLanguage
      : availableLanguages[0];

    const languageScopedPapers = subjectPapers.filter(
      (paper) => paper.language === activeLang
    );

    const availableYears = Array.from(
      new Set(languageScopedPapers.map((p) => p.year))
    ).sort((a, b) => b - a);

    const papersByYear = languageScopedPapers.reduce((acc, paper) => {
      if (!acc[paper.year]) acc[paper.year] = [];
      acc[paper.year].push(paper);
      return acc;
    }, {} as Record<number, NormalizedPyqPaper[]>);

    const activeLangHeadingLabel =
      activeLang === 'hindi' ? 'Hindi' : activeLang === 'bilingual' ? 'Bilingual' : 'English';

    const jumpLinks: EditorialJumpLink[] = availableYears.map((yr) => ({
      id: `pyq-year-${yr}`,
      label: `${yr} PYQ`,
    }));

    const breadcrumbs = [
      { label: 'Home', href: '/' },
      { label: 'Previous Year Papers', onClick: handleResetAll },
      { label: className, onClick: () => handleSelectClass(selectedClassSlug) },
      { label: activeSubjectName },
    ];

    return (
      <EditorialDirectoryShell
        navAriaLabel={`${className} ${activeSubjectName} PYQ navigation`}
        jumpLinks={jumpLinks}
        breadcrumbs={breadcrumbs}
      >
        {usingSampleData && (
          <div className="mb-4 rounded-[6px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[12px] font-[500] text-[#92400E]">
            Preview Mode: Showing sample test papers for {className} {activeSubjectName}.
          </div>
        )}

        <h1 className={EDITORIAL_HEADING_CLASS}>
          CBSE {className} {activeSubjectName} Previous Year Question Papers
        </h1>

        <p className={cn('mt-3', EDITORIAL_PARAGRAPH_CLASS)}>
          Choose your medium below to view all years&apos;{' '}
          <strong className="font-[700] text-[#0B224D] dark:text-white">
            {className} {activeSubjectName}
          </strong>{' '}
          question papers in {activeLangHeadingLabel}, then tap any set to preview or download the PDF.
        </p>

        {/* Clean Standalone Language Buttons (No Container Box, No "Select Medium" Label) */}
        {availableLanguages.length > 1 && (
          <div
            role="group"
            aria-label="Select question paper language"
            className="mt-5 flex items-center gap-2"
          >
            {availableLanguages.map((lang) => {
              const isSelected = activeLang === lang;
              return (
                <button
                  key={lang}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedLanguage(lang)}
                  className={cn(
                    'h-8 min-w-[78px] px-4 rounded-full text-[12.5px] font-[600] whitespace-nowrap transition-colors cursor-pointer flex items-center justify-center border',
                    lang === 'hindi' && 'font-hindi',
                    isSelected
                      ? 'bg-[#39247D] text-white border-[#39247D] shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-[#334155] dark:text-slate-200 border-[#DCE6F5] dark:border-slate-700 hover:border-[#39247D] hover:text-[#39247D]'
                  )}
                >
                  {lang === 'hindi' ? 'हिन्दी' : lang === 'bilingual' ? 'Bilingual' : 'English'}
                </button>
              );
            })}
          </div>
        )}

        {/* Year-Grouped Editorial Tables — Strict Aligned Columns (Title | Set | View PDF) */}
        <div className="mt-5 space-y-5">
          {Object.keys(papersByYear).length > 0 ? (
            Object.entries(papersByYear)
              .sort(([a], [b]) => Number(b) - Number(a))
              .map(([yr, list]) => (
                <div
                  key={yr}
                  id={`pyq-year-${yr}`}
                  className="scroll-mt-36 overflow-hidden rounded-[6px] border border-[#9EB3CE] dark:border-slate-700 bg-white dark:bg-slate-900"
                >
                  <div className="bg-[#0B224D] dark:bg-slate-800 px-4 sm:px-5 py-2.5 flex items-center justify-between gap-2">
                    <h2 className="text-[14.5px] sm:text-[15.5px] font-[600] text-white tracking-[0.01em]">
                      CBSE {className} {activeSubjectName} – {yr}
                    </h2>
                    <span className="text-[11.5px] font-[500] text-[#DBEAFE] whitespace-nowrap">
                      {list.length} {list.length === 1 ? 'Paper' : 'Papers'}
                    </span>
                  </div>

                  <div className="divide-y divide-[#AEBFD6] dark:divide-slate-700 bg-[#F4F8FF] dark:bg-slate-800/45">
                    {list.map((paper) => (
                      <button
                        key={paper.id}
                        type="button"
                        onClick={() => handleSelectPaper(paper)}
                        className="group w-full text-left px-4 sm:px-5 py-3 hover:bg-[#E8F0FE] dark:hover:bg-slate-800 transition-colors cursor-pointer grid grid-cols-[minmax(0,1fr)_auto_auto] sm:grid-cols-[minmax(0,1fr)_76px_104px] items-center gap-2.5 sm:gap-3"
                      >
                        {/* Column 1: Paper Title */}
                        <span className="text-[14px] sm:text-[14.5px] font-[500] text-[#155EEF] dark:text-blue-400 leading-snug truncate">
                          {paper.displayTitle}
                        </span>

                        {/* Column 2: Fixed-Size Aligned Set Pill (No Language Badge Here) */}
                        <div className="flex justify-center">
                          {paper.setLabel ? (
                            <span className="inline-flex items-center justify-center w-[60px] sm:w-[68px] h-[26px] rounded-full text-[11.5px] font-[600] bg-white dark:bg-slate-900 border border-[#CBD5E1] dark:border-slate-700 text-[#0B224D] dark:text-slate-200 whitespace-nowrap">
                              {paper.setLabel}
                            </span>
                          ) : (
                            <span className="w-[60px] sm:w-[68px] h-[26px]" aria-hidden="true" />
                          )}
                        </div>

                        {/* Column 3: Uniform Fixed-Size View PDF Button */}
                        <span className="inline-flex items-center justify-center w-[88px] sm:w-[104px] h-[30px] rounded-[6px] border border-[#BFD4F7] dark:border-slate-600 bg-white dark:bg-slate-900 text-[#155EEF] dark:text-blue-300 group-hover:bg-[#155EEF] group-hover:border-[#155EEF] group-hover:text-white text-[12px] font-[600] whitespace-nowrap transition-colors">
                          View PDF →
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ))
          ) : (
            <div className="rounded-[6px] border border-[#DCE6F5] bg-[#F8FAFF] px-5 py-8 text-center">
              <p className="text-[14px] font-[600] text-[#0B224D]">
                No {activeLangHeadingLabel} papers found yet.
              </p>
            </div>
          )}
        </div>
      </EditorialDirectoryShell>
    );
  }

  // ── STEP 1: CLASS & SUBJECT DIRECTORY (Matches Notes & NCERT Solutions Step 1) ──
  const visibleGroups = activeClassGroup ? [activeClassGroup] : classGroups;

  const jumpLinks: EditorialJumpLink[] = [
    { id: 'pyq-links', label: 'Previous Year Papers by Class' },
    { id: 'importance-of-pyq', label: 'Importance of Practising PYQs' },
    { id: 'faq-pyq', label: 'Frequently Asked Questions on PYQs' },
  ];

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: 'Previous Year Papers',
      onClick: activeClassGroup ? handleResetAll : undefined,
    },
    ...(activeClassGroup ? [{ label: activeClassGroup.exam }] : []),
  ];

  return (
    <EditorialDirectoryShell
      navAriaLabel="Previous Year Papers sections"
      jumpLinks={jumpLinks}
      breadcrumbs={breadcrumbs}
    >
      {usingSampleData && (
        <div className="mb-4 rounded-[6px] border border-[#FDE68A] bg-[#FFFBEB] px-3.5 py-2 text-[12px] font-[500] text-[#92400E]">
          Preview Mode: Showing temporary sample test papers for Class 10 &amp; Class 12 (live Firestore currently has 0 PYQ docs).
        </div>
      )}

      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          CBSE Previous Year Question Papers (PYQ)
        </strong>{' '}
        help students understand exact board exam patterns, question difficulty, and mark distribution before final exams. Organised cleanly by class, subject, year, set, and language, these papers work seamlessly alongside{' '}
        <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
          CBSE Notes
        </Link>{' '}
        and{' '}
        <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
          NCERT Solutions
        </Link>{' '}
        for focused board preparation.
      </p>

      {/* Distinct Indigo-Violet CBSE PYQ Hero Banner */}
      <TealEditorialGraphicBanner
        variant="pyq"
        primaryTitle="CBSE"
        badgeTitle="PYQ PAPERS"
        ariaLabel="IDL Education CBSE Previous Year Question Papers visual banner"
        primaryTitleClassName="text-[40px] sm:text-[54px]"
        badgeTitleClassName="text-[13px] sm:text-[18px] tracking-[0.04em] px-3.5 sm:px-5"
      />

      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        Solving real board papers across multiple years sharpens accuracy, teaches proper answer presentation, and highlights the most frequently asked chapters. Simply select your class and subject below to filter papers by year, set, and English or Hindi medium.
      </p>

      {/* ── MAIN CLASS & SUBJECT DIRECTORY ── */}
      <section id="pyq-links" className="scroll-mt-36 mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className={EDITORIAL_HEADING_CLASS}>
            {activeClassGroup
              ? `CBSE ${activeClassGroup.exam} Previous Year Papers`
              : 'CBSE Previous Year Question Papers'}
          </h1>

          {activeClassGroup && (
            <button
              type="button"
              onClick={handleResetAll}
              className={cn('text-[13.5px] font-[500] cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
            >
              View all classes
            </button>
          )}
        </div>

        {/* Class -> Subject Bulleted Lists (Clean — matches Notes & NCERT Solutions Step 1) */}
        <div className="mt-5 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.classSlug}>
              <h2 className="text-[16px] sm:text-[17px] font-[700] text-[#0B224D] dark:text-white leading-[1.4] mb-2">
                {group.heading}
              </h2>
              <ul className="list-disc pl-7 space-y-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.64] marker:text-[#0B224D] dark:marker:text-slate-400">
                {group.subjects.map((subj) => (
                  <li key={`${group.classSlug}-${subj.subjectSlug}`}>
                    <button
                      type="button"
                      onClick={() => handleSelectSubject(group.classSlug, subj.subjectSlug)}
                      className={cn(
                        'text-left font-[500] cursor-pointer',
                        EDITORIAL_LINK_ACCENT_CLASS
                      )}
                    >
                      {group.exam} {subj.subjectName} Previous Year Papers
                    </button>
                    <span className="ml-2 text-[12px] font-[500] text-[#64748B] dark:text-slate-400">
                      ({subj.paperCount} {subj.paperCount === 1 ? 'paper' : 'papers'} • {subj.years[subj.years.length - 1]}–{subj.years[0]})
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── IMPORTANCE OF PRACTISING PYQs ── */}
      <section id="importance-of-pyq" className="scroll-mt-36 mt-7">
        <h2 className={cn('mb-3', EDITORIAL_HEADING_CLASS)}>
          Importance of Practising PYQs
        </h2>
        <ol className="list-decimal pl-6 space-y-2 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
          {IMPORTANCE_POINTS.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ol>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ── */}
      <section id="faq-pyq" className="scroll-mt-36 mt-7">
        <h2 className={cn('mb-4', EDITORIAL_HEADING_CLASS)}>
          Frequently Asked Questions on Previous Year Papers
        </h2>
        <div className="space-y-5">
          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82]">Q1</span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48]">
                How do I filter papers by year, set, and language?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Select any class and subject above to open its paper list. Use the compact Year and Medium pills to narrow down English or Hindi medium papers, then tap any paper to view or download the PDF.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] font-[600] text-[#475E82]">Q2</span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48]">
                Are all sets free to preview and download?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Yes, students can preview papers right on the page (desktop full-width PDF embed, mobile one-tap full-screen viewer) and download any PDF for offline practice.
              </p>
            </div>
          </div>
        </div>
      </section>
    </EditorialDirectoryShell>
  );
}
