'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Download } from 'lucide-react';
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
  const [downloading, setDownloading] = useState(false);

  const chapterNum = Number(chapter.number) || 1;
  const pdfFileName = `NCERT-Solutions-${classItem.name.replace(/\s+/g, '-')}-${subject.name.replace(/\s+/g, '-')}-Chapter-${chapterNum}.pdf`;

  const jumpLinks: EditorialJumpLink[] = [
    {
      id: 'ncert-pdf-viewer',
      label: `Download Chapter ${chapterNum} PDF`,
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

  const handleDownloadPdf = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const marginX = 16;
      const contentWidth = pageWidth - marginX * 2;

      solutionDoc.pages.forEach((pageBlock, pageIndex) => {
        if (pageIndex > 0) {
          pdf.addPage();
        }

        // Top IDL navy bar + subtle gold highlight line
        pdf.setFillColor(11, 34, 77);
        pdf.rect(0, 0, pageWidth, 18, 'F');
        pdf.setFillColor(250, 204, 21);
        pdf.rect(0, 18, pageWidth, 1.2, 'F');

        pdf.setTextColor(255, 255, 255);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.text('IDL EDUCATION', marginX, 11.5);

        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(9.5);
        pdf.text(
          `NCERT Solutions | ${classItem.name} ${subject.name} | Chapter ${chapterNum}`,
          pageWidth - marginX,
          11.5,
          { align: 'right' }
        );

        let cursorY = 28;

        // Chapter subtitle line
        pdf.setTextColor(11, 34, 77);
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(13);
        pdf.text(`Chapter ${chapterNum}: ${chapter.name}`, marginX, cursorY);
        cursorY += 7;

        // Exercise title + Page label
        pdf.setFontSize(11);
        pdf.setTextColor(21, 94, 239);
        pdf.text(pageBlock.exerciseTitle, marginX, cursorY);
        pdf.setTextColor(71, 94, 130);
        pdf.text(`Page: ${pageBlock.pageNumber}`, pageWidth - marginX, cursorY, {
          align: 'right',
        });
        cursorY += 4;

        pdf.setDrawColor(203, 213, 225);
        pdf.line(marginX, cursorY, pageWidth - marginX, cursorY);
        cursorY += 7;

        const addPageOverflow = () => {
          pdf.addPage();
          cursorY = 20;
        };

        pageBlock.questions.forEach((item) => {
          const qLines = pdf.splitTextToSize(`${item.number}. ${item.question}`, contentWidth);
          if (cursorY + qLines.length * 5.2 > pageHeight - 20) {
            addPageOverflow();
          }
          pdf.setTextColor(15, 36, 77);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(10.5);
          pdf.text(qLines, marginX, cursorY);
          cursorY += qLines.length * 5.2 + 2;

          if (cursorY + 6 > pageHeight - 20) {
            addPageOverflow();
          }
          pdf.setTextColor(21, 94, 239);
          pdf.setFont('helvetica', 'bold');
          pdf.setFontSize(10);
          pdf.text('Solution:', marginX, cursorY);
          cursorY += 5.5;

          item.solutionParagraphs.forEach((para) => {
            const pLines = pdf.splitTextToSize(para, contentWidth);
            if (cursorY + pLines.length * 4.8 > pageHeight - 18) {
              addPageOverflow();
            }
            pdf.setTextColor(39, 50, 68);
            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10);
            pdf.text(pLines, marginX, cursorY);
            cursorY += pLines.length * 4.8 + 2.5;
          });

          cursorY += 3.5;
        });

        // Page footer
        pdf.setFontSize(8.5);
        pdf.setTextColor(100, 116, 139);
        pdf.text(
          `IDL Education — NCERT Solutions for ${classItem.name} ${subject.name} Chapter ${chapterNum}`,
          pageWidth / 2,
          pageHeight - 10,
          { align: 'center' }
        );
      });

      pdf.save(pdfFileName);
      toast({
        title: 'PDF Downloaded',
        description: `${pdfFileName} saved to your device.`,
      });
    } catch (err) {
      console.error('Failed to generate NCERT Solutions PDF:', err);
      toast({
        variant: 'destructive',
        title: 'Download Failed',
        description: 'Could not generate PDF right now. Please try again.',
      });
    } finally {
      setDownloading(false);
    }
  };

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

      {/* ── INTRO PARAGRAPH 1 (Screenshot 1) ── */}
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

      {/* ── INTRO PARAGRAPH 2 (Screenshot 2) ── */}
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

      {/* ── CENTERED PDF SECTION HEADER + DOWNLOAD PDF BUTTON ── */}
      <section id="ncert-pdf-viewer" className="scroll-mt-36 mt-7">
        <h2 className="text-[19px] sm:text-[22px] font-[700] text-[#0B224D] dark:text-white leading-[1.35] text-center">
          NCERT Solutions {classItem.name} {subject.name} Chapter {chapterNum} – Free PDF Download
        </h2>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center justify-center gap-2 h-10 px-6 rounded-[6px] bg-[#155EEF] hover:bg-[#0E44B8] disabled:opacity-65 text-white text-[14px] font-[600] shadow-sm transition-colors cursor-pointer"
          >
            <span>{downloading ? 'Preparing PDF...' : 'Download PDF'}</span>
            <Download className="w-4 h-4 shrink-0" />
          </button>
        </div>

        {/* ── EMBEDDED SCROLLABLE PDF VIEWER FRAME ── */}
        <div className="mt-5 rounded-[6px] border border-[#CBD5E1] dark:border-slate-700 bg-[#E6ECF5] dark:bg-slate-800/80 overflow-hidden shadow-[0_1px_4px_rgba(11,34,77,0.06)]">
          {/* Scrollable A4 Document Pages */}
          <div className="max-h-[560px] sm:max-h-[650px] overflow-y-auto p-3 sm:p-5 space-y-5">
            {solutionDoc.pages.map((pageBlock) => (
              <article
                key={`${pageBlock.exerciseTitle}-${pageBlock.pageNumber}`}
                className="bg-white text-[#1E293B] border border-[#CBD5E1] rounded-[3px] shadow-sm overflow-hidden"
              >
                {/* IDL Education Brand Accent Bar */}
                <div className="h-[5px] w-full bg-[linear-gradient(to_right,#0B224D_0%,#155EEF_65%,#FACC15_100%)]" />

                {/* A4 Sheet Header with IDL Logo + Chapter Title */}
                <div className="px-5 sm:px-8 pt-4 pb-3 border-b border-[#E2E8F0] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2.5 shrink-0">
                    <img
                      src="/idllogo.png"
                      alt="IDL Education"
                      className="h-9 sm:h-11 w-auto object-contain"
                    />
                  </div>
                  <div className="text-right min-w-0">
                    <div className="text-[12px] sm:text-[13.5px] font-[700] text-[#0B224D] leading-snug">
                      NCERT Solutions for {classItem.name} {subject.name} Chapter {chapterNum}
                    </div>
                    <div className="text-[11px] sm:text-[12.5px] font-[600] text-[#475E82] truncate">
                      {chapter.name}
                    </div>
                  </div>
                </div>

                {/* Exercise Heading + Page Number */}
                <div className="px-5 sm:px-8 pt-4 pb-2 flex items-center justify-between border-b border-[#F1F5F9]">
                  <span className="text-[16px] sm:text-[18px] font-[700] text-[#0B224D]">
                    {pageBlock.exerciseTitle}
                  </span>
                  <span className="text-[13px] sm:text-[14px] font-[700] text-[#155EEF]">
                    Page: {pageBlock.pageNumber}
                  </span>
                </div>

                {/* Questions & Solutions */}
                <div className="px-5 sm:px-8 py-4 sm:py-5 space-y-5 text-[13.5px] sm:text-[14.5px] leading-[1.68] text-[#1E293B]">
                  {pageBlock.questions.map((qItem) => (
                    <div key={qItem.number}>
                      <p className="font-[700] text-[#0B224D] leading-[1.55]">
                        {qItem.number}. {qItem.question}
                      </p>
                      <p className="mt-1.5 font-[600] text-[#155EEF]">
                        Solution:
                      </p>
                      <div className="mt-1 space-y-1.5 text-[#334155]">
                        {qItem.solutionParagraphs.map((para, pIdx) => (
                          <p key={pIdx} className="leading-[1.66] text-[#334155] font-[400]">
                            {para}
                          </p>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS (Screenshot 4) ── */}
      <section id="chapter-solution-faq" className="scroll-mt-36 mt-8">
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
