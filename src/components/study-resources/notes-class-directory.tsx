'use client';

import React from 'react';
import Link from 'next/link';
import { CLASSES, type ClassId } from '@/lib/study-resources-data';
import {
  EDITORIAL_HEADING_CLASS,
  EDITORIAL_LINK_ACCENT_CLASS,
  EDITORIAL_PARAGRAPH_CLASS,
  EditorialDirectoryShell,
  TealEditorialGraphicBanner,
  buildClassDirectoryGroups,
} from '@/components/study-resources/editorial-directory-chrome';
import { cn } from '@/lib/utils';

const CLASS_DIRECTORY_GROUPS = buildClassDirectoryGroups('CBSE Notes');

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

  const breadcrumbs = [
    { label: 'Home', href: '/' },
    {
      label: 'Notes',
      onClick: activeClassObj ? onResetClassFilter : undefined,
    },
    ...(activeClassObj ? [{ label: activeClassObj.name }] : []),
  ];

  return (
    <EditorialDirectoryShell
      navAriaLabel="Notes sections"
      jumpLinks={JUMP_LINKS}
      breadcrumbs={breadcrumbs}
    >
      {/* Intro Paragraph 1 */}
      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        <strong className="font-[700] text-[#0B224D] dark:text-white">
          CBSE Notes
        </strong>{' '}
        play a vital role in strengthening daily study and exam readiness. During self-study, students regularly jot down essential concepts, key formulas, definitions, and important facts for quick review. Organised together chapter by chapter, these summaries align closely with{' '}
        <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
          CBSE textbooks
        </Link>{' '}
        so learners can revise more clearly and efficiently.
      </p>

      {/* Teal CBSE NOTES Hero Artwork with IDL Education Logo */}
      <TealEditorialGraphicBanner
        primaryTitle="CBSE"
        badgeTitle="NOTES"
        ariaLabel="IDL Education CBSE Notes visual banner"
      />

      {/* Intro Paragraph 2 */}
      <p className={EDITORIAL_PARAGRAPH_CLASS}>
        Studying from structured CBSE Notes enables students to prepare in a calm and systematic manner. Concise notes save valuable revision time before exams because students can review key takeaways without rereading every full chapter. Each summary distils major topics clearly, while exercise answers and step-by-step explanations remain easy to check through{' '}
        <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
          NCERT Solutions
        </Link>{' '}
        for complete textbook mastery.
      </p>

      {/* Intro Paragraph 3 */}
      <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
        Consistent effort paired with smart revision makes all the difference in annual and board examinations. Building a steady study routine, revisiting previous chapters before starting new topics, and using clear subject summaries keeps concepts sharp. To support learners across every stage, IDL Education provides organised chapter-wise CBSE Notes for Classes 9, 10, 11 and 12—helping turn steady preparation into strong exam results.
      </p>

      {/* ── MAIN CLASS DIRECTORY SECTION ── */}
      <section id="cbse-notes-links" className="scroll-mt-36 mt-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className={EDITORIAL_HEADING_CLASS}>
            {activeClassObj
              ? `CBSE Notes for ${activeClassObj.name}`
              : 'CBSE Notes for Class 9 to 12'}
          </h1>

          {activeClassObj && (
            <button
              type="button"
              onClick={onResetClassFilter}
              className={cn('text-[13.5px] font-[500] cursor-pointer', EDITORIAL_LINK_ACCENT_CLASS)}
            >
              View all Classes 9–12
            </button>
          )}
        </div>

        <p className={cn('mt-2.5', EDITORIAL_PARAGRAPH_CLASS)}>
          Following prescribed NCERT textbooks across CBSE schools helps students stay focused on core exam competencies outlined in the{' '}
          <Link href="/resources/ncert-solutions" className={EDITORIAL_LINK_ACCENT_CLASS}>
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
                        EDITORIAL_LINK_ACCENT_CLASS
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
        <p className={cn('mt-5', EDITORIAL_PARAGRAPH_CLASS)}>
          Having organised notes ready during revision helps students refresh key definitions, historical timelines, and essential formulas quickly in one place—saving precious time right before exams.
        </p>
      </section>

      {/* ── IMPORTANCE OF CBSE NOTES ── */}
      <section id="importance-of-cbse-notes" className="scroll-mt-36 mt-7">
        <h2 className={cn('mb-3', EDITORIAL_HEADING_CLASS)}>
          Importance of CBSE Notes
        </h2>

        <ol className="list-decimal pl-6 space-y-2 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300 marker:text-[#0B224D] marker:font-[600]">
          {IMPORTANCE_POINTS.map((point, idx) => (
            <li key={idx}>{point}</li>
          ))}
        </ol>

        <p className={cn('mt-4', EDITORIAL_PARAGRAPH_CLASS)}>
          Regularly revising with structured CBSE Notes alongside textbook exercises and self-assessment tests builds lasting conceptual clarity and exam confidence. With{' '}
          <strong className="font-[700] text-[#0B224D] dark:text-white">
            IDL Education
          </strong>
          , learners can strengthen daily preparation, revise key topics systematically, and stay exam-ready across every subject.
        </p>
      </section>

      {/* ── FREQUENTLY ASKED QUESTIONS ── */}
      <section id="faq-cbse-notes" className="scroll-mt-36 mt-7">
        <h2 className={cn('mb-4', EDITORIAL_HEADING_CLASS)}>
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
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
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
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Yes, concise notes are ideal for quick revision. Reviewing these chapter summaries allows{' '}
                <Link href="/resources/notes" className={EDITORIAL_LINK_ACCENT_CLASS}>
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
              <p className={cn('mt-1.5', EDITORIAL_PARAGRAPH_CLASS)}>
                Structured chapter summaries provide a clear overview of the entire syllabus. Students who study consistently throughout the academic year as well as learners seeking clearer concept reinforcement before finals can both rely on these notes to prepare effectively.
              </p>
            </div>
          </div>
        </div>
      </section>
    </EditorialDirectoryShell>
  );
}
