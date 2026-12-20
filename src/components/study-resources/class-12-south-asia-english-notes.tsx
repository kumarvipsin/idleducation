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
  type StudyKitOptionType,
} from '@/components/study-resources/chapter-reader-chrome';

interface Class12SouthAsiaEnglishNotesProps {
  onSwitchToHindi?: () => void;
  onDownloadClick?: (type: StudyKitOptionType) => void;
}

const CHAPTER_KEYWORDS = [
  'South Asia',
  'SAARC',
  'SAFTA',
  'Indus Waters Treaty',
  'LTTE',
  'Maoists',
] as const;

const MIND_MAP_NODES = [
  {
    title: '1 · What is South Asia',
    desc: 'Seven countries, a shared history, and different paths',
  },
  {
    title: '2 · The path to democracy',
    desc: 'Pakistan, Bangladesh, Nepal and Sri Lanka',
  },
  {
    title: '3 · Conflict and tension',
    desc: 'Ethnic conflict and border disputes',
  },
  {
    title: '4 · India–Pakistan',
    desc: 'Kashmir, wars and attempts at dialogue',
  },
  {
    title: '5 · India and its neighbours',
    desc: 'Ties with Bangladesh, Nepal and Sri Lanka',
  },
  {
    title: '6 · SAARC',
    desc: 'Regional cooperation and SAFTA',
  },
] as const;

export function Class12SouthAsiaEnglishNotes({
  onSwitchToHindi,
  onDownloadClick,
}: Class12SouthAsiaEnglishNotesProps) {
  return (
    <div className="space-y-8 sm:space-y-10 text-[#1E293B] dark:text-slate-100 font-sans">
      {/* ── 1. CHAPTER MIND MAP ── */}
      <section id="mind-map">
        <ChapterMindMapDiagram
          heading="Chapter Mind Map: how everything connects"
          centerLines={['Contemporary', 'South Asia']}
          centerMobileTitle="Contemporary South Asia"
          nodes={MIND_MAP_NODES}
        />
      </section>

      {/* ── 2. KEYWORD PILLS ── */}
      <section aria-label="Key chapter terms">
        <ChapterKeywordTags tags={CHAPTER_KEYWORDS} label="Key chapter terms" />
      </section>

      {/* ── 3. SECTION 1: WHAT IS SOUTH ASIA? ── */}
      <section id="section-1" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={1}
          title="What Is South Asia?"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          South Asia is generally understood to comprise <strong className={CHAPTER_STRONG_CLASS}>seven countries</strong>:{' '}
          <strong className={CHAPTER_STRONG_CLASS}>India, Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka and the Maldives</strong>. The Himalayas to the north and the Indian Ocean to the south make this region one geographical unit. These countries share a common history, but their political paths diverged after independence.
        </p>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="py-3 px-4 sm:px-5 w-1/3">
                  Country
                </th>
                <th className="py-3 px-4 sm:px-5">
                  Political Experience
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  India, Sri Lanka
                </td>
                <td className="py-3.5 px-4 sm:px-5">
                  A democratic system has continued since independence
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Pakistan, Bangladesh
                </td>
                <td className="py-3.5 px-4 sm:px-5">
                  Repeated shifts between democratic and military rule
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Nepal
                </td>
                <td className="py-3.5 px-4 sm:px-5">
                  A long struggle from monarchy towards democracy
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Bhutan
                </td>
                <td className="py-3.5 px-4 sm:px-5">
                  A monarchy that has gradually moved towards democracy
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Maldives
                </td>
                <td className="py-3.5 px-4 sm:px-5">
                  From a sultanate to a republic, and then multi-party democracy
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 4. SECTION 2: THE PATH TO DEMOCRACY ── */}
      <section id="section-2" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={2}
          title="The Path to Democracy"
        />

        <ChapterNumberedFeatureCards
          items={[
            {
              title: 'Pakistan',
              desc: 'Military rule returned repeatedly because of the influence of the army, religious organisations and the landowning class, and weak democratic institutions.',
            },
            {
              title: 'Bangladesh',
              desc: (
                <>
                  Became an independent nation by separating from Pakistan in{' '}
                  <strong className={CHAPTER_STRONG_CLASS}>1971</strong>; went through spells of military rule later, before multi-party democracy returned.
                </>
              ),
            },
            {
              title: 'Nepal',
              desc: (
                <>
                  Monarchy continued for a long time; a democratic transition took place in{' '}
                  <strong className={CHAPTER_STRONG_CLASS}>2006</strong> after movements by the people and the Maoists.
                </>
              ),
            },
            {
              title: 'Sri Lanka',
              desc: (
                <>
                  Democracy survived, but the Sinhala–Tamil ethnic conflict turned into a long civil war; the{' '}
                  <strong className={CHAPTER_STRONG_CLASS}>LTTE was defeated in 2009</strong>.
                </>
              ),
            },
          ]}
        />

        <ChapterExamTipBox label="EXAM TIP" tone="gold">
          For any question on “experiences of democracy in South Asia”, be sure to write that{' '}
          <strong className={CHAPTER_STRONG_CLASS}>ordinary people across the region support democracy</strong>, whatever form of government their own country has had: this is the chapter’s main conclusion.
        </ChapterExamTipBox>
      </section>

      {/* ── 5. SECTION 3: INDIA AND PAKISTAN ── */}
      <section id="section-3" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={3}
          title="India and Pakistan"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          The dispute over <strong className={CHAPTER_STRONG_CLASS}>Kashmir</strong> began right after Partition, and remains the biggest knot in relations between the two countries to this day. The two countries fought wars in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>1947–48, 1965 and 1971</strong>, and the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Kargil conflict took place in 1999</strong>.
        </p>

        <ChapterExamTipBox label="WORTH NOTING" tone="navy">
          The <strong className={CHAPTER_STRONG_CLASS}>Indus Waters Treaty (1960)</strong> is the region’s most successful example of cooperation: it has held continuously despite wars and tension. When the exam asks for “an example of cooperation”, this is the strongest answer.
        </ChapterExamTipBox>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-t-2 border-t-[#0F244D] bg-[#FAFCFF] dark:bg-slate-800/40 p-4 sm:p-5 space-y-3">
            <h3 className="font-bold text-[16px] sm:text-[17px] text-[#0F244D] dark:text-white">
              Points of Conflict
            </h3>
            <ul className="space-y-2.5 text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 shrink-0 mt-2.5" />
                <span>The Kashmir dispute</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 shrink-0 mt-2.5" />
                <span>Control over the Siachen Glacier</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 shrink-0 mt-2.5" />
                <span>Cross-border terrorism</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 shrink-0 mt-2.5" />
                <span>Sharing of river waters</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-t-2 border-t-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-4 sm:p-5 space-y-3">
            <h3 className="font-bold text-[16px] sm:text-[17px] text-[#0F244D] dark:text-blue-200">
              Attempts at Cooperation
            </h3>
            <ul className="space-y-2.5 text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] shrink-0 mt-2.5" />
                <span>
                  The <strong className={CHAPTER_STRONG_CLASS}>1960 Indus Waters Treaty</strong>: has held despite tensions
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] shrink-0 mt-2.5" />
                <span>Confidence-building steps such as bus services and trade</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] shrink-0 mt-2.5" />
                <span>Summit talks and people-to-people contact</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── 6. SECTION 4: INDIA AND ITS OTHER NEIGHBOURS ── */}
      <section id="section-4" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={4}
          title="India and Its Other Neighbours"
        />

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full min-w-[540px] text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="py-3 px-4 sm:px-5 w-1/4">
                  Country
                </th>
                <th className="py-3 px-4 sm:px-5 w-5/12">
                  Cooperation
                </th>
                <th className="py-3 px-4 sm:px-5 w-1/3">
                  Points of Difference
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Bangladesh
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  India’s support in 1971; partnership on disaster management and the environment
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  Sharing of river waters, illegal migration, border disputes
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Nepal
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  An open border, deep social–cultural ties, trade
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  Periodic differences over trade and security
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Sri Lanka
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  The <strong className={CHAPTER_STRONG_CLASS}>1987 India–Sri Lanka Accord</strong> and the peacekeeping force; economic cooperation
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  Differences over India’s role on the Tamil question
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="py-3.5 px-4 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Bhutan, Maldives
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  Friendly relations with India; cooperation on development and security
                </td>
                <td className="py-3.5 px-4 sm:px-5 align-top">
                  No major dispute
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 7. SECTION 5: SAARC AND REGIONAL COOPERATION ── */}
      <section id="section-5" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={5}
          title="SAARC and Regional Cooperation"
        />

        <ChapterDefinitionBox label="DEFINITION 1" badge="Remember this">
          <strong className={CHAPTER_STRONG_CLASS}>SAARC</strong>: the South Asian Association for Regional Cooperation, whose charter was signed in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>December 1985</strong>. It is a platform for economic, social and cultural cooperation among the countries of the region.
        </ChapterDefinitionBox>

        <ChapterDefinitionBox label="DEFINITION 2" badge="Remember this">
          <strong className={CHAPTER_STRONG_CLASS}>SAFTA</strong>: the South Asian Free Trade Area, signed at the 12th SAARC summit in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>January 2004</strong>. Its aim is to create a free-trade area within the region by lowering tariffs on trade.
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          SAARC’s success has been limited, because political differences among member states, especially between India and Pakistan, have repeatedly come in the way of cooperation. Even so, it remains an important platform for dialogue.
        </p>
      </section>

      {/* ── 8. QUICK RECAP: READ THIS THE NIGHT BEFORE THE EXAM ── */}
      <section id="quick-recap">
        <ChapterQuickRecapCard
          heading="Quick Recap: read this the night before the exam"
          points={[
            'The seven countries of South Asia: India, Pakistan, Bangladesh, Nepal, Bhutan, Sri Lanka, Maldives',
            'Democracy continued in India and Sri Lanka; Pakistan and Bangladesh saw spells of military rule',
            'Bangladesh became independent in 1971; Nepal’s democratic transition came in 2006',
            'Ethnic conflict in Sri Lanka; the LTTE was defeated in 2009',
            'India–Pakistan wars in 1947–48, 1965, 1971, and Kargil in 1999',
            'The Indus Waters Treaty, 1960: held despite tensions, the best example of cooperation',
            'The SAARC charter, December 1985; SAFTA, January 2004',
            'Ordinary people across the region support democracy: the chapter’s main conclusion',
          ]}
        />
      </section>

      {/* ── 9. PRACTICE QUESTIONS: 1 MARK ── */}
      <section id="practice-questions-1">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 1 Mark"
          items={[
            { q: 'Which seven countries are generally counted as South Asia?', marks: '1 Mark' },
            { q: 'When was the SAARC charter signed?', marks: '1 Mark' },
            { q: 'In which year was SAFTA signed?', marks: '1 Mark' },
            { q: 'In which year did Bangladesh become independent?', marks: '1 Mark' },
            { q: 'In which year was the Indus Waters Treaty signed?', marks: '1 Mark' },
            { q: 'In which year did the democratic transition in Nepal take place?', marks: '1 Mark' },
            { q: 'When was the LTTE defeated in Sri Lanka?', marks: '1 Mark' },
            { q: 'In which year did the Kargil conflict take place?', marks: '1 Mark' },
          ]}
        />
      </section>

      {/* ── 10. PRACTICE QUESTIONS: 2 AND 4 MARKS ── */}
      <section id="practice-questions-2-4">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 2 and 4 Marks"
          items={[
            { q: 'Why has the path to democracy been difficult in Pakistan? Give any two reasons.', marks: '2 Marks' },
            { q: 'Why is the Indus Waters Treaty considered a good example of cooperation?', marks: '2 Marks' },
            { q: 'Briefly describe the ethnic conflict in Sri Lanka.', marks: '2 Marks' },
            { q: 'State four issues of conflict between India and Pakistan.', marks: '4 Marks' },
            { q: 'Write the points of cooperation and difference in India’s relations with Bangladesh and Nepal.', marks: '4 Marks' },
            { q: 'Compare the democratic experiences of the countries of South Asia.', marks: '4 Marks' },
            { q: 'Why has SAARC’s success been limited?', marks: '4 Marks' },
          ]}
        />
      </section>

      {/* ── 11. PRACTICE QUESTIONS: 6 MARKS ── */}
      <section id="practice-questions-6">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 6 Marks"
          items={[
            { q: 'Describe in detail the experience of democracy in South Asia.', marks: '6 Marks' },
            { q: 'Explain both the conflict and cooperation aspects of India–Pakistan relations.', marks: '6 Marks' },
            { q: 'Throw light on the aims and achievements of SAARC and SAFTA.', marks: '6 Marks' },
          ]}
        />
      </section>

      {/* ── 12. MULTIPLE CHOICE QUESTIONS (MCQs) ── */}
      <section id="mcqs">
        <ChapterMcqList
          heading="Multiple Choice Questions"
          markLabel="1 Mark"
          items={[
            {
              q: 'The SAARC charter was signed in:',
              options: ['(a) 1971', '(b) 1985', '(c) 1999', '(d) 2004'],
            },
            {
              q: 'SAFTA was signed at which SAARC summit?',
              options: ['(a) 10th', '(b) 11th', '(c) 12th', '(d) 14th'],
            },
            {
              q: 'In which year was the Indus Waters Treaty signed?',
              options: ['(a) 1947', '(b) 1960', '(c) 1971', '(d) 1985'],
            },
            {
              q: 'Bangladesh became independent in:',
              options: ['(a) 1965', '(b) 1971', '(c) 1975', '(d) 1987'],
            },
            {
              q: 'The LTTE was defeated in Sri Lanka in:',
              options: ['(a) 1987', '(b) 1999', '(c) 2006', '(d) 2009'],
            },
          ]}
        />
      </section>

      {/* ── 13. ASSERTION AND REASON ── */}
      <section id="assertion-reason">
        <ChapterAssertionReasonList
          heading="Assertion and Reason"
          optionsGuide={
            <>
              Options: <strong className={CHAPTER_STRONG_CLASS}>(a)</strong> Both true, R correctly explains A ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(b)</strong> Both true, R does not explain A ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(c)</strong> A true, R false ·{' '}
              <strong className={CHAPTER_STRONG_CLASS}>(d)</strong> A false, R true.
            </>
          }
          assertionLabel="Assertion (A):"
          reasonLabel="Reason (R):"
          markLabel="1 Mark"
          items={[
            {
              a: 'The Indus Waters Treaty is an example of India–Pakistan cooperation.',
              r: 'The treaty has held despite wars and tension.',
            },
            {
              a: 'Democracy has looked the same in every South Asian country.',
              r: 'Pakistan and Bangladesh went through spells of military rule.',
            },
          ]}
        />
      </section>

      {/* ── 14. ANSWER KEY ── */}
      <section id="answer-key">
        <ChapterAnswerKeyCard heading="Answer Key">
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>MCQ 1–5:</strong>{' '}
            (b) (c) (b) (b) (d)
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">·</span>
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>Assertion–Reason:</strong>{' '}
            1(a) · 2(d): Assertion false, experiences have differed
          </span>
        </ChapterAnswerKeyCard>
      </section>

      {/* ── 15. STUDY KIT & NOTES OPTIONS ── */}
      <section id="download-notes" className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
        <ChapterStudyKitOptions
          showSectionHeader
          isHindi={false}
          chapterNumber="03"
          subjectName="Class 12 Political Science"
          onSelectOption={(type) => onDownloadClick?.(type)}
        />
      </section>
    </div>
  );
}
