'use client';

import React from 'react';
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
  ChapterTimelineList,
  type StudyKitOptionType,
} from '@/components/study-resources/chapter-reader-chrome';

interface Class12BipolarityHindiNotesProps {
  onSwitchToEnglish?: () => void;
  onDownloadClick?: (type: StudyKitOptionType) => void;
}

const CHAPTER_KEYWORDS = [
  'बर्लिन की दीवार',
  'वारसा संधि',
  'पेरेस्त्रोइका',
  'ग्लासनोस्त',
  'शॉक थेरेपी',
  'CIS',
  'दो ध्रुवीयता',
] as const;

const MIND_MAP_NODES = [
  {
    title: '1 · सोवियत प्रणाली',
    desc: 'समाजवाद, एकदलीय शासन और नियोजित अर्थव्यवस्था',
  },
  {
    title: '2 · कमज़ोरियाँ',
    desc: 'ठहरी अर्थव्यवस्था, हथियारों की होड़, अफ़ग़ानिस्तान',
  },
  {
    title: '3 · गोर्बाचेव के सुधार',
    desc: 'पेरेस्त्रोइका और ग्लासनोस्त',
  },
  {
    title: '4 · विघटन',
    desc: '1991 का तख़्तापलट, येल्तसिन और CIS',
  },
  {
    title: '5 · शॉक थेरेपी',
    desc: 'पूँजीवाद की ओर अचानक छलाँग और उसकी क़ीमत',
  },
  {
    title: '6 · भारत–रूस संबंध',
    desc: 'सामरिक साझेदारी और उसके लाभ',
  },
] as const;

const SOVIET_TIMELINE = [
  {
    date: '1985 मार्च',
    text: 'गोर्बाचेव कम्युनिस्ट पार्टी के महासचिव बने; सुधारों की शुरुआत',
    tone: 'navy',
  },
  {
    date: '1988 जून',
    text: 'लिथुआनिया में स्वतंत्रता आंदोलन; बाद में एस्टोनिया और लातविया तक फैला',
    tone: 'blue',
  },
  {
    date: '1989 अक्टूबर',
    text: 'वारसा संधि के देश अपना भविष्य तय करने को स्वतंत्र घोषित; नवम्बर में बर्लिन की दीवार गिरी',
    tone: 'navy',
  },
  {
    date: '1990 फ़रवरी',
    text: 'कम्युनिस्ट पार्टी का 72 वर्ष पुराना सत्ता-एकाधिकार समाप्त; बहुदलीय राजनीति की अनुमति',
    tone: 'blue',
  },
  {
    date: '1990 मार्च',
    text: 'लिथुआनिया: स्वतंत्रता घोषित करने वाला पहला गणराज्य',
    tone: 'navy',
  },
  {
    date: '1991 जून',
    text: 'येल्तसिन रूस के राष्ट्रपति निर्वाचित',
    tone: 'blue',
  },
  {
    date: '1991 अगस्त',
    text: 'कट्टरपंथियों का तख़्तापलट विफल',
    tone: 'navy',
  },
  {
    date: '1991 दिसम्बर',
    text: 'रूस, बेलारूस, यूक्रेन ने CIS बनाया; रूस को संयुक्त राष्ट्र में USSR की सीट',
    tone: 'blue',
  },
  {
    date: '25 दिसम्बर 1991',
    text: 'गोर्बाचेव का इस्तीफ़ा: सोवियत संघ का अंत',
    tone: 'gold',
  },
] as const;

export function Class12BipolarityHindiNotes({
  onSwitchToEnglish,
  onDownloadClick,
}: Class12BipolarityHindiNotesProps) {
  return (
    <div className="space-y-8 sm:space-y-10 text-[#1E293B] dark:text-slate-100 font-hindi">
      {/* ── 1. CHAPTER MIND MAP ── */}
      <section id="mind-map">
        <ChapterMindMapDiagram
          heading="अध्याय का माइंड मैप: सब कुछ कैसे जुड़ा है"
          centerLines={['दो ध्रुवीयता का', 'अंत']}
          centerMobileTitle="दो ध्रुवीयता का अंत"
          nodes={MIND_MAP_NODES}
        />
      </section>

      {/* ── 2. KEYWORD PILLS ROW ── */}
      <section aria-label="मुख्य शब्द">
        <ChapterKeywordTags tags={CHAPTER_KEYWORDS} label="मुख्य शब्द" />
      </section>

      {/* ── 3. SECTION 1: सोवियत प्रणाली क्या थी? ── */}
      <section id="section-1" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={1}
          title="सोवियत प्रणाली क्या थी?"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          <strong className={CHAPTER_STRONG_CLASS}>बर्लिन की दीवार</strong> पूँजीवादी और साम्यवादी दुनिया के बँटवारे का सबसे बड़ा प्रतीक थी: 1961 में बनी, 150 किलोमीटर से अधिक लंबी, 28 वर्ष खड़ी रही, और{' '}
          <strong className={CHAPTER_STRONG_CLASS}>9 नवम्बर 1989</strong> को जनता ने इसे गिरा दिया।
        </p>

        <ChapterDefinitionBox label="परिभाषा 1" badge="याद रखें">
          <strong className={CHAPTER_STRONG_CLASS}>सोवियत संघ (USSR)</strong> की स्थापना 1917 की समाजवादी क्रांति के बाद हुई। यह पूँजीवाद के विरोध में समानता पर आधारित समाज बनाने का प्रयास था, जिसमें निजी संपत्ति की संस्था समाप्त कर दी गई और उत्पादन के साधनों पर राज्य का स्वामित्व रहा।
        </ChapterDefinitionBox>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[26%]">
                  पक्ष
                </th>
                <th className="px-4 py-3 sm:px-5">
                  सोवियत प्रणाली की विशेषता
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  राजनीति
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  एकदलीय शासन: सोवियत कम्युनिस्ट पार्टी; कोई विपक्ष नहीं
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  अर्थव्यवस्था
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  राज्य द्वारा नियोजित और नियंत्रित; राज्य का स्वामित्व
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  खेमा
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  ‘दूसरी दुनिया’ या समाजवादी खेमा, <strong className={CHAPTER_STRONG_CLASS}>वारसा संधि</strong> से बँधा; नेता USSR
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  ताक़त
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  अमेरिका के बाद सबसे विकसित अर्थव्यवस्था; तेल, लोहा, इस्पात; सबके लिए न्यूनतम जीवन-स्तर; स्वास्थ्य, शिक्षा और शिशु-देखभाल पर सब्सिडी
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 4. SECTION 2: सोवियत प्रणाली की कमज़ोरियाँ ── */}
      <section id="section-2" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={2}
          title="सोवियत प्रणाली की कमज़ोरियाँ"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          यही प्रणाली भीतर से कमज़ोर पड़ती गई। व्यवस्था <strong className={CHAPTER_STRONG_CLASS}>नौकरशाही और अधिनायकवादी</strong> हो गई; लोकतंत्र और अभिव्यक्ति की स्वतंत्रता नहीं थी; पार्टी जनता के प्रति जवाबदेह नहीं थी; और{' '}
          <strong className={CHAPTER_STRONG_CLASS}>15 गणराज्यों</strong> की अपनी संस्कृति व मामलों को स्वयं चलाने की आकांक्षा को लगातार अनदेखा किया गया: काग़ज़ पर रूस पंद्रह में से एक था, पर असल में उसी का वर्चस्व था।
        </p>

        <ChapterNumberedFeatureCards
          items={[
            {
              title: 'हथियारों की होड़',
              desc: 'अमेरिका की बराबरी तो की, पर बहुत भारी आर्थिक क़ीमत पर।',
            },
            {
              title: 'तकनीकी पिछड़ापन',
              desc: 'पश्चिम की तुलना में तकनीक, परिवहन और ऊर्जा-ढाँचे में पीछे रह गया।',
            },
            {
              title: 'अफ़ग़ानिस्तान, 1979',
              desc: 'आक्रमण ने व्यवस्था को और कमज़ोर किया।',
            },
            {
              title: 'उपभोक्ता वस्तुओं की कमी',
              desc: 'वेतन बढ़ता रहा पर उत्पादकता नहीं; 1970 के दशक के अंत तक अर्थव्यवस्था ठहर गई।',
            },
          ]}
        />
      </section>

      {/* ── 5. SECTION 3: गोर्बाचेव के सुधार ── */}
      <section id="section-3" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={3}
          title="गोर्बाचेव के सुधार"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          <strong className={CHAPTER_STRONG_CLASS}>मिखाइल गोर्बाचेव</strong> 1985 में कम्युनिस्ट पार्टी के महासचिव बने और व्यवस्था को सुधारना चाहा, ताकि सोवियत संघ पश्चिम में हो रही सूचना और तकनीकी क्रांति के साथ चल सके।
        </p>

        <ChapterDefinitionBox label="परिभाषा 2" badge="याद रखें">
          <strong className={CHAPTER_STRONG_CLASS}>पेरेस्त्रोइका</strong> का अर्थ है{' '}
          <strong className={CHAPTER_STRONG_CLASS}>पुनर्गठन</strong>: अर्थव्यवस्था में सुधार।{' '}
          <strong className={CHAPTER_STRONG_CLASS}>ग्लासनोस्त</strong> का अर्थ है{' '}
          <strong className={CHAPTER_STRONG_CLASS}>खुलापन</strong>: राजनीतिक खुलापन और अभिव्यक्ति की छूट।
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          पर इन सुधारों का एक अनचाहा असर हुआ। पूर्वी यूरोप के लोग अपनी सरकारों और सोवियत नियंत्रण के विरुद्ध खड़े हो गए, और इस बार{' '}
          <strong className={CHAPTER_STRONG_CLASS}>सोवियत संघ ने हस्तक्षेप नहीं किया</strong>: एक के बाद एक साम्यवादी सरकारें गिरती चली गईं।
        </p>
      </section>

      {/* ── 6. SECTION 4: विघटन कैसे हुआ ── */}
      <section id="section-4" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={4}
          title="विघटन कैसे हुआ"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          <strong className={CHAPTER_STRONG_CLASS}>अगस्त 1991</strong> में पार्टी के कट्टरपंथियों ने तख़्तापलट की कोशिश की, पर जनता स्वतंत्रता का स्वाद चख चुकी थी।{' '}
          <strong className={CHAPTER_STRONG_CLASS}>बोरिस येल्तसिन</strong> इसका विरोध करके राष्ट्रीय नायक बन गए। दिसम्बर 1991 में रूस, यूक्रेन और बेलारूस ने 1922 की संधि रद्द कर दी और सोवियत संघ भंग घोषित कर दिया।
        </p>

        <ChapterTimelineList items={SOVIET_TIMELINE} />

        <ChapterExamTipBox label="परीक्षा संकेत">
          “सोवियत संघ के विघटन के तीन कारण” लगभग हर वर्ष पूछा जाता है। तीन अलग-अलग बिंदु लिखें:{' '}
          <strong className={CHAPTER_STRONG_CLASS}>(1)</strong> आंतरिक आर्थिक ठहराव और तकनीकी पिछड़ापन,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>(2)</strong> हथियारों की होड़ तथा अफ़ग़ानिस्तान युद्ध की लागत,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>(3)</strong> गोर्बाचेव के सुधार और गणराज्यों का राष्ट्रवादी असंतोष, जो रूस और बाल्टिक क्षेत्र में सबसे प्रबल था।
        </ChapterExamTipBox>
      </section>

      {/* ── 7. SECTION 5: शॉक थेरेपी और उसके परिणाम ── */}
      <section id="section-5" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={5}
          title="शॉक थेरेपी और उसके परिणाम"
        />

        <ChapterDefinitionBox label="परिभाषा 3" badge="याद रखें">
          <strong className={CHAPTER_STRONG_CLASS}>शॉक थेरेपी:</strong> साम्यवाद से पूँजीवाद की ओर अचानक और पूर्ण संक्रमण का वह मॉडल जो{' '}
          <strong className={CHAPTER_STRONG_CLASS}>विश्व बैंक और अंतरराष्ट्रीय मुद्रा कोष (IMF)</strong> ने सुझाया था।
        </ChapterDefinitionBox>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-t-2 border-t-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-4 sm:p-5">
            <h4 className="text-[#0F244D] dark:text-blue-200 font-bold text-[16px] sm:text-[17px] mb-3">
              इसमें क्या किया गया
            </h4>
            <ul className="space-y-2.5 text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-2.5 shrink-0" />
                <span>निजी स्वामित्व सर्वोच्च; उद्योगों का निजीकरण</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-2.5 shrink-0" />
                <span>सामूहिक खेती की जगह निजी खेती</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-2.5 shrink-0" />
                <span>मुक्त व्यापार; पश्चिम से सीधा जुड़ाव</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-t-2 border-t-[#0F244D] bg-[#FAFCFF] dark:bg-slate-800/40 p-4 sm:p-5">
            <h4 className="text-[#0F244D] dark:text-white font-bold text-[16px] sm:text-[17px] mb-3">
              क़ीमत क्या चुकानी पड़ी
            </h4>
            <ul className="space-y-2.5 text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>रूबल का भारी अवमूल्यन, बेतहाशा मुद्रास्फीति</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>लोगों की जीवन भर की बचत समाप्त</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>माफ़िया का उदय; 1998 में अर्थव्यवस्था का पतन</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>मध्यवर्ग का पतन और पलायन</span>
              </li>
            </ul>
          </div>
        </div>

        <p className={CHAPTER_PROSE_CLASS}>
          विघटन के बाद कई क्षेत्रों में टकराव भी उभरे: रूस में <strong className={CHAPTER_STRONG_CLASS}>चेचन्या और दागिस्तान</strong>,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>ताजिकिस्तान</strong> में गृहयुद्ध, अज़रबैजान में{' '}
          <strong className={CHAPTER_STRONG_CLASS}>नागोर्नो-काराबाख</strong>, और{' '}
          <strong className={CHAPTER_STRONG_CLASS}>यूगोस्लाविया</strong> का विघटन। मध्य एशिया के गणराज्यों में तेल और गैस के विशाल भंडार हैं, इसलिए वहाँ तेल पाइपलाइनों को लेकर बाहरी शक्तियों की प्रतिस्पर्धा बनी रहती है।
        </p>
      </section>

      {/* ── 8. SECTION 6: भारत और रूस के संबंध ── */}
      <section id="section-6" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={6}
          title="भारत और रूस के संबंध"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          भारत और रूस के बीच <strong className={CHAPTER_STRONG_CLASS}>80 से अधिक द्विपक्षीय समझौते</strong> हैं और{' '}
          <strong className={CHAPTER_STRONG_CLASS}>2001 की भारत–रूस सामरिक साझेदारी</strong> इनका आधार है।
        </p>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[26%]">
                  क्षेत्र
                </th>
                <th className="px-4 py-3 sm:px-5">
                  भारत को लाभ
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  रक्षा
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  भारत रूसी हथियारों का दूसरा सबसे बड़ा खरीदार; रक्षा सौदे और संयुक्त उत्पादन
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  ऊर्जा
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  तेल और गैस की आपूर्ति; कुडनकुलम जैसे परमाणु ऊर्जा संयंत्र
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  विज्ञान–तकनीक
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  क्रायोजेनिक रॉकेट तकनीक और अंतरिक्ष सहयोग
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  कूटनीति
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  कश्मीर मुद्दे पर तथा संयुक्त राष्ट्र में भारत को समर्थन
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 9. QUICK RECAP CONTAINER ── */}
      <section id="quick-recap">
        <ChapterQuickRecapCard
          heading="झटपट दोहराव: परीक्षा से एक रात पहले पढ़ें"
          points={[
            'बर्लिन की दीवार 1961 में बनी और 9 नवम्बर 1989 को गिरी: दो ध्रुवीयता के अंत का प्रतीक',
            'सोवियत प्रणाली = समाजवाद + एकदलीय शासन + नियोजित अर्थव्यवस्था; खेमा वारसा संधि से बँधा था',
            'विघटन के तीन कारण: आर्थिक ठहराव, हथियारों की होड़ व अफ़ग़ानिस्तान, गोर्बाचेव के सुधार और राष्ट्रवाद',
            'पेरेस्त्रोइका = पुनर्गठन, ग्लासनोस्त = खुलापन',
            'दिसम्बर 1991: CIS बना, रूस को UN में USSR की सीट; 25 दिसम्बर को गोर्बाचेव का इस्तीफ़ा',
            'शॉक थेरेपी विश्व बैंक और IMF का मॉडल था; इसने अर्थव्यवस्था को तबाह कर दिया',
            'भारत–रूस सामरिक साझेदारी 2001: रक्षा, ऊर्जा, अंतरिक्ष और कूटनीतिक समर्थन',
          ]}
        />
      </section>

      {/* ── 10. PRACTICE QUESTIONS: 1 MARK ── */}
      <section id="practice-questions-1">
        <ChapterPracticeQuestionList
          heading="अभ्यास प्रश्न: 1 अंक"
          items={[
            { q: 'बर्लिन की दीवार कब बनी और कब गिराई गई?', marks: '1 अंक' },
            { q: 'सोवियत संघ की स्थापना किस क्रांति के बाद हुई?', marks: '1 अंक' },
            { q: 'वारसा संधि क्या थी?', marks: '1 अंक' },
            { q: 'पेरेस्त्रोइका और ग्लासनोस्त का अर्थ लिखिए।', marks: '1 अंक' },
            { q: 'सोवियत संघ में कितने गणराज्य थे?', marks: '1 अंक' },
            { q: 'CIS का पूरा नाम क्या है?', marks: '1 अंक' },
            { q: 'गोर्बाचेव ने किस तिथि को इस्तीफ़ा दिया?', marks: '1 अंक' },
            { q: 'शॉक थेरेपी किन दो संस्थाओं के मॉडल पर आधारित थी?', marks: '1 अंक' },
          ]}
        />
      </section>

      {/* ── 11. PRACTICE QUESTIONS: 2 AND 4 MARKS ── */}
      <section id="practice-questions-2-4">
        <ChapterPracticeQuestionList
          heading="अभ्यास प्रश्न: 2 और 4 अंक"
          items={[
            { q: 'सोवियत प्रणाली की कोई दो ताक़तें बताइए।', marks: '2 अंक' },
            { q: 'अफ़ग़ानिस्तान पर आक्रमण ने सोवियत संघ को कैसे कमज़ोर किया?', marks: '2 अंक' },
            { q: 'बोरिस येल्तसिन राष्ट्रीय नायक कैसे बने?', marks: '2 अंक' },
            { q: 'सोवियत संघ के विघटन के तीन प्रमुख कारण समझाइए।', marks: '4 अंक' },
            { q: 'शॉक थेरेपी क्या थी और उसके क्या परिणाम हुए?', marks: '4 अंक' },
            { q: 'सोवियत प्रणाली की चार कमज़ोरियाँ लिखिए।', marks: '4 अंक' },
            { q: 'विघटन के बाद उभरे किन्हीं चार टकरावों का उल्लेख कीजिए।', marks: '4 अंक' },
          ]}
        />
      </section>

      {/* ── 12. PRACTICE QUESTIONS: 6 MARKS ── */}
      <section id="practice-questions-6">
        <ChapterPracticeQuestionList
          heading="अभ्यास प्रश्न: 6 अंक"
          items={[
            { q: 'सोवियत संघ के विघटन की समयरेखा 1985 से 1991 तक क्रमवार लिखिए।', marks: '6 अंक' },
            { q: 'भारत और रूस के संबंधों को चार क्षेत्रों के उदाहरण देकर समझाइए।', marks: '6 अंक' },
            { q: 'इस कथन को स्पष्ट कीजिए: “गोर्बाचेव के सुधारों ने वह परिणाम नहीं दिया जो वे चाहते थे।”', marks: '6 अंक' },
          ]}
        />
      </section>

      {/* ── 13. MULTIPLE CHOICE QUESTIONS ── */}
      <section id="mcqs">
        <ChapterMcqList
          heading="बहुविकल्पीय प्रश्न (MCQ)"
          markLabel="1 अंक"
          items={[
            {
              q: 'बर्लिन की दीवार किस वर्ष गिराई गई थी?',
              options: ['(क) 1961', '(ख) 1985', '(ग) 1989', '(घ) 1991'],
            },
            {
              q: '‘पेरेस्त्रोइका’ का क्या अर्थ है?',
              options: ['(क) खुलापन', '(ख) पुनर्गठन', '(ग) निजीकरण', '(घ) गुटनिरपेक्षता'],
            },
            {
              q: '1979 का सोवियत सैन्य आक्रमण किस देश से जुड़ा है?',
              options: ['(क) ईरान', '(ख) अफ़ग़ानिस्तान', '(ग) चीन', '(घ) पोलैंड'],
            },
            {
              q: 'स्वतंत्रता की घोषणा करने वाला पहला सोवियत गणराज्य कौन सा था?',
              options: ['(क) एस्टोनिया', '(ख) लातविया', '(ग) लिथुआनिया', '(घ) यूक्रेन'],
            },
            {
              q: 'संयुक्त राष्ट्र संघ में सोवियत संघ की स्थायी सीट किस देश को मिली?',
              options: ['(क) यूक्रेन', '(ख) बेलारूस', '(ग) रूस', '(घ) कज़ाकिस्तान'],
            },
            {
              q: 'भारत–रूस सामरिक साझेदारी समझौता किस वर्ष हस्ताक्षरित हुआ?',
              options: ['(क) 1991', '(ख) 1998', '(ग) 2001', '(घ) 2005'],
            },
          ]}
        />
      </section>

      {/* ── 14. ASSERTION AND REASON ── */}
      <section id="assertion-reason">
        <ChapterAssertionReasonList
          heading="अभिकथन और कारण"
          optionsGuide={
            <>
              विकल्प: <strong className={CHAPTER_STRONG_CLASS}>(क)</strong> A और R दोनों सही हैं, और R, A की सही व्याख्या करता है ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(ख)</strong> A और R दोनों सही हैं, लेकिन R, A की सही व्याख्या नहीं करता ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(ग)</strong> A सही है, R गलत है ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(घ)</strong> A गलत है, R सही है।
            </>
          }
          assertionLabel="अभिकथन (A):"
          reasonLabel="कारण (R):"
          markLabel="1 अंक"
          items={[
            {
              a: 'सोवियत संघ का विघटन किसी सैन्य पराजय का परिणाम नहीं था।',
              r: 'जनआंदोलनों और आंतरिक आर्थिक संकट ने इस व्यवस्था को ध्वस्त किया।',
            },
            {
              a: 'शॉक थेरेपी ने तुरंत रूसी अर्थव्यवस्था को मज़बूत कर दिया।',
              r: 'इसने रूबल का अवमूल्यन किया और 1998 में अर्थव्यवस्था का पतन हो गया।',
            },
          ]}
        />
      </section>

      {/* ── 15. ANSWER KEY ── */}
      <section id="answer-key">
        <ChapterAnswerKeyCard heading="उत्तर कुंजी (Answer Key)">
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>MCQ 1–6:</strong>{' '}
            (ग) (ख) (ख) (ग) (ग) (ग)
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">·</span>
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>अभिकथन–कारण:</strong>{' '}
            1(क) · 2(घ): अभिकथन गलत है, शॉक थेरेपी ने अर्थव्यवस्था को तबाह कर दिया
          </span>
        </ChapterAnswerKeyCard>
      </section>

      {/* ── 16. STUDY KIT & NOTES OPTIONS ── */}
      <section id="download-notes" className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
        <ChapterStudyKitOptions
          showSectionHeader
          isHindi={true}
          chapterNumber="01"
          subjectName="कक्षा 12 राजनीति विज्ञान"
          onSelectOption={(type) => onDownloadClick?.(type)}
        />
      </section>
    </div>
  );
}
