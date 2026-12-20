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

interface Class12CentresOfPowerEnglishNotesProps {
  onSwitchToHindi?: () => void;
  onDownloadClick?: (type: StudyKitOptionType) => void;
}

const CHAPTER_KEYWORDS = [
  'Maastricht Treaty',
  'Euro',
  'ASEAN Way',
  'ARF',
  'Open Door Policy',
  'Special Economic Zones',
] as const;

const MIND_MAP_NODES = [
  {
    title: '1 · Why alternative centres',
    desc: 'New powers rise after bipolarity ends',
  },
  {
    title: '2 · The European Union',
    desc: 'An economic and political union built out of the ashes of war',
  },
  {
    title: '3 · ASEAN',
    desc: 'The “ASEAN Way” and a community with three pillars',
  },
  {
    title: '4 · The rise of China',
    desc: 'The Open Door Policy and becoming an economic superpower',
  },
  {
    title: '5 · China’s challenges',
    desc: 'Unemployment, environment and inequality',
  },
  {
    title: '6 · India–China relations',
    desc: 'From conflict to trade',
  },
] as const;

export function Class12CentresOfPowerEnglishNotes({
  onSwitchToHindi,
  onDownloadClick,
}: Class12CentresOfPowerEnglishNotesProps) {
  return (
    <div className="space-y-8 sm:space-y-10 text-[#1E293B] dark:text-slate-100 font-sans">
      {/* ── 1. CHAPTER MIND MAP ── */}
      <section id="mind-map">
        <ChapterMindMapDiagram
          heading="Chapter Mind Map: how everything connects"
          centerLines={['Contemporary', 'Centres of', 'Power']}
          centerMobileTitle="Contemporary Centres of Power"
          nodes={MIND_MAP_NODES}
        />
      </section>

      {/* ── 2. KEYWORD PILLS ROW ── */}
      <section aria-label="Key chapter terms">
        <ChapterKeywordTags tags={CHAPTER_KEYWORDS} label="Key chapter terms" />
      </section>

      {/* ── 3. SECTION 1: WHY DID ALTERNATIVE CENTRES OF POWER EMERGE? ── */}
      <section id="section-1" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={1}
          title="Why Did Alternative Centres of Power Emerge?"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          After the end of the bipolar world, the question arose: what could be an alternative to American dominance? One answer was{' '}
          <strong className={CHAPTER_STRONG_CLASS}>regional organisations</strong>. In Europe the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>European Union</strong> and in Asia{' '}
          <strong className={CHAPTER_STRONG_CLASS}>ASEAN</strong> emerged as such alternatives, while{' '}
          <strong className={CHAPTER_STRONG_CLASS}>China</strong> carved out this position through the strength of its economy.
        </p>
      </section>

      {/* ── 4. SECTION 2: THE EUROPEAN UNION ── */}
      <section id="section-2" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={2}
          title="The European Union"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          Europe lay devastated after the Second World War. The US gave assistance under the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Marshall Plan</strong>, and the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Council of Europe</strong> was set up in 1949. Economic cooperation grew gradually, and this process sped up after the collapse of the Soviet bloc.
        </p>

        <ChapterDefinitionBox label="DEFINITION 1" badge="Remember this">
          The <strong className={CHAPTER_STRONG_CLASS}>European Union</strong> was established by the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>Maastricht Treaty of 7 February 1992</strong>. It extended economic cooperation to a common foreign and security policy and common citizenship.
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          The Union has its own <strong className={CHAPTER_STRONG_CLASS}>flag, anthem, founding day, and a common currency: the euro</strong>. In this sense it is not merely an economic organisation but has come to resemble a{' '}
          <strong className={CHAPTER_STRONG_CLASS}>nation-state</strong>.
        </p>

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[28%]">
                  Area of Influence
                </th>
                <th className="px-4 py-3 sm:px-5">
                  Strength of the European Union
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Economic
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Among the largest economies in the world; its currency, the euro, challenges the dollar; a large share of world trade
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Political–diplomatic
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  France is a permanent member of the Security Council; several members are non-permanent members, giving it capacity to shape American policies
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Military
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  The second-largest defence spender after the US; France and Britain hold nuclear weapons
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <ChapterExamTipBox label="REMEMBER ITS LIMITS TOO" tone="gold">
          The European Union has its own weaknesses. Member states are not willing to give up their{' '}
          <strong className={CHAPTER_STRONG_CLASS}>sovereignty</strong>; some have not adopted the euro; and the{' '}
          <strong className={CHAPTER_STRONG_CLASS}>attempt in 2003 to create a common constitution failed</strong>. So members often take different positions on foreign and defence policy.
        </ChapterExamTipBox>
      </section>

      {/* ── 5. SECTION 3: ASEAN ── */}
      <section id="section-3" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={3}
          title="ASEAN"
        />

        <ChapterDefinitionBox label="DEFINITION 2" badge="Remember this">
          <strong className={CHAPTER_STRONG_CLASS}>ASEAN</strong> was established in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>1967 by the Bangkok Declaration</strong>, by five countries: Indonesia, Malaysia, the Philippines, Singapore and Thailand. Its aims were economic growth, social progress, cultural development, and peace in the region.
        </ChapterDefinitionBox>

        <p className={CHAPTER_PROSE_CLASS}>
          ASEAN’s way of working is called the <strong className={CHAPTER_STRONG_CLASS}>“ASEAN Way”</strong>: informal, non-confrontational, and based on cooperative dialogue.
        </p>

        <ChapterNumberedFeatureCards
          spanLastIfOdd
          items={[
            {
              title: 'ASEAN Security Community',
              desc: 'Ensures regional disputes do not escalate to armed conflict: emphasis on peaceful resolution.',
            },
            {
              title: 'ASEAN Economic Community',
              desc: 'A common market and production base; easier movement of investment, labour and capital.',
            },
            {
              title: 'ASEAN Socio-Cultural Community',
              desc: 'Building cooperation and a shared identity among the region’s people.',
            },
          ]}
        />

        <p className={CHAPTER_PROSE_CLASS}>
          The <strong className={CHAPTER_STRONG_CLASS}>ASEAN Regional Forum (ARF)</strong> was set up in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>1994</strong> as a platform for dialogue on security and foreign-policy issues. ASEAN’s real strength lies in{' '}
          <strong className={CHAPTER_STRONG_CLASS}>dialogue and cooperation</strong>, not military power. India too has signed free-trade agreements with ASEAN countries such as Singapore and Thailand.
        </p>
      </section>

      {/* ── 6. SECTION 4: CHINA'S ECONOMIC RISE ── */}
      <section id="section-4" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={4}
          title="China’s Economic Rise"
        />

        <p className={CHAPTER_PROSE_CLASS}>
          China opened up its economy gradually and deliberately, not in one sudden move, unlike what Russia did after the Soviet collapse.
        </p>

        {/* Vertical Step Flow (5 Flow Nodes in clean IDL Navy/Blue sequence) */}
        <div className="space-y-2 max-w-2xl mx-auto my-5">
          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-300 mb-0.5">
              1972
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              Normalised relations with the US, ending political isolation
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-l-[3px] border-l-[#0F244D] bg-white dark:bg-slate-900 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-200 mb-0.5">
              1973
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              Zhou Enlai proposed the <strong className={CHAPTER_STRONG_CLASS}>Four Modernisations</strong>: agriculture, industry, science &amp; technology, and the military
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#DCE6F7] dark:border-slate-700 border-l-[3px] border-l-[#155EEF] bg-[#F5F8FF] dark:bg-slate-800/60 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-300 mb-0.5">
              1978
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              Deng Xiaoping announced the <strong className={CHAPTER_STRONG_CLASS}>“Open Door” policy</strong>
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#E2E8F0] dark:border-slate-700 border-l-[3px] border-l-[#0F244D] bg-white dark:bg-slate-900 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#0F244D] dark:text-blue-200 mb-0.5">
              Gradual privatisation
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              Agriculture first, then industry: this raised rural income and savings
            </div>
          </div>

          <div className="flex justify-center text-[#155EEF]/75 dark:text-blue-400" aria-hidden="true">
            <ArrowDown className="w-4 h-4 stroke-[2]" />
          </div>

          <div className="rounded-[6px] border border-[#F3E2B3] dark:border-amber-700/50 border-l-[3px] border-l-[#D97706] bg-[#FFFDF5] dark:bg-amber-950/20 p-3.5 sm:p-4 text-center">
            <div className="font-bold text-[14px] sm:text-[15px] text-[#92400E] dark:text-amber-300 mb-0.5">
              2001
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#1E293B] dark:text-slate-200 font-normal leading-snug">
              Membership of the World Trade Organisation (WTO)
            </div>
          </div>
        </div>

        <p className={CHAPTER_PROSE_CLASS}>
          <strong className={CHAPTER_STRONG_CLASS}>Special Economic Zones (SEZs)</strong> were created to bring in foreign capital and technology, offering special concessions to foreign investors. This is why China became the fastest-growing economy in the world.
        </p>

        <ChapterExamTipBox label="COMMON MISTAKE" tone="gold">
          Do not write that China adopted “shock therapy”. China opened its markets in a{' '}
          <strong className={CHAPTER_STRONG_CLASS}>gradual and controlled</strong> manner and kept political control firmly with the Communist Party: the exact opposite of Russia’s sudden leap.
        </ChapterExamTipBox>

        <p className={CHAPTER_PROSE_CLASS}>
          But this rise has also come at a cost: <strong className={CHAPTER_STRONG_CLASS}>unemployment</strong>, growing{' '}
          <strong className={CHAPTER_STRONG_CLASS}>inequality</strong> between rural–urban and coastal–inland regions,{' '}
          <strong className={CHAPTER_STRONG_CLASS}>environmental damage</strong>, and{' '}
          <strong className={CHAPTER_STRONG_CLASS}>corruption</strong>.
        </p>
      </section>

      {/* ── 7. SECTION 5: INDIA–CHINA RELATIONS ── */}
      <section id="section-5" className="space-y-4 sm:space-y-5">
        <ChapterNumberedSectionBar
          as="h2"
          number={5}
          title="India–China Relations"
        />

        <div className={CHAPTER_TABLE_WRAPPER}>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={CHAPTER_TABLE_HEAD}>
                <th className="px-4 py-3 sm:px-5 w-[26%]">
                  Period
                </th>
                <th className="px-4 py-3 sm:px-5">
                  What Happened
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0] dark:divide-slate-800 text-[15px] sm:text-[16px] leading-[1.68] font-normal text-[#1E293B] dark:text-slate-200 bg-white dark:bg-slate-900">
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  1962
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  War over the border dispute: created lasting distrust in relations
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  After 1976
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Diplomatic relations restored; dialogue begins
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Since 1988
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  High-level visits improve relations; the border dispute is set aside to allow cooperation in other areas
                </td>
              </tr>
              <tr className="even:bg-[#FAFCFF] dark:even:bg-slate-800/35">
                <td className="px-4 py-3.5 sm:px-5 font-semibold text-[#0F244D] dark:text-blue-200 align-top">
                  Today
                </td>
                <td className="px-4 py-3.5 sm:px-5">
                  Trade has grown rapidly; but the border dispute and trade imbalance remain major challenges
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ── 8. QUICK RECAP CONTAINER ── */}
      <section id="quick-recap">
        <ChapterQuickRecapCard
          heading="Quick Recap: read this the night before the exam"
          points={[
            'The European Union was established by the Maastricht Treaty of 7 February 1992; common currency is the euro',
            'The EU’s influence is threefold: economic, political-diplomatic and military',
            'Its limits: member states are unwilling to give up sovereignty; the 2003 common constitution failed',
            'ASEAN was formed in 1967 by the Bangkok Declaration; five founding countries',
            'The three pillars of the ASEAN Community: security, economic and socio-cultural',
            'The ARF was set up in 1994; ASEAN’s strength is dialogue, not military power',
            'China: 1978 Open Door Policy, gradual privatisation, SEZs, WTO in 2001',
            'China’s path was gradual, not a sudden leap like Russia’s shock therapy',
          ]}
        />
      </section>

      {/* ── 9. PRACTICE QUESTIONS: 1 MARK ── */}
      <section id="practice-questions-1">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 1 Mark"
          items={[
            { q: 'When was the Maastricht Treaty signed?', marks: '1 Mark' },
            { q: 'What is the European Union’s common currency?', marks: '1 Mark' },
            { q: 'When was ASEAN established, and by which declaration?', marks: '1 Mark' },
            { q: 'Who were the five founding members of ASEAN?', marks: '1 Mark' },
            { q: 'In which year was the ARF established?', marks: '1 Mark' },
            { q: 'Who announced the “Open Door” policy, and when?', marks: '1 Mark' },
            { q: 'When did China become a member of the WTO?', marks: '1 Mark' },
            { q: 'What are Special Economic Zones (SEZs)?', marks: '1 Mark' },
          ]}
        />
      </section>

      {/* ── 10. PRACTICE QUESTIONS: 2 AND 4 MARKS ── */}
      <section id="practice-questions-2-4">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 2 and 4 Marks"
          items={[
            { q: 'What is meant by the “ASEAN Way”?', marks: '2 Marks' },
            { q: 'What were the Four Modernisations?', marks: '2 Marks' },
            { q: 'Why is the European Union described as resembling a “nation-state”?', marks: '2 Marks' },
            { q: 'Describe the economic, political and military influence of the European Union.', marks: '4 Marks' },
            { q: 'Explain the three pillars of the ASEAN Community.', marks: '4 Marks' },
            { q: 'Give reasons for China’s economic success.', marks: '4 Marks' },
            { q: 'Write four problems arising from China’s economic rise.', marks: '4 Marks' },
          ]}
        />
      </section>

      {/* ── 11. PRACTICE QUESTIONS: 6 MARKS ── */}
      <section id="practice-questions-6">
        <ChapterPracticeQuestionList
          heading="Practice Questions: 6 Marks"
          items={[
            { q: 'How did the European Union become an influential regional organisation? Also mention its limitations.', marks: '6 Marks' },
            { q: 'In what sequence did China open up its economy? Compare it with Russia’s shock therapy.', marks: '6 Marks' },
            { q: 'Describe the development of India–China relations.', marks: '6 Marks' },
          ]}
        />
      </section>

      {/* ── 12. MULTIPLE CHOICE QUESTIONS ── */}
      <section id="mcqs">
        <ChapterMcqList
          heading="Multiple Choice Questions"
          markLabel="1 Mark"
          items={[
            {
              q: 'Which treaty established the European Union?',
              options: ['(a) Treaty of Rome', '(b) Maastricht Treaty', '(c) Warsaw Pact', '(d) Treaty of Paris'],
            },
            {
              q: 'In which year was ASEAN established?',
              options: ['(a) 1957', '(b) 1967', '(c) 1978', '(d) 1992'],
            },
            {
              q: 'The “Open Door” policy is associated with:',
              options: ['(a) Zhou Enlai', '(b) Mao', '(c) Deng Xiaoping', '(d) Gorbachev'],
            },
            {
              q: 'The ARF is associated with:',
              options: ['(a) European Union', '(b) ASEAN', '(c) SAARC', '(d) NATO'],
            },
            {
              q: 'China joined the WTO in:',
              options: ['(a) 1991', '(b) 1995', '(c) 2001', '(d) 2005'],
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
              a: 'ASEAN’s strength lies in its military power.',
              r: 'ASEAN functions on the “ASEAN Way” of dialogue and cooperation.',
            },
            {
              a: 'The European Union’s foreign policy is not always unanimous.',
              r: 'Member states are unwilling to give up their sovereignty.',
            },
          ]}
        />
      </section>

      {/* ── 14. ANSWER KEY ── */}
      <section id="answer-key">
        <ChapterAnswerKeyCard heading="Answer Key">
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>MCQ 1–5:</strong>{' '}
            (b) (b) (c) (b) (c)
          </span>
          <span className="text-[#94A3B8]" aria-hidden="true">·</span>
          <span>
            <strong className={CHAPTER_STRONG_CLASS}>Assertion–Reason:</strong>{' '}
            1(d): Assertion false, strength is dialogue · 2(a)
          </span>
        </ChapterAnswerKeyCard>
      </section>

      {/* ── 15. STUDY KIT & NOTES OPTIONS ── */}
      <section id="download-notes" className="pt-6 border-t border-[#E2E8F0] dark:border-slate-800">
        <ChapterStudyKitOptions
          showSectionHeader
          isHindi={false}
          chapterNumber="02"
          subjectName="Class 12 Political Science"
          onSelectOption={(type) => onDownloadClick?.(type)}
        />
      </section>
    </div>
  );
}
