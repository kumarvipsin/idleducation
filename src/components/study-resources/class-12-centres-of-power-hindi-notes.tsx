'use client';

import React from 'react';
import { ArrowDown } from 'lucide-react';
import {
  CHAPTER_PROSE_CLASS,
  CHAPTER_STRONG_CLASS,
  CHAPTER_TABLE_HEAD,
  CHAPTER_TABLE_WRAPPER,
  ChapterAnswerKeyCard,
  ChapterAssertionReasonList,
  ChapterDefinitionBox,
  ChapterExamTipBox,
  ChapterKeywordTags,
  ChapterMcqList,
  ChapterMindMapDiagram,
  ChapterNumberedFeatureCards,
  ChapterNumberedSectionBar,
  ChapterPracticeQuestionList,
  ChapterQuickRecapCard,
  ChapterStudyKitOptions,
  type StudyKitOptionType,
} from '@/components/study-resources/chapter-reader-chrome';

interface Class12CentresOfPowerHindiNotesProps {
  onSwitchToEnglish?: () => void;
  onDownloadClick?: (type: StudyKitOptionType) => void;
}

const CHAPTER_KEYWORDS = [
  'मास्ट्रिस्ट संधि',
  'यूरो',
  'आसियान शैली',
  'ARF',
  'खुले द्वार की नीति',
  'विशेष आर्थिक क्षेत्र',
] as const;

const MIND_MAP_NODES = [
  {
    title: '1 · वैकल्पिक केंद्र क्यों',
    desc: 'दो ध्रुवीयता के बाद नई शक्तियों का उदय',
  },
  {
    title: '2 · यूरोपीय संघ',
    desc: 'युद्ध की राख से बना आर्थिक और राजनीतिक संगठन',
  },
  {
    title: '3 · आसियान',
    desc: '‘आसियान शैली’ और तीन स्तंभों वाला समुदाय',
  },
  {
    title: '4 · चीन का उदय',
    desc: 'खुले द्वार की नीति और आर्थिक महाशक्ति बनना',
  },
  {
    title: '5 · चीन की चुनौतियाँ',
    desc: 'बेरोज़गारी, पर्यावरण और असमानता',
  },
  {
    title: '6 · भारत–चीन संबंध',
    desc: 'टकराव से व्यापार तक का सफ़र',
  },
] as const;

export function Class12CentresOfPowerHindiNotes({
  onSwitchToEnglish,
  onDownloadClick,
}: Class12CentresOfPowerHindiNotesProps) {
  return (
    <div className="space-y-8 sm:space-y-10 text-[#1E293B] dark:text-slate-100 font-hindi">
      {/* ── 1. CHAPTER MIND MAP ── */}
      <section id="mind-map">
        <ChapterMindMapDiagram
          heading="अध्याय का माइंड मैप: सब कुछ कैसे जुड़ा है"
          centerLines={['सत्ता के', 'समकालीन केंद्र']}
          centerMobileTitle="सत्ता के समकालीन केंद्र"
          nodes={MIND_MAP_NODES}
        />
      </section>

      {/* ── 2. KEYWORD PILLS ROW ── */}
      <section aria-label="मुख्य शब्द">
        <ChapterKeywordTags tags={CHAPTER_KEYWORDS} label="मुख्य शब्द" />
      </section>

      {/* ── 3. SECTION 1: वैकल्पिक केंद्र क्यों उभरे? ── */}
      <section id="section-1" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={1}
          title="वैकल्पिक केंद्र क्यों उभरे?"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          दो ध्रुवीय व्यवस्था के अंत के बाद यह प्रश्न उठा कि अमेरिकी वर्चस्व का विकल्प क्या हो सकता है। इसका एक उत्तर था:{' '}
          <strong className={CHAPTER_STRONG_CLASS}>क्षेत्रीय संगठन</strong>। यूरोप में{' '}
          <strong className={CHAPTER_STRONG_CLASS}>यूरोपीय संघ</strong> और एशिया में{' '}
          <strong className={CHAPTER_STRONG_CLASS}>आसियान</strong> ऐसे ही विकल्प बनकर उभरे, जबकि{' '}
          <strong className={CHAPTER_STRONG_CLASS}>चीन</strong> ने अपनी अर्थव्यवस्था के बल पर यह स्थान बनाया।
        </p>
      </section>

      {/* ── 4. SECTION 2: यूरोपीय संघ ── */}
      <section id="section-2" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={2}
          title="यूरोपीय संघ"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          दूसरे विश्वयुद्ध के बाद यूरोप तबाह हो चुका था। अमेरिका ने{' '}
          <strong className={CHAPTER_STRONG_CLASS}>मार्शल योजना</strong> के तहत सहायता दी और 1949 में{' '}
          <strong className={CHAPTER_STRONG_CLASS}>यूरोप परिषद</strong> बनी। धीरे-धीरे आर्थिक सहयोग बढ़ा और सोवियत खेमे के पतन के बाद यह प्रक्रिया तेज़ हो गई।
        </p>

        <ChapterDefinitionBox label="परिभाषा 1" badge="याद रखें">
          <strong className={CHAPTER_STRONG_CLASS}>यूरोपीय संघ (European Union)</strong> की स्थापना{' '}
          <strong className={CHAPTER_STRONG_CLASS}>7 फ़रवरी 1992 की मास्ट्रिस्ट संधि</strong> से हुई। इसने आर्थिक सहयोग को एक साझा विदेश व सुरक्षा नीति तथा साझा नागरिकता तक विस्तृत कर दिया।
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          संघ का अपना <strong className={CHAPTER_STRONG_CLASS}>झंडा, गान, स्थापना दिवस और साझा मुद्रा: यूरो</strong> है। इस अर्थ में यह केवल आर्थिक संगठन नहीं, बल्कि एक{' '}
          <strong className={CHAPTER_STRONG_CLASS}>राष्ट्र-राज्य जैसा</strong> स्वरूप रखता है।
        </p>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[28%]">
                  प्रभाव का क्षेत्र
                </th>
                <th className="px-4 py-3 sm:px-5">
                  यूरोपीय संघ की ताक़त
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  आर्थिक
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  विश्व की सबसे बड़ी अर्थव्यवस्थाओं में; इसकी मुद्रा यूरो डॉलर को चुनौती देती है; विश्व व्यापार में बड़ा हिस्सा
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  राजनीतिक–कूटनीतिक
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  फ्रांस सुरक्षा परिषद का स्थायी सदस्य; कई सदस्य अस्थायी सदस्य; इससे अमेरिकी नीतियों को प्रभावित करने की क्षमता
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  सैन्य
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  अमेरिका के बाद सबसे बड़ा रक्षा बजट; फ्रांस और ब्रिटेन के पास परमाणु हथियार
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ChapterExamTipBox label="सीमाएँ भी याद रखें" tone="gold">
          यूरोपीय संघ की अपनी कमज़ोरियाँ हैं। सदस्य देश अपनी{' '}
          <strong className={CHAPTER_STRONG_CLASS}>संप्रभुता</strong> छोड़ने को तैयार नहीं हैं; कुछ देशों ने यूरो नहीं अपनाया; और{' '}
          <strong className={CHAPTER_STRONG_CLASS}>2003 में साझा संविधान बनाने की कोशिश विफल</strong> रही। इसलिए विदेश और रक्षा नीति पर सदस्य अक्सर अलग-अलग रुख अपनाते हैं।
        </ChapterExamTipBox>
      </section>

      {/* ── 5. SECTION 3: आसियान ── */}
      <section id="section-3" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={3}
          title="आसियान"
        />

        <ChapterDefinitionBox label="परिभाषा 2" badge="याद रखें">
          <strong className={CHAPTER_STRONG_CLASS}>आसियान (ASEAN)</strong> की स्थापना{' '}
          <strong className={CHAPTER_STRONG_CLASS}>1967 में बैंकॉक घोषणा</strong> द्वारा पाँच देशों, इंडोनेशिया, मलेशिया, फ़िलीपींस, सिंगापुर और थाईलैंड, ने की। उद्देश्य थे आर्थिक विकास, सामाजिक प्रगति, सांस्कृतिक विकास और क्षेत्र में शांति।
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          आसियान की कार्यशैली को <strong className={CHAPTER_STRONG_CLASS}>‘आसियान शैली’</strong> कहते हैं: अनौपचारिक, टकराव-रहित और सहयोग पर आधारित बातचीत।
        </p>

        <ChapterNumberedFeatureCards
          spanLastIfOdd
          items={[
            {
              title: 'आसियान सुरक्षा समुदाय',
              desc: 'क्षेत्रीय विवाद सैन्य टकराव तक न पहुँचें: शांतिपूर्ण समाधान पर बल।',
            },
            {
              title: 'आसियान आर्थिक समुदाय',
              desc: 'साझा बाज़ार और उत्पादन आधार; निवेश, श्रम और पूँजी की आवाजाही आसान बनाना।',
            },
            {
              title: 'आसियान सामाजिक–सांस्कृतिक समुदाय',
              desc: 'क्षेत्र के लोगों के बीच सहयोग और साझा पहचान का विकास।',
            },
          ]}
        />

        <p className={CHAPTER_PROSE_CLASS}>
          <strong className={CHAPTER_STRONG_CLASS}>आसियान क्षेत्रीय मंच (ARF)</strong> की स्थापना{' '}
          <strong className={CHAPTER_STRONG_CLASS}>1994</strong> में हुई, जो सुरक्षा और विदेश नीति पर बातचीत का मंच है। आसियान की असली ताक़त{' '}
          <strong className={CHAPTER_STRONG_CLASS}>बातचीत और सहयोग</strong> है, सैन्य शक्ति नहीं। भारत ने भी सिंगापुर और थाईलैंड जैसे देशों से मुक्त व्यापार समझौते किए हैं।
        </p>
      </section>

      {/* ── 6. SECTION 4: चीन का आर्थिक उदय ── */}
      <section id="section-4" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={4}
          title="चीन का आर्थिक उदय"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          चीन ने अपनी अर्थव्यवस्था को धीरे-धीरे और सोच-समझकर खोला: एक ही झटके में नहीं, जैसा सोवियत संघ के बाद रूस ने किया था।
        </p>

        {/* Vertical Step Flow (5 Flow Nodes in clean IDL Navy/Blue sequence) */}
        <div className="space-y-2 max-w-2xl mx-auto my-5">
          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-300 mb-0.5 font-sans">
              1972
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              अमेरिका से संबंध सामान्य कर राजनीतिक अलगाव समाप्त किया
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-l-[3px] border-l-[#0F244D] bg-white dark:bg-slate-900 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-200 mb-0.5 font-sans">
              1973
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              चाऊ एन-लाई ने <strong className={CHAPTER_STRONG_CLASS}>चार आधुनिकीकरण</strong> का प्रस्ताव रखा: कृषि, उद्योग, विज्ञान-प्रौद्योगिकी और सेना
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-300 mb-0.5 font-sans">
              1978
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              देंग शियाओ पेंग ने <strong className={CHAPTER_STRONG_CLASS}>‘खुले द्वार की नीति’</strong> की घोषणा की
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-l-[3px] border-l-[#0F244D] bg-white dark:bg-slate-900 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-200 mb-0.5">
              क्रमिक निजीकरण
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              पहले कृषि, फिर उद्योग: इससे ग्रामीण आय और बचत बढ़ी
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#F3E2B3] dark:border-amber-700/50 border-l-[3px] border-l-[#D97706] bg-[#FFFDF5] dark:bg-amber-950/20 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#92400E] dark:text-amber-300 mb-0.5 font-sans">
              2001
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              विश्व व्यापार संगठन (WTO) की सदस्यता
            </div>
          </div>
        </div>

        <p className={CHAPTER_PROSE_CLASS}>
          विदेशी पूँजी और तकनीक लाने के लिए <strong className={CHAPTER_STRONG_CLASS}>विशेष आर्थिक क्षेत्र (SEZ)</strong> बनाए गए, जहाँ विदेशी निवेशकों को विशेष छूट मिली। इसी कारण चीन विश्व की सबसे तेज़ी से बढ़ती अर्थव्यवस्था बना।
        </p>

        <ChapterExamTipBox label="आम ग़लती" tone="gold">
          यह मत लिखिए कि चीन ने “शॉक थेरेपी” अपनाई। चीन ने{' '}
          <strong className={CHAPTER_STRONG_CLASS}>क्रमिक और नियंत्रित</strong> ढंग से बाज़ार खोला और राजनीतिक व्यवस्था पर कम्युनिस्ट पार्टी का नियंत्रण बनाए रखा: रूस की अचानक छलाँग इसके ठीक उलट थी।
        </ChapterExamTipBox>

        <p className={CHAPTER_PROSE_CLASS}>
          पर इस उदय की क़ीमत भी है: <strong className={CHAPTER_STRONG_CLASS}>बेरोज़गारी</strong>, ग्रामीण-शहरी और तटीय-भीतरी क्षेत्रों के बीच बढ़ती{' '}
          <strong className={CHAPTER_STRONG_CLASS}>असमानता</strong>, <strong className={CHAPTER_STRONG_CLASS}>पर्यावरण का नुक़सान</strong> और{' '}
          <strong className={CHAPTER_STRONG_CLASS}>भ्रष्टाचार</strong>।
        </p>
      </section>

      {/* ── 7. SECTION 5: भारत–चीन संबंध ── */}
      <section id="section-5" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={5}
          title="भारत–चीन संबंध"
        />

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[26%]">
                  दौर
                </th>
                <th className="px-4 py-3 sm:px-5">
                  क्या हुआ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  1962
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  सीमा विवाद पर युद्ध: संबंधों में लंबा अविश्वास
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  1976 के बाद
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  राजनयिक संबंध फिर बहाल; बातचीत की शुरुआत
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  1988 से
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  उच्चस्तरीय यात्राओं से रिश्ते सुधरे; सीमा विवाद अलग रखकर अन्य क्षेत्रों में सहयोग
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  आज
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  व्यापार तेज़ी से बढ़ा; पर सीमा विवाद और व्यापार असंतुलन बड़ी चुनौतियाँ बने हुए हैं
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 8. QUICK RECAP CONTAINER ── */}
      <section id="quick-recap">
        <ChapterQuickRecapCard
          heading="झटपट दोहराव: परीक्षा से एक रात पहले पढ़ें"
          points={[
            'यूरोपीय संघ की स्थापना 7 फ़रवरी 1992 की मास्ट्रिस्ट संधि से हुई; साझा मुद्रा यूरो',
            'यूरोपीय संघ का प्रभाव तीन तरह का: आर्थिक, राजनीतिक–कूटनीतिक और सैन्य',
            'इसकी सीमा: सदस्य देश संप्रभुता नहीं छोड़ना चाहते; 2003 का साझा संविधान विफल',
            'आसियान 1967 में बैंकॉक घोषणा से बना; संस्थापक पाँच देश',
            'आसियान समुदाय के तीन स्तंभ: सुरक्षा, आर्थिक और सामाजिक–सांस्कृतिक',
            'ARF 1994 में बना; आसियान की ताक़त बातचीत है, सैन्य शक्ति नहीं',
            'चीन: 1978 खुले द्वार की नीति, क्रमिक निजीकरण, SEZ, 2001 में WTO',
            'चीन का रास्ता क्रमिक था, रूस की शॉक थेरेपी जैसा अचानक नहीं',
          ]}
        />
      </section>

      {/* ── 9. PRACTICE QUESTIONS: 1 MARK ── */}
      <section id="practice-questions-1">
        <ChapterPracticeQuestionList
          heading="अभ्यास प्रश्न: 1 अंक"
          items={[
            { q: 'मास्ट्रिस्ट संधि कब हुई?', marks: '1 अंक' },
            { q: 'यूरोपीय संघ की साझा मुद्रा क्या है?', marks: '1 अंक' },
            { q: 'आसियान की स्थापना कब और किस घोषणा से हुई?', marks: '1 अंक' },
            { q: 'आसियान के पाँच संस्थापक देश कौन-से थे?', marks: '1 अंक' },
            { q: 'ARF की स्थापना किस वर्ष हुई?', marks: '1 अंक' },
            { q: '‘खुले द्वार की नीति’ किसने और कब घोषित की?', marks: '1 अंक' },
            { q: 'चीन WTO का सदस्य कब बना?', marks: '1 अंक' },
            { q: 'विशेष आर्थिक क्षेत्र (SEZ) क्या हैं?', marks: '1 अंक' },
          ]}
        />
      </section>

      {/* ── 10. PRACTICE QUESTIONS: 2 AND 4 MARKS ── */}
      <section id="practice-questions-2-4">
        <ChapterPracticeQuestionList
          heading="अभ्यास प्रश्न: 2 और 4 अंक"
          items={[
            { q: '‘आसियान शैली’ से क्या तात्पर्य है?', marks: '2 अंक' },
            { q: 'चार आधुनिकीकरण कौन-से थे?', marks: '2 अंक' },
            { q: 'यूरोपीय संघ को ‘राष्ट्र-राज्य जैसा’ क्यों कहा जाता है?', marks: '2 अंक' },
            { q: 'यूरोपीय संघ के आर्थिक, राजनीतिक और सैन्य प्रभाव का वर्णन कीजिए।', marks: '4 अंक' },
            { q: 'आसियान समुदाय के तीन स्तंभों को समझाइए।', marks: '4 अंक' },
            { q: 'चीन की आर्थिक सफलता के कारण बताइए।', marks: '4 अंक' },
            { q: 'चीन के आर्थिक उदय की चार समस्याएँ लिखिए।', marks: '4 अंक' },
          ]}
        />
      </section>

      {/* ── 11. PRACTICE QUESTIONS: 6 MARKS ── */}
      <section id="practice-questions-6">
        <ChapterPracticeQuestionList
          heading="अभ्यास प्रश्न: 6 अंक"
          items={[
            { q: 'यूरोपीय संघ एक प्रभावशाली क्षेत्रीय संगठन कैसे बना? उसकी सीमाओं का भी उल्लेख कीजिए।', marks: '6 अंक' },
            { q: 'चीन ने अपनी अर्थव्यवस्था किस क्रम में खोली? रूस की शॉक थेरेपी से इसकी तुलना कीजिए।', marks: '6 अंक' },
            { q: 'भारत और चीन के संबंधों के विकास का वर्णन कीजिए।', marks: '6 अंक' },
          ]}
        />
      </section>

      {/* ── 12. MULTIPLE CHOICE QUESTIONS ── */}
      <section id="mcqs">
        <ChapterMcqList
          heading="बहुविकल्पीय प्रश्न"
          markLabel="1 अंक"
          items={[
            {
              q: 'यूरोपीय संघ की स्थापना किस संधि से हुई?',
              options: ['(क) रोम संधि', '(ख) मास्ट्रिस्ट संधि', '(ग) वारसा संधि', '(घ) पेरिस संधि'],
            },
            {
              q: 'आसियान की स्थापना किस वर्ष हुई?',
              options: ['(क) 1957', '(ख) 1967', '(ग) 1978', '(घ) 1992'],
            },
            {
              q: '‘खुले द्वार की नीति’ किससे जुड़ी है?',
              options: ['(क) चाऊ एन-लाई', '(ख) माओ', '(ग) देंग शियाओ पेंग', '(घ) गोर्बाचेव'],
            },
            {
              q: 'ARF का संबंध किससे है?',
              options: ['(क) यूरोपीय संघ', '(ख) आसियान', '(ग) सार्क', '(घ) नाटो'],
            },
            {
              q: 'चीन WTO में शामिल हुआ:',
              options: ['(क) 1991', '(ख) 1995', '(ग) 2001', '(घ) 2005'],
            },
          ]}
        />
      </section>

      {/* ── 13. ASSERTION AND REASON ── */}
      <section id="assertion-reason">
        <ChapterAssertionReasonList
          heading="अभिकथन एवं कारण"
          optionsGuide={
            <>
              विकल्प: <strong className={CHAPTER_STRONG_CLASS}>(क)</strong> दोनों सही, कारण सही व्याख्या ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(ख)</strong> दोनों सही, पर व्याख्या नहीं ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(ग)</strong> अभिकथन सही, कारण ग़लत ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(घ)</strong> अभिकथन ग़लत, कारण सही।
            </>
          }
          assertionLabel="अभिकथन (A):"
          reasonLabel="कारण (R):"
          markLabel="1 अंक"
          items={[
            {
              a: 'आसियान की ताक़त उसकी सैन्य शक्ति है।',
              r: 'आसियान बातचीत और सहयोग की ‘आसियान शैली’ पर चलता है।',
            },
            {
              a: 'यूरोपीय संघ की विदेश नीति हमेशा एकमत नहीं होती।',
              r: 'सदस्य देश अपनी संप्रभुता छोड़ने को तैयार नहीं हैं।',
            },
          ]}
        />
      </section>

      {/* ── 14. ANSWER KEY ── */}
      <section id="answer-key">
        <ChapterAnswerKeyCard heading="उत्तर कुंजी">
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>बहुविकल्पीय 1–5:</strong>{' '}
            (ख) (ख) (ग) (ख) (ग)
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">·</span>
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>अभिकथन:</strong>{' '}
            1(घ): अभिकथन ग़लत, ताक़त बातचीत है · 2(क)
          </span>
        </ChapterAnswerKeyCard>
      </section>

      {/* ── 15. STUDY KIT & NOTES OPTIONS ── */}
      <section id="download-notes" className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
        <ChapterStudyKitOptions
          showSectionHeader
          isHindi={true}
          chapterNumber="02"
          subjectName="कक्षा 12 राजनीति विज्ञान"
          onSelectOption={(type) => onDownloadClick?.(type)}
        />
      </section>
    </div>
  );
}
