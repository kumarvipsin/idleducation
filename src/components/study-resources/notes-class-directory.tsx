'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ChevronUp } from 'lucide-react';
import { CLASSES, type ClassId } from '@/lib/study-resources-data';
import { cn } from '@/lib/utils';

interface ClassDirectoryLinkItem {
  label: string;
  subjectId: string;
}

interface ClassDirectoryGroup {
  classId: ClassId;
  heading: string;
  links: ClassDirectoryLinkItem[];
}

const CLASS_DIRECTORY_GROUPS: ClassDirectoryGroup[] = [
  {
    classId: 'class-9',
    heading: 'CBSE Notes for Class 9',
    links: [
      { label: 'CBSE Notes for Class 9 Maths', subjectId: 'maths' },
      { label: 'CBSE Notes for Class 9 Science', subjectId: 'science' },
      { label: 'CBSE Notes for Class 9 English', subjectId: 'english' },
      { label: 'CBSE Notes for Class 9 Social Studies', subjectId: 'social-science' },
    ],
  },
  {
    classId: 'class-10',
    heading: 'CBSE Notes for Class 10',
    links: [
      { label: 'CBSE Notes for Class 10 Maths', subjectId: 'maths' },
      { label: 'CBSE Notes for Class 10 Science', subjectId: 'science' },
      { label: 'CBSE Notes for Class 10 English', subjectId: 'english' },
      { label: 'CBSE Notes for Class 10 Social Studies', subjectId: 'social-science' },
    ],
  },
  {
    classId: 'class-11',
    heading: 'CBSE Notes for Class 11',
    links: [
      { label: 'CBSE Notes for Class 11 Maths', subjectId: 'maths' },
      { label: 'CBSE Notes for Class 11 Physics', subjectId: 'physics' },
      { label: 'CBSE Notes for Class 11 Chemistry', subjectId: 'chemistry' },
      { label: 'CBSE Notes for Class 11 Biology', subjectId: 'biology' },
      { label: 'CBSE Notes for Class 11 Accountancy', subjectId: 'accountancy' },
      { label: 'CBSE Notes for Class 11 Economics', subjectId: 'economics' },
      { label: 'CBSE Notes for Class 11 Business Studies', subjectId: 'business-studies' },
      { label: 'CBSE Notes for Class 11 Political Science', subjectId: 'political-science' },
      { label: 'CBSE Notes for Class 11 History', subjectId: 'history' },
      { label: 'CBSE Notes for Class 11 Geography', subjectId: 'geography' },
      { label: 'CBSE Notes for Class 11 English', subjectId: 'english' },
    ],
  },
  {
    classId: 'class-12',
    heading: 'CBSE Notes for Class 12',
    links: [
      { label: 'CBSE Notes for Class 12 Maths', subjectId: 'maths' },
      { label: 'CBSE Notes for Class 12 Physics', subjectId: 'physics' },
      { label: 'CBSE Notes for Class 12 Chemistry', subjectId: 'chemistry' },
      { label: 'CBSE Notes for Class 12 Biology', subjectId: 'biology' },
      { label: 'CBSE Notes for Class 12 Accountancy', subjectId: 'accountancy' },
      { label: 'CBSE Notes for Class 12 Economics', subjectId: 'economics' },
      { label: 'CBSE Notes for Class 12 Business Studies', subjectId: 'business-studies' },
      { label: 'CBSE Notes for Class 12 Political Science', subjectId: 'political-science' },
      { label: 'CBSE Notes for Class 12 History', subjectId: 'history' },
      { label: 'CBSE Notes for Class 12 Geography', subjectId: 'geography' },
      { label: 'CBSE Notes for Class 12 English', subjectId: 'english' },
    ],
  },
];

const JUMP_LINKS = [
  {
    id: 'cbse-notes-links',
    label: 'CBSE Notes for Class 9 to 12',
  },
  {
    id: 'importance-of-cbse-notes',
    label: 'Importance of CBSE Notes',
  },
  {
    id: 'faq-cbse-notes',
    label: 'Frequently Asked Questions on CBSE Notes',
  },
] as const;

const IMPORTANCE_POINTS = [
  'CBSE Notes keep every chapter brief and focused, highlighting essential definitions and key themes.',
  'Structured from an exam perspective, these summaries help students revise major topics rapidly without skipping critical points.',
  'Important dates, formulas, laws, and step-by-step concepts stay organised together in one reliable reference.',
  'During tight study schedules before board or annual tests, revising full textbooks is difficult; concise chapter notes make quick recall practical.',
  'Every subject module presents clear, accessible explanations aligned with the NCERT syllabus so students study with confidence.',
] as const;

const LINK_ACCENT_CLASS =
  'text-[#155EEF] dark:text-blue-400 font-[500] hover:text-[#0E44B8] dark:hover:text-blue-300 hover:underline underline-offset-2 transition-colors';

function TealCbseNotesGraphicBanner() {
  return (
    <div
      className="relative w-full overflow-hidden rounded-[6px] my-5 sm:my-6 select-none bg-[linear-gradient(135deg,#008088_0%,#049098_52%,#007982_100%)]"
      role="img"
      aria-label="IDL Education CBSE Notes visual banner"
    >
      {/* Subtle architectural grid lines */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-15"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)',
          backgroundSize: '14px 14px',
        }}
      />

      {/* Top-right IDL Education Brand Logo */}
      <div className="absolute top-3 right-3 sm:top-3.5 sm:right-4 z-20">
        <Image
          src="/idllogo-white.png"
          alt="IDL Education"
          width={88}
          height={58}
          className="h-5 sm:h-7 w-auto object-contain drop-shadow-sm"
        />
      </div>

      <div className="relative z-10 grid grid-cols-12 items-center min-h-[185px] sm:min-h-[240px] px-5 sm:px-9 py-5 gap-2">
        {/* Left Title Lockup: CBSE / NOTES */}
        <div className="col-span-6 sm:col-span-6 flex flex-col items-center justify-center">
          <div className="text-center">
            <div className="text-[42px] sm:text-[58px] font-[800] tracking-[-0.02em] leading-[0.96] text-white">
              CBSE
            </div>
            <div className="mt-2 inline-block bg-white text-[#008088] font-[800] text-[17px] sm:text-[24px] tracking-[0.03em] px-5 sm:px-7 py-0.5 sm:py-1 shadow-sm">
              NOTES
            </div>
          </div>
        </div>

        {/* Right Academic Notebook, Charts & Calculator Vector Artwork */}
        <div className="col-span-6 sm:col-span-6 flex items-center justify-center relative">
          <svg
            viewBox="0 0 260 210"
            className="w-full max-w-[205px] sm:max-w-[260px] h-auto"
            aria-hidden="true"
          >
            {/* Dashed concentric circles behind illustration */}
            <circle
              cx="130"
              cy="108"
              r="84"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <circle
              cx="130"
              cy="108"
              r="68"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.22)"
              strokeWidth="1"
            />

            {/* Back teal/purple folder layer */}
            <g transform="translate(130 108) rotate(-8) translate(-130 -108)">
              <rect
                x="50"
                y="42"
                width="148"
                height="118"
                rx="6"
                fill="#4B3E78"
              />
              {/* Colored bookmark tabs on right edge */}
              <rect x="195" y="52" width="10" height="16" rx="2" fill="#FACC15" />
              <rect x="195" y="72" width="10" height="16" rx="2" fill="#EC4899" />
              <rect x="195" y="92" width="10" height="16" rx="2" fill="#38BDF8" />
              <rect x="195" y="112" width="10" height="16" rx="2" fill="#34D399" />

              {/* Open Notebook Left Page */}
              <rect x="58" y="48" width="66" height="104" rx="3" fill="#FFFFFF" />
              {/* Open Notebook Right Page */}
              <rect x="128" y="48" width="64" height="104" rx="3" fill="#F8FAFC" />

              {/* Center spiral binding */}
              <rect x="122" y="48" width="8" height="104" fill="#E2E8F0" />
              {[58, 74, 90, 106, 122, 138].map((yPos) => (
                <rect
                  key={yPos}
                  x="119"
                  y={yPos}
                  width="14"
                  height="3.5"
                  rx="1.5"
                  fill="#475569"
                />
              ))}

              {/* Left page line headers + blue bar chart */}
              <line x1="67" y1="62" x2="112" y2="62" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="67" y1="70" x2="104" y2="70" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
              <rect x="66" y="78" width="50" height="44" rx="2" fill="#EFF6FF" />
              <rect x="71" y="98" width="6" height="20" fill="#3B82F6" />
              <rect x="80" y="88" width="6" height="30" fill="#06B6D4" />
              <rect x="89" y="94" width="6" height="24" fill="#3B82F6" />
              <rect x="98" y="84" width="6" height="34" fill="#2563EB" />
              <rect x="107" y="92" width="6" height="26" fill="#0EA5E9" />
              <line x1="67" y1="133" x2="114" y2="133" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
              <line x1="67" y1="141" x2="102" y2="141" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />

              {/* Right page donut chart + mini graph */}
              <circle cx="152" cy="72" r="14" fill="none" stroke="#06B6D4" strokeWidth="6" />
              <circle
                cx="152"
                cy="72"
                r="14"
                fill="none"
                stroke="#FACC15"
                strokeWidth="6"
                strokeDasharray="24 66"
              />
              <circle cx="177" cy="72" r="7" fill="none" stroke="#0EA5E9" strokeWidth="3.5" />
              <line x1="136" y1="98" x2="184" y2="98" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" />
              <polyline
                points="137,125 148,116 160,120 174,108 184,113"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Orange/coral pencil lying across left bottom */}
            <g transform="translate(56 148) rotate(-14)">
              <rect x="0" y="0" width="46" height="7" rx="1.5" fill="#F97316" />
              <polygon points="46,0 56,3.5 46,7" fill="#FDE68A" />
              <polygon points="53,2.4 56,3.5 53,4.6" fill="#1E293B" />
            </g>

            {/* Dark Charcoal Pocket Calculator on Bottom Right */}
            <g transform="translate(148 118) rotate(14)">
              <rect
                x="0"
                y="0"
                width="54"
                height="72"
                rx="6"
                fill="#1E293B"
                stroke="#475569"
                strokeWidth="1.2"
              />
              {/* Display screen */}
              <rect x="6" y="7" width="42" height="14" rx="2" fill="#FEFCE8" />
              {/* Keypad */}
              {[0, 1, 2, 3].map((row) =>
                [0, 1, 2].map((col) => (
                  <rect
                    key={`${row}-${col}`}
                    x={7 + col * 14}
                    y={27 + row * 10}
                    width="10"
                    height="7"
                    rx="1.5"
                    fill={row === 3 && col === 2 ? '#FACC15' : '#94A3B8'}
                  />
                ))
              )}
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}

export function NotesClassDirectory({
  selectedClassId,
  onSelectSubject,
  onResetClassFilter,
}: {
  selectedClassId: ClassId | null;
  onSelectSubject: (subjectId: string, classId: ClassId) => void;
  onResetClassFilter: () => void;
}) {
  const visibleGroups = selectedClassId
    ? CLASS_DIRECTORY_GROUPS.filter((g) => g.classId === selectedClassId)
    : CLASS_DIRECTORY_GROUPS;

  const activeClassObj = selectedClassId
    ? CLASSES.find((c) => c.id === selectedClassId) || null
    : null;

  const scrollToAnchor = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    const offset = 136;
    const top = el.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  };

  return (
    <div className="notes-editorial-scope min-h-screen bg-[#F5F7FB] dark:bg-slate-950 text-[#273244] dark:text-slate-200 selection:bg-[#DBEAFE] selection:text-[#0B224D] py-0 sm:py-5">
      {/* Right-edge floating Back-to-Top button */}
      <button
        type="button"
        aria-label="Scroll to top"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center w-9 h-9 rounded-[6px] bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 text-[#155EEF] dark:text-blue-400 shadow-[0_1px_5px_rgba(11,34,77,0.08)] hover:bg-[#EFF5FF] transition-colors cursor-pointer"
      >
        <ChevronUp className="w-4 h-4 stroke-[2.2]" />
      </button>

      <div className="max-w-[790px] mx-auto bg-white dark:bg-slate-900 sm:rounded-[6px] border-x sm:border border-[#E5ECF6] dark:border-slate-800 px-5 sm:px-8 pt-4 sm:pt-5 pb-8 sm:pb-10">
        {/* ── 1. TOP BLUE-GREY PILL JUMP BAR ── */}
        <nav
          aria-label="Notes sections"
          className="sticky top-[75px] z-20 bg-[#F0F5FB] dark:bg-slate-800/95 border border-[#E1EBF7] dark:border-slate-700 rounded-[6px] px-3 sm:px-3.5 py-2 sm:py-2.5 mb-5"
        >
          <div className="flex items-center flex-nowrap gap-2 overflow-x-auto no-scrollbar py-0.5">
            {JUMP_LINKS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToAnchor(item.id)}
                className="rounded-full bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-[500] text-[#1E355E] dark:text-slate-200 hover:text-[#155EEF] hover:border-[#B6CEF2] dark:hover:text-blue-400 shadow-[0_1px_2px_rgba(11,34,77,0.03)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </nav>

        {/* ── 2. ARTICLE CONTENT CONTAINER ── */}
        <div>
          {/* Intro Paragraph 1 */}
          <p className="text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            <strong className="font-[700] text-[#0B224D] dark:text-white">
              CBSE Notes
            </strong>{' '}
            play a vital role in strengthening daily study and exam readiness. During self-study, students regularly jot down essential concepts, key formulas, definitions, and important facts for quick review. Organised together chapter by chapter, these summaries align closely with{' '}
            <Link href="/resources/ncert-solutions" className={LINK_ACCENT_CLASS}>
              CBSE textbooks
            </Link>{' '}
            so learners can revise more clearly and efficiently.
          </p>

          {/* Teal CBSE NOTES Hero Artwork with IDL Education Logo */}
          <TealCbseNotesGraphicBanner />

          {/* Intro Paragraph 2 */}
          <p className="text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            Studying from structured CBSE Notes enables students to prepare in a calm and systematic manner. Concise notes save valuable revision time before exams because students can review key takeaways without rereading every full chapter. Each summary distils major topics clearly, while exercise answers and step-by-step explanations remain easy to check through{' '}
            <Link href="/resources/ncert-solutions" className={LINK_ACCENT_CLASS}>
              NCERT Solutions
            </Link>{' '}
            for complete textbook mastery.
          </p>

          {/* Intro Paragraph 3 */}
          <p className="mt-4 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            Consistent effort paired with smart revision makes all the difference in annual and board examinations. Building a steady study routine, revisiting previous chapters before starting new topics, and using clear subject summaries keeps concepts sharp. To support learners across every stage, IDL Education provides organised chapter-wise CBSE Notes for Classes 9, 10, 11 and 12—helping turn steady preparation into strong exam results.
          </p>

          {/* ── 3. MAIN CLASS DIRECTORY SECTION ── */}
          <section id="cbse-notes-links" className="scroll-mt-36 mt-7">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="text-[24px] sm:text-[26px] font-[700] text-[#0B224D] dark:text-white leading-[1.32] tracking-[-0.01em]">
                {activeClassObj
                  ? `CBSE Notes for ${activeClassObj.name}`
                  : 'CBSE Notes for Class 9 to 12'}
              </h1>

              {activeClassObj && (
                <button
                  type="button"
                  onClick={onResetClassFilter}
                  className={cn('text-[13.5px] font-[500] cursor-pointer', LINK_ACCENT_CLASS)}
                >
                  View all Classes 9–12
                </button>
              )}
            </div>

            <p className="mt-2.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
              Following prescribed NCERT textbooks across CBSE schools helps students stay focused on core exam competencies outlined in the{' '}
              <Link href="/resources/ncert-solutions" className={LINK_ACCENT_CLASS}>
                CBSE Syllabus
              </Link>
              . Browse the class-wise and stream-wise CBSE Notes links for Classes 9 to 12 below.
            </p>

            {/* Class 9 -> Class 12 Bulleted Lists (with Science, Commerce & Humanities in Classes 11–12) */}
            <div className="mt-5 space-y-5">
              {visibleGroups.map((group) => (
                <div key={group.classId}>
                  <h2 className="text-[16px] sm:text-[17px] font-[700] text-[#0B224D] dark:text-white leading-[1.4] tracking-[0] mb-2">
                    {group.heading}
                  </h2>
                  <ul className="list-disc pl-7 space-y-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.64] marker:text-[#0B224D] dark:marker:text-slate-400">
                    {group.links.map((item) => (
                      <li key={`${group.classId}-${item.label}`}>
                        <button
                          type="button"
                          onClick={() => onSelectSubject(item.subjectId, group.classId)}
                          className={cn(
                            'text-left font-[500] cursor-pointer',
                            LINK_ACCENT_CLASS
                          )}
                        >
                          {item.label}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Post-list transition paragraph */}
            <p className="mt-5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
              Having organised notes ready during revision helps students refresh key definitions, historical timelines, and essential formulas quickly in one place—saving precious time right before exams.
            </p>
          </section>

          {/* ── 4. IMPORTANCE OF CBSE NOTES ── */}
          <section id="importance-of-cbse-notes" className="scroll-mt-36 mt-7">
            <h2 className="text-[24px] sm:text-[26px] font-[700] text-[#0B224D] dark:text-white leading-[1.32] tracking-[-0.01em] mb-3">
              Importance of CBSE Notes
            </h2>

            <ol className="list-decimal pl-6 space-y-2 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
              {IMPORTANCE_POINTS.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ol>

            <p className="mt-4 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
              Regularly revising with structured CBSE Notes alongside textbook exercises and self-assessment tests builds lasting conceptual clarity and exam confidence. With{' '}
              <strong className="font-[700] text-[#0B224D] dark:text-white">
                IDL Education
              </strong>
              , learners can strengthen daily preparation, revise key topics systematically, and stay exam-ready across every subject.
            </p>
          </section>

          {/* ── 5. FREQUENTLY ASKED QUESTIONS ── */}
          <section id="faq-cbse-notes" className="scroll-mt-36 mt-7">
            <h2 className="text-[24px] sm:text-[26px] font-[700] text-[#0B224D] dark:text-white leading-[1.32] tracking-[-0.01em] mb-4">
              Frequently Asked Questions on CBSE Notes
            </h2>

            <div className="space-y-5">
              <div className="grid grid-cols-[26px_1fr] gap-x-3">
                <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
                  Q1
                </span>
                <div>
                  <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                    Where can I get class-wise CBSE Notes?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
                    Students can access class-wise notes for Classes 9 to 12 directly by selecting any subject link listed above. Notes are arranged for Maths, Science, English and Social Studies in Classes 9 and 10, and across Science, Commerce and Humanities streams (Maths, Physics, Chemistry, Biology, Accountancy, Economics, Business Studies, Political Science, History, Geography and English) in Classes 11 and 12.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[26px_1fr] gap-x-3">
                <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
                  Q2
                </span>
                <div>
                  <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                    Do CBSE Notes help in my revision?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
                    Yes, concise notes are ideal for quick revision. Reviewing these chapter summaries allows{' '}
                    <Link href="/resources/notes" className={LINK_ACCENT_CLASS}>
                      CBSE
                    </Link>{' '}
                    students to recall key themes, formulas, and concepts promptly while saving time before exams.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-[26px_1fr] gap-x-3">
                <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
                  Q3
                </span>
                <div>
                  <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                    Does studying from CBSE Notes help to score well in the annual exam?
                  </h3>
                  <p className="mt-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
                    Structured chapter summaries provide a clear overview of the entire syllabus. Students who study consistently throughout the academic year as well as learners seeking clearer concept reinforcement before finals can both rely on these notes to prepare effectively.
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
