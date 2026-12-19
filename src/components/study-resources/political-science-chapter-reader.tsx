'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import { type ChapterItem } from '@/lib/study-resources-data';
import { useToast } from '@/hooks/use-toast';
import { Class12BipolarityEnglishNotes } from './class-12-bipolarity-english-notes';
import { Class12BipolarityHindiNotes } from './class-12-bipolarity-hindi-notes';
import { Class12CentresOfPowerEnglishNotes } from './class-12-centres-of-power-english-notes';
import { Class12CentresOfPowerHindiNotes } from './class-12-centres-of-power-hindi-notes';
import { Class12SouthAsiaEnglishNotes } from './class-12-south-asia-english-notes';
import { StudyResourceBreadcrumb } from '@/components/study-resources/study-resource-breadcrumb';
import {
  CHAPTER_FOCUS_RING,
  ChapterContentsBox,
  ChapterSinglePageBanner,
  type ChapterContentNavItem,
  type StudyKitOptionType,
} from '@/components/study-resources/chapter-reader-chrome';
import { cn } from '@/lib/utils';

export interface PoliticalScienceChapterReaderProps {
  currentChapter: ChapterItem;
  chapterIndex: number;
}

interface RawTocEntry {
  id: string;
  label: string;
}

interface PolSciChapterConfig {
  chapterNumber: string;
  titleHi: string;
  titleEn: string;
  tocEn: RawTocEntry[];
  tocHi: RawTocEntry[];
}

const POLSCI_CHAPTER_CONFIGS: Record<string, PolSciChapterConfig> = {
  'the-end-of-bipolarity': {
    chapterNumber: '01',
    titleHi: 'दो ध्रुवीयता का अंत',
    titleEn: 'The End of Bipolarity',
    tocEn: [
      { id: 'mind-map', label: 'Chapter Mind Map (Overview)' },
      { id: 'section-1', label: 'What Was the Soviet System?' },
      { id: 'section-2', label: 'Weaknesses of the Soviet System' },
      { id: 'section-3', label: 'Gorbachev’s Reforms' },
      { id: 'section-4', label: 'How Disintegration Happened' },
      { id: 'section-5', label: 'Shock Therapy & Consequences' },
      { id: 'section-6', label: 'India–Russia Relationship' },
      { id: 'quick-recap', label: 'Quick Recap (Exam Night Revision)' },
      { id: 'practice-questions-1', label: 'Practice Questions: 1 Mark' },
      { id: 'practice-questions-2-4', label: 'Practice Questions: 2 & 4 Marks' },
      { id: 'practice-questions-6', label: 'Practice Questions: 6 Marks' },
      { id: 'mcqs', label: 'Multiple Choice Questions (MCQ)' },
      { id: 'assertion-reason', label: 'Assertion and Reason' },
      { id: 'answer-key', label: 'Official Answer Key' },
      { id: 'download-notes', label: 'Study Kit & PDF Downloads' },
    ],
    tocHi: [
      { id: 'mind-map', label: 'अध्याय का माइंड मैप (अवलोकन)' },
      { id: 'section-1', label: 'सोवियत प्रणाली क्या थी?' },
      { id: 'section-2', label: 'सोवियत प्रणाली की कमज़ोरियाँ' },
      { id: 'section-3', label: 'गोर्बाचेव के सुधार' },
      { id: 'section-4', label: 'विघटन कैसे हुआ' },
      { id: 'section-5', label: 'शॉक थेरेपी और उसके परिणाम' },
      { id: 'section-6', label: 'भारत और रूस के संबंध' },
      { id: 'quick-recap', label: 'झटपट दोहराव (परीक्षा से पूर्व)' },
      { id: 'practice-questions-1', label: 'अभ्यास प्रश्न: 1 अंक' },
      { id: 'practice-questions-2-4', label: 'अभ्यास प्रश्न: 2 और 4 अंक' },
      { id: 'practice-questions-6', label: 'अभ्यास प्रश्न: 6 अंक' },
      { id: 'mcqs', label: 'बहुविकल्पीय प्रश्न (MCQ)' },
      { id: 'assertion-reason', label: 'अभिकथन और कारण' },
      { id: 'answer-key', label: 'उत्तर कुंजी (Answer Key)' },
      { id: 'download-notes', label: 'स्टडी किट एवं पीडीएफ डाउनलोड' },
    ],
  },
  'contemporary-centres-of-power': {
    chapterNumber: '02',
    titleHi: 'सत्ता के समकालीन केंद्र',
    titleEn: 'Contemporary Centres of Power',
    tocEn: [
      { id: 'mind-map', label: 'Chapter Mind Map (Overview)' },
      { id: 'section-1', label: 'Why Alternative Centres Emerged?' },
      { id: 'section-2', label: 'The European Union' },
      { id: 'section-3', label: 'ASEAN & The “ASEAN Way”' },
      { id: 'section-4', label: 'China’s Economic Rise' },
      { id: 'section-5', label: 'India–China Relations' },
      { id: 'quick-recap', label: 'Quick Recap (Exam Night Revision)' },
      { id: 'practice-questions-1', label: 'Practice Questions: 1 Mark' },
      { id: 'practice-questions-2-4', label: 'Practice Questions: 2 & 4 Marks' },
      { id: 'practice-questions-6', label: 'Practice Questions: 6 Marks' },
      { id: 'mcqs', label: 'Multiple Choice Questions (MCQ)' },
      { id: 'assertion-reason', label: 'Assertion and Reason' },
      { id: 'answer-key', label: 'Official Answer Key' },
      { id: 'download-notes', label: 'Study Kit & PDF Downloads' },
    ],
    tocHi: [
      { id: 'mind-map', label: 'अध्याय का माइंड मैप (अवलोकन)' },
      { id: 'section-1', label: 'सत्ता के वैकल्पिक केंद्र क्यों उभरे?' },
      { id: 'section-2', label: 'यूरोपीय संघ (European Union)' },
      { id: 'section-3', label: 'आसियान एवं “आसियान शैली”' },
      { id: 'section-4', label: 'चीन का आर्थिक उत्थान' },
      { id: 'section-5', label: 'भारत–चीन संबंध' },
      { id: 'quick-recap', label: 'झटपट दोहराव (परीक्षा से पूर्व)' },
      { id: 'practice-questions-1', label: 'अभ्यास प्रश्न: 1 अंक' },
      { id: 'practice-questions-2-4', label: 'अभ्यास प्रश्न: 2 और 4 अंक' },
      { id: 'practice-questions-6', label: 'अभ्यास प्रश्न: 6 अंक' },
      { id: 'mcqs', label: 'बहुविकल्पीय प्रश्न (MCQ)' },
      { id: 'assertion-reason', label: 'अभिकथन और कारण' },
      { id: 'answer-key', label: 'उत्तर कुंजी (Answer Key)' },
      { id: 'download-notes', label: 'स्टडी किट एवं पीडीएफ डाउनलोड' },
    ],
  },
  'contemporary-south-asia': {
    chapterNumber: '03',
    titleHi: 'समकालीन दक्षिण एशिया',
    titleEn: 'Contemporary South Asia',
    tocEn: [
      { id: 'mind-map', label: 'Chapter Mind Map (Overview)' },
      { id: 'section-1', label: 'What Is South Asia?' },
      { id: 'section-2', label: 'The Path to Democracy' },
      { id: 'section-3', label: 'India and Pakistan' },
      { id: 'section-4', label: 'India and Its Other Neighbours' },
      { id: 'section-5', label: 'SAARC and Regional Cooperation' },
      { id: 'quick-recap', label: 'Quick Recap (Exam Night Revision)' },
      { id: 'practice-questions-1', label: 'Practice Questions: 1 Mark' },
      { id: 'practice-questions-2-4', label: 'Practice Questions: 2 and 4 Marks' },
      { id: 'practice-questions-6', label: 'Practice Questions: 6 Marks' },
      { id: 'mcqs', label: 'Multiple Choice Questions (MCQ)' },
      { id: 'assertion-reason', label: 'Assertion and Reason' },
      { id: 'answer-key', label: 'Official Answer Key' },
      { id: 'download-notes', label: 'Study Kit & PDF Downloads' },
    ],
    tocHi: [
      { id: 'mind-map', label: 'अध्याय का माइंड मैप (अवलोकन)' },
      { id: 'section-1', label: 'दक्षिण एशिया क्या है?' },
      { id: 'section-2', label: 'लोकतंत्र की राह' },
      { id: 'section-3', label: 'भारत और पाकिस्तान' },
      { id: 'section-4', label: 'भारत और उसके अन्य पड़ोसी' },
      { id: 'section-5', label: 'सार्क और क्षेत्रीय सहयोग' },
      { id: 'quick-recap', label: 'झटपट दोहराव (परीक्षा से पूर्व)' },
      { id: 'practice-questions-1', label: 'अभ्यास प्रश्न: 1 अंक' },
      { id: 'practice-questions-2-4', label: 'अभ्यास प्रश्न: 2 और 4 अंक' },
      { id: 'practice-questions-6', label: 'अभ्यास प्रश्न: 6 अंक' },
      { id: 'mcqs', label: 'बहुविकल्पीय प्रश्न (MCQ)' },
      { id: 'assertion-reason', label: 'अभिकथन और कारण' },
      { id: 'answer-key', label: 'उत्तर कुंजी (Answer Key)' },
      { id: 'download-notes', label: 'स्टडी किट एवं पीडीएफ डाउनलोड' },
    ],
  },
};

export function PoliticalScienceChapterReader({
  currentChapter,
}: PoliticalScienceChapterReaderProps) {
  const { toast } = useToast();
  const [language, setLanguage] = useState<'hindi' | 'english'>('english');
  const [activeSection, setActiveSection] = useState<string>('mind-map');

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

  const isHindi = language === 'hindi';
  const config =
    POLSCI_CHAPTER_CONFIGS[currentChapter.slug] ||
    POLSCI_CHAPTER_CONFIGS['the-end-of-bipolarity'];

  const contentsItems: ChapterContentNavItem[] = useMemo(() => {
    const rawList = isHindi ? config.tocHi : config.tocEn;
    return rawList.map((entry, idx) => ({
      id: entry.id,
      number: String(idx + 1),
      label: entry.label,
    }));
  }, [config.tocEn, config.tocHi, isHindi]);

  // Scroll spy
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

  const handleDownloadClick = (type: StudyKitOptionType = 'short') => {
    if (type === 'short') {
      toast({
        title: isHindi ? 'निःशुल्क अध्याय शॉर्ट नोट्स' : 'Chapter Short Notes PDF',
        description: isHindi
          ? `कक्षा 12 राजनीति विज्ञान अध्याय ${config.chapterNumber} के त्वरित रिवीज़न शॉर्ट नोट्स डाउनलोड के लिए तैयार हैं।`
          : `Free quick-revision short notes PDF for Class 12 Political Science Chapter ${config.chapterNumber} is ready.`,
      });
    } else if (type === 'chapter-detailed') {
      toast({
        title: isHindi ? 'अध्याय विस्तृत नोट्स पैक' : 'Chapter Detailed Notes Selected',
        description: isHindi
          ? `कक्षा 12 राजनीति विज्ञान अध्याय ${config.chapterNumber} के विस्तृत नोट्स (माइंड मैप व सभी प्रश्न-उत्तर सहित) खरीदने के लिए चयनित हैं।`
          : `Single-chapter detailed notes pack for Class 12 Political Science Chapter ${config.chapterNumber} is selected for purchase.`,
      });
    } else {
      toast({
        title: isHindi ? 'पूरी किताब के सभी अध्यायों के नोट्स' : 'Complete Book Notes Selected',
        description: isHindi
          ? `कक्षा 12 राजनीति विज्ञान की पूरी पुस्तक के सभी अध्यायों के विस्तृत नोट्स बंडल खरीदने के लिए चयनित हैं।`
          : `Complete book detailed notes bundle covering all chapters of Class 12 Political Science is selected for purchase.`,
      });
    }
  };

  const chapterListUrl = '/study-resources?class=12&subject=political-science';
  const isChapter3 = currentChapter.slug === 'contemporary-south-asia';
  const isChapter2 = currentChapter.slug === 'contemporary-centres-of-power';

  const headerEyebrow = isHindi
    ? `कक्षा 12 • राजनीति विज्ञान • अध्याय ${config.chapterNumber}`
    : `Class 12 • Political Science • Chapter ${config.chapterNumber}`;

  const chapterTitle = isHindi ? config.titleHi : config.titleEn;

  return (
    <div className="min-h-screen bg-white dark:bg-slate-950 text-[#0F244D] dark:text-slate-100 selection:bg-blue-100 selection:text-[#0F244D] pt-4 pb-20 sm:pt-6 overflow-x-hidden">
      <div className="max-w-[1140px] mx-auto px-4 sm:px-6 lg:px-8 w-full">
        {/* ── 1. BREADCRUMBS ── */}
        <StudyResourceBreadcrumb
          className="mb-4"
          items={[
            { label: 'Notes', href: '/resources/notes' },
            { label: 'Class 12', href: '/study-resources?class=12' },
            { label: 'Political Science', href: chapterListUrl },
            { label: chapterTitle },
          ]}
        />

        {/* ── 2. UNIFIED NOTES FLOW WITH MATCHING SOFT OUTLINE SHEET ── */}
        <article className="space-y-4 sm:space-y-5">
          <ChapterSinglePageBanner
            eyebrow={headerEyebrow}
            title={chapterTitle}
            language={language}
            onLanguageChange={handleLanguageChange}
            isHindi={isHindi}
          />

          <main className="rounded-[6px] border border-[#EEF2F7] dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-7">
            <ChapterContentsBox
              items={contentsItems}
              activeSection={activeSection}
              onSelectSection={scrollToSection}
              isHindi={isHindi}
            />

            <div>
              {isChapter3 ? (
                !isHindi ? (
                  <Class12SouthAsiaEnglishNotes
                    onSwitchToHindi={() => handleLanguageChange('hindi')}
                    onDownloadClick={handleDownloadClick}
                  />
                ) : (
                  <div className="py-12 text-center space-y-4 font-hindi">
                    <div className="inline-flex p-3 rounded-full bg-[#EFF6FF] dark:bg-blue-950 text-[#155EEF]">
                      <Sparkles className="w-6 h-6" />
                    </div>
                    <h2 className="text-xl font-bold text-[#0F244D] dark:text-white">
                      अध्याय 3: समकालीन दक्षिण एशिया
                    </h2>
                    <p className="text-sm text-[#475569] dark:text-slate-300 max-w-md mx-auto">
                      हिंदी माध्यम नोट्स जल्द ही उपलब्ध कराए जाएंगे। अभी आप अंग्रेजी माध्यम में संपूर्ण नोट्स पढ़ सकते हैं।
                    </p>
                    <button
                      type="button"
                      onClick={() => handleLanguageChange('english')}
                      className={cn(
                        'px-5 py-2.5 rounded-[5px] bg-[#0F244D] hover:bg-[#155EEF] text-white font-semibold text-xs transition-colors cursor-pointer',
                        CHAPTER_FOCUS_RING
                      )}
                    >
                      View in English Medium (अंग्रेजी माध्यम में देखें)
                    </button>
                  </div>
                )
              ) : isChapter2 ? (
                !isHindi ? (
                  <Class12CentresOfPowerEnglishNotes
                    onSwitchToHindi={() => handleLanguageChange('hindi')}
                    onDownloadClick={handleDownloadClick}
                  />
                ) : (
                  <Class12CentresOfPowerHindiNotes
                    onSwitchToEnglish={() => handleLanguageChange('english')}
                    onDownloadClick={handleDownloadClick}
                  />
                )
              ) : !isHindi ? (
                <Class12BipolarityEnglishNotes
                  onSwitchToHindi={() => handleLanguageChange('hindi')}
                  onDownloadClick={handleDownloadClick}
                />
              ) : (
                <Class12BipolarityHindiNotes
                  onSwitchToEnglish={() => handleLanguageChange('english')}
                  onDownloadClick={handleDownloadClick}
                />
              )}
            </div>
          </main>
        </article>
      </div>
    </div>
  );
}
