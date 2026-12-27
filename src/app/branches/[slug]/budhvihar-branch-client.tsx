'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import {
  MapPin,
  Phone,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Calendar,
  Check,
  Instagram,
  Youtube,
} from 'lucide-react';
import jsPDF from 'jspdf';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { HandDrawnUnderline } from '@/components/ui/hand-drawn-underline';
import { cn } from '@/lib/utils';
import { BRANCHES_DATA, BranchInfo } from '@/data/branches-data';
import { useToast } from '@/hooks/use-toast';
import type { BranchClassCatalogResult } from '@/lib/branch-courses';
import { BookDemoModal } from '@/components/book-demo-modal';
import { StudentEnquiryModal } from '@/components/student-enquiry-modal';
import {
  EnrollNowModal,
  JUNIOR_CLASSES,
  JUNIOR_COURSES,
  SECONDARY_CLASSES,
  SECONDARY_COURSES,
  SENIOR_CLASSES,
  SENIOR_COURSES,
  JEE_NEET_CLASSES,
  JEE_NEET_COURSES
} from '@/components/enroll-now-modal';

interface TimetableSlot {
  subject: string;
  time: string;
}

interface TimetableColumn {
  dayCode: string;
  dayNames: string;
  slots: TimetableSlot[];
}

interface ClassTimetableEntry {
  classLabel: string;
  columns: [TimetableColumn, TimetableColumn];
}

const BUDHVIHAR_WEEKLY_TIMETABLE: Record<'9' | '10' | '11' | '12', ClassTimetableEntry> = {
  '9': {
    classLabel: 'Class 9',
    columns: [
      {
        dayCode: 'MWF',
        dayNames: '(Mon, Wed, Fri)',
        slots: [
          { subject: 'Mathematics', time: '4:00 – 5:00 PM' },
          { subject: 'Social Studies', time: '5:00 – 6:00 PM' },
          { subject: '---', time: '6:00 – 7:00 PM' },
        ],
      },
      {
        dayCode: 'TTS',
        dayNames: '(Tue, Thu, Sat)',
        slots: [
          { subject: 'Science', time: '4:00 – 5:00 PM' },
          { subject: 'English', time: '5:00 – 6:00 PM' },
          { subject: '---', time: '6:00 – 7:00 PM' },
        ],
      },
    ],
  },
  '10': {
    classLabel: 'Class 10',
    columns: [
      {
        dayCode: 'MWF',
        dayNames: '(Mon, Wed, Fri)',
        slots: [
          { subject: 'Science', time: '4:00 – 5:00 PM' },
          { subject: 'English', time: '5:00 – 6:00 PM' },
          { subject: '---', time: '6:00 – 7:00 PM' },
        ],
      },
      {
        dayCode: 'TTS',
        dayNames: '(Tue, Thu, Sat)',
        slots: [
          { subject: 'Mathematics', time: '4:00 – 5:00 PM' },
          { subject: 'Social Studies', time: '5:00 – 6:00 PM' },
          { subject: '---', time: '6:00 – 7:00 PM' },
        ],
      },
    ],
  },
  '11': {
    classLabel: 'Class 11',
    columns: [
      {
        dayCode: 'MWF',
        dayNames: '(Mon, Wed, Fri)',
        slots: [
          { subject: '---', time: '4:00 – 5:00 PM' },
          { subject: 'Biology', time: '5:00 – 6:00 PM' },
          { subject: 'Political Science', time: '6:00 – 7:00 PM' },
        ],
      },
      {
        dayCode: 'TTS',
        dayNames: '(Tue, Thu, Sat)',
        slots: [
          { subject: 'Mathematics', time: '4:00 – 5:00 PM' },
          { subject: 'Physics | Economics', time: '5:00 – 6:00 PM' },
          { subject: 'History', time: '6:00 – 7:00 PM' },
        ],
      },
    ],
  },
  '12': {
    classLabel: 'Class 12',
    columns: [
      {
        dayCode: 'MWF',
        dayNames: '(Mon, Wed, Fri)',
        slots: [
          { subject: '---', time: '4:00 – 5:00 PM' },
          { subject: '---', time: '5:00 – 6:00 PM' },
          { subject: '---', time: '6:00 – 7:00 PM' },
        ],
      },
      {
        dayCode: 'TTS',
        dayNames: '(Tue, Thu, Sat)',
        slots: [
          { subject: 'Economics', time: '4:00 – 5:00 PM' },
          { subject: '---', time: '5:00 – 6:00 PM' },
          { subject: '---', time: '6:00 – 7:00 PM' },
        ],
      },
    ],
  },
};

interface SessionWeek {
  id: string;
  rangeLabel: string;
  monthKey: string;
  monthLabel: string;
}

interface SessionMonthOption {
  key: string;
  label: string;
}

interface AcademicSessionCalendar {
  weeks: SessionWeek[];
  months: SessionMonthOption[];
  currentWeekIndex: number;
}

const SESSION_START_UTC = Date.UTC(2026, 3, 1); // 01 Apr 2026
const SESSION_END_UTC = Date.UTC(2027, 2, 31);  // 31 Mar 2027
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

function getTodayUtcFromIst(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);
  const year = Number(parts.find((p) => p.type === 'year')?.value ?? 2026);
  const month = Number(parts.find((p) => p.type === 'month')?.value ?? 11);
  const day = Number(parts.find((p) => p.type === 'day')?.value ?? 25);
  return Date.UTC(year, month - 1, day);
}

function formatDayMonthUtc(date: Date): string {
  const dd = String(date.getUTCDate()).padStart(2, '0');
  return `${dd} ${SHORT_MONTHS[date.getUTCMonth()]}`;
}

function buildAcademicSessionWeeks(now: Date = new Date()): AcademicSessionCalendar {
  const todayUtc = getTodayUtcFromIst(now);
  // Cap browsing automatically at the current week within the Apr 2026 – Mar 2027 session
  const effectiveMaxUtc = Math.min(Math.max(todayUtc, SESSION_START_UTC), SESSION_END_UTC);

  const weeks: SessionWeek[] = [];
  const monthMap = new Map<string, string>();

  let cursor = new Date(SESSION_START_UTC);
  while (cursor.getTime() <= effectiveMaxUtc) {
    const dow = cursor.getUTCDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    if (dow === 0) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      if (cursor.getTime() > effectiveMaxUtc) break;
    }

    const weekStart = new Date(cursor.getTime());
    const daysToSaturday = 6 - weekStart.getUTCDay();
    const rawEnd = new Date(weekStart.getTime());
    rawEnd.setUTCDate(weekStart.getUTCDate() + daysToSaturday);
    const weekEnd = rawEnd.getTime() > SESSION_END_UTC ? new Date(SESSION_END_UTC) : rawEnd;

    // Assign month cleanly without ever exposing a future month before it begins
    const spansMonth = weekStart.getUTCMonth() !== weekEnd.getUTCMonth();
    const endMonthFirstUtc = Date.UTC(weekEnd.getUTCFullYear(), weekEnd.getUTCMonth(), 1);
    const monthAnchor =
      spansMonth && weekEnd.getUTCDate() >= 4 && effectiveMaxUtc >= endMonthFirstUtc
        ? weekEnd
        : weekStart;

    const mYear = monthAnchor.getUTCFullYear();
    const mIdx = monthAnchor.getUTCMonth();
    const monthKey = `${mYear}-${String(mIdx + 1).padStart(2, '0')}`;
    const monthLabel = `${SHORT_MONTHS[mIdx]} ${mYear}`;

    if (!monthMap.has(monthKey)) {
      monthMap.set(monthKey, monthLabel);
    }

    weeks.push({
      id: `${weekStart.getUTCFullYear()}-${String(weekStart.getUTCMonth() + 1).padStart(2, '0')}-${String(weekStart.getUTCDate()).padStart(2, '0')}`,
      rangeLabel: `${formatDayMonthUtc(weekStart)} – ${formatDayMonthUtc(weekEnd)}`,
      monthKey,
      monthLabel,
    });

    // Advance to next Monday (Saturday + 2 days)
    cursor = new Date(weekEnd.getTime());
    cursor.setUTCDate(weekEnd.getUTCDate() + 2);
  }

  const months: SessionMonthOption[] = Array.from(monthMap.entries()).map(([key, label]) => ({
    key,
    label,
  }));

  return {
    weeks,
    months,
    currentWeekIndex: Math.max(0, weeks.length - 1),
  };
}

// Future-Ready Branch Manager Timetable Configuration
export const BUDHVIHAR_TIMETABLE_CONFIG = {
  branchName: "Budh Vihar Branch",
  academicYear: "2026–2027",
  classes9_10: {
    durationBadge: "2 Hours / Day",
    mwf: {
      title: "MWF – Monday, Wednesday, Friday",
      badge: "Mon, Wed, Fri",
      slots: [
        { time: "4:00–5:00 PM", class9: "Mathematics", class10: "Mathematics" },
        { time: "5:00–6:00 PM", class9: "Social Studies", class10: "Social Studies" },
      ]
    },
    tts: {
      title: "TTS – Tuesday, Thursday, Saturday",
      badge: "Tue, Thu, Sat",
      slots: [
        { time: "4:00–5:00 PM", class9: "Science", class10: "Science" },
        { time: "5:00–6:00 PM", class9: "English", class10: "English" },
      ]
    }
  },
  classes11_12: {
    durationBadge: "1 Hour / Subject",
    accounts: {
      title: "Accounts",
      slots: [
        { days: "MWF (Mon, Wed, Fri)", time: "5:00–6:00 PM", classGrade: "Class 11" },
        { days: "TTS (Tue, Thu, Sat)", time: "5:00–6:00 PM", classGrade: "Class 12" },
      ]
    },
    economics: {
      title: "Economics",
      slots: [
        { days: "MWF (Mon, Wed, Fri)", time: "4:00–5:00 PM", classGrade: "Class 11" },
        { days: "TTS (Tue, Thu, Sat)", time: "4:00–5:00 PM", classGrade: "Class 12" },
      ]
    }
  },
  sundaySpecial: {
    timings: "9:00 AM – 2:00 PM",
    note: "Exact schedule (Test / Workshop / Revision) will be shared each week by the branch.",
    activities: [
      {
        title: "Weekly Tests",
        description: "Subject-wise assessment and practice tests to track progress.",
        timing: "9:00 AM – 10:30 AM"
      },
      {
        title: "Special Workshops",
        description: "Concept building, problem solving and exam strategy sessions.",
        timing: "10:45 AM – 12:15 PM"
      },
      {
        title: "Revision & Doubt Sessions",
        description: "Comprehensive revision and doubt clearing for better understanding.",
        timing: "12:30 PM – 2:00 PM"
      }
    ]
  }
};

interface BranchDetailClientProps {
  branch: BranchInfo;
  initialCatalog?: BranchClassCatalogResult;
}

function BranchSectionHeader({
  eyebrowPrefix,
  eyebrowHighlight,
  headingPrefix,
  headingHighlight,
  headingUnderline,
  singleLine = false,
  className,
}: {
  eyebrowPrefix: string;
  eyebrowHighlight: string;
  headingPrefix: string;
  headingHighlight: string;
  headingUnderline: string;
  singleLine?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center max-w-3xl mx-auto mb-6 sm:mb-8 lg:mb-9',
        className
      )}
    >
      {/* Eyebrow matching main landing page */}
      <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 mb-1.5 min-[390px]:mb-2 select-none">
        <span className="w-[7px] h-[7px] sm:w-[8px] sm:h-[8px] rounded-full bg-[#155EEF] shrink-0" />
        <span className="text-[13px] min-[390px]:text-[13.5px] sm:text-[15px] font-[800] tracking-tight">
          <span className="text-[#062B67]">{eyebrowPrefix}</span>
          <span className="text-[#155EEF] font-extrabold">{eyebrowHighlight}</span>
        </span>
      </div>

      {/* Main descriptive headline with signature hand-drawn underline */}
      <h2
        className={cn(
          'font-[800] tracking-[-0.015em] leading-[1.22]',
          singleLine
            ? 'text-[17px] min-[360px]:text-[18.5px] min-[390px]:text-[20px] sm:text-[28px] md:text-[32px] whitespace-nowrap'
            : 'text-[18px] min-[360px]:text-[19px] min-[390px]:text-[20.5px] sm:text-[28px] md:text-[32px]'
        )}
      >
        <span className="text-[#062B67]">{headingPrefix} </span>
        <span className="text-[#155EEF]">
          {headingHighlight} <HandDrawnUnderline>{headingUnderline}</HandDrawnUnderline>
        </span>
      </h2>
    </div>
  );
}

export default function BudhviharBranchClient({ branch, initialCatalog }: BranchDetailClientProps) {
  const { toast } = useToast();

  // Modals
  const [isBookDemoOpen, setIsBookDemoOpen] = useState(false);
  const [isEnquiryOpen, setIsEnquiryOpen] = useState(false);
  const [isEnrollOpen, setIsEnrollOpen] = useState(false);
  const [enrollDefaultClass, setEnrollDefaultClass] = useState<string>('');
  const [enrollDefaultCourse, setEnrollDefaultCourse] = useState<string>('');
  const [enrollProgramTitle, setEnrollProgramTitle] = useState<string>('');
  const [enrollAllowedClasses, setEnrollAllowedClasses] = useState<string[]>([]);
  const [enrollAllowedCourses, setEnrollAllowedCourses] = useState<string[]>([]);


  // Timetable Tabs (Class 9, Class 10, Class 11, Class 12) + Auto Session Week/Month Navigation (Apr 2026 – Mar 2027)
  const [timetableTab, setTimetableTab] = useState<'9' | '10' | '11' | '12'>('9');
  const [sessionCalendar, setSessionCalendar] = useState<AcademicSessionCalendar>(() => buildAcademicSessionWeeks());
  const [selectedWeekIndex, setSelectedWeekIndex] = useState<number>(() => buildAcademicSessionWeeks().currentWeekIndex);
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false);

  // Auto-sync current week & month when date rolls over (up to current week of Apr 2026 – Mar 2027)
  useEffect(() => {
    const syncCurrentWeek = () => {
      const updated = buildAcademicSessionWeeks();
      setSessionCalendar((prev) => {
        const latestWeekChanged =
          prev.weeks.length !== updated.weeks.length ||
          prev.weeks[prev.currentWeekIndex]?.id !== updated.weeks[updated.currentWeekIndex]?.id;
        if (!latestWeekChanged) return prev;
        setSelectedWeekIndex((prevIdx) =>
          prevIdx >= prev.currentWeekIndex ? updated.currentWeekIndex : Math.min(prevIdx, updated.currentWeekIndex)
        );
        return updated;
      });
    };

    const intervalId = window.setInterval(syncCurrentWeek, 15 * 60 * 1000);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') syncCurrentWeek();
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const safeWeekIndex = Math.min(Math.max(selectedWeekIndex, 0), sessionCalendar.currentWeekIndex);
  const activeSessionWeek = sessionCalendar.weeks[safeWeekIndex] ?? sessionCalendar.weeks[sessionCalendar.currentWeekIndex];

  const handlePrevTimetableWeek = () => {
    setSelectedWeekIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNextTimetableWeek = () => {
    setSelectedWeekIndex((prev) => Math.min(sessionCalendar.currentWeekIndex, prev + 1));
  };

  const handleSelectTimetableMonth = (monthKey: string) => {
    const latestWeek = sessionCalendar.weeks[sessionCalendar.currentWeekIndex];
    if (latestWeek && monthKey === latestWeek.monthKey) {
      setSelectedWeekIndex(sessionCalendar.currentWeekIndex);
      return;
    }
    const firstWeekIdx = sessionCalendar.weeks.findIndex((w) => w.monthKey === monthKey);
    if (firstWeekIdx !== -1) {
      setSelectedWeekIndex(firstWeekIdx);
    }
  };

  // Real PDF generator for Weekly Class Timetable
  const handleDownloadTimetable = () => {
    try {
      setIsDownloadingPdf(true);
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      // Top Header Banner
      doc.setFillColor(15, 23, 42); // Navy
      doc.rect(0, 0, 210, 32, 'F');

      // Accent line
      doc.setFillColor(245, 158, 11); // Amber
      doc.rect(0, 32, 210, 2, 'F');

      // Header Title
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(15);
      doc.text('IDL EDUCATION – BUDH VIHAR BRANCH', 14, 14);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(203, 213, 225);
      doc.text('A-1/6 Budh Vihar, Phase -1, Delhi-110086 | Helpline: +91 8860040083', 14, 21);
      doc.text('Official Weekly Class Timetable (Academic Session 2026–2027)', 14, 27);

      let y = 42;

      // Section 1: Classes 9–10 Timetable
      doc.setFillColor(239, 246, 255); // Blue 50
      doc.roundedRect(14, y, 182, 8, 1.5, 1.5, 'F');
      doc.setTextColor(37, 99, 235);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('CLASSES 9 & 10 – SCHOOL FOUNDATION PROGRAM', 18, y + 5.5);
      doc.setFontSize(8.5);
      doc.text('Badge: 2 Hours / Day', 152, y + 5.5);

      y += 12;

      // Subheader: MWF
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('MWF – Monday, Wednesday, Friday', 16, y);
      y += 4;

      // Table Header MWF
      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Time', 20, y + 4.2);
      doc.text('Class 9', 80, y + 4.2);
      doc.text('Class 10', 140, y + 4.2);
      y += 6;

      // Row 1
      doc.setFillColor(255, 255, 255);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'normal');
      doc.text('4:00–5:00 PM', 20, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(37, 99, 235);
      doc.text('Mathematics', 80, y + 4.2);
      doc.text('Mathematics', 140, y + 4.2);
      y += 6;

      // Row 2
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'normal');
      doc.text('5:00–6:00 PM', 20, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(180, 83, 9);
      doc.text('Social Studies', 80, y + 4.2);
      doc.text('Social Studies', 140, y + 4.2);
      y += 9;

      // Subheader: TTS
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('TTS – Tuesday, Thursday, Saturday', 16, y);
      y += 4;

      // Table Header TTS
      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Time', 20, y + 4.2);
      doc.text('Class 9', 80, y + 4.2);
      doc.text('Class 10', 140, y + 4.2);
      y += 6;

      // Row 1
      doc.setFillColor(255, 255, 255);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'normal');
      doc.text('4:00–5:00 PM', 20, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(5, 150, 105);
      doc.text('Science', 80, y + 4.2);
      doc.text('Science', 140, y + 4.2);
      y += 6;

      // Row 2
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'normal');
      doc.text('5:00–6:00 PM', 20, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(126, 34, 206);
      doc.text('English', 80, y + 4.2);
      doc.text('English', 140, y + 4.2);
      y += 12;

      // Section 2: Classes 11 & 12 Commerce
      doc.setFillColor(243, 232, 255); // Purple 50
      doc.roundedRect(14, y, 182, 8, 1.5, 1.5, 'F');
      doc.setTextColor(109, 40, 217);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('CLASSES 11 & 12 – COMMERCE PROGRAM', 18, y + 5.5);
      doc.setFontSize(8.5);
      doc.text('Badge: 1 Hour / Subject', 147, y + 5.5);
      y += 12;

      // Table Header Commerce
      doc.setFillColor(241, 245, 249);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.text('Subject', 20, y + 4.2);
      doc.text('Days', 70, y + 4.2);
      doc.text('Time', 120, y + 4.2);
      doc.text('Class', 160, y + 4.2);
      y += 6;

      // Accounts Row 1
      doc.setFillColor(255, 255, 255);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text('Accounts', 20, y + 4.2);
      doc.setFont('helvetica', 'normal');
      doc.text('MWF (Mon, Wed, Fri)', 70, y + 4.2);
      doc.text('5:00–6:00 PM', 120, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(37, 99, 235);
      doc.text('Class 11', 160, y + 4.2);
      y += 6;

      // Accounts Row 2
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text('Accounts', 20, y + 4.2);
      doc.setFont('helvetica', 'normal');
      doc.text('TTS (Tue, Thu, Sat)', 70, y + 4.2);
      doc.text('5:00–6:00 PM', 120, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(126, 34, 206);
      doc.text('Class 12', 160, y + 4.2);
      y += 6;

      // Economics Row 1
      doc.setFillColor(255, 255, 255);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text('Economics', 20, y + 4.2);
      doc.setFont('helvetica', 'normal');
      doc.text('MWF (Mon, Wed, Fri)', 70, y + 4.2);
      doc.text('4:00–5:00 PM', 120, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(37, 99, 235);
      doc.text('Class 11', 160, y + 4.2);
      y += 6;

      // Economics Row 2
      doc.setFillColor(248, 250, 252);
      doc.rect(14, y, 182, 6, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.text('Economics', 20, y + 4.2);
      doc.setFont('helvetica', 'normal');
      doc.text('TTS (Tue, Thu, Sat)', 70, y + 4.2);
      doc.text('4:00–5:00 PM', 120, y + 4.2);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(126, 34, 206);
      doc.text('Class 12', 160, y + 4.2);
      y += 12;

      // Section 3: Sunday Special Program
      doc.setFillColor(254, 243, 199); // Amber 50
      doc.roundedRect(14, y, 182, 8, 1.5, 1.5, 'F');
      doc.setTextColor(180, 83, 9);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text('SUNDAY SPECIAL PROGRAM', 18, y + 5.5);
      doc.setFontSize(8.5);
      doc.text('Sunday Timings: 9:00 AM – 2:00 PM', 133, y + 5.5);
      y += 11;

      // Activities
      const acts = [
        { title: 'Weekly Tests', desc: 'Subject-wise assessment and practice tests to track progress.' },
        { title: 'Special Workshops', desc: 'Concept building, problem solving and exam strategy sessions.' },
        { title: 'Revision & Doubt Sessions', desc: 'Comprehensive revision and doubt clearing for better understanding.' },
      ];

      acts.forEach((act) => {
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(14, y, 182, 7.5, 1, 1, 'F');
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.text(`• ${act.title}:`, 18, y + 5);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(71, 85, 105);
        doc.text(act.desc, 65, y + 5);
        y += 9;
      });

      // Note
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text('* Exact schedule (Test / Workshop / Revision) will be shared each week by the branch.', 14, y + 3);

      // Footer
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.text('IDL Education – Budh Vihar Branch | Official Schedule', 14, 285);
      doc.text(`Generated: ${new Date().toLocaleDateString('en-IN')}`, 165, 285);

      doc.save('IDL_Budh_Vihar_Weekly_Timetable.pdf');
      toast({
        title: 'Timetable Downloaded',
        description: 'IDL_Budh_Vihar_Weekly_Timetable.pdf has been downloaded successfully.',
      });
    } catch (err) {
      console.error('Error generating PDF:', err);
      toast({
        title: 'Download Failed',
        description: 'Could not generate the PDF timetable. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsDownloadingPdf(false);
    }
  };

  // Explore Our Programs Category Tabs (JEE / NEET / Foundation)
  const [activeProgramTab, setActiveProgramTab] = useState<'jee' | 'neet' | 'foundation'>('jee');

  // Compact 2-Slide Hero Banner Carousel
  const [activeHeroSlide, setActiveHeroSlide] = useState<number>(0);
  const [isHeroPaused, setIsHeroPaused] = useState<boolean>(false);
  const heroTouchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (isHeroPaused) return;
    const timer = window.setInterval(() => {
      setActiveHeroSlide((prev) => (prev + 1) % 2);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isHeroPaused]);

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    heroTouchStartXRef.current = e.touches[0].clientX;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (heroTouchStartXRef.current === null) return;
    const deltaX = e.changedTouches[0].clientX - heroTouchStartXRef.current;
    heroTouchStartXRef.current = null;
    if (Math.abs(deltaX) < 40) return;
    if (deltaX < 0) {
      setActiveHeroSlide((prev) => (prev + 1) % 2);
    } else {
      setActiveHeroSlide((prev) => (prev + 1) % 2);
    }
  };

  // FAQ Accordion (all closed by default; opens manually on click)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  const isBudhVihar = branch.id === 'budh-vihar' || branch.slug === 'budh-vihar';
  const heroPhone = isBudhVihar ? "+91 8860040083" : (branch.altPhone || branch.phone || "+91 8860040083");
  const heroTel = isBudhVihar ? "+918860040083" : (branch.phone?.replace(/[^0-9+]/g, '') || "+918860040083");

  return (
    <div
      className="relative min-h-screen w-full max-w-full overflow-x-clip text-[#334155] antialiased selection:bg-[#155EEF]/15 selection:text-[#0B1F4B]"
      style={{
        background:
          'linear-gradient(180deg, #F4F8FF 0%, #FFFFFF 14%, #F9FBFF 34%, #FFFFFF 54%, #F7FAFF 74%, #FFFFFF 100%)',
      }}
    >
      {/* Continuous Soft Ambient Light Washes (Zero Hard Band Dividers, Seamless Glow Across Full Page) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0"
      >
        <div className="absolute -top-24 right-[-6%] w-[560px] h-[460px] rounded-full bg-[radial-gradient(circle,_rgba(59,130,246,0.12)_0%,_rgba(147,197,253,0.06)_45%,_transparent_72%)] blur-2xl" />
        <div className="absolute top-[120px] left-[-10%] w-[460px] h-[360px] rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.07)_0%,_transparent_68%)] blur-2xl" />
        <div className="absolute top-[30%] right-[-10%] w-[560px] h-[460px] rounded-full bg-[radial-gradient(circle,_rgba(21,94,239,0.06)_0%,_rgba(191,219,254,0.05)_48%,_transparent_74%)] blur-3xl" />
        <div className="absolute top-[56%] left-[-8%] w-[540px] h-[460px] rounded-full bg-[radial-gradient(circle,_rgba(96,165,250,0.08)_0%,_transparent_72%)] blur-3xl" />
        <div className="absolute bottom-[8%] right-[-8%] w-[520px] h-[420px] rounded-full bg-[radial-gradient(circle,_rgba(191,219,254,0.10)_0%,_transparent_72%)] blur-3xl" />
      </div>

      {/* ── SECTION 01: ROUNDED 2-SLIDE HERO BANNER (DESKTOP & MOBILE MATCHING REFERENCE) ── */}
      <section className="relative z-10 w-full pt-0 pb-1">
        <div className="w-full max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          {(() => {
            const heroSlides = [
              {
                id: 'budh-vihar-demo',
                badge: 'Admissions Open',
                badgeYear: '2027–28',
                headline: 'Branch-Budh Vihar',
                meta: [
                  'Focused coaching for JEE/NEET',
                  'Class 4-12 · SCIENCE · COMMERCE · HUMANITIES',
                ],
                ctaLabel: 'Book Free Demo',
                onCta: () => setIsBookDemoOpen(true),
                image: '/scholarship.png',
                imageAlt: 'IDL Education Budh Vihar Student',
                bgStyle:
                  'linear-gradient(115deg, #061A4E 0%, #0B2E8A 48%, #1652D4 100%)',
                glowStyle:
                  'radial-gradient(circle at center, rgba(96, 165, 250, 0.36) 0%, rgba(37, 99, 235, 0.12) 52%, transparent 78%)',
                warmGlowStyle:
                  'radial-gradient(circle at center, rgba(251, 191, 36, 0.18) 0%, transparent 70%)',
                imageWidthClass: 'w-[47%] sm:w-[42%] lg:w-[40%] xl:w-[41%] right-[-8px] sm:right-2 lg:right-6 xl:right-8',
              },
              {
                id: 'budh-vihar-demo-2',
                badge: 'Admissions Open',
                badgeYear: '2027–28',
                headline: 'Branch-Budh Vihar',
                meta: [
                  'Focused coaching for JEE/NEET',
                  'Class 4-12 · SCIENCE · COMMERCE · HUMANITIES',
                ],
                ctaLabel: 'Book Free Demo',
                onCta: () => setIsBookDemoOpen(true),
                image: '/scholarship.png',
                imageAlt: 'IDL Education Budh Vihar Student',
                bgStyle:
                  'linear-gradient(115deg, #061A4E 0%, #0B2E8A 48%, #1652D4 100%)',
                glowStyle:
                  'radial-gradient(circle at center, rgba(96, 165, 250, 0.36) 0%, rgba(37, 99, 235, 0.12) 52%, transparent 78%)',
                warmGlowStyle:
                  'radial-gradient(circle at center, rgba(251, 191, 36, 0.18) 0%, transparent 70%)',
                imageWidthClass: 'w-[47%] sm:w-[42%] lg:w-[40%] xl:w-[41%] right-[-8px] sm:right-2 lg:right-6 xl:right-8',
              },
            ];

            const slide = heroSlides[activeHeroSlide] ?? heroSlides[0];

            return (
              <div>
                <div
                  onMouseEnter={() => setIsHeroPaused(true)}
                  onMouseLeave={() => setIsHeroPaused(false)}
                  onTouchStart={handleHeroTouchStart}
                  onTouchEnd={handleHeroTouchEnd}
                  className="relative w-full h-[188px] min-[390px]:h-[200px] sm:h-[268px] md:h-[320px] lg:h-[370px] xl:h-[420px] rounded-[14px] sm:rounded-[16px] lg:rounded-[18px] overflow-hidden shadow-[0_14px_32px_-16px_rgba(6,26,78,0.3)] select-none"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={slide.id}
                      initial={{ opacity: 0.85 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0.85 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      className="relative w-full h-full flex items-center"
                      style={{ background: slide.bgStyle }}
                    >
                      {/* Right Studio Glow Behind Student */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute right-[-6%] sm:right-[2%] top-1/2 -translate-y-1/2 w-[220px] sm:w-[360px] lg:w-[440px] h-[220px] sm:h-[360px] lg:h-[440px] rounded-full blur-2xl"
                        style={{ background: slide.glowStyle }}
                      />
                      {/* Secondary Soft Accent Wash */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[-8%] top-[-25%] w-[210px] sm:w-[340px] h-[190px] sm:h-[300px] rounded-full blur-3xl"
                        style={{ background: slide.warmGlowStyle }}
                      />
                      {/* Subtle Top Sheen */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
                      />

                      {/* Left Content Zone */}
                      <div className="relative z-10 w-[59%] sm:w-[59%] lg:w-[57%] pl-3.5 pr-1 sm:pl-8 md:pl-11 lg:pl-14 flex flex-col items-start justify-center">
                        <span className="inline-flex items-center gap-1 sm:gap-1.5 h-[20px] min-[390px]:h-[21px] sm:h-[26px] xl:h-[28px] px-2 sm:px-3 rounded-full bg-white/[0.12] border border-amber-300/35 backdrop-blur-sm text-[8.5px] min-[390px]:text-[9px] sm:text-[11.5px] xl:text-[12px] font-semibold text-white tracking-[0.02em] whitespace-nowrap">
                          <span>{slide.badge}</span>
                          <span className="text-white/45" aria-hidden="true">·</span>
                          <span className="font-bold text-[#FCD34D]">{slide.badgeYear}</span>
                        </span>

                        {activeHeroSlide === 0 ? (
                          <h1 className="mt-1.5 sm:mt-3 xl:mt-3.5 text-[16.5px] min-[390px]:text-[18px] sm:text-[30px] md:text-[34px] lg:text-[42px] xl:text-[46px] font-[800] tracking-[-0.025em] leading-[1.12] text-white">
                            {slide.headline}
                          </h1>
                        ) : (
                          <h2 className="mt-1.5 sm:mt-3 xl:mt-3.5 text-[16.5px] min-[390px]:text-[18px] sm:text-[30px] md:text-[34px] lg:text-[42px] xl:text-[46px] font-[800] tracking-[-0.025em] leading-[1.12] text-white">
                            {slide.headline}
                          </h2>
                        )}

                        {/* Identical Gold Bullet Feature Lines */}
                        <div className="mt-1.5 sm:mt-3 xl:mt-4 flex flex-col items-start gap-y-1 sm:gap-y-1.5 xl:gap-y-2 text-[8.5px] min-[390px]:text-[9px] sm:text-[13px] md:text-[14px] xl:text-[15px] font-medium leading-[1.28] text-blue-50/95">
                          {slide.meta.map((text, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-start sm:items-center gap-1.5 sm:gap-2 min-w-0 max-w-full"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[3px] sm:mt-0 w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] rounded-full bg-[#FCD34D] shrink-0"
                              />
                              <span className="min-w-0">{text}</span>
                            </span>
                          ))}
                        </div>

                        {/* Crisp IDL Yellow Action Button */}
                        <button
                          type="button"
                          onClick={slide.onCta}
                          className="mt-2.5 sm:mt-4 md:mt-5 xl:mt-6 inline-flex items-center justify-center gap-1 sm:gap-1.5 h-[27px] min-[390px]:h-[29px] sm:h-[40px] md:h-[42px] xl:h-[45px] px-3 sm:px-5 md:px-6 xl:px-7 rounded-[7px] sm:rounded-[8px] bg-gradient-to-b from-[#FDE047] via-[#FBBF24] to-[#F59E0B] hover:from-[#FEF08A] hover:via-[#FCD34D] hover:to-[#FBBF24] text-[#061A4E] text-[10px] min-[390px]:text-[10.5px] sm:text-[13.5px] xl:text-[14px] font-extrabold tracking-[0.005em] shadow-[0_8px_20px_-6px_rgba(251,191,36,0.5),inset_0_1px_0_rgba(255,255,255,0.65)] transition-all duration-200 cursor-pointer whitespace-nowrap active:scale-[0.98]"
                        >
                          <span>{slide.ctaLabel}</span>
                          <ArrowRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[2.5]" />
                        </button>
                      </div>

                      {/* Right Smiling Student Cutout Blended Grounded to Banner Bottom */}
                      <div
                        className={cn(
                          "pointer-events-none absolute bottom-0 h-[94%] sm:h-[95%] flex items-end justify-center",
                          slide.imageWidthClass
                        )}
                        style={{
                          maskImage:
                            'linear-gradient(to bottom, black 0%, black 80%, rgba(0,0,0,0.82) 91%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to bottom, black 0%, black 80%, rgba(0,0,0,0.82) 91%, transparent 100%)',
                        }}
                      >
                        <Image
                          src={slide.image}
                          alt={slide.imageAlt}
                          fill
                          priority
                          sizes="(max-width: 640px) 180px, (max-width: 1024px) 340px, 460px"
                          className="object-contain object-bottom drop-shadow-[0_12px_22px_rgba(6,26,78,0.42)]"
                        />
                      </div>
                    </motion.div>
                  </AnimatePresence>

                  {/* Desktop Pagination Bars Inside Bottom Edge */}
                  <div
                    role="tablist"
                    aria-label="Hero banner slides"
                    className="hidden md:flex items-center justify-center gap-1.5 absolute bottom-3.5 lg:bottom-4 left-1/2 -translate-x-1/2 z-20"
                  >
                    {heroSlides.map((s, idx) => {
                      const isActive = idx === activeHeroSlide;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Show slide ${idx + 1}: ${s.headline}`}
                          onClick={() => setActiveHeroSlide(idx)}
                          className={cn(
                            "h-[3.5px] rounded-full transition-all duration-300 cursor-pointer",
                            isActive
                              ? "w-7 bg-[#FCD34D] shadow-[0_0_8px_rgba(252,211,77,0.5)]"
                              : "w-5 bg-white/35 hover:bg-white/65"
                          )}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Mobile Pagination Bars Directly Below Banner Card */}
                <div
                  role="tablist"
                  aria-label="Hero banner slides"
                  className="flex md:hidden items-center justify-center gap-1.5 mt-2"
                >
                  {heroSlides.map((s, idx) => {
                    const isActive = idx === activeHeroSlide;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show slide ${idx + 1}: ${s.headline}`}
                        onClick={() => setActiveHeroSlide(idx)}
                        className={cn(
                          "h-[3.5px] rounded-full transition-all duration-300 cursor-pointer",
                          isActive
                            ? "w-6 bg-[#0B1F4B]"
                            : "w-4 bg-[#CBD5E1] hover:bg-[#94A3B8]"
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── SECTION 02: EXPLORE OUR PROGRAMS (SEAMLESS CONNECTED TRANSITION) ── */}
      <section className="relative z-10 w-full pt-6 pb-8 sm:pt-8 sm:pb-10 lg:pt-10 lg:pb-12">
        <div className="w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16">
          <BranchSectionHeader
            eyebrowPrefix="Explore "
            eyebrowHighlight="Our Programs"
            headingPrefix="Right Batch."
            headingHighlight="Bright"
            headingUnderline="Future."
            singleLine
            className="mb-3.5 sm:mb-4 lg:mb-5"
          />

          {/* Clean Underline Category Tabs with Shared Rail & Sliding Brand-Blue Indicator */}
          <div className="w-full mb-5 sm:mb-7">
            <div className="flex justify-center px-2">
              <div
                role="tablist"
                aria-label="Program categories"
                className="inline-flex items-center justify-center gap-6 min-[360px]:gap-8 sm:gap-10 border-b border-[#E2E8F4] select-none"
              >
                {(
                  [
                    { id: 'jee', label: 'JEE' },
                    { id: 'neet', label: 'NEET' },
                    { id: 'foundation', label: 'FOUNDATION' },
                  ] as const
                ).map((tab) => {
                  const isActive = activeProgramTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveProgramTab(tab.id)}
                      className={cn(
                        'relative pb-2.5 px-1 text-[11.5px] sm:text-[12.5px] font-[900] tracking-[0.08em] uppercase transition-colors duration-200 cursor-pointer bg-transparent outline-none focus-visible:outline-none whitespace-nowrap',
                        isActive
                          ? 'text-[#062B67]'
                          : 'text-[#64748B] hover:text-[#062B67]'
                      )}
                    >
                      <span>{tab.label}</span>
                      {isActive && (
                        <motion.span
                          layoutId="branchProgramTabUnderline"
                          transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                          className="absolute -bottom-px inset-x-0 h-[2px] rounded-full bg-[#155EEF]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {(() => {
            const programsByTab: Record<
              'jee' | 'neet' | 'foundation',
              Array<{
                id: string;
                title: string;
                batchLabel?: string;
                subtitle?: string;
                statusLabel: string;
                targetYear: string;
                tags?: string[];
                image: string;
                imageTopClass: string;
                alt: string;
                priority: boolean;
                onEnroll: () => void;
              }>
            > = {
              jee: [
                {
                  id: 'jee-nurture',
                  title: 'JEE Nurture',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 11th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2029',
                  image: '/budhvihar/school.png',
                  imageTopClass: 'top-[15.5px] sm:top-[19px]',
                  alt: 'JEE Nurture Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('JEE Nurture Batch (Class 11)');
                    setEnrollAllowedClasses(JEE_NEET_CLASSES);
                    setEnrollAllowedCourses(JEE_NEET_COURSES);
                    setEnrollDefaultClass('Class 11');
                    setEnrollDefaultCourse(JEE_NEET_COURSES[0]);
                    setIsEnrollOpen(true);
                  },
                },
                {
                  id: 'jee-enthuse',
                  title: 'JEE Enthuse',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 12th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/jee.png',
                  imageTopClass: 'top-[1.5px] sm:top-[2px]',
                  alt: 'JEE Enthuse Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('JEE Enthuse Batch (Class 12)');
                    setEnrollAllowedClasses(JEE_NEET_CLASSES);
                    setEnrollAllowedCourses(JEE_NEET_COURSES);
                    setEnrollDefaultClass('Class 12');
                    setEnrollDefaultCourse(JEE_NEET_COURSES[0]);
                    setIsEnrollOpen(true);
                  },
                },
                {
                  id: 'jee-dropper',
                  title: 'JEE Dropper',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 13th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/school.png',
                  imageTopClass: 'top-[15.5px] sm:top-[19px]',
                  alt: 'JEE Dropper Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('JEE Dropper Batch (Class 12 PASS)');
                    setEnrollAllowedClasses(JEE_NEET_CLASSES);
                    setEnrollAllowedCourses(JEE_NEET_COURSES);
                    setEnrollDefaultClass('Class 12 PASS');
                    setEnrollDefaultCourse(JEE_NEET_COURSES[2]);
                    setIsEnrollOpen(true);
                  },
                },
              ],
              neet: [
                {
                  id: 'neet-nurture',
                  title: 'NEET Nurture',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 11th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2029',
                  image: '/budhvihar/jee.png',
                  imageTopClass: 'top-[1.5px] sm:top-[2px]',
                  alt: 'NEET Nurture Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('NEET Nurture Batch (Class 11)');
                    setEnrollAllowedClasses(JEE_NEET_CLASSES);
                    setEnrollAllowedCourses(JEE_NEET_COURSES);
                    setEnrollDefaultClass('Class 11');
                    setEnrollDefaultCourse(JEE_NEET_COURSES[1]);
                    setIsEnrollOpen(true);
                  },
                },
                {
                  id: 'neet-enthuse',
                  title: 'NEET Enthuse',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 12th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/school.png',
                  imageTopClass: 'top-[15.5px] sm:top-[19px]',
                  alt: 'NEET Enthuse Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('NEET Enthuse Batch (Class 12)');
                    setEnrollAllowedClasses(JEE_NEET_CLASSES);
                    setEnrollAllowedCourses(JEE_NEET_COURSES);
                    setEnrollDefaultClass('Class 12');
                    setEnrollDefaultCourse(JEE_NEET_COURSES[1]);
                    setIsEnrollOpen(true);
                  },
                },
                {
                  id: 'neet-achiever',
                  title: 'NEET Achiever',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 13th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/jee.png',
                  imageTopClass: 'top-[1.5px] sm:top-[2px]',
                  alt: 'NEET Achiever Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('NEET Achiever Batch (Class 12 PASS)');
                    setEnrollAllowedClasses(JEE_NEET_CLASSES);
                    setEnrollAllowedCourses(JEE_NEET_COURSES);
                    setEnrollDefaultClass('Class 12 PASS');
                    setEnrollDefaultCourse(JEE_NEET_COURSES[2]);
                    setIsEnrollOpen(true);
                  },
                },
              ],
              foundation: [
                {
                  id: 'foundation-4-8',
                  title: 'Class 4 - 8',
                  tags: ['FOUNDATION', 'All Subjects'],
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/junior.png',
                  imageTopClass: 'top-[13px] sm:top-[16px]',
                  alt: 'Class 4-8 Foundation Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('Class 4 - 8 Foundation');
                    setEnrollAllowedClasses(JUNIOR_CLASSES);
                    setEnrollAllowedCourses(JUNIOR_COURSES);
                    setEnrollDefaultClass('');
                    setEnrollDefaultCourse(JUNIOR_COURSES[0]);
                    setIsEnrollOpen(true);
                  },
                },
                {
                  id: 'foundation-9-10',
                  title: 'Class 9 - 10',
                  tags: ['BOARD FOUNDATION'],
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/junior.png',
                  imageTopClass: 'top-[13px] sm:top-[16px]',
                  alt: 'Class 9-10 Board Foundation Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('Class 9 - 10 Board Foundation');
                    setEnrollAllowedClasses(SECONDARY_CLASSES);
                    setEnrollAllowedCourses(SECONDARY_COURSES);
                    setEnrollDefaultClass('');
                    setEnrollDefaultCourse(SECONDARY_COURSES[0]);
                    setIsEnrollOpen(true);
                  },
                },
                {
                  id: 'foundation-11-12',
                  title: 'Class 11 - 12',
                  tags: ['SCIENCE', 'COMMERCE', 'HUMANITIES'],
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/school.png',
                  imageTopClass: 'top-[15.5px] sm:top-[19px]',
                  alt: 'Class 11 and 12 Science, Commerce and Humanities Student',
                  priority: true,
                  onEnroll: () => {
                    const combinedSeniorCourses = [
                      'Class 11 & 12 Science Program (Physics, Chemistry, Mathematics & Biology)',
                      ...SENIOR_COURSES,
                      'Class 11 & 12 Humanities Program',
                    ];
                    setEnrollProgramTitle('Class 11 & 12 — Science, Commerce & Humanities');
                    setEnrollAllowedClasses(SENIOR_CLASSES);
                    setEnrollAllowedCourses(combinedSeniorCourses);
                    setEnrollDefaultClass('');
                    setEnrollDefaultCourse(combinedSeniorCourses[0]);
                    setIsEnrollOpen(true);
                  },
                },
              ],
            };

            const activePrograms = programsByTab[activeProgramTab];

            return (
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={activeProgramTab}
                  initial={{ opacity: 0.25, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0.25, y: -4 }}
                  transition={{ duration: 0.18, ease: 'easeOut' }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 items-stretch"
                >
                  {activePrograms.map((program) => (
              <button
                key={program.id}
                type="button"
                onClick={program.onEnroll}
                className="group relative h-full w-full text-left rounded-[18px] sm:rounded-[20px] bg-gradient-to-b from-white via-white to-[#FAFCFF] border border-[#E2EAF6] overflow-hidden shadow-[0_14px_34px_-20px_rgba(11,31,75,0.18),0_2px_6px_-1px_rgba(11,31,75,0.03)] lg:hover:-translate-y-0.5 lg:hover:border-[#C2D4F0] lg:hover:shadow-[0_22px_42px_-20px_rgba(11,31,75,0.22),0_4px_12px_-2px_rgba(11,31,75,0.05)] transition-all duration-200 ease-out flex flex-col cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/35"
              >
                {/* Soft Ice-Blue Studio Arch Portrait Stage */}
                <div
                  className="relative w-full h-[196px] sm:h-[236px] border-b border-[#E6EEF9] overflow-hidden shrink-0"
                  style={{
                    background:
                      'linear-gradient(180deg, #DDEBFF 0%, #EDF4FF 60%, #F8FAFF 100%)',
                  }}
                >
                  {/* Soft radial ambient glow behind the arch for gentle studio depth */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[44%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] sm:w-[260px] h-[200px] sm:h-[240px] rounded-full blur-2xl bg-[radial-gradient(circle,_rgba(255,255,255,0.7)_0%,_rgba(147,197,253,0.24)_58%,_transparent_80%)]"
                  />
                  {/* Soft frosted studio arch framed so student crown peeks subtly above */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[172px] sm:w-[206px] h-[154px] sm:h-[188px] rounded-t-full border-t border-x border-white/85 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_14px_28px_-14px_rgba(21,94,239,0.2)]"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.48) 68%, rgba(255,255,255,0.22) 100%)',
                    }}
                  />
                  {/* Soft corner blue light accents to balance empty left & right sides */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -left-10 w-[140px] h-[140px] rounded-full bg-[radial-gradient(circle,_rgba(59,130,246,0.14)_0%,_transparent_70%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 -right-10 w-[140px] h-[140px] rounded-full bg-[radial-gradient(circle,_rgba(59,130,246,0.14)_0%,_transparent_70%)]"
                  />

                  {/* Aligned Upper-Body Official IDL Uniform Cutout */}
                  <div
                    className={cn(
                      'pointer-events-none absolute left-1/2 -translate-x-1/2 z-10 w-full h-[126%] origin-top lg:transition-transform lg:duration-300 lg:ease-out lg:group-hover:scale-[1.035]',
                      program.imageTopClass
                    )}
                  >
                    <Image
                      src={program.image}
                      alt={program.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-contain object-top drop-shadow-[0_10px_18px_rgba(11,31,75,0.12)]"
                      priority={program.priority}
                    />
                  </div>
                  {/* Soft inner bottom ground wash so stage melts smoothly into the white body */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white/55 to-transparent z-20"
                  />
                </div>

                {/* Crisp White Card Body with Structured Batch Details & Royal-Blue CTA */}
                <div className="px-4 pt-3.5 pb-4 sm:px-5 sm:pt-4 sm:pb-5 flex flex-col flex-1 justify-between w-full">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 flex-wrap">
                      <h3 className="text-[20px] sm:text-[21.5px] font-[800] text-[#061B44] tracking-[-0.025em] leading-[1.18]">
                        {program.title}
                      </h3>
                      {program.batchLabel && (
                        <span className="text-[13px] sm:text-[14px] font-semibold text-[#64748B] tracking-[0.005em] leading-none">
                          {program.batchLabel}
                        </span>
                      )}
                    </div>

                    {program.subtitle && (
                      <p className="mt-1.5 text-[12.5px] sm:text-[13.5px] font-semibold text-[#155EEF] leading-[1.35]">
                        {program.subtitle}
                      </p>
                    )}

                    {program.tags && program.tags.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        {program.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center h-[24px] px-2.5 rounded-[6px] bg-[#F0F5FF] text-[#0B2D6E] border border-[#DCE7FA] text-[10.5px] sm:text-[11px] font-semibold leading-none tracking-[0.01em] whitespace-nowrap"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Compact Status Pill + Opposite-Aligned Target Year Row */}
                    <div className="mt-3.5 pt-3 border-t border-[#EDF2F9] flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 h-[25px] px-2.5 rounded-full bg-[#F2FBF6] border border-[#CBEEDB] text-[10.5px] sm:text-[11px] font-bold text-[#0F5132] whitespace-nowrap leading-none">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20 shrink-0" aria-hidden="true" />
                        <span>{program.statusLabel}</span>
                      </span>
                      <span className="text-[11.5px] sm:text-[12px] font-semibold text-[#475569] tabular-nums whitespace-nowrap">
                        {program.targetYear}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 sm:mt-5">
                    <span className="w-full h-[52px] sm:h-[54px] rounded-[10px] bg-gradient-to-b from-[#256AF5] to-[#155EEF] hover:from-[#1D5CE0] hover:to-[#0F4CD4] text-white text-[14px] sm:text-[14.5px] font-bold tracking-[0.01em] shadow-[0_12px_22px_-12px_rgba(21,94,239,0.58),inset_0_1px_0_rgba(255,255,255,0.24)] inline-flex items-center justify-center gap-2 transition-all duration-200">
                      <span>Enroll Now</span>
                      <ArrowRight className="w-[17px] h-[17px] stroke-[2.2] lg:group-hover:translate-x-[3px] transition-transform duration-200" />
                    </span>
                  </div>
                </div>
              </button>
                  ))}
                </motion.div>
              </AnimatePresence>
            );
          })()}
        </div>
      </section>

      {/* ── SECTION 04: WEEKLY TIME-TABLE (SEAMLESS CANVAS – NO HARD BG BAND) ── */}
      <section id="weekly-timetable" className="relative z-10 w-full py-10 sm:py-12 lg:py-14">
        <div className="w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16">

          <BranchSectionHeader
            eyebrowPrefix="Weekly "
            eyebrowHighlight="Time-table"
            headingPrefix="Planned Classes."
            headingHighlight="Consistent"
            headingUnderline="Progress."
            className="mb-5 sm:mb-6 lg:mb-7"
          />

          {/* Luminous Segmented Class Tabs */}
          <div className="flex justify-center mb-6 sm:mb-7">
            <div className="inline-flex items-center gap-0.5 p-1 rounded-full bg-white/80 backdrop-blur-sm border border-[#DCE7F7] shadow-[0_4px_14px_-8px_rgba(11,31,75,0.10),inset_0_1px_0_#FFFFFF] max-w-full overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              {[
                { id: '9', label: 'Class 9' },
                { id: '10', label: 'Class 10' },
                { id: '11', label: 'Class 11' },
                { id: '12', label: 'Class 12' },
              ].map((tab) => {
                const isActive = timetableTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setTimetableTab(tab.id as any)}
                    className={cn(
                      "relative z-10 h-[34px] px-4 sm:px-5 rounded-full inline-flex items-center justify-center text-[12.5px] sm:text-[13px] tracking-[0.005em] leading-none whitespace-nowrap transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 select-none",
                      isActive
                        ? "font-bold text-white"
                        : "font-semibold text-[#475569] hover:text-[#0B1F4B]"
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeTimetableUnderlineBV"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-b from-[#2563EB] to-[#155EEF] shadow-[0_4px_12px_-3px_rgba(21,94,239,0.45)] -z-10"
                      />
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Matched Luminous Glass Schedule Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 lg:gap-6 items-stretch">

            {/* Left Column (lg:col-span-8) – Weekly Timetable Card */}
            <div className="lg:col-span-8 flex flex-col">
              <AnimatePresence mode="wait">
                {(() => {
                  const activeSchedule = BUDHVIHAR_WEEKLY_TIMETABLE[timetableTab];
                  return (
                    <motion.div
                      key={`class-${timetableTab}-timetable`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.2 }}
                      className="rounded-[20px] bg-white/95 backdrop-blur-sm border border-[#DCE7F7]/90 shadow-[0_14px_38px_-18px_rgba(11,31,75,0.13),0_2px_6px_rgba(11,31,75,0.03),inset_0_1px_0_#FFFFFF] overflow-hidden flex flex-col h-full"
                    >
                      <div className="bg-gradient-to-r from-[#F5F9FF] via-[#FAFBFD] to-[#F4F8FF] border-b border-[#E8EFF8] px-4 py-3.5 sm:px-5 min-h-[60px] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-8 h-8 rounded-[10px] bg-gradient-to-b from-[#EFF5FF] to-[#E2EDFF] border border-[#CFE0FD] shadow-[inset_0_1px_0_#FFFFFF] flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4 text-[#155EEF]" />
                          </span>
                          <h3 className="text-[15px] sm:text-[16px] font-extrabold tracking-[-0.015em] text-[#0B1F4B] leading-snug">
                            {activeSchedule.classLabel}
                          </h3>
                        </div>

                        <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 min-w-0">
                          <div className="relative shrink-0">
                            <select
                              aria-label="Select timetable month"
                              value={activeSessionWeek?.monthKey ?? ''}
                              onChange={(e) => handleSelectTimetableMonth(e.target.value)}
                              className="h-[34px] pl-3 pr-7 rounded-[10px] bg-white border border-[#DCE4F2] hover:border-[#BFD4F5] shadow-[0_1px_2px_rgba(11,31,75,0.03)] text-[12px] font-bold text-[#0B1F4B] appearance-none cursor-pointer focus:outline-none focus:border-[#155EEF] transition-colors"
                            >
                              {sessionCalendar.months.map((m) => (
                                <option key={m.key} value={m.key}>
                                  {m.label}
                                </option>
                              ))}
                            </select>
                            <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                          </div>

                          <div className="inline-flex items-center h-[34px] rounded-[10px] bg-white border border-[#DCE4F2] shadow-[0_1px_2px_rgba(11,31,75,0.03)] overflow-hidden min-w-0">
                            <button
                              type="button"
                              onClick={handlePrevTimetableWeek}
                              disabled={safeWeekIndex <= 0}
                              aria-label="Previous week"
                              className="w-[30px] h-full flex items-center justify-center border-r border-[#E9EFF8] text-[#475569] hover:bg-[#F4F8FF] hover:text-[#155EEF] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2 sm:px-3 inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold text-[#334155] tabular-nums whitespace-nowrap select-none">
                              <Clock className="hidden min-[390px]:inline-block w-3 h-3 text-[#64748B] shrink-0" />
                              <span>{activeSessionWeek?.rangeLabel}</span>
                            </span>
                            <button
                              type="button"
                              onClick={handleNextTimetableWeek}
                              disabled={safeWeekIndex >= sessionCalendar.currentWeekIndex}
                              aria-label="Next week"
                              className="w-[30px] h-full flex items-center justify-center border-l border-[#E9EFF8] text-[#475569] hover:bg-[#F4F8FF] hover:text-[#155EEF] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0"
                            >
                              <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#EDF2F9] flex-1 bg-white">
                        {activeSchedule.columns.map((col) => {
                          const isMwf = col.dayCode === 'MWF';
                          return (
                            <div
                              key={col.dayCode}
                              className="px-4 py-4 sm:px-5 sm:py-5 flex flex-col justify-start"
                            >
                              <div className="flex items-center flex-wrap gap-2 pb-3.5 border-b border-[#EEF3FA]">
                                <span
                                  className={cn(
                                    "inline-flex items-center h-[24px] px-2.5 rounded-[7px] border text-[11px] font-extrabold tracking-[0.06em]",
                                    isMwf
                                      ? "bg-[#EFF5FF] border-[#D8E7FD] text-[#155EEF]"
                                      : "bg-[#ECFDF5] border-[#CCF3DF] text-[#059669]"
                                  )}
                                >
                                  {col.dayCode}
                                </span>
                                <span className="text-[12.5px] font-medium text-[#64748B]">
                                  {col.dayNames}
                                </span>
                              </div>

                              <div className="divide-y divide-[#F1F5FB] flex-1 flex flex-col justify-evenly">
                                {col.slots.map((slot, slotIdx) => {
                                  const isEmptySlot = slot.subject === '---';
                                  return (
                                    <div
                                      key={`${col.dayCode}-${slotIdx}`}
                                      className="flex items-center justify-between gap-3 py-3.5"
                                    >
                                      <span className="flex items-center gap-2.5 min-w-0">
                                        <span
                                          aria-hidden="true"
                                          className={cn(
                                            "w-1.5 h-1.5 rounded-full shrink-0",
                                            isEmptySlot
                                              ? "bg-slate-200"
                                              : isMwf
                                                ? "bg-[#155EEF]"
                                                : "bg-[#10B981]"
                                          )}
                                        />
                                        <span
                                          className={cn(
                                            "text-[13.5px] sm:text-[14px] leading-snug text-left min-w-0",
                                            isEmptySlot
                                              ? "font-medium text-slate-300 tracking-[0.14em] select-none"
                                              : "font-semibold text-[#0B1F4B]"
                                          )}
                                        >
                                          {slot.subject}
                                        </span>
                                      </span>
                                      <span
                                        className={cn(
                                          "inline-flex items-center h-[27px] px-2.5 rounded-[8px] border text-[11.5px] sm:text-[12px] font-bold tabular-nums whitespace-nowrap shrink-0",
                                          isEmptySlot
                                            ? "bg-slate-50/80 border-slate-100 text-slate-400 font-medium"
                                            : isMwf
                                              ? "bg-[#F4F8FF] border-[#E1ECFC] text-[#155EEF]"
                                              : "bg-[#F2FBF7] border-[#D4F3E3] text-[#059669]"
                                        )}
                                      >
                                        {slot.time}
                                      </span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
            </div>

            {/* Right Column (lg:col-span-4) – Sunday Special Card */}
            <div className="lg:col-span-4 flex flex-col">
              <div className="rounded-[20px] bg-white/95 backdrop-blur-sm border border-[#DCE7F7]/90 shadow-[0_14px_38px_-18px_rgba(11,31,75,0.13),0_2px_6px_rgba(11,31,75,0.03),inset_0_1px_0_#FFFFFF] overflow-hidden flex flex-col w-full h-full">
                <div className="bg-gradient-to-r from-[#FFFDF5] via-[#FFF9EA] to-[#FFFFFF] border-b border-[#F2EAD5] px-4 py-3.5 sm:px-5 min-h-[60px] flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-[10px] bg-gradient-to-b from-[#FFFBEB] to-[#FEF2CF] border border-[#FAE5A8] shadow-[inset_0_1px_0_#FFFFFF] flex items-center justify-center shrink-0">
                    <Calendar className="w-4 h-4 text-[#D97706]" />
                  </span>
                  <span className="font-extrabold text-[15px] sm:text-[16px] tracking-[-0.015em] text-[#0B1F4B] leading-snug">
                    Sunday Special
                  </span>
                </div>

                <div className="px-4 py-3 sm:px-5 flex-1 flex flex-col justify-center bg-white">
                  <div className="divide-y divide-[#F1F5FB] flex-1 flex flex-col justify-evenly">
                    {[
                      'Weekly Subject Tests & Assessment',
                      'Dedicated 1-on-1 Doubt Clearing',
                      'Special Concept & Strategy Workshops',
                      'Comprehensive Revision & Answer Writing',
                    ].map((item) => (
                      <div key={item} className="flex items-center gap-3 py-3">
                        <span
                          aria-hidden="true"
                          className="w-5 h-5 rounded-full bg-[#FFFBEB] border border-[#FBE5A4] text-[#D97706] flex items-center justify-center shrink-0"
                        >
                          <Check className="w-3 h-3 stroke-[2.75]" />
                        </span>
                        <span className="text-[13.5px] sm:text-[14px] font-semibold text-[#0B1F4B] leading-[1.45]">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── SECTION 05: BRANCH FACILITIES (SEAMLESS CANVAS) ── */}
      <section className="relative z-10 w-full py-10 sm:py-12 lg:py-14">
        <div className="w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16">
          <BranchSectionHeader
            eyebrowPrefix="Branch "
            eyebrowHighlight="Facilities"
            headingPrefix="Smart Classrooms."
            headingHighlight="Focused"
            headingUnderline="Learning."
          />

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-5">
            {[
              { src: "/mangolpuri/01.png", alt: "IDL Education Budh Vihar Smart Classroom" },
              { src: "/mangolpuri/05.png", alt: "IDL Education Budh Vihar Interactive Teaching" },
              { src: "/mangolpuri/03.png", alt: "IDL Education Budh Vihar Campus Reception" },
              { src: "/mangolpuri/04.png", alt: "IDL Education Budh Vihar Digital Smartboard" },
              { src: "/mangolpuri/06.png", alt: "IDL Education Budh Vihar Classroom Learning" },
              { src: "/mangolpuri/02.png", alt: "IDL Education Budh Vihar Batch Study Session" },
            ].map((facility, idx) => (
              <div
                key={idx}
                className="group relative aspect-[4/3] rounded-[16px] overflow-hidden bg-white p-1 border border-[#E2EAF6] shadow-[0_10px_26px_-16px_rgba(11,31,75,0.12),inset_0_1px_0_#FFFFFF]"
              >
                <div className="relative w-full h-full rounded-[12px] overflow-hidden bg-[#F1F6FF]">
                  <Image
                    src={facility.src}
                    alt={facility.alt}
                    fill
                    sizes="(max-width: 1024px) 50vw, 33vw"
                    className="object-cover select-none pointer-events-none lg:transition-transform lg:duration-300 lg:ease-out lg:group-hover:scale-[1.035]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── SECTION 06: MEET BRANCH MANAGER (SEAMLESS CANVAS – NO HARD BG BAND) ── */}
      <section className="relative z-10 w-full py-10 sm:py-12 lg:py-14">
        <div className="relative z-10 w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16">

          <BranchSectionHeader
            eyebrowPrefix="Meet "
            eyebrowHighlight="Branch Manager"
            headingPrefix="Dedicated Mentorship."
            headingHighlight="Proven"
            headingUnderline="Guidance."
            className="mb-7 sm:mb-9 lg:mb-11"
          />

          {/* ── DESKTOP LEADERSHIP LAYOUT ── */}
          <div className="hidden lg:grid grid-cols-12 gap-10 xl:gap-14 items-center">

            {/* Left Column: Clean Porcelain Leadership Portrait */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[385px] xl:max-w-[400px] aspect-[10/11] rounded-[22px] overflow-hidden bg-[#EBF3FF] border border-white ring-1 ring-[#D7E4F8] shadow-[0_22px_50px_-22px_rgba(11,31,75,0.20),0_4px_12px_rgba(11,31,75,0.04)]">
                <Image
                  src="/budhvihar/chandu.png"
                  alt="Chandra Prakash - Branch Manager"
                  fill
                  sizes="(min-width: 1280px) 400px, 385px"
                  className="object-cover object-[50%_20%] select-none pointer-events-none"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/40"
                />
              </div>
            </div>

            {/* Right Column: Subtle Editorial Quote & Right-Aligned Identity */}
            <div className="lg:col-span-7 flex flex-col justify-center lg:pl-2">
              <div className="w-full max-w-[590px]">
                <svg
                  aria-hidden="true"
                  className="w-6 h-6 text-[#155EEF]/30 mb-3 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                </svg>

                <blockquote className="relative pl-5 xl:pl-6 space-y-4">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-1 bottom-1 w-[2.5px] rounded-full bg-gradient-to-b from-[#155EEF]/55 via-[#60A5FA]/35 to-[#93C5FD]/15"
                  />
                  <p className="text-[16px] xl:text-[17px] font-medium text-[#0B1F4B] leading-[1.74] tracking-[-0.008em]">
                    &ldquo;At IDL Education Budh Vihar, our mission is to build deep conceptual clarity, disciplined study habits, and independent analytical thinking in every student. We firmly believe that when provided with the right mentorship, structured guidance, and continuous encouragement, every child has the potential to excel.&rdquo;
                  </p>

                  <p className="text-[14.5px] xl:text-[15px] font-normal text-[#475569] leading-[1.78]">
                    &ldquo;Through our rigorous weekly test evaluations, personalized one-on-one doubt clearing sessions, and consistent parent-teacher engagement, we ensure steady academic progress, confidence building, and top rank performance across school tests, CBSE Board exams, and competitive entrances.&rdquo;
                  </p>
                </blockquote>

                <div className="mt-6 pt-4 border-t border-[#E4ECF7] flex flex-col items-end text-right">
                  <h4 className="text-[20px] xl:text-[22px] font-bold text-[#0B1F4B] tracking-[-0.02em] leading-tight">
                    Chandra Prakash
                  </h4>
                  <p className="mt-1.5 text-[11px] xl:text-[11.5px] font-semibold text-[#155EEF] tracking-[0.14em] uppercase leading-none">
                    Branch Manager
                  </p>
                </div>

              </div>
            </div>

          </div>

          {/* ── MOBILE & TABLET LEADERSHIP LAYOUT (< lg) ── */}
          <div className="flex lg:hidden w-full max-w-none sm:max-w-xl mx-auto flex-col items-center">

            {/* 1. Centered Portrait */}
            <div className="w-full max-w-[260px] min-[390px]:max-w-[280px] sm:max-w-[310px] mx-auto">
              <div className="relative w-full aspect-[10/11] rounded-[20px] overflow-hidden bg-[#EBF3FF] border border-white ring-1 ring-[#D7E4F8] shadow-[0_16px_38px_-18px_rgba(11,31,75,0.20),0_2px_8px_rgba(11,31,75,0.04)]">
                <Image
                  src="/budhvihar/chandu.png"
                  alt="Chandra Prakash - Branch Manager"
                  fill
                  sizes="(max-width: 640px) 280px, 310px"
                  className="object-cover object-[50%_20%] select-none pointer-events-none"
                  priority
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/40"
                />
              </div>
            </div>

            {/* 2. Message Area */}
            <div className="w-full mt-6 px-0.5 sm:px-2">
              <svg
                aria-hidden="true"
                className="w-5 h-5 text-[#155EEF]/30 mb-2.5 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>

              <blockquote className="relative pl-4 space-y-3.5 text-left">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-gradient-to-b from-[#155EEF]/55 via-[#60A5FA]/35 to-[#93C5FD]/15"
                />
                <p className="text-[14.5px] min-[390px]:text-[15px] sm:text-[15.5px] font-medium text-[#0B1F4B] leading-[1.7] tracking-[-0.008em]">
                  &ldquo;At IDL Education Budh Vihar, our mission is to build deep conceptual clarity, disciplined study habits, and independent analytical thinking in every student. We firmly believe that when provided with the right mentorship, structured guidance, and continuous encouragement, every child has the potential to excel.&rdquo;
                </p>

                <p className="text-[13.5px] sm:text-[14.5px] font-normal text-[#475569] leading-[1.74]">
                  &ldquo;Through our rigorous weekly test evaluations, personalized one-on-one doubt clearing sessions, and consistent parent-teacher engagement, we ensure steady academic progress, confidence building, and top rank performance across school tests, CBSE Board exams, and competitive entrances.&rdquo;
                </p>
              </blockquote>

              {/* 3. Name & Designation */}
              <div className="mt-5 pt-3.5 border-t border-[#E4ECF7] flex flex-col items-end text-right">
                <h3 className="text-[19px] sm:text-[20px] font-bold text-[#0B1F4B] tracking-[-0.02em] leading-tight">
                  Chandra Prakash
                </h3>
                <p className="mt-1.5 text-[11px] sm:text-[11.5px] font-semibold text-[#155EEF] tracking-[0.14em] uppercase leading-none">
                  Branch Manager
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ── SECTION 06: CONTACT & BRANCH DETAILS (ARCHITECTURAL PORCELAIN + NAVY SPLIT CARD) ── */}
      <section className="relative z-10 w-full py-10 sm:py-12 lg:py-14">
        <div className="w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16">
          <BranchSectionHeader
            eyebrowPrefix="Contact "
            eyebrowHighlight="& Location"
            headingPrefix="Visit Our Centre."
            headingHighlight="Stay"
            headingUnderline="Connected."
          />

          <div className="w-full rounded-[22px] bg-white/95 backdrop-blur-sm border border-[#DCE7F7] shadow-[0_18px_46px_-22px_rgba(11,31,75,0.16),0_2px_8px_rgba(11,31,75,0.03),inset_0_1px_0_#FFFFFF] overflow-hidden grid grid-cols-1 lg:grid-cols-12">

            {/* Left Zone: Clean Porcelain Structured Info (Unified Navy + Blue Palette) */}
            <div className="lg:col-span-8 p-5 sm:p-7 lg:p-8 flex flex-col justify-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6 pb-5 sm:pb-6 border-b border-[#EDF2F9]">
                {/* Contact Us */}
                <a
                  href={`tel:${heroTel}`}
                  className="group flex items-start gap-3.5 min-w-0 outline-none"
                >
                  <div className="w-11 h-11 rounded-[12px] bg-[#F0F5FF] border border-[#DCE8FC] text-[#155EEF] group-hover:bg-[#155EEF] group-hover:border-[#155EEF] group-hover:text-white flex items-center justify-center shrink-0 transition-colors duration-200">
                    <Phone className="w-[18px] h-[18px] stroke-[1.9]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#64748B] tracking-[0.10em] uppercase leading-none">
                      Contact Us
                    </p>
                    <p className="mt-2 text-[16px] sm:text-[17px] font-bold text-[#0B1F4B] group-hover:text-[#155EEF] leading-snug tracking-[-0.015em] tabular-nums whitespace-nowrap transition-colors">
                      {heroPhone}
                    </p>
                  </div>
                </a>

                {/* Working Time */}
                <div className="flex items-start gap-3.5 min-w-0 sm:border-l sm:border-[#EDF2F9] sm:pl-6">
                  <div className="w-11 h-11 rounded-[12px] bg-[#F0F5FF] border border-[#DCE8FC] text-[#155EEF] flex items-center justify-center shrink-0">
                    <Clock className="w-[18px] h-[18px] stroke-[1.9]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-[#64748B] tracking-[0.10em] uppercase leading-none">
                      Working Time
                    </p>
                    <p className="mt-2 text-[15px] sm:text-[15.5px] font-bold text-[#0B1F4B] leading-snug tracking-[-0.012em] tabular-nums">
                      Mon – Sat: 8:00 AM – 9:30 PM
                    </p>
                  </div>
                </div>
              </div>

              {/* Branch Address (Full Width for Effortless Readability) */}
              <div className="pt-5 sm:pt-6 flex items-start gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-[12px] bg-[#F0F5FF] border border-[#DCE8FC] text-[#155EEF] flex items-center justify-center shrink-0">
                  <MapPin className="w-[18px] h-[18px] stroke-[1.9]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#64748B] tracking-[0.10em] uppercase leading-none">
                    Branch Address
                  </p>
                  <p className="mt-2 text-[15.5px] sm:text-[16.5px] font-bold text-[#0B1F4B] leading-snug tracking-[-0.012em]">
                    A-1/6 Budh Vihar, Delhi-86
                  </p>
                </div>
              </div>
            </div>

            {/* Right Zone: Matching Deep-Navy Connect Us Panel */}
            <div className="relative lg:col-span-4 bg-gradient-to-br from-[#0B2C82] via-[#092062] to-[#061A4E] p-5 sm:p-7 lg:p-8 flex flex-col justify-center overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-12 -top-12 w-40 h-40 rounded-full bg-[radial-gradient(circle,_rgba(96,165,250,0.22)_0%,_transparent_70%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-10 -bottom-12 w-36 h-36 rounded-full bg-[radial-gradient(circle,_rgba(251,191,36,0.12)_0%,_transparent_72%)]"
              />

              <div className="relative z-10">
                <p className="text-[11px] font-semibold text-[#93C5FD] tracking-[0.14em] uppercase leading-none">
                  Connect Us
                </p>

                <div className="mt-4 flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <a
                    href="https://www.instagram.com/idleducationbudhvihar/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow IDL Education Budh Vihar on Instagram"
                    className="group inline-flex flex-1 items-center justify-between gap-3 h-[46px] px-4 rounded-[12px] bg-white hover:bg-[#FFF5F8] text-[#0B1F4B] hover:text-[#C1255B] text-[13.5px] font-bold shadow-[0_6px_18px_-8px_rgba(6,26,78,0.45)] transition-all duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Instagram className="w-[17px] h-[17px] stroke-[2] text-[#E1306C] shrink-0" />
                      <span>Instagram</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#C1255B] group-hover:translate-x-[2px] transition-all shrink-0" />
                  </a>

                  <a
                    href="https://www.youtube.com/@IDLEducationBudhVihar"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Subscribe to IDL Education Budh Vihar on YouTube"
                    className="group inline-flex flex-1 items-center justify-between gap-3 h-[46px] px-4 rounded-[12px] bg-white hover:bg-[#FFF5F5] text-[#0B1F4B] hover:text-[#C81E1E] text-[13.5px] font-bold shadow-[0_6px_18px_-8px_rgba(6,26,78,0.45)] transition-all duration-200 cursor-pointer whitespace-nowrap"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Youtube className="w-[18px] h-[18px] stroke-[2] text-[#E52D27] shrink-0" />
                      <span>YouTube</span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-[#C81E1E] group-hover:translate-x-[2px] transition-all shrink-0" />
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── SECTION 07: FREQUENTLY ASKED QUESTIONS (SEAMLESS CANVAS) ── */}
      <section id="branch-faq" className="relative z-10 w-full pt-10 pb-14 sm:pt-12 sm:pb-16 lg:pt-14 lg:pb-20">
        <div className="w-full max-w-[1164px] mx-auto px-6 sm:px-10 md:px-12 lg:px-16">
          <BranchSectionHeader
            eyebrowPrefix="Frequently Asked "
            eyebrowHighlight="Questions"
            headingPrefix="Got Questions?"
            headingHighlight="We Have"
            headingUnderline="Answers."
          />

          {(() => {
            const leftFaqs = [
              {
                q: "What is the landmark for IDL Education Budh Vihar?",
                a: "The centre is located at A-1/6 Budh Vihar, Phase -1, Delhi-110086, near Pocket-D Park & Brahm Shakti Hospital Road."
              },
              {
                q: "Which is the nearest metro station to Budh Vihar branch?",
                a: "Rithala Metro Station on the Red Line is the nearest metro station, approximately 7–8 minutes away by e-rickshaw or auto."
              },
              {
                q: "Does Budh Vihar branch provide printed study material?",
                a: "Yes, all enrolled students receive comprehensive printed study modules, chapter-wise worksheets, formula booklets, and previous 10 years question banks."
              }
            ];

            const rightFaqs = [
              {
                q: "What are the office visiting hours for IDL Education Budh Vihar?",
                a: "Our Budh Vihar centre is open from Monday to Saturday between 8:00 AM and 9:30 PM, and on Sundays from 9:00 AM to 2:00 PM for demo classes, parent counseling, and doubt sessions."
              },
              {
                q: "Can I take a free demo class before enrolling at Budh Vihar?",
                a: "Yes! IDL Education offers 2 complimentary trial demo classes for any student. You can click 'Book Free Demo' or visit the centre directly to schedule your demo slot."
              },
              {
                q: "What is the batch size at Budh Vihar branch?",
                a: "We maintain a strict maximum limit of 25 to 30 students per batch to guarantee personal faculty attention and individual doubt resolution."
              }
            ];

            const renderFaqColumn = (items: { q: string; a: string }[], offset: number, isRightCol: boolean) => (
              <div
                className={cn(
                  "min-w-0 w-full divide-y divide-[#E7EEF8]",
                  isRightCol
                    ? "border-b border-[#DCE7F7] lg:border-t"
                    : "border-t border-[#DCE7F7] border-b lg:border-b"
                )}
              >
                {items.map((faq, idx) => {
                  const globalIdx = offset + idx;
                  const isOpen = openFaqIndex === globalIdx;
                  return (
                    <div key={globalIdx}>
                      <button
                        type="button"
                        onClick={() => setOpenFaqIndex(isOpen ? null : globalIdx)}
                        aria-expanded={isOpen}
                        className="w-full py-4 sm:py-[18px] px-0.5 text-left flex items-start justify-between gap-4 group cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25 rounded-md"
                      >
                        <span className="flex-1 min-w-0 text-[14px] sm:text-[15px] font-bold text-[#0B1F4B] group-hover:text-[#155EEF] tracking-[-0.012em] leading-[1.48] transition-colors">
                          {faq.q}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-[1px] transition-all duration-200",
                            isOpen
                              ? "bg-[#EFF5FF] text-[#155EEF] shadow-[inset_0_0_0_1px_#CFE0FC]"
                              : "bg-white/80 text-[#64748B] shadow-[inset_0_0_0_1px_#E2E8F0] group-hover:bg-[#EFF5FF] group-hover:text-[#155EEF] group-hover:shadow-[inset_0_0_0_1px_#CFE0FC]"
                          )}
                        >
                          <ChevronDown
                            className={cn(
                              "w-4 h-4 transition-transform duration-200",
                              isOpen && "rotate-180"
                            )}
                          />
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2, ease: "easeOut" }}
                            className="overflow-hidden"
                          >
                            <div className="px-0.5 pb-4 pr-10">
                              <p className="text-[13.5px] sm:text-[14.5px] font-normal text-[#475569] leading-[1.72]">
                                {faq.a}
                              </p>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            );

            return (
              <div className="w-full grid grid-cols-1 lg:grid-cols-2 lg:gap-x-10 xl:gap-x-12 items-start">
                {renderFaqColumn(leftFaqs, 0, false)}
                {renderFaqColumn(rightFaqs, leftFaqs.length, true)}
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── MODALS INTEGRATION ───────────────────────────────────────── */}
      <EnrollNowModal
        isOpen={isEnrollOpen}
        onOpenChange={setIsEnrollOpen}
        defaultBranch="Budh Vihar, Delhi-110086"
        defaultClass={enrollDefaultClass}
        defaultCourse={enrollDefaultCourse}
        programTitle={enrollProgramTitle}
        allowedClasses={enrollAllowedClasses}
        allowedCourses={enrollAllowedCourses}
        source="Budh Vihar Branch Page"
      />
      <BookDemoModal
        isOpen={isBookDemoOpen}
        onOpenChange={setIsBookDemoOpen}
        defaultBranch="Budh Vihar, Delhi-110086"
      />
      <StudentEnquiryModal
        isOpen={isEnquiryOpen}
        onOpenChange={setIsEnquiryOpen}
        defaultBranch="Budh Vihar, Delhi-110086"
      />

    </div>
  );
}
