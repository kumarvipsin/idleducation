'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  CheckCircle2,
  ChevronDown,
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
  CHAPTER_MARKS_PILL,
  CHAPTER_PROSE_CLASS,
  CHAPTER_QA_CARD,
  CHAPTER_STRONG_CLASS,
  ChapterAccentBar,
  ChapterContentsBox,
  ChapterExamTipBox,
  ChapterNumberedSectionBar,
  ChapterSinglePageBanner,
  ChapterStudyKitOptions,
  type ChapterContentNavItem,
  type StudyKitOptionType,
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

  const handleDownloadClick = (type: StudyKitOptionType) => {
    if (type === 'short') {
      toast({
        title: isHindi ? 'निःशुल्क अध्याय शॉर्ट नोट्स तैयार' : 'Chapter Short Notes Ready',
        description: isHindi
          ? `${classLabel} ${subjectLabel} अध्याय ${currentChapter.number} के त्वरित रिवीज़न शॉर्ट नोट्स (PDF) प्रीव्यू के लिए तैयार हैं।`
          : `Free quick-revision short notes PDF for ${className} ${subjectName} Chapter ${currentChapter.number} is ready.`,
      });
    } else if (type === 'chapter-detailed') {
      toast({
        title: isHindi ? 'अध्याय विस्तृत नोट्स (सिंगल चैप्टर)' : 'Chapter Detailed Notes Selected',
        description: isHindi
          ? `${classLabel} ${subjectLabel} अध्याय ${currentChapter.number} के विस्तृत नोट्स एवं प्रश्न-उत्तर खरीदने के लिए चयनित हैं।`
          : `Complete detailed study kit for ${className} ${subjectName} Chapter ${currentChapter.number} is selected for single-chapter purchase.`,
      });
    } else {
      toast({
        title: isHindi ? 'सम्पूर्ण पुस्तक नोट्स बंडल (सभी अध्याय)' : 'Complete Book Notes Selected',
        description: isHindi
          ? `${classLabel} ${subjectLabel} की पूरी किताब के सभी अध्यायों के विस्तृत नोट्स बंडल खरीदने के लिए चयनित हैं।`
          : `Complete book detailed notes bundle covering all chapters of ${className} ${subjectName} is selected for purchase.`,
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
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-slate-950 text-[#0F244D] dark:text-slate-100 selection:bg-blue-100 selection:text-[#0F244D] pt-4 pb-20 sm:pt-6 overflow-x-hidden">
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

        {/* ── 2. UNIFIED NOTES FLOW WITH MATCHING SOFT OUTLINE SHEET ── */}
        <article className="space-y-3.5 sm:space-y-5">
          <ChapterSinglePageBanner
            eyebrow={headerEyebrow}
            title={chapterTitle}
            language={language}
            onLanguageChange={handleLanguageChange}
            isHindi={isHindi}
          />

          <main className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-7 lg:p-9 space-y-6 sm:space-y-8">
            {/* Inline Contents Box at Page Start */}
            <ChapterContentsBox
              items={contentsItems}
              activeSection={activeSection}
              onSelectSection={scrollToSection}
              isHindi={isHindi}
            />

            {/* Chapter Overview Intro directly beneath Contents */}
            <section id="chapter-overview" className="space-y-3.5 pb-6 border-b border-[#E2E8F0] dark:border-slate-800">
              {overviewParagraphs.map((para, idx) => (
                <p
                  key={idx}
                  className={CHAPTER_PROSE_CLASS}
                >
                  {idx === 0 && (
                    <strong className={cn(CHAPTER_STRONG_CLASS, 'mr-1.5')}>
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
                      <p className={cn(CHAPTER_PROSE_CLASS, 'px-4 py-3.5 rounded-[6px] bg-[#F5F8FF] dark:bg-slate-800/60 border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF]')}>
                        {isHindi ? topic.summaryHi : topic.summaryEn}
                      </p>
                    )}

                    {topic.keyStats && topic.keyStats.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {topic.keyStats.map((stat, sIdx) => (
                          <div
                            key={sIdx}
                            className="rounded-[6px] p-3.5 bg-[#FAFCFF] dark:bg-slate-800/60 border border-[#E2E8F0] dark:border-slate-700 text-center"
                          >
                            <span className="block text-[10.5px] sm:text-[11px] font-bold text-[#475569] dark:text-slate-400 uppercase tracking-[0.05em] mb-1">
                              {isHindi ? stat.labelHi : stat.labelEn}
                            </span>
                            <span className="block text-[15px] sm:text-[16px] font-bold text-[#0F244D] dark:text-blue-300">
                              {stat.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {((isHindi ? topic.bulletPointsHi : topic.bulletPointsEn) || []).length > 0 && (
                      <ul className="space-y-3 pl-1">
                        {((isHindi ? topic.bulletPointsHi : topic.bulletPointsEn) || []).map(
                          (point, pIdx) => (
                            <li key={pIdx} className="flex items-start gap-3">
                              <span
                                aria-hidden="true"
                                className="w-1.5 h-1.5 rounded-full bg-[#155EEF] dark:bg-blue-400 mt-3 shrink-0"
                              />
                              <p className={cn(CHAPTER_PROSE_CLASS, 'flex-1')}>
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
                            <h3 className="flex items-center gap-2.5 text-[16px] sm:text-[17px] font-bold text-[#0F244D] dark:text-white">
                              <ChapterAccentBar className="w-[3px] h-4" />
                              <span>{isHindi ? sub.subtitleHi : sub.subtitleEn}</span>
                            </h3>
                            <ul className="space-y-2.5 pl-3">
                              {(isHindi ? sub.pointsHi : sub.pointsEn).map((p, pIdx) => (
                                <li key={pIdx} className="flex items-start gap-2.5">
                                  <span
                                    aria-hidden="true"
                                    className="w-1.5 h-1.5 rounded-full bg-[#64748B] dark:bg-slate-400 mt-3 shrink-0"
                                  />
                                  <p className={cn(CHAPTER_PROSE_CLASS, 'flex-1')}>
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
                      <ChapterExamTipBox
                        label={isHindi ? topic.calloutBox.titleHi : topic.calloutBox.titleEn}
                      >
                        {isHindi ? topic.calloutBox.contentHi : topic.calloutBox.contentEn}
                      </ChapterExamTipBox>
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

              <ul className="space-y-3 pl-1">
                {(isHindi
                  ? data.quickRevisionPointsHi
                  : data.quickRevisionPointsEn
                ).map((point, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-[4px] bg-[#F1F5FF] dark:bg-slate-800 text-[#0F244D] dark:text-blue-300 border border-[#DBEAFE] dark:border-slate-700 text-[11.5px] font-bold flex items-center justify-center shrink-0 mt-1 tabular-nums">
                      {idx + 1}
                    </span>
                    <p className={cn(CHAPTER_PROSE_CLASS, 'flex-1')}>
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

              <div className={cn(CHAPTER_QA_CARD, 'divide-y divide-[#E2E8F0] dark:divide-slate-800 p-0 overflow-hidden')}>
                {data.boardQuestions.map((q) => {
                  const isExpanded = !!expandedQuestions[q.id];
                  return (
                    <div
                      key={q.id}
                      className="transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => toggleQuestion(q.id)}
                        aria-expanded={isExpanded}
                        className={cn(
                          'w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-[#FAFCFF] dark:hover:bg-slate-800/50 transition-colors cursor-pointer',
                          CHAPTER_FOCUS_RING
                        )}
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <span className={cn(CHAPTER_MARKS_PILL, 'mt-0.5')}>
                            {q.marks}
                          </span>
                          <div className="min-w-0">
                            <span className="block text-[11px] font-semibold uppercase tracking-[0.04em] text-[#475569] dark:text-slate-400 mb-0.5">
                              {isHindi ? q.typeHi : q.typeEn}
                            </span>
                            <span className="block text-[15.5px] sm:text-[16.5px] font-semibold text-[#0F244D] dark:text-white leading-snug">
                              {isHindi ? q.questionHi : q.questionEn}
                            </span>
                          </div>
                        </div>
                        <ChevronDown
                          className={cn(
                            'w-4 h-4 text-[#475569] shrink-0 mt-1 transition-transform duration-150',
                            isExpanded && 'rotate-180 text-[#155EEF]'
                          )}
                        />
                      </button>

                      {isExpanded && (
                        <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3.5 border-t border-[#E2E8F0] dark:border-slate-800 bg-[#FAFCFF] dark:bg-slate-800/40">
                          <div className="font-bold text-[#0F244D] dark:text-blue-300 mb-1.5 flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.06em]">
                            <CheckCircle2 className="w-4 h-4 text-[#155EEF]" />
                            <span>
                              {isHindi ? 'आदर्श उत्तर (Model Answer):' : 'Model Answer'}
                            </span>
                          </div>
                          <div className={cn(CHAPTER_PROSE_CLASS, 'whitespace-pre-line')}>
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
                title={isHindi ? 'नोट्स डाउनलोड करें' : 'Download Notes'}
              />

              <p
                className={cn(
                  'mb-4 text-[13px] sm:text-[14px] text-[#64748B] dark:text-slate-400',
                  isHindi && 'font-hindi'
                )}
              >
                {isHindi
                  ? 'अपनी तैयारी के लिए शॉर्ट नोट्स, विस्तृत नोट्स या पूरी किताब चुनें।'
                  : 'Pick short revision notes, detailed chapter notes, or the full book.'}
              </p>

              <ChapterStudyKitOptions
                isHindi={isHindi}
                chapterNumber={currentChapter.number}
                subjectName={subjectLabel}
                onSelectOption={handleDownloadClick}
              />
            </section>
          </main>
        </article>
      </div>
    </div>
  );
}
