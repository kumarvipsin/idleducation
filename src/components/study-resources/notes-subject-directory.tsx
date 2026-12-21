'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronUp } from 'lucide-react';
import type {
  ClassItem,
  SubjectItem,
  ChapterItem,
} from '@/lib/study-resources-data';
import { cn } from '@/lib/utils';

type NotesLanguage = 'english' | 'hindi';

interface FaqItem {
  q: string;
  a: string;
}

const LINK_ACCENT_CLASS =
  'text-[#155EEF] dark:text-blue-400 font-[500] hover:text-[#0E44B8] dark:hover:text-blue-300 hover:underline underline-offset-2 transition-colors';

function getSubjectIntroParagraph(className: string, subject: SubjectItem): string {
  switch (subject.id) {
    case 'maths':
      return `is an essential study guide focused on numbers, algebraic expressions, coordinate geometry, and practical problem-solving. Mathematics connects directly to everyday reasoning and logical patterns, and learners can master every theorem and formula smoothly with structured `;
    case 'science':
      return `brings together core principles from physics, chemistry, and biology into clear, student-friendly explanations. By connecting laws, chemical reactions, and life processes with real-world examples, students can build strong scientific understanding with structured `;
    case 'english':
      return `helps students explore prose lessons, poetry themes, literary devices, and character analysis with clarity. Thoughtfully summarised for confident exam writing and comprehension, learners can review each chapter effortlessly with structured `;
    case 'social-science':
      return `organises key timelines from history, geographical concepts, civic institutions, and economic fundamentals in one place. Clear chronological explanations help learners remember important events and arguments easily using structured `;
    case 'physics':
      return `explains laws of motion, energy, optics, electromagnetism, and core derivations through clear conceptual steps. Designed to build numerical accuracy alongside conceptual insight, students can master tough topics easily with structured `;
    case 'chemistry':
      return `simplifies atomic structure, chemical bonding, equilibrium, reactions, and formulas into concise revision blocks. Students can strengthen reaction recall and conceptual fundamentals efficiently using structured `;
    case 'biology':
      return `presents cellular processes, genetics, physiology, and ecology in clear, systematically organised points. Learners can retain terminology, diagrams, and core processes quickly before tests using structured `;
    case 'accountancy':
      return `breaks down accounting principles, journal entries, ledger adjustments, partnerships, and financial statements step by step. Students can sharpen accuracy and balance-sheet understanding smoothly using structured `;
    case 'economics':
      return `covers microeconomic concepts, macroeconomic indicators, national income, and policy frameworks in plain language. Learners can link graphs, definitions, and economic reasoning effortlessly using structured `;
    case 'business-studies':
      return `outlines management principles, planning, organisation structures, marketing, and financial management in crisp, scannable points. Students can prepare case-based and theoretical answers confidently with structured `;
    case 'political-science':
      return `unpacks contemporary global politics, regional centres of power, security frameworks, and democratic developments with clear analytical flow. Learners can revise key agreements, events, and concepts effectively with structured `;
    case 'history':
      return `traces civilisations, political shifts, cultural transformations, and modern historical movements in clear chronological order. Students can link historical causes, timelines, and source themes smoothly with structured `;
    case 'geography':
      return `explains human settlements, physical landforms, resource distribution, and regional planning clearly. Learners can connect spatial patterns, definitions, and map concepts quickly before exams using structured `;
    default:
      return `presents every syllabus unit in clear, accessible points crafted for steady understanding and fast revision. Learners can prepare thoroughly for school and board assessments using structured `;
  }
}

function getSubjectClosingReflection(className: string, subject: SubjectItem): string {
  switch (subject.id) {
    case 'maths':
      return `Mastering ${className} Mathematics becomes much easier when theorems, algebraic identities, and step-by-step problem methods are organised in one place alongside regular practice.`;
    case 'political-science':
      return `Understanding ${className} Political Science requires tracking key treaties, summits, chronological shifts, and institutional comparisons cleanly.`;
    case 'science':
    case 'physics':
    case 'chemistry':
    case 'biology':
      return `Studying ${subject.name} systematically requires connecting definitions, laws, reactions, and labelled concepts without confusion.`;
    default:
      return `Revising ${className} ${subject.name} becomes far more manageable when core definitions, themes, and key exam concepts are summarised cleanly.`;
  }
}

function getSubjectFaqs(className: string, subject: SubjectItem): FaqItem[] {
  if (subject.id === 'maths') {
    return [
      {
        q: `What are the main benefits of revising ${className} Maths with chapter notes?`,
        a: `Chapter-wise notes gather important formulas, geometric theorems, algebraic identities, and solved rules together so students can revise complex chapters quickly without flipping through the entire textbook before exams.`,
      },
      {
        q: 'How should students use these Maths notes for daily study?',
        a: `Start by reading the key concepts and formulas in a chapter summary, verify each step through example problems, and then solve textbook exercises regularly to strengthen speed and accuracy.`,
      },
      {
        q: `Do ${className} Maths notes cover the latest NCERT chapters?`,
        a: `Yes, all chapter titles and structured revision topics at IDL Education are aligned directly with the current ${className} NCERT Mathematics curriculum.`,
      },
    ];
  }

  if (subject.id === 'political-science') {
    return [
      {
        q: `How do ${className} Political Science notes help in board exam preparation?`,
        a: `Each chapter note includes concise explanations, visual mind maps, chronological timelines, comparison tables, and structured practice questions in both English and Hindi mediums for thorough revision.`,
      },
      {
        q: 'Are important dates, treaties, and alliances covered chapter-wise?',
        a: `Yes, major alliances, international organisations, regional centres of power, and key agreements are highlighted clearly in timeline and summary blocks inside every chapter.`,
      },
      {
        q: 'Can students switch between English and Hindi mediums while reading?',
        a: `Yes, published Political Science chapter notes include an instant English and Hindi toggle at the top of the chapter page so students can study in their preferred medium.`,
      },
    ];
  }

  return [
    {
      q: `How are ${className} ${subject.name} notes structured at IDL Education?`,
      a: `Notes are organised chapter by chapter according to the prescribed NCERT syllabus, focusing on core definitions, key principles, structured summaries, and exam-relevant takeaways.`,
    },
    {
      q: `Can these ${subject.name} notes help in quick revision before school or board exams?`,
      a: `Yes, concise chapter summaries make it easy to review all major topics rapidly during tests and final revision without re-reading entire textbook chapters from scratch.`,
    },
    {
      q: `Are ${className} ${subject.name} notes suitable for self-study throughout the year?`,
      a: `Students who maintain a steady study routine as well as learners looking for clear concept reinforcement before finals can both rely on these structured notes to prepare effectively.`,
    },
  ];
}

export function NotesSubjectDirectory({
  classItem,
  subject,
  chapters,
  activeLanguage,
  onBackToAllNotes,
  onBackToClass,
}: {
  classItem: ClassItem;
  subject: SubjectItem;
  chapters: ChapterItem[];
  activeLanguage: NotesLanguage;
  onBackToAllNotes: () => void;
  onBackToClass: () => void;
}) {
  const faqHeadingLabel = `Frequently Asked Questions on CBSE ${classItem.name} ${subject.name} Notes`;
  const introBody = getSubjectIntroParagraph(classItem.name, subject);
  const reflectionLead = getSubjectClosingReflection(classItem.name, subject);
  const faqs = getSubjectFaqs(classItem.name, subject);

  const scrollToSection = (id: string) => {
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
        {/* ── 1. TOP SINGLE-LINE BLUE-GREY PILL JUMP BAR ── */}
        <nav
          aria-label="Subject notes navigation"
          className="sticky top-[75px] z-20 bg-[#F0F5FB] dark:bg-slate-800/95 border border-[#E1EBF7] dark:border-slate-700 rounded-[6px] px-3 sm:px-3.5 py-2 sm:py-2.5 mb-5"
        >
          <div className="flex items-center flex-nowrap gap-2 overflow-x-auto no-scrollbar py-0.5">
            <button
              type="button"
              onClick={() => scrollToSection('subject-faq')}
              className="rounded-full bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-[500] text-[#1E355E] dark:text-slate-200 hover:text-[#155EEF] hover:border-[#B6CEF2] dark:hover:text-blue-400 shadow-[0_1px_2px_rgba(11,34,77,0.03)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              {faqHeadingLabel}
            </button>
            <button
              type="button"
              onClick={onBackToClass}
              className="rounded-full bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-[500] text-[#1E355E] dark:text-slate-200 hover:text-[#155EEF] hover:border-[#B6CEF2] dark:hover:text-blue-400 shadow-[0_1px_2px_rgba(11,34,77,0.03)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              All {classItem.name} Notes
            </button>
            <button
              type="button"
              onClick={onBackToAllNotes}
              className="rounded-full bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 px-3 sm:px-3.5 py-1.5 text-[12px] sm:text-[12.5px] font-[500] text-[#1E355E] dark:text-slate-200 hover:text-[#155EEF] hover:border-[#B6CEF2] dark:hover:text-blue-400 shadow-[0_1px_2px_rgba(11,34,77,0.03)] whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              CBSE Notes Class 9–12
            </button>
          </div>
        </nav>

        {/* ── 2. INTRODUCTORY EDITORIAL PARAGRAPHS ── */}
        <div>
          <p className="text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            <strong className="font-[700] text-[#0B224D] dark:text-white">
              CBSE {classItem.name} {subject.name} Notes
            </strong>{' '}
            {introBody}
            <button
              type="button"
              onClick={onBackToAllNotes}
              className={cn('cursor-pointer', LINK_ACCENT_CLASS)}
            >
              CBSE Notes
            </button>{' '}
            provided at IDL Education.
          </p>

          <p className="mt-4 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            Students can access{' '}
            <button
              type="button"
              onClick={() => scrollToSection('subject-chapters-table')}
              className={cn('cursor-pointer', LINK_ACCENT_CLASS)}
            >
              CBSE {classItem.name} notes
            </button>{' '}
            for {subject.name} chapter by chapter using the links provided in the table below.
          </p>

          {/* ── 3. CHAPTER-WISE NOTES DIRECTORY TABLE ── */}
          <div
            id="subject-chapters-table"
            className="scroll-mt-36 my-5 sm:my-6 overflow-hidden rounded-[6px] border border-[#9EB3CE] dark:border-slate-700 bg-white dark:bg-slate-900"
          >
            <div className="bg-[#0B224D] dark:bg-slate-800 px-4 sm:px-5 py-3 text-center">
              <h1 className="text-[14.5px] sm:text-[15.5px] font-[600] text-white tracking-[0.01em] leading-snug">
                CBSE {subject.name} Notes For {classItem.name}
              </h1>
            </div>

            {chapters.length > 0 ? (
              <div className="divide-y divide-[#AEBFD6] dark:divide-slate-700 bg-[#F4F8FF] dark:bg-slate-800/45">
                {chapters.map((chapter, idx) => {
                  const chapterNum = Number(chapter.number) || idx + 1;
                  const isEnabled = chapter.hasNotes !== false && subject.hasNotes !== false;
                  const chapterHref = `/study-resources/${classItem.id}/${subject.id}/${chapter.slug}?lang=${activeLanguage}`;

                  if (isEnabled) {
                    return (
                      <Link
                        key={chapter.id}
                        href={chapterHref}
                        className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 text-[14px] sm:text-[14.5px] font-[500] text-[#155EEF] dark:text-blue-400 hover:bg-[#E8F0FE] dark:hover:bg-slate-800 hover:text-[#0E44B8] transition-colors"
                      >
                        <span>
                          Chapter {chapterNum} – {chapter.name}
                        </span>
                        <span className="text-[11.5px] font-[600] tracking-[0.03em] uppercase text-[#155EEF]/80 dark:text-blue-300/80 shrink-0">
                          Read Notes
                        </span>
                      </Link>
                    );
                  }

                  return (
                    <div
                      key={chapter.id}
                      aria-disabled="true"
                      className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 text-[14px] sm:text-[14.5px] font-[500] text-[#64748B] dark:text-slate-400 select-none cursor-default"
                    >
                      <span>
                        Chapter {chapterNum} – {chapter.name}
                      </span>
                      <span className="text-[11px] font-[600] tracking-[0.03em] uppercase text-[#94A3B8] dark:text-slate-500 shrink-0">
                        Coming Soon
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-[#F4F8FF] dark:bg-slate-800/45 px-4 sm:px-5 py-5 flex flex-wrap items-center justify-between gap-3">
                <span className="text-[14px] sm:text-[14.5px] font-[500] text-[#475E82] dark:text-slate-300">
                  Chapter-wise notes for {classItem.name} {subject.name} will be published soon.
                </span>
                <button
                  type="button"
                  onClick={onBackToClass}
                  className={cn('text-[13.5px] font-[500] cursor-pointer', LINK_ACCENT_CLASS)}
                >
                  Browse other {classItem.name} subjects
                </button>
              </div>
            )}
          </div>

          {/* ── 4. CLOSING OVERVIEW PARAGRAPHS ── */}
          <p className="text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            {reflectionLead} These CBSE {classItem.name} notes are prepared carefully in alignment with the{' '}
            <button
              type="button"
              onClick={onBackToClass}
              className={cn('cursor-pointer', LINK_ACCENT_CLASS)}
            >
              CBSE {classItem.name} syllabus
            </button>
            .
          </p>

          <p className="mt-4 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
            With an aim to make revision clear and approachable, we at{' '}
            <strong className="font-[700] text-[#0B224D] dark:text-white">
              IDL Education
            </strong>{' '}
            provide structured {classItem.name} {subject.name} notes to support effective learning and confident exam performance. Prepared by experienced educators for{' '}
            <button
              type="button"
              onClick={onBackToClass}
              className={cn('cursor-pointer', LINK_ACCENT_CLASS)}
            >
              CBSE {classItem.name}
            </button>
            , these guides use direct, student-friendly language so learners can grasp essential ideas quickly and revise before exams.
          </p>

          {/* ── 5. FREQUENTLY ASKED QUESTIONS ── */}
          <section id="subject-faq" className="scroll-mt-36 mt-7">
            <h2 className="text-[24px] sm:text-[26px] font-[700] text-[#0B224D] dark:text-white leading-[1.32] tracking-[-0.01em] mb-4">
              {faqHeadingLabel}
            </h2>

            <div className="space-y-5">
              {faqs.map((item, idx) => (
                <div key={idx} className="grid grid-cols-[26px_1fr] gap-x-3">
                  <span className="text-[14.5px] sm:text-[15px] font-[600] text-[#475E82] dark:text-slate-400">
                    Q{idx + 1}
                  </span>
                  <div>
                    <h3 className="text-[14.5px] sm:text-[15px] font-[600] text-[#0F2952] dark:text-white leading-[1.48] tracking-[0]">
                      {item.q}
                    </h3>
                    <p className="mt-1.5 text-[14.5px] sm:text-[15px] font-[500] leading-[1.66] text-[#273244] dark:text-slate-300">
                      {item.a}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
