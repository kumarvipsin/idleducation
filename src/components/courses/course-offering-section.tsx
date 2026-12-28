'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Gauge,
  HelpCircle,
  Layers,
  LineChart,
  Presentation,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type OfferingFeature = {
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
};

type OfferingItem = {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  panelBg: string;
  features: OfferingFeature[];
};

const COURSE_OFFERINGS: OfferingItem[] = [
  {
    id: 'faculty',
    title: 'Experienced faculty',
    description:
      'Qualified and expert faculty who simplify complex concepts through proven teaching methods.',
    image: '/images/offering-faculty-studio.jpg',
    imageAlt: 'Experienced IDL Education faculty mentoring a student',
    panelBg: 'bg-[#EBF3FF]',
    features: [
      { label: 'Proven Methodologies', Icon: FileCheck2 },
      { label: 'Subject-wise Expertise', Icon: Presentation },
      { label: 'Concept-Focused Learning', Icon: ClipboardCheck },
    ],
  },
  {
    id: 'material',
    title: 'Smart Study material',
    description:
      'Structured, exam-aligned modules and daily practice sheets crafted for steady accuracy and rank growth.',
    image: '/images/offering-material.jpg',
    imageAlt: 'Student studying with structured IDL Education study material',
    panelBg: 'bg-[#F2F6FC]',
    features: [
      { label: 'Graded Modules', Icon: BookOpen },
      { label: 'Daily Practice (DPPs)', Icon: Layers },
      { label: 'Solved PYQ Archives', Icon: FileText },
    ],
  },
  {
    id: 'concepts',
    title: 'Concept Building',
    description:
      'Step-by-step mentorship from NCERT fundamentals to deep multi-concept problem solving.',
    image: '/images/offering-concepts.jpg',
    imageAlt: 'Mentor guiding a student through core concepts',
    panelBg: 'bg-[#EDF7F4]',
    features: [
      { label: '1-on-1 Mentorship', Icon: Users },
      { label: 'Doubt Clinics', Icon: HelpCircle },
      { label: 'Strong Foundation', Icon: Target },
    ],
  },
  {
    id: 'ai-learning',
    title: 'AI-Powered learning',
    description:
      'Smart test analytics and personalised revision plans that pinpoint weak areas and boost exam accuracy.',
    image: '/images/offering-ai.jpg',
    imageAlt: 'Student reviewing personalised learning analytics on a laptop',
    panelBg: 'bg-[#F0F2FD]',
    features: [
      { label: 'Performance Insights', Icon: LineChart },
      { label: 'Adaptive Practice', Icon: Sparkles },
      { label: 'Weak-Topic Alerts', Icon: Gauge },
    ],
  },
];

export function CourseOfferingSection({ embedded = false }: { embedded?: boolean }) {
  const [activeId, setActiveId] = useState<string>(COURSE_OFFERINGS[0].id);
  const activeItem =
    COURSE_OFFERINGS.find((item) => item.id === activeId) ?? COURSE_OFFERINGS[0];

  return (
    <section
      data-course-offering="true"
      className={cn(!embedded && 'w-full')}
    >
      {!embedded && (
        <div className="flex items-center gap-2.5 mb-4 sm:mb-5">
          <span
            aria-hidden="true"
            className="w-[3px] h-[18px] rounded-full bg-[#155EEF] shrink-0"
          />
          <h2 className="text-[19px] sm:text-[21px] font-bold text-[#071B44] dark:text-white tracking-[-0.02em] leading-snug">
            Course Offering
          </h2>
        </div>
      )}

      {/* Active Feature Showcase Panel — Subtle Cool-Blue to White Surface */}
      <div className="rounded-[20px] bg-[linear-gradient(135deg,#FFFFFF_0%,#F6FAFF_100%)] dark:bg-slate-900 border border-[#DCE6F3] dark:border-slate-800 shadow-[0_10px_28px_-18px_rgba(11,31,75,0.14),0_2px_6px_-2px_rgba(11,31,75,0.03)] overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0.78 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.78 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="grid grid-cols-1 sm:grid-cols-12 items-stretch"
          >
            {/* Left Copy & Features */}
            <div className="sm:col-span-7 p-5 sm:p-6 lg:p-8 flex flex-col justify-between gap-5 sm:gap-6">
              <div>
                <h3 className="text-[19px] sm:text-[22px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.025em] leading-[1.25]">
                  {activeItem.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] text-[#475569] dark:text-slate-300 leading-[1.62] max-w-[430px]">
                  {activeItem.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 pt-4 border-t border-[#E8EFF8] dark:border-slate-800">
                {activeItem.features.map(({ label, Icon }) => (
                  <div
                    key={label}
                    className="inline-flex items-center gap-2 text-[12.5px] sm:text-[13px] font-semibold text-[#1E293B] dark:text-slate-200 leading-snug"
                  >
                    <Icon className="w-[16px] h-[16px] text-[#155EEF] dark:text-blue-400 stroke-[2] shrink-0" />
                    <span className="whitespace-nowrap">{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Visual Panel */}
            <div
              className={cn(
                'sm:col-span-5 relative h-[220px] sm:h-auto sm:min-h-[264px] overflow-hidden order-first sm:order-last',
                activeItem.panelBg
              )}
            >
              <Image
                src={activeItem.image}
                alt={activeItem.imageAlt}
                fill
                sizes="(min-width: 1024px) 320px, (min-width: 640px) 42vw, 100vw"
                className="object-cover object-top"
                priority={activeItem.id === 'faculty'}
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* 4 Interactive Selector Navigation Tiles */}
      <div
        role="tablist"
        aria-label="Course Offering categories"
        className="mt-3.5 sm:mt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3"
      >
        {COURSE_OFFERINGS.map((item) => {
          const isActive = item.id === activeItem.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              data-offering-tab={item.id}
              onClick={() => setActiveId(item.id)}
              className={cn(
                'group flex items-center gap-2.5 h-[64px] sm:h-[68px] pr-2.5 rounded-[14px] overflow-hidden text-left transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/30',
                isActive
                  ? 'bg-[#F1F6FF] dark:bg-blue-950/50 border-[1.5px] border-[#155EEF] shadow-[0_6px_16px_-8px_rgba(21,94,239,0.28)]'
                  : 'bg-[#F8FAFD] dark:bg-slate-900/60 border border-[#E3EAF4] dark:border-slate-800 hover:bg-white dark:hover:bg-slate-900 hover:border-[#BFD2EE]'
              )}
            >
              <span
                className={cn(
                  'relative w-[56px] sm:w-[60px] h-full shrink-0 overflow-hidden',
                  item.panelBg
                )}
              >
                <Image
                  src={item.image}
                  alt=""
                  fill
                  sizes="60px"
                  className={cn(
                    'object-cover object-top transition-all duration-200',
                    isActive
                      ? 'grayscale-0 opacity-100'
                      : 'grayscale opacity-70 group-hover:grayscale-0 group-hover:opacity-95'
                  )}
                />
              </span>
              <span
                className={cn(
                  'text-[11.5px] sm:text-[12px] leading-[1.28] line-clamp-2 min-w-0',
                  isActive
                    ? 'font-bold text-[#155EEF] dark:text-blue-400'
                    : 'font-semibold text-[#475569] dark:text-slate-400 group-hover:text-[#071B44] dark:group-hover:text-slate-200'
                )}
              >
                {item.title}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
