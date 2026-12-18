'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  Sparkles,
  Check,
  CheckCircle2,
  ChevronDown,
  Lightbulb,
} from 'lucide-react';
import { type ChapterItem } from '@/lib/study-resources-data';
import {
  getClass9ChapterData,
  type UniversalChapterNotesData,
  type ChapterTopic,
} from '@/lib/class-9-notes-data';
import { useToast } from '@/hooks/use-toast';
import { StudyResourceBreadcrumb } from '@/components/study-resources/study-resource-breadcrumb';
import {
  CHAPTER_FOCUS_RING,
  ChapterAccentBar,
  ChapterContentsBox,
  ChapterNumberedSectionBar,
  ChapterSinglePageBanner,
  type ChapterContentNavItem,
} from '@/components/study-resources/chapter-reader-chrome';
import { cn } from '@/lib/utils';

export interface ChapterNotesReaderProps {
  classId?: string;
  className?: string;
  subjectId?: string;
  subjectName?: string;
  currentChapter: ChapterItem;
  chapterIndex: number;
  chapterListUrl?: string;
  chapterData?: UniversalChapterNotesData;
}

function getHindiSubjectName(id: string, fallbackName: string): string {
  switch (id.toLowerCase()) {
    case 'science':
      return 'विज्ञान';
    case 'maths':
    case 'mathematics':
      return 'गणित';
    case 'english':
      return 'अंग्रेज़ी';
    case 'social-science':
    case 'sst':
      return 'सामाजिक विज्ञान';
    case 'political-science':
      return 'राजनीति विज्ञान';
    default:
      return fallbackName;
  }
}

export function ChapterNotesReader({
  classId = '9',
  className = 'Class 9',
  subjectId = 'science',
  subjectName = 'Science',
  currentChapter,
  chapterIndex: _chapterIndex,
  chapterListUrl = '/study-resources?class=9&subject=science',
  chapterData,
}: ChapterNotesReaderProps) {
  const { toast } = useToast();
  const [language, setLanguage] = useState<'english' | 'hindi'>('english');
  const [activeSection, setActiveSection] = useState<string>('chapter-overview');

  useEffect(() => {
    const langParam = new URLSearchParams(window.location.search)
      .get('lang')
      ?.toLowerCase();
    if (langParam === 'hindi' || langParam === 'english') {
      setLanguage(langParam);
    }
  }, []);

  const handleLanguageChange = (nextLang: 'english' | 'hindi') => {
    setLanguage(nextLang);
    const params = new URLSearchParams(window.location.search);
    params.set('lang', nextLang);
    const query = params.toString();
    const nextUrl = query ? `${window.location.pathname}?${query}` : window.location.pathname;
    window.history.replaceState(null, '', nextUrl);
  };

  // Expand the first question by default for immediate exam context
  const [expandedQuestions, setExpandedQuestions] = useState<Record<string, boolean>>({
    q1: true,
    'm-q1': true,
    'eng-q1': true,
    'sst-q1': true,
  });

  const isHindi = language === 'hindi';
  const data: UniversalChapterNotesData =
    chapterData || getClass9ChapterData(subjectId, currentChapter.slug);

  const classLabel = isHindi ? `कक्षा ${classId}` : `Class ${classId}`;
  const subjectLabel = isHindi
    ? getHindiSubjectName(subjectId, subjectName)
    : subjectName;

  const topicCount = data.topics.length;
  const quickRevisionNumber = topicCount + 1;
  const examQuestionsNumber = topicCount + 2;
  const downloadNotesNumber = topicCount + 3;

  const contentsItems: ChapterContentNavItem[] = useMemo(
    () => [
      ...data.topics.map((t, idx) => ({
        id: t.id,
        number: String(idx + 1),
        label: isHindi ? t.titleHi : t.titleEn,
        children: t.subTopics?.map((sub, sIdx) => ({
          id: `${t.id}-sub-${sIdx}`,
          label: isHindi ? sub.subtitleHi : sub.subtitleEn,
        })),
      })),
      {
        id: 'quick-revision',
        number: String(quickRevisionNumber),
        label: isHindi ? 'त्वरित पुनरीक्षण बिंदु' : 'Quick Revision Key Takeaways',
      },
      {
        id: 'board-questions',
        number: String(examQuestionsNumber),
        label: isHindi ? 'परीक्षा उपयोगी महत्वपूर्ण प्रश्न' : 'Important Examination Questions',
      },
      {
        id: 'download-notes',
        number: String(downloadNotesNumber),
        label: isHindi ? 'नोट्स डाउनलोड (PDF)' : 'Download Notes (PDF)',
      },
    ],
    [data.topics, downloadNotesNumber, examQuestionsNumber, isHindi, quickRevisionNumber]
  );

  // Active section scroll spy
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 160;
      for (let i = contentsItems.length - 1; i >= 0; i--) {
        const el = document.getElementById(contentsItems[i].id);
        if (el && el.offsetTop <= scrollPosition) {
          setActiveSection(contentsItems[i].id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [contentsItems]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (!element) return;
    const headerOffset = 92;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth',
    });
    setActiveSection(id);
  };

  const handleDownloadClick = (type: 'free' | 'premium') => {
    if (type === 'free') {
      toast({
        title: 'Free Revision PDF Preview Ready',
        description: `Official printable PDF for ${className} ${subjectName} Chapter ${currentChapter.number} will download automatically upon syllabus release.`,
      });
    } else {
      toast({
        title: 'Premium Full Study Kit',
        description: `Complete study kit for Chapter ${currentChapter.number} with diagrams & formula sheets is verified and ready.`,
      });
    }
  };

  const toggleQuestion = (id: string) => {
    setExpandedQuestions((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const allQuestionsExpanded =
    data.boardQuestions.length > 0 &&
    data.boardQuestions.every((q) => !!expandedQuestions[q.id]);

  const toggleAllQuestions = () => {
    const nextState: Record<string, boolean> = {};
    data.boardQuestions.forEach((q) => {
      nextState[q.id] = !allQuestionsExpanded;
    });
    setExpandedQuestions(nextState);
  };

  const headerEyebrow = isHindi
    ? `${classLabel} • ${subjectLabel} • अध्याय ${data.chapterNumber}`
    : `${classLabel} • ${subjectLabel} • Chapter ${data.chapterNumber}`;

  const chapterTitle = isHindi ? data.titleHi : data.titleEn;
  const overviewParagraphs = isHindi ? data.overviewHi : data.overviewEn;

  return (
    <div className="min-h-screen bg-[#F4F7FB] dark:bg-slate-950 text-[#0F244D] dark:text-slate-100 selection:bg-blue-100 selection:text-[#0F244D] pt-4 pb-20 sm:pt-6 overflow-x-hidden">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* ── 1. BREADCRUMB ── */}
        <StudyResourceBreadcrumb
          className="mb-4"
          items={[
            { label: 'Notes', href: '/resources/notes' },
            { label: className, href: `/study-resources?class=${classId}` },
            { label: subjectName, href: chapterListUrl },
            { label: chapterTitle },
          ]}
        />

        {/* ── 2. SINGLE UNIFIED NOTES PAGE SHEET ── */}
        <article className="rounded-2xl border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_4px_rgba(15,36,77,0.04)] overflow-hidden">
          <ChapterSinglePageBanner
            eyebrow={headerEyebrow}
            title={chapterTitle}
            language={language}
            onLanguageChange={handleLanguageChange}
            isHindi={isHindi}
          />

          <main className="p-5 sm:p-8 lg:p-10 space-y-7 sm:space-y-8">
            {/* Inline Contents Box at Page Start */}
            <ChapterContentsBox
              items={contentsItems}
              activeSection={activeSection}
              onSelectSection={scrollToSection}
              isHindi={isHindi}
            />

            {/* Chapter Overview Intro directly beneath Contents */}
            <section id="chapter-overview" className="space-y-3">
              {overviewParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-[15px] sm:text-[16px] font-normal text-[#334155] dark:text-slate-300 leading-[1.82]"
                >
                  {idx === 0 && (
                    <strong className="font-bold text-[#0F244D] dark:text-white mr-1.5">
                      {chapterTitle}:
                    </strong>
                  )}
                  {para}
                </p>
              ))}
            </section>

            {/* Numbered Topic Sections inside the same unified page */}
            {data.topics.map((topic: ChapterTopic, idx: number) => {
              const topicNum = idx + 1;

              return (
                <section key={topic.id} id={topic.id} className="pt-1">
                  <ChapterNumberedSectionBar
                    as="h2"
                    number={topicNum}
                    title={isHindi ? topic.titleHi : topic.titleEn}
                    eyebrow={topic.badge}
                  />

                  <div className="space-y-4">
                    {topic.summaryHi && (
                      <p className="px-4 py-3 rounded-r-xl bg-[#F8FAFC] dark:bg-slate-800/50 border-y border-r border-[#E2E8F0] dark:border-slate-800 border-l-[3px] border-l-[#155EEF] text-[14.5px] sm:text-[15px] font-normal text-[#1E293B] dark:text-slate-200 leading-[1.72]">
                        {isHindi ? topic.summaryHi : topic.summaryEn}
                      </p>
                    )}

                    {topic.keyStats && topic.keyStats.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                        {topic.keyStats.map((stat, sIdx) => (
                          <div
                            key={sIdx}
                            className="rounded-xl p-3 bg-[#F8FAFC] dark:bg-slate-800/50 border border-[#E2E8F0] dark:border-slate-800 text-center"
                          >
                            <span className="block text-[10.5px] sm:text-[11px] font-bold text-[#64748B] dark:text-slate-400 uppercase tracking-[0.05em] mb-1">
                              {isHindi ? stat.labelHi : stat.labelEn}
                            </span>
                            <span className="block text-[15px] sm:text-[16px] font-bold text-[#0F244D] dark:text-blue-400">
                              {stat.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {((isHindi ? topic.bulletPointsHi : topic.bulletPointsEn) || []).length > 0 && (
                      <ul className="space-y-2.5 pl-1">
                        {((isHindi ? topic.bulletPointsHi : topic.bulletPointsEn) || []).map(
                          (point, pIdx) => (
                            <li key={pIdx} className="flex items-start gap-3">
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#155EEF] dark:bg-blue-400 mt-2.5 shrink-0"
                              />
                              <p className="text-[15px] sm:text-[15.5px] font-normal text-[#334155] dark:text-slate-300 leading-[1.78] flex-1">
                                {point}
                              </p>
                            </li>
                          )
                        )}
                      </ul>
                    )}

                    {topic.subTopics && topic.subTopics.length > 0 && (
                      <div className="pt-2 space-y-4">
                        {topic.subTopics.map((sub, sIdx) => (
                          <div
                            key={sIdx}
                            id={`${topic.id}-sub-${sIdx}`}
                            className="pl-1 sm:pl-2 space-y-2.5"
                          >
                            <h3 className="flex items-center gap-2.5 text-[15.5px] sm:text-[16.5px] font-bold text-[#0F244D] dark:text-white">
                              <ChapterAccentBar className="w-[3px] h-4" />
                              <span>{isHindi ? sub.subtitleHi : sub.subtitleEn}</span>
                            </h3>
                            <ul className="space-y-2 pl-3">
                              {(isHindi ? sub.pointsHi : sub.pointsEn).map((p, pIdx) => (
                                <li key={pIdx} className="flex items-start gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="w-1.5 h-1.5 rounded-full bg-[#64748B] dark:bg-slate-400 mt-2.5 shrink-0"
                                  />
                                  <p className="text-[14.5px] sm:text-[15px] font-normal text-[#334155] dark:text-slate-300 leading-[1.75] flex-1">
                                    {p}
                                  </p>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}

                    {topic.calloutBox && (
                      <div className="rounded-xl border border-[#FDE68A] dark:border-amber-900/40 border-l-[3px] border-l-[#D97706] bg-[#FFFBEB]/70 dark:bg-amber-950/20 p-4 sm:p-5">
                        <div className="flex items-center gap-2 text-[11px] sm:text-[11.5px] font-bold uppercase tracking-[0.06em] text-[#B45309] dark:text-amber-400 mb-1.5">
                          <Lightbulb className="w-4 h-4 text-[#D97706]" />
                          <span>
                            {isHindi ? topic.calloutBox.titleHi : topic.calloutBox.titleEn}
                          </span>
                        </div>
                        <p className="text-[14.5px] sm:text-[15px] font-normal text-[#334155] dark:text-slate-200 leading-[1.72]">
                          {isHindi ? topic.calloutBox.contentHi : topic.calloutBox.contentEn}
                        </p>
                      </div>
                    )}
                  </div>
                </section>
              );
            })}

            {/* Quick Revision Takeaways */}
            <section id="quick-revision" className="pt-1">
              <ChapterNumberedSectionBar
                as="h2"
                number={quickRevisionNumber}
                title={isHindi ? 'त्वरित पुनरीक्षण बिंदु' : 'Quick Revision Key Takeaways'}
                eyebrow={`${data.quickRevisionPointsHi.length} ${isHindi ? 'मुख्य बिंदु' : 'Key Points'}`}
              />

              <ul className="space-y-2.5 pl-1">
                {(isHindi
                  ? data.quickRevisionPointsHi
                  : data.quickRevisionPointsEn
                ).map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#EFF6FF] dark:bg-blue-950 text-[#155EEF] dark:text-blue-300 border border-[#BFDBFE] dark:border-blue-800 text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <p className="text-[15px] sm:text-[15.5px] font-normal text-[#334155] dark:text-slate-300 leading-[1.75] flex-1">
                      {point}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Important Examination Questions */}
            <section id="board-questions" className="pt-1">
              <ChapterNumberedSectionBar
                as="h2"
                number={examQuestionsNumber}
                title={
                  isHindi
                    ? 'परीक्षा उपयोगी महत्वपूर्ण प्रश्न'
                    : 'Important Examination Questions'
                }
                rightSlot={
                  <button
                    type="button"
                    onClick={toggleAllQuestions}
                    className={cn(
                      'text-[12px] sm:text-[12.5px] font-semibold text-[#155EEF] dark:text-blue-400 hover:text-[#0F244D] dark:hover:text-white transition-colors cursor-pointer rounded px-1 py-0.5',
                      CHAPTER_FOCUS_RING
                    )}
                  >
                    {allQuestionsExpanded
                      ? isHindi
                        ? 'सभी बंद करें'
                        : 'Collapse All'
                      : isHindi
                        ? 'सभी खोलें'
                        : 'Expand All'}
                  </button>
                }
              />

              <div className="space-y-3">
                {data.boardQuestions.map((q) => {
                  const isExpanded = !!expandedQuestions[q.id];
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 overflow-hidden bg-white dark:bg-slate-900 transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => toggleQuestion(q.id)}
                        aria-expanded={isExpanded}
                        className={cn(
                          'w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-[#F8FAFC] dark:hover:bg-slate-800/50 transition-colors cursor-pointer',
                          CHAPTER_FOCUS_RING
                        )}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#EFF6FF] text-[#155EEF] dark:bg-blue-950 dark:text-blue-300 border border-[#BFDBFE]/60 dark:border-blue-900 shrink-0 mt-0.5 tabular-nums">
                            {q.marks}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#64748B] dark:text-slate-400 mb-0.5">
                              {isHindi ? q.typeHi : q.typeEn}
                            </span>
                            <span className="block text-[15px] sm:text-[15.5px] font-bold text-[#0F244D] dark:text-white leading-snug">
                              {isHindi ? q.questionHi : q.questionEn}
                            </span>
                          </div>
                        </div>
                        <ChevronDown
                          className={cn(
                            'w-4 h-4 text-[#64748B] shrink-0 mt-1 transition-transform duration-150',
                            isExpanded && 'rotate-180 text-[#155EEF]'
                          )}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-[#F1F5F9] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/30">
                          <div className="font-bold text-[#155EEF] dark:text-blue-400 mb-1.5 flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.05em]">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            <span>
                              {isHindi ? 'आदर्श उत्तर (Model Answer):' : 'Model Answer'}
                            </span>
                          </div>
                          <div className="text-[14.5px] sm:text-[15px] font-normal leading-[1.78] text-[#334155] dark:text-slate-200 whitespace-pre-line">
                            {isHindi ? q.answerHi : q.answerEn}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Download Notes */}
            <section id="download-notes" className="pt-1">
              <ChapterNumberedSectionBar
                as="h2"
                number={downloadNotesNumber}
                title={isHindi ? 'नोट्स डाउनलोड (PDF)' : 'Download Notes'}
                eyebrow="STUDY KIT"
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 items-stretch">
                {/* CARD 1: Free Revision Notes */}
                <div className="bg-[#F8FAFC] dark:bg-slate-800/40 border border-[#E2E8F0] dark:border-slate-800 rounded-2xl p-5 flex flex-col justify-between transition-colors hover:border-[#BFDBFE]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#64748B] dark:text-slate-400">
                        Quick Revision
                      </span>
                    </div>

                    <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0F244D] dark:text-white">
                      Free Revision Notes
                    </h3>

                    <p className="mt-1 text-[13px] text-[#64748B] dark:text-slate-400 leading-normal">
                      {isHindi
                        ? 'त्वरित रिवीजन के लिए संक्षिप्त एवं सटीक नोट्स।'
                        : 'Short and focused notes for quick revision.'}
                    </p>

                    <ul className="mt-4 space-y-2.5 text-[13px] text-[#334155] dark:text-slate-300">
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#155EEF] shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Essential concepts (मुख्य अवधारणाएं)'
                            : 'Essential concepts'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#155EEF] shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Key definitions (प्रमुख परिभाषाएं)'
                            : 'Key definitions'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#155EEF] shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Quick revision points (रिवीजन बिंदु)'
                            : 'Quick revision points'}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 mt-5 border-t border-[#E2E8F0] dark:border-slate-700/60">
                    <button
                      type="button"
                      id="download-free-pdf-btn"
                      onClick={() => handleDownloadClick('free')}
                      className={cn(
                        'w-full h-11 rounded-xl border border-[#155EEF] bg-white dark:bg-slate-900 text-[#155EEF] hover:bg-[#EFF6FF] dark:hover:bg-blue-950/50 font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]',
                        CHAPTER_FOCUS_RING
                      )}
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Free PDF (Demo Preview)</span>
                    </button>
                    <p className="mt-2 text-center text-[11px] text-[#94A3B8] font-medium">
                      PDF connection ready for official syllabus
                    </p>
                  </div>
                </div>

                {/* CARD 2: Premium Full Notes (RECOMMENDED) */}
                <div className="bg-white dark:bg-slate-900 border-2 border-[#155EEF] rounded-2xl p-5 flex flex-col justify-between transition-colors shadow-[0_2px_10px_-4px_rgba(21,94,239,0.14)]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#155EEF] dark:text-blue-400">
                        Complete Study Kit
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-blue-950 text-[#155EEF] dark:text-blue-300 border border-[#BFDBFE] dark:border-blue-800 text-[10px] font-bold uppercase tracking-[0.06em]">
                        RECOMMENDED
                      </span>
                    </div>

                    <h3 className="text-[17px] sm:text-[18px] font-bold text-[#0F244D] dark:text-white">
                      Premium Full Notes
                    </h3>

                    <p className="mt-1 text-[13px] text-[#64748B] dark:text-slate-400 leading-normal">
                      {isHindi
                        ? 'विस्तृत परीक्षा तैयारी हेतु सम्पूर्ण अध्याय नोट्स।'
                        : 'Complete chapter notes for detailed preparation.'}
                    </p>

                    <ul className="mt-4 space-y-2.5 text-[13px] text-[#334155] dark:text-slate-300">
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Detailed explanations (विस्तृत व्याख्या)'
                            : 'Detailed explanations'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Important examples (महत्वपूर्ण उदाहरण)'
                            : 'Important examples'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Diagrams & Mindmaps (आरेख व टाइमलाइन)'
                            : 'Diagrams & mindmaps'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Exam-focused points (परीक्षा केंद्रित बिंदु)'
                            : 'Exam-focused points'}
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0 stroke-[2.25]" />
                        <span>
                          {isHindi
                            ? 'Complete chapter coverage (सम्पूर्ण पाठ्यक्रम)'
                            : 'Complete chapter coverage'}
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="pt-4 mt-5 border-t border-[#F1F5F9] dark:border-slate-800">
                    <button
                      type="button"
                      id="download-premium-pdf-btn"
                      onClick={() => handleDownloadClick('premium')}
                      className={cn(
                        'w-full h-11 rounded-xl bg-[#0F244D] hover:bg-[#155EEF] text-white font-semibold text-[13px] transition-colors flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]',
                        CHAPTER_FOCUS_RING
                      )}
                    >
                      <Sparkles className="w-4 h-4 text-[#FACC15]" />
                      <span>Get Full Notes (Demo Preview)</span>
                    </button>
                    <p className="mt-2 text-center text-[11px] text-[#94A3B8] font-medium">
                      PDF connection ready for official syllabus
                    </p>
                  </div>
                </div>
              </div>
            </section>
          </main>
        </article>
      </div>
    </div>
  );
}
