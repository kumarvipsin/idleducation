'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import type { NcertChapterSolutionDoc } from '@/lib/ncert-solutions-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  type EditorialJumpLink,
} from '@/components/study-resources/editorial-directory-chrome';
import {
  EditorialPdfDocumentViewer,
  type PdfDocPage,
} from '@/components/study-resources/editorial-pdf-document-viewer';
import {
  NotesDownloadOptionsCards,
  type NotesSelectionPayload,
} from '@/components/study-resources/notes-download-options-cards';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function NcertSolutionsChapterPdfView({
  classItem,
  subject,
  chapter,
  solutionDoc,
  onBackToAllSolutions,
  onBackToClass,
  onBackToSubjectChapters,
}: {
  classItem: ClassItem;
  subject: SubjectItem;
  chapter: ChapterItem;
  solutionDoc: NcertChapterSolutionDoc;
  onBackToAllSolutions: () => void;
  onBackToClass: () => void;
  onBackToSubjectChapters: () => void;
}) {
  const { toast } = useToast();
  const downloadTriggerRef = useRef<(() => void) | null>(null);

  const chapterNum = Number(chapter.number) || 1;
  const pdfFileName = `NCERT-Solutions-${classItem.name.replace(/\s+/g, '-')}-${subject.name.replace(/\s+/g, '-')}-Chapter-${chapterNum}.pdf`;

  const pdfPages: PdfDocPage[] = solutionDoc.pages.map((pageBlock) => ({
    title: pageBlock.exerciseTitle,
    pageNumber: pageBlock.pageNumber,
    questions: pageBlock.questions,
  }));

  const handleSolutionOption = ({ tier, language }: NotesSelectionPayload) => {
    const langLabel = language === 'hindi' ? 'Hindi' : 'English';

    if (tier === 'short') {
      downloadTriggerRef.current?.();
      return;
    }

    if (tier === 'chapter-detailed') {
      toast({
        title: 'Chapter Extra Q&A Pack Selected',
        description: `${classItem.name} ${subject.name} Chapter ${chapterNum} (${langLabel}) — NCERT + PYQs & teacher-made topic questions selected for purchase.`,
      });
      return;
    }

    toast({
      title: 'Full Book Q&A Bundle Selected',
      description: `All chapters of ${classItem.name} ${subject.name} (${langLabel}) — NCERT + PYQs & teacher-made topic questions selected for purchase.`,
    });
  };

  const jumpLinks: EditorialJumpLink[] = [
    {
      id: 'ncert-pdf-viewer',
      label: `Chapter ${chapterNum} Solutions Preview`,
    },
    {
      id: 'download-solutions-options',
      label: 'Download Options',
    },
    {
      id: 'chapter-solution-faq',
      label: `Frequently Asked Questions on NCERT Solutions Class ${classItem.classNumber} ${subject.name} Chapter ${chapterNum}`,
    },
    {
      id: 'back-to-subject-chapters',
      label: `All ${classItem.name} ${subject.name} Chapters`,
      onClick: onBackToSubjectChapters,
    },
    {
      id: 'back-to-root-ncert',
      label: 'NCERT Solutions Class 9–12',
      onClick: onBackToAllSolutions,
    },
  ];

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: 'NCERT Solutions',
      onClick: onBackToAllSolutions,
    },
    {
      label: classItem.name,
      onClick: onBackToClass,
    },
    {
      label: subject.name,
      onClick: onBackToSubjectChapters,
    },
    {
      label: `Chapter ${chapterNum} – ${chapter.name}`,
    },
  ];

  return (
    <EditorialDirectoryShell
      navAriaLabel="NCERT Chapter PDF Navigation"
      jumpLinks={jumpLinks}
      breadcrumbs={breadcrumbs}
    >
      {/* ── MAIN CHAPTER HEADING ── */}
      <h1 className={EDITORIAL_HEADING_CLASS}>
        NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum} – {chapter.name}
      </h1>

      {/* ── INTRO PARAGRAPH 1 ── */}
      <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum} {chapter.name}
        </strong>{' '}
        are prepared by subject educators at IDL Education to build strong analytical accuracy and exam readiness. These step-wise textbook solutions guide students through solving every problem cleanly and efficiently for school assessments and board exams. Reviewing complete{' '}
        <button
          type="button"
          onClick={onBackToClass}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          NCERT Solutions for {classItem.name}
        </button>{' '}
        ensures learners understand both final answers and underlying concepts clearly.
      </p>

      {/* ── INTRO PARAGRAPH 2 ── */}
      <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        {solutionDoc.introSummary} Practising with these{' '}
        <button
          type="button"
          onClick={onBackToSubjectChapters}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          NCERT Solutions
        </button>{' '}
        alongside structured{' '}
        <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
          CBSE Notes
        </Link>{' '}
        helps learners build lasting fundamentals for higher classes in line with current CBSE syllabus guidelines.
      </p>

      {/* ── FULL-WIDTH NCERT SOLUTIONS PDF PREVIEW (Download lives in Card 1 below) ── */}
      <EditorialPdfDocumentViewer
        sectionId="ncert-pdf-viewer"
        className="mt-7"
        heading={`${classItem.name} ${subject.name} Chapter ${chapterNum} – NCERT Solutions Preview`}
        showDownloadButton={false}
        fileName={pdfFileName}
        sheetHeaderTitle={`NCERT Solutions for ${classItem.name} ${subject.name} Chapter ${chapterNum}`}
        sheetHeaderSubtitle={chapter.name}
        pdfHeaderRightLabel={`NCERT Solutions | ${classItem.name} ${subject.name} | Chapter ${chapterNum}`}
        pdfChapterTitle={`Chapter ${chapterNum}: ${chapter.name}`}
        pdfFooterLabel={`IDL Education — NCERT Solutions for ${classItem.name} ${subject.name} Chapter ${chapterNum}`}
        pages={pdfPages}
        fullBleedClassName="-mx-5 sm:-mx-8"
        downloadTriggerRef={downloadTriggerRef}
      />

      {/* ── THREE-CARD SOLUTIONS OPTIONS (Free NCERT / NCERT + Extra PYQs & Topic Qs / Full Book) ── */}
      <section
        id="download-solutions-options"
        className="scroll-mt-36 mt-9 pt-7 border-t border-[#E5ECF6] dark:border-slate-800"
      >
        <NotesDownloadOptionsCards
          variant="ncert-solutions"
          selectedLanguage="english"
          availableLanguages={['english']}
          chapterNumber={chapter.number}
          subjectName={`${classItem.name} ${subject.name}`}
          onSelectOption={handleSolutionOption}
        />
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ── */}
      <section id="chapter-solution-faq" className="scroll-mt-36 mt-9">
        <h2 className={cn('mb-4', EDITORIAL_HEADING_CLASS)}>
          Frequently Asked Questions on NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum}
        </h2>

        <div className="space-y-5">
          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
              Q1
            </span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                Why should we download NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum}?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Each solution in Chapter {chapterNum} is explained systematically by subject experts at IDL Education in simple, easy-to-follow steps. Practising these solutions strengthens conceptual clarity, resolves textbook doubts quickly, and builds a reliable model answer reference for scoring high marks in school and board examinations.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
              Q2
            </span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                Is IDL Education providing answers to NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum} in a detailed way?
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Yes, IDL Education provides step-by-step answers to NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum}. Clear intermediate working and structured reasoning allow learners to verify every exercise and perform confidently in exams.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[26px_1fr] gap-x-3">
            <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
              Q3
            </span>
            <div>
              <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                Give an overview of concepts present in NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum}.
              </h3>
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                The key concepts covered across this chapter are listed below:
              </p>
              <ol className="mt-2 list-decimal pl-5 space-y-1 text-[14.5px] sm:text-[15px] font-[500] leading-[1.64] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
                {solutionDoc.conceptOverview.map((topic, idx) => (
                  <li key={idx}>{topic}</li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </EditorialDirectoryShell>
  );
}
