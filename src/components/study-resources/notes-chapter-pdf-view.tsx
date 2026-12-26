'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import type { NotesChapterPdfDoc } from '@/lib/notes-pdf-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  type EditorialJumpLink,
} from '@/components/study-resources/editorial-directory-chrome';
import { EditorialPdfDocumentViewer } from '@/components/study-resources/editorial-pdf-document-viewer';
import {
  NotesDownloadOptionsCards,
  type NotesLanguage,
  type NotesSelectionPayload,
} from '@/components/study-resources/notes-download-options-cards';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  NotesChangeLanguageButton,
  NotesHindiFallbackNotice,
} from '@/components/study-resources/notes-language-controls';

export function NotesChapterPdfView({
  classItem,
  subject,
  chapter,
  notesDoc,
  initialLanguage = 'english',
  onLanguageChange,
  onBackToAllNotes,
  onBackToClass,
  onBackToSubjectChapters,
}: {
  classItem: ClassItem;
  subject: SubjectItem;
  chapter: ChapterItem;
  notesDoc: NotesChapterPdfDoc;
  initialLanguage?: NotesLanguage;
  onLanguageChange?: (lang: NotesLanguage) => void;
  onBackToAllNotes: () => void;
  onBackToClass: () => void;
  onBackToSubjectChapters: () => void;
}) {
  const { toast } = useToast();
  const hasHindi = Boolean(notesDoc.pagesHi && notesDoc.pagesHi.length > 0);
  const availableLanguages: NotesLanguage[] = hasHindi ? ['english', 'hindi'] : ['english'];
  const [language, setLanguage] = useState<NotesLanguage>(
    initialLanguage === 'hindi' && hasHindi ? 'hindi' : 'english'
  );
  const handleGlobalLanguageChange = (nextLang: NotesLanguage) => {
    setLanguage(nextLang === 'hindi' && hasHindi ? 'hindi' : 'english');
    onLanguageChange?.(nextLang);
  };
  const downloadTriggerRef = useRef<(() => void) | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  // On mobile (< 768px), dock floating WhatsApp and AI widgets beside the footer Follow IDL row
  // so they never obstruct headings, document preview text, carousel controls, or FAQs.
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

  const isHindi = language === 'hindi' && hasHindi;
  const chapterNum = Number(chapter.number) || 1;
  const pdfPages = isHindi && notesDoc.pagesHi ? notesDoc.pagesHi : notesDoc.pagesEn;
  const pdfFileName = `CBSE-Notes-${classItem.name.replace(/\s+/g, '-')}-${subject.name.replace(/\s+/g, '-')}-Chapter-${chapterNum}-${isHindi ? 'HI' : 'EN'}.pdf`;

  const handleStudyKitOption = ({ tier, language: chosenLang }: NotesSelectionPayload) => {
    const langLabel = chosenLang === 'hindi' ? 'Hindi' : 'English';
    const langLabelHi = chosenLang === 'hindi' ? 'हिंदी' : 'अंग्रेज़ी';

    if (tier === 'short') {
      downloadTriggerRef.current?.();
      return;
    }

    if (tier === 'chapter-detailed') {
      toast({
        title: isHindi ? 'अध्याय विस्तृत नोट्स पैक' : 'Chapter Detailed Notes Selected',
        description: isHindi
          ? `${classItem.name} ${subject.name} अध्याय ${chapterNum} (${langLabelHi}) के विस्तृत नोट्स पैक खरीदने के लिए चयनित हैं।`
          : `Detailed chapter notes pack (${langLabel}) for ${classItem.name} ${subject.name} Chapter ${chapterNum} is selected for purchase.`,
      });
      return;
    }

    toast({
      title: isHindi ? 'पूरी किताब के सभी अध्यायों के नोट्स' : 'Complete Book Notes Selected',
      description: isHindi
        ? `${classItem.name} ${subject.name} (${langLabelHi}) की पूरी किताब के सभी अध्यायों के विस्तृत नोट्स बंडल खरीदने के लिए चयनित हैं।`
        : `Complete book detailed notes bundle (${langLabel}) covering all chapters of ${classItem.name} ${subject.name} is selected for purchase.`,
    });
  };

  const jumpLinks: EditorialJumpLink[] = [
    {
      id: 'notes-pdf-viewer',
      label: `Chapter ${chapterNum} Sample Notes Preview`,
    },
    {
      id: 'download-notes-options',
      label: 'Download Notes Options',
    },
    {
      id: 'chapter-notes-faq',
      label: `Frequently Asked Questions on CBSE Notes Class ${classItem.classNumber} ${subject.name} Chapter ${chapterNum}`,
    },
    {
      id: 'back-to-subject-chapters',
      label: `All ${classItem.name} ${subject.name} Chapters`,
      onClick: onBackToSubjectChapters,
    },
    {
      id: 'back-to-root-notes',
      label: 'CBSE Notes Class 9–12',
      onClick: onBackToAllNotes,
    },
  ];

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: 'Notes',
      onClick: onBackToAllNotes,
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
    <div ref={rootRef}>
      <EditorialDirectoryShell
      navAriaLabel="CBSE Chapter Notes PDF Navigation"
      jumpLinks={jumpLinks}
      breadcrumbs={breadcrumbs}
      breadcrumbRightAction={
        onLanguageChange ? (
          <NotesChangeLanguageButton
            language={initialLanguage}
            onChange={handleGlobalLanguageChange}
          />
        ) : undefined
      }
    >
      {initialLanguage === 'hindi' && !hasHindi && (
        <NotesHindiFallbackNotice
          message="Hindi PDF notes are not yet available for this chapter. Showing English notes."
          className="mb-4"
        />
      )}
      {/* ── MAIN CHAPTER HEADING (Mirrors NCERT Solutions Step 3) ── */}
      <h1 className={EDITORIAL_HEADING_CLASS}>
        CBSE Notes for {classItem.name} {subject.name} Chapter {chapterNum} – {chapter.name}
      </h1>

      {/* ── INTRO PARAGRAPH 1 ── */}
      <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          CBSE Notes for {classItem.name} {subject.name} Chapter {chapterNum} {chapter.name}
        </strong>{' '}
        are prepared by subject educators at IDL Education to make chapter revision fast, clear, and exam-focused. These concise chapter summaries cover core concepts, definitions, formulas, and key takeaways so students can prepare efficiently for school assessments and board exams. Reviewing complete{' '}
        <button
          type="button"
          onClick={onBackToClass}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          CBSE Notes for {classItem.name}
        </button>{' '}
        helps learners build a reliable quick-revision habit across every subject.
      </p>

      {/* ── INTRO PARAGRAPH 2 ── */}
      <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        {notesDoc.introSummary} Revising with these{' '}
        <button
          type="button"
          onClick={onBackToSubjectChapters}
          className={cn('cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
        >
          CBSE Notes
        </button>{' '}
        alongside step-by-step{' '}
        <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
          NCERT Solutions
        </Link>{' '}
        strengthens conceptual clarity and exam readiness in line with current CBSE syllabus guidelines.
      </p>

      {/* ── SAMPLE SHORT NOTES FULL-WIDTH PDF PREVIEW (Language picked at Step 2; Download in Card 1) ── */}
      <EditorialPdfDocumentViewer
        sectionId="notes-pdf-viewer"
        className="mt-7"
        heading={
          isHindi
            ? `${classItem.name} ${subject.name} अध्याय ${chapterNum} – शॉर्ट नोट्स प्रीव्यू`
            : `${classItem.name} ${subject.name} Chapter ${chapterNum} – Short Notes Preview`
        }
        showDownloadButton={false}
        fileName={pdfFileName}
        sheetHeaderTitle={
          isHindi
            ? `${classItem.name} ${subject.name} नोट्स • अध्याय ${chapterNum}`
            : `CBSE Notes for ${classItem.name} ${subject.name} Chapter ${chapterNum}`
        }
        sheetHeaderSubtitle={chapter.name}
        pdfHeaderRightLabel={`CBSE Notes | ${classItem.name} ${subject.name} | Chapter ${chapterNum}`}
        pdfChapterTitle={`Chapter ${chapterNum}: ${chapter.name}`}
        pdfFooterLabel={
          isHindi
            ? `IDL Education — ${classItem.name} ${subject.name} अध्याय ${chapterNum} नोट्स`
            : `IDL Education — CBSE Notes for ${classItem.name} ${subject.name} Chapter ${chapterNum}`
        }
        pages={pdfPages}
        isHindi={isHindi}
        fullBleedClassName="-mx-5 sm:-mx-8"
        downloadTriggerRef={downloadTriggerRef}
      />

      {/* ── THREE-CARD DOWNLOAD NOTES OPTIONS (Free Short Notes / Chapter Pack / Full Book) ── */}
      <section id="download-notes-options" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-9 pt-7 border-t border-[#E5ECF6] dark:border-slate-800">
        <NotesDownloadOptionsCards
          selectedLanguage={language}
          availableLanguages={availableLanguages}
          showCardLanguageToggle={false}
          onLanguageChange={handleGlobalLanguageChange}
          chapterNumber={chapter.number}
          subjectName={`${classItem.name} ${subject.name}`}
          onSelectOption={handleStudyKitOption}
        />
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS (Mirrors NCERT Solutions Step 3) ── */}
      <section id="chapter-notes-faq" className="scroll-mt-[148px] sm:scroll-mt-[156px] mt-9 sm:mt-11">
        <h2 className={cn('mb-4 sm:mb-5', EDITORIAL_HEADING_CLASS)}>
          Frequently Asked Questions on CBSE Notes for {classItem.name} {subject.name} Chapter {chapterNum}
        </h2>

        <div className="space-y-6">
          <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3 items-start">
            <span className="whitespace-nowrap text-[15px] sm:text-[15.5px] font-[600] leading-[1.5] tabular-nums text-[#475E82] dark:text-slate-400">
              Q1
            </span>
            <div className="min-w-0">
              <h3 className="w-full [text-wrap:wrap] text-[15px] sm:text-[15.5px] font-[600] text-[#0F2952] dark:text-white leading-[1.5] tracking-[0]">
                Why should we download CBSE Notes for {classItem.name} {subject.name} Chapter {chapterNum}?
              </h3>
              <p className={cn('mt-1.5 w-full', EDITORIAL_PARAGRAPH_CLASS)}>
                These concise chapter notes summarise every essential definition, key rule, and exam point in a clean PDF format. Students can revise Chapter {chapterNum} quickly before tests and annual examinations without rereading the entire textbook.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3 items-start">
            <span className="whitespace-nowrap text-[15px] sm:text-[15.5px] font-[600] leading-[1.5] tabular-nums text-[#475E82] dark:text-slate-400">
              Q2
            </span>
            <div className="min-w-0">
              <h3 className="w-full [text-wrap:wrap] text-[15px] sm:text-[15.5px] font-[600] text-[#0F2952] dark:text-white leading-[1.5] tracking-[0]">
                Are these {classItem.name} {subject.name} Chapter {chapterNum} notes aligned with NCERT?
              </h3>
              <p className={cn('mt-1.5 w-full', EDITORIAL_PARAGRAPH_CLASS)}>
                Yes, IDL Education organises all chapter notes directly around the current CBSE NCERT curriculum so learners can study concepts alongside textbook exercises effortlessly.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-2.5 sm:gap-x-3 items-start">
            <span className="whitespace-nowrap text-[15px] sm:text-[15.5px] font-[600] leading-[1.5] tabular-nums text-[#475E82] dark:text-slate-400">
              Q3
            </span>
            <div className="min-w-0">
              <h3 className="w-full [text-wrap:wrap] text-[15px] sm:text-[15.5px] font-[600] text-[#0F2952] dark:text-white leading-[1.5] tracking-[0]">
                Give an overview of concepts present in CBSE Notes for {classItem.name} {subject.name} Chapter {chapterNum}.
              </h3>
              <p className={cn('mt-1.5 w-full', EDITORIAL_PARAGRAPH_CLASS)}>
                The key concepts covered across this chapter are listed below:
              </p>
              <ol className="mt-2 list-decimal pl-5 space-y-1 text-[14.5px] sm:text-[15px] font-[500] leading-[1.64] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
                {notesDoc.conceptOverview.map((topic, idx) => (
                  <li key={idx} className="min-w-0 break-words">
                    {topic}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>
    </EditorialDirectoryShell>
    </div>
  );
}
