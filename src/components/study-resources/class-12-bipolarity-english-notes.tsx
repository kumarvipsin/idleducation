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

interface Class12BipolarityEnglishNotesProps {
  onSwitchToHindi?: () => void;
  onDownloadClick?: (type: StudyKitOptionType) => void;
}

const CHAPTER_KEYWORDS = [
  'Berlin Wall',
  'Warsaw Pact',
  'Perestroika',
  'Glasnost',
  'Shock Therapy',
  'CIS',
  'Bipolarity',
] as const;

const MIND_MAP_NODES = [
  {
    title: '1 · The Soviet system',
    desc: 'Socialism, one-party rule, and a planned economy',
  },
  {
    title: '2 · Weaknesses',
    desc: 'Stagnant economy, arms race, Afghanistan',
  },
  {
    title: "3 · Gorbachev's reforms",
    desc: 'Perestroika and Glasnost',
  },
  {
    title: '4 · Disintegration',
    desc: 'The 1991 coup, Yeltsin and the CIS',
  },
  {
    title: '5 · Shock therapy',
    desc: 'A sudden leap to capitalism, and its cost',
  },
  {
    title: '6 · India–Russia ties',
    desc: 'Strategic partnership and its benefits',
  },
] as const;

const SOVIET_TIMELINE = [
  {
    date: 'March 1985',
    text: 'Gorbachev becomes General Secretary of the Communist Party; reforms begin',
    tone: 'navy',
  },
  {
    date: 'June 1988',
    text: 'Independence movement in Lithuania; later spreads to Estonia and Latvia',
    tone: 'blue',
  },
  {
    date: 'October 1989',
    text: 'Warsaw Pact countries declared free to determine their own future; the Berlin Wall falls in November',
    tone: 'navy',
  },
  {
    date: 'February 1990',
    text: 'The Communist Party’s 72-year monopoly on power ends; multi-party politics allowed',
    tone: 'blue',
  },
  {
    date: 'March 1990',
    text: 'Lithuania: the first republic to declare independence',
    tone: 'navy',
  },
  {
    date: 'June 1991',
    text: 'Yeltsin elected President of Russia',
    tone: 'blue',
  },
  {
    date: 'August 1991',
    text: 'The hardliners’ coup fails',
    tone: 'navy',
  },
  {
    date: 'December 1991',
    text: 'Russia, Belarus and Ukraine form the CIS; Russia gets the USSR’s seat at the UN',
    tone: 'blue',
  },
  {
    date: '25 December 1991',
    text: 'Gorbachev resigns: the end of the Soviet Union',
    tone: 'gold',
  },
] as const;

export function Class12BipolarityEnglishNotes({
  onSwitchToHindi,
  onDownloadClick,
}: Class12BipolarityEnglishNotesProps) {
  return (
    <div className="space-y-8 sm:space-y-10 text-[#1E293B] dark:text-slate-100 font-sans">
      {/* ── 1. CHAPTER MIND MAP ── */}
      <section id="mind-map">
        <ChapterMindMapDiagram
          heading="Chapter Mind Map: how everything connects"
          centerLines={['The End of', 'Bipolarity']}
          centerMobileTitle="The End of Bipolarity"
          nodes={MIND_MAP_NODES}
        />
      </section>

      {/* ── 2. KEYWORD PILLS ROW ── */}
      <section aria-label="Key chapter terms">
        <ChapterKeywordTags tags={CHAPTER_KEYWORDS} label="Key chapter terms" />
      </section>

      {/* ── 3. SECTION 1: WHAT WAS THE SOVIET SYSTEM? ── */}
      <section id="section-1" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={1}
          title="What Was the Soviet System?"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          The <strong className={CHAPTER_STRONG_CLASS}>Berlin Wall</strong> was the biggest symbol of the divide between the capitalist and communist worlds: built in 1961, more than 150 kilometres long, standing for 28 years, and pulled down by the people on{' '}
          <strong className={CHAPTER_STRONG_CLASS}>9 November 1989</strong>.
        </p>

        <ChapterDefinitionBox label="DEFINITION 1" badge="Remember this">
          The <strong className={CHAPTER_STRONG_CLASS}>Union of Soviet Socialist Republics (USSR)</strong> was formed after the socialist revolution of 1917. It was an attempt to build a society based on equality, as opposed to capitalism, in which the institution of private property was abolished and the state owned the means of production.
        </ChapterDefinitionBox>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[26%]">
                  Aspect
                </th>
                <th className="px-4 py-3 sm:px-5">
                  Feature of the Soviet System
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Politics
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  One-party rule: the Communist Party of the Soviet Union; no opposition
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Economy
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Planned and controlled by the state; state ownership
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Bloc
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  The “Second World” or socialist camp, bound by the{' '}
                  <strong className={CHAPTER_STRONG_CLASS}>Warsaw Pact</strong>; led by the USSR
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Strength
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  The second most developed economy after the US; oil, iron, steel; a minimum standard of living for all; subsidised health, education and childcare
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 4. SECTION 2: WEAKNESSES OF THE SOVIET SYSTEM ── */}
      <section id="section-2" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={2}
          title="Weaknesses of the Soviet System"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          The very same system grew weak from within. It became{' '}
          <strong className={CHAPTER_STRONG_CLASS}>bureaucratic and authoritarian</strong>; there was no democracy or freedom of speech; the party was not accountable to the people; and the desire of the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>fifteen republics</strong> to run their own cultural and political affairs was constantly overlooked: on paper Russia was one republic among fifteen, but in practice it dominated the rest.
        </p>

        <ChapterNumberedFeatureCards
          items={[
            {
              title: 'The Arms Race',
              desc: 'Matched the US, but at a very heavy economic cost.',
            },
            {
              title: 'Technological Lag',
              desc: 'Fell behind the West in technology, transport and energy infrastructure.',
            },
            {
              title: 'Afghanistan, 1979',
              desc: 'The invasion weakened the system further.',
            },
            {
              title: 'Shortage of Consumer Goods',
              desc: 'Wages kept rising but productivity did not; the economy stagnated by the late 1970s.',
            },
          ]}
        />
      </section>

      {/* ── 5. SECTION 3: GORBACHEV'S REFORMS ── */}
      <section id="section-3" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={3}
          title="Gorbachev’s Reforms"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          <strong className={CHAPTER_STRONG_CLASS}>Mikhail Gorbachev</strong> became General Secretary of the Communist Party in 1985 and wanted to reform the system, so that the Soviet Union could keep pace with the information and technology revolution taking place in the West.
        </p>

        <ChapterDefinitionBox label="DEFINITION 2" badge="Remember this">
          <strong className={CHAPTER_STRONG_CLASS}>Perestroika</strong> means{' '}
          <strong className={CHAPTER_STRONG_CLASS}>restructuring</strong>: reforming the economy.{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Glasnost</strong> means{' '}
          <strong className={CHAPTER_STRONG_CLASS}>openness</strong>: political openness and freedom of expression.
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          But these reforms had an unintended effect. People in Eastern Europe rose up against their own governments and against Soviet control, and this time the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Soviet Union did not intervene</strong>: communist governments fell one after another.
        </p>
      </section>

      {/* ── 6. SECTION 4: HOW THE DISINTEGRATION HAPPENED ── */}
      <section id="section-4" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={4}
          title="How the Disintegration Happened"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          In <strong className={CHAPTER_STRONG_CLASS}>August 1991</strong>, hardliners within the party attempted a coup, but the people had already tasted freedom.{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Boris Yeltsin</strong> opposed the coup and emerged as a national hero. In{' '}
          <strong className={CHAPTER_STRONG_CLASS}>December 1991</strong>,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Russia, Ukraine and Belarus</strong> scrapped the 1922 Treaty of Union and declared the Soviet Union dissolved.
        </p>

        <ChapterTimelineList items={SOVIET_TIMELINE} />

        <ChapterExamTipBox label="EXAM TIP">
          “Three reasons for the disintegration of the Soviet Union” is asked almost every year. Write three distinct points:{' '}
          <strong className={CHAPTER_STRONG_CLASS}>(1)</strong> internal economic stagnation and technological backwardness,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>(2)</strong> the cost of the arms race and the war in Afghanistan,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>(3)</strong> Gorbachev’s reforms and nationalist discontent among the republics: strongest in Russia and the Baltic region.
        </ChapterExamTipBox>
      </section>

      {/* ── 7. SECTION 5: SHOCK THERAPY AND ITS CONSEQUENCES ── */}
      <section id="section-5" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={5}
          title="Shock Therapy and Its Consequences"
        />

        <ChapterDefinitionBox label="DEFINITION 3" badge="Remember this">
          <strong className={CHAPTER_STRONG_CLASS}>Shock therapy:</strong> the model for a sudden and complete transition from communism to capitalism, suggested by the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>World Bank and the International Monetary Fund (IMF)</strong>.
        </ChapterDefinitionBox>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-t-2 border-t-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-4 sm:p-5">
            <h4 className="text-[#0F244D] dark:text-blue-200 font-bold text-[16px] sm:text-[17px] mb-3">
              What it involved
            </h4>
            <ul className="space-y-2.5 text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-2.5 shrink-0" />
                <span>Private property made supreme; privatisation of industry</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-2.5 shrink-0" />
                <span>Collective farms replaced by private farming</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF] mt-2.5 shrink-0" />
                <span>Free trade; direct links with the Western economies</span>
              </li>
            </ul>
          </div>

          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-t-2 border-t-[#0F244D] bg-[#FAFCFF] dark:bg-slate-800/40 p-4 sm:p-5">
            <h4 className="text-[#0F244D] dark:text-white font-bold text-[16px] sm:text-[17px] mb-3">
              What it cost
            </h4>
            <ul className="space-y-2.5 text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-[1.68]">
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>Sharp devaluation of the ruble, runaway inflation</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>People’s lifetime savings wiped out</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>Rise of the mafia; the economy collapsed in 1998</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0F244D] dark:bg-blue-300 mt-2.5 shrink-0" />
                <span>Collapse of the middle class, and migration</span>
              </li>
            </ul>
          </div>
        </div>

        <p className={CHAPTER_PROSE_CLASS}>
          The disintegration was also followed by conflicts in several regions:{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Chechnya and Dagestan</strong> in Russia, civil war in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Tajikistan</strong>,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Nagorno-Karabakh</strong> in Azerbaijan, and the break-up of{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Yugoslavia</strong>. The Central Asian republics hold vast reserves of oil and gas, which keeps outside powers competing over oil pipelines through the region.
        </p>
      </section>

      {/* ── 8. SECTION 6: INDIA AND RUSSIA'S RELATIONSHIP ── */}
      <section id="section-6" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={6}
          title="India and Russia’s Relationship"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          India and Russia have signed{' '}
          <strong className={CHAPTER_STRONG_CLASS}>more than 80 bilateral agreements</strong>, and the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>2001 India–Russia Strategic Partnership</strong> is the basis of this relationship.
        </p>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[26%]">
                  Area
                </th>
                <th className="px-4 py-3 sm:px-5">
                  Benefit to India
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Defence
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  India is the second-largest buyer of Russian weapons; defence deals and joint production
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Energy
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Supply of oil and gas; nuclear power plants such as Kudankulam
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Science & Technology
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Cryogenic rocket technology and space cooperation
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Diplomacy
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Support for India on the Kashmir issue and at the United Nations
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 9. QUICK RECAP CONTAINER ── */}
      <section id="quick-recap">
        <ChapterQuickRecapCard
          heading="Quick Recap: read this the night before the exam"
          points={[
            'The Berlin Wall was built in 1961 and fell on 9 November 1989: the symbol of the end of bipolarity',
            'Soviet system = socialism + one-party rule + a planned economy; the bloc was bound by the Warsaw Pact',
            'Three causes of disintegration: economic stagnation, the arms race and Afghanistan, Gorbachev’s reforms and nationalism',
            'Perestroika = restructuring, Glasnost = openness',
            'December 1991: the CIS was formed, Russia got the USSR’s seat; Gorbachev resigned on 25 December',
            'Shock therapy was the World Bank–IMF model; it wrecked the economy',
            'India–Russia Strategic Partnership, 2001: defence, energy, space and diplomatic support',
          ]}
        />
      </section>

      {/* ── 10. PRACTICE QUESTIONS: 1 MARK ── */}
      <section id="practice-questions-1">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 1 Mark"
          items={[
            { q: 'When was the Berlin Wall built and when was it pulled down?', marks: '1 Mark' },
            { q: 'After which revolution was the Soviet Union formed?', marks: '1 Mark' },
            { q: 'What was the Warsaw Pact?', marks: '1 Mark' },
            { q: 'Write the meaning of Perestroika and Glasnost.', marks: '1 Mark' },
            { q: 'How many republics did the Soviet Union have?', marks: '1 Mark' },
            { q: 'What does CIS stand for?', marks: '1 Mark' },
            { q: 'On what date did Gorbachev resign?', marks: '1 Mark' },
            { q: 'Shock therapy was based on the model of which two institutions?', marks: '1 Mark' },
          ]}
        />
      </section>

      {/* ── 11. PRACTICE QUESTIONS: 2 AND 4 MARKS ── */}
      <section id="practice-questions-2-4">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 2 and 4 Marks"
          items={[
            { q: 'State any two strengths of the Soviet system.', marks: '2 Marks' },
            { q: 'How did the invasion of Afghanistan weaken the Soviet Union?', marks: '2 Marks' },
            { q: 'How did Boris Yeltsin become a national hero?', marks: '2 Marks' },
            { q: 'Explain the three main reasons for the disintegration of the Soviet Union.', marks: '4 Marks' },
            { q: 'What was shock therapy, and what were its consequences?', marks: '4 Marks' },
            { q: 'Write four weaknesses of the Soviet system.', marks: '4 Marks' },
            { q: 'Mention any four conflicts that emerged after the disintegration.', marks: '4 Marks' },
          ]}
        />
      </section>

      {/* ── 12. PRACTICE QUESTIONS: 6 MARKS ── */}
      <section id="practice-questions-6">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 6 Marks"
          items={[
            { q: 'Write, in sequence, the timeline of the disintegration of the Soviet Union from 1985 to 1991.', marks: '6 Marks' },
            { q: 'Explain the India–Russia relationship with examples from four areas.', marks: '6 Marks' },
            { q: 'Explain the statement: “Gorbachev’s reforms did not produce the result he wanted.”', marks: '6 Marks' },
          ]}
        />
      </section>

      {/* ── 13. MULTIPLE CHOICE QUESTIONS ── */}
      <section id="mcqs">
        <ChapterMcqList
          heading="Multiple Choice Questions"
          markLabel="1 Mark"
          items={[
            {
              q: 'In which year was the Berlin Wall brought down?',
              options: ['(a) 1961', '(b) 1985', '(c) 1989', '(d) 1991'],
            },
            {
              q: 'Perestroika means:',
              options: ['(a) Openness', '(b) Restructuring', '(c) Privatisation', '(d) Non-alignment'],
            },
            {
              q: 'The 1979 Soviet invasion is associated with which country?',
              options: ['(a) Iran', '(b) Afghanistan', '(c) China', '(d) Poland'],
            },
            {
              q: 'The first Soviet republic to declare independence was:',
              options: ['(a) Estonia', '(b) Latvia', '(c) Lithuania', '(d) Ukraine'],
            },
            {
              q: 'Who received the Soviet Union’s seat at the United Nations?',
              options: ['(a) Ukraine', '(b) Belarus', '(c) Russia', '(d) Kazakhstan'],
            },
            {
              q: 'In which year was the India–Russia Strategic Partnership signed?',
              options: ['(a) 1991', '(b) 1998', '(c) 2001', '(d) 2005'],
            },
          ]}
        />
      </section>

      {/* ── 14. ASSERTION AND REASON ── */}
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
              a: 'The disintegration of the Soviet Union was not the result of military defeat.',
              r: 'Popular movements and an internal economic crisis brought the system down.',
            },
            {
              a: 'Shock therapy immediately strengthened the Russian economy.',
              r: 'It caused the devaluation of the ruble and the economy collapsed in 1998.',
            },
          ]}
        />
      </section>

      {/* ── 15. ANSWER KEY ── */}
      <section id="answer-key">
        <ChapterAnswerKeyCard heading="Answer Key">
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>MCQ 1–6:</strong>{' '}
            (c) (b) (b) (c) (c) (c)
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">·</span>
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>Assertion–Reason:</strong>{' '}
            1(a) · 2(d): Assertion is false, shock therapy wrecked the economy
          </span>
        </ChapterAnswerKeyCard>
      </section>

      {/* ── 16. STUDY KIT & NOTES OPTIONS ── */}
      <section id="download-notes" className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
        <ChapterStudyKitOptions
          showSectionHeader
          isHindi={false}
          chapterNumber="01"
          subjectName="Class 12 Political Science"
          onSelectOption={(type) => onDownloadClick?.(type)}
        />
      </section>
    </div>
  );
}
