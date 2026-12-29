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
  Train,
  Mail,
  Navigation,
  ExternalLink,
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
  SENIOR_STREAM_CLASSES,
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
        'flex flex-col items-center justify-center text-center max-w-4xl mx-auto mb-4 min-[380px]:mb-5 sm:mb-6 md:mb-8',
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
            ? 'text-[13.5px] min-[360px]:text-[14.2px] min-[390px]:text-[15.2px] min-[430px]:text-[16.5px] sm:text-[26px] md:text-[30px] lg:text-[34px] whitespace-nowrap'
            : 'text-[15px] min-[360px]:text-[15.5px] min-[390px]:text-[16.5px] sm:text-[28px] md:text-[34px]'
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
      <section className="relative z-10 w-full pt-0 pb-0">
        <div className="w-full max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-6">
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
                  className="relative w-full h-[208px] min-[390px]:h-[218px] sm:h-[264px] md:h-[288px] lg:h-[336px] xl:h-[404px] rounded-[14px] sm:rounded-[16px] lg:rounded-[18px] overflow-hidden shadow-[0_14px_32px_-16px_rgba(6,26,78,0.3)] select-none"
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
                      <div className="relative z-10 w-[60%] sm:w-[59%] lg:w-[57%] pl-3.5 pr-1 pb-8 min-[390px]:pb-9 sm:pb-9 md:pb-0 sm:pl-8 md:pl-11 lg:pl-14 flex flex-col items-start justify-center">
                        <span className="inline-flex items-center gap-1 sm:gap-1.5 h-[21px] min-[390px]:h-[22px] sm:h-[27px] xl:h-[29px] px-2.5 sm:px-3 rounded-full bg-white/[0.12] border border-amber-400/45 backdrop-blur-sm text-[9px] min-[390px]:text-[9.5px] sm:text-xs xl:text-[12.5px] font-bold text-white tracking-wide whitespace-nowrap">
                          <span>{slide.badge}</span>
                          <span className="text-white/45" aria-hidden="true">·</span>
                          <span className="font-black text-amber-300">{slide.badgeYear}</span>
                        </span>

                        {activeHeroSlide === 0 ? (
                          <h1 className="mt-1.5 sm:mt-3 xl:mt-3.5 text-[16px] min-[360px]:text-[17px] min-[390px]:text-[18.5px] sm:text-[30px] md:text-[34px] lg:text-[42px] xl:text-[48px] font-black tracking-tight leading-[1.14] text-white [text-shadow:0_2px_10px_rgba(4,16,52,0.42)] antialiased">
                            {slide.headline}
                          </h1>
                        ) : (
                          <h2 className="mt-1.5 sm:mt-3 xl:mt-3.5 text-[16px] min-[360px]:text-[17px] min-[390px]:text-[18.5px] sm:text-[30px] md:text-[34px] lg:text-[42px] xl:text-[48px] font-black tracking-tight leading-[1.14] text-white [text-shadow:0_2px_10px_rgba(4,16,52,0.42)] antialiased">
                            {slide.headline}
                          </h2>
                        )}

                        {/* Identical Gold Bullet Feature Lines */}
                        <div className="mt-1.5 sm:mt-3 xl:mt-4 flex flex-col items-start gap-y-1 sm:gap-y-1.5 xl:gap-y-2 text-[9px] min-[390px]:text-[9.5px] sm:text-xs md:text-[13.5px] lg:text-[14.5px] xl:text-[15.5px] font-medium leading-[1.32] tracking-wide text-white/95 [text-shadow:0_1px_2px_rgba(4,16,52,0.38)] antialiased">
                          {slide.meta.map((text, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-start sm:items-center gap-1.5 sm:gap-2 min-w-0 max-w-full"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[3.5px] sm:mt-0 w-[5px] h-[5px] sm:w-[7px] sm:h-[7px] rounded-full bg-[#FCD34D] shrink-0"
                              />
                              <span className="min-w-0">{text}</span>
                            </span>
                          ))}
                        </div>

                        {/* Crisp IDL Satin-Gold Action Button (Matching Landing Hero) */}
                        <button
                          type="button"
                          onClick={slide.onCta}
                          className="mt-2.5 sm:mt-4 md:mt-5 xl:mt-6 inline-flex items-center justify-center gap-1.5 sm:gap-2 h-[29px] min-[390px]:h-[31px] sm:h-10 md:h-[42px] xl:h-[46px] px-3.5 sm:px-5 md:px-6 xl:px-7 rounded-[5px] bg-[#F9CE2B] hover:bg-[#FBD642] active:bg-[#EBBF1E] border border-[#FDE68A]/50 hover:border-[#FEF08A]/70 text-[#071A45] text-[10.5px] min-[390px]:text-[11px] sm:text-xs md:text-[13.5px] xl:text-[14.5px] font-extrabold tracking-[0.015em] antialiased shadow-[0_4px_14px_-3px_rgba(4,16,52,0.34),0_1px_3px_rgba(4,16,52,0.18)] lg:hover:-translate-y-[1px] lg:hover:shadow-[0_8px_20px_-4px_rgba(4,16,52,0.42),0_2px_6px_rgba(4,16,52,0.2)] transition-[transform,box-shadow,background-color,border-color] duration-200 cursor-pointer whitespace-nowrap active:scale-[0.985]"
                        >
                          <span className="leading-none">{slide.ctaLabel}</span>
                          <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 stroke-[2.5]" />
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

                  {/* Pagination Bars Inside Bottom Edge (Raised cleanly above overlapping branch strip on mobile & desktop) */}
                  <div
                    role="tablist"
                    aria-label="Hero banner slides"
                    className="flex items-center justify-center gap-1.5 absolute bottom-[30px] min-[390px]:bottom-[34px] sm:bottom-10 md:bottom-11 lg:bottom-12 left-1/2 -translate-x-1/2 z-20"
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
                            "h-[3px] sm:h-[3.5px] rounded-full transition-all duration-300 cursor-pointer",
                            isActive
                              ? "w-6 sm:w-7 bg-[#FCD34D] shadow-[0_0_8px_rgba(252,211,77,0.5)]"
                              : "w-4 sm:w-5 bg-white/35 hover:bg-white/65"
                          )}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* ── FLOATING BRANCH QUICK-INFO POPUP STRIP (MATCHING HOMEPAGE OVERLAP PATTERN ON MOBILE & DESKTOP) ── */}
      <section
        aria-label="Branch quick info and actions"
        className="relative z-20 w-full -mt-6 min-[390px]:-mt-7 sm:-mt-8 lg:-mt-9 pb-1 sm:pb-2"
      >
        <div className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">
          <div className="relative bg-white border border-slate-200/70 rounded-[18px] md:rounded-2xl shadow-[0_-4px_16px_-8px_rgba(6,26,78,0.14),0_4px_20px_-4px_rgba(11,40,88,0.06),0_1px_3px_rgba(11,40,88,0.02)] md:shadow-[0_10px_30px_-6px_rgba(11,40,88,0.06),0_2px_6px_rgba(11,40,88,0.02)] p-3 min-[390px]:p-3.5 sm:p-4 md:p-5">
            <div className="flex items-center justify-center mb-3 min-[390px]:mb-3.5 md:mb-4">
              <span className="inline-flex items-center text-[12px] min-[390px]:text-[12.5px] md:text-sm font-extrabold tracking-[0.03em] text-[#0B2858] bg-[#FCD34D] border border-amber-300/40 rounded-full px-4 py-1 md:px-5 md:py-1.5 select-none">
                Branch Quick Info
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2 min-[390px]:gap-2.5 sm:gap-3">
              {/* 1. Call Branch */}
              <a
                href={`tel:${heroTel}`}
                className="group flex items-center gap-2.5 h-[62px] sm:h-[68px] lg:h-[70px] px-2.5 sm:px-3 rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] bg-gradient-to-b from-[#F9FBFF] to-[#F1F6FF] border border-[#E1EDFC] hover:border-[#93C5FD] shadow-[0_2px_6px_-1px_rgba(11,40,88,0.04),0_1px_2px_rgba(11,40,88,0.02),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-150 min-w-0"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#DBEAFE] text-[#155EEF] flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06)]">
                  <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] min-[390px]:text-[12px] sm:text-[12.5px] font-bold text-[#062B67] tracking-tight leading-tight truncate group-hover:text-[#155EEF] transition-colors">
                    Call Branch
                  </span>
                  <span className="block text-[9.5px] sm:text-[10.5px] font-medium text-[#4A5872] leading-tight mt-0.5 truncate tabular-nums">
                    {heroPhone.replace(/^\+91\s*/, '')}
                  </span>
                </span>
              </a>

              {/* 2. Timings */}
              <div className="flex items-center gap-2.5 h-[62px] sm:h-[68px] lg:h-[70px] px-2.5 sm:px-3 rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] bg-gradient-to-b from-[#F7FDF9] to-[#ECF9F2] border border-[#D1F4E2] shadow-[0_2px_6px_-1px_rgba(11,40,88,0.04),0_1px_2px_rgba(11,40,88,0.02),inset_0_1px_0_rgba(255,255,255,0.85)] min-w-0">
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#BBF7D0] text-[#0F766E] flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06)]">
                  <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] min-[390px]:text-[12px] sm:text-[12.5px] font-bold text-[#062B67] tracking-tight leading-tight truncate">
                    Mon – Sat
                  </span>
                  <span className="block text-[9.5px] sm:text-[10.5px] font-medium text-[#4A5872] leading-tight mt-0.5 truncate tabular-nums">
                    8 AM – 9:30 PM
                  </span>
                </span>
              </div>

              {/* 3. Time-Table */}
              <a
                href="#weekly-timetable"
                className="group flex items-center gap-2.5 h-[62px] sm:h-[68px] lg:h-[70px] px-2.5 sm:px-3 rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] bg-gradient-to-b from-[#FAF7FF] to-[#F4ECFF] border border-[#EBDCFF] hover:border-[#C4B5FD] shadow-[0_2px_6px_-1px_rgba(11,40,88,0.04),0_1px_2px_rgba(11,40,88,0.02),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-150 min-w-0"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#E9D5FF] text-[#4338CA] flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06)]">
                  <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] min-[390px]:text-[12px] sm:text-[12.5px] font-bold text-[#062B67] tracking-tight leading-tight truncate group-hover:text-[#4338CA] transition-colors">
                    Time-Table
                  </span>
                  <span className="block text-[9.5px] sm:text-[10.5px] font-medium text-[#4A5872] leading-tight mt-0.5 truncate">
                    Weekly Classes
                  </span>
                </span>
              </a>

              {/* 4. Free Demo */}
              <button
                type="button"
                onClick={() => setIsBookDemoOpen(true)}
                className="group flex items-center gap-2.5 h-[62px] sm:h-[68px] lg:h-[70px] px-2.5 sm:px-3 rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] bg-gradient-to-b from-[#FFFDF7] to-[#FEF8EB] border border-[#FDEAC0] hover:border-[#FCD34D] shadow-[0_2px_6px_-1px_rgba(11,40,88,0.04),0_1px_2px_rgba(11,40,88,0.02),inset_0_1px_0_rgba(255,255,255,0.85)] text-left transition-all duration-150 cursor-pointer min-w-0"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#FDE68A] text-[#B45309] flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06)]">
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.3]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] min-[390px]:text-[12px] sm:text-[12.5px] font-bold text-[#062B67] tracking-tight leading-tight truncate group-hover:text-[#B45309] transition-colors">
                    Free Demo
                  </span>
                  <span className="block text-[9.5px] sm:text-[10.5px] font-medium text-[#4A5872] leading-tight mt-0.5 truncate">
                    Book Trial Class
                  </span>
                </span>
              </button>

              {/* 5. Enquiry */}
              <button
                type="button"
                onClick={() => setIsEnquiryOpen(true)}
                className="group flex items-center gap-2.5 h-[62px] sm:h-[68px] lg:h-[70px] px-2.5 sm:px-3 rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] bg-gradient-to-b from-[#FFF8F8] to-[#FDF0F0] border border-[#FDD5D5] hover:border-[#FDA4AF] shadow-[0_2px_6px_-1px_rgba(11,40,88,0.04),0_1px_2px_rgba(11,40,88,0.02),inset_0_1px_0_rgba(255,255,255,0.85)] text-left transition-all duration-150 cursor-pointer min-w-0"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#FECDD3] text-[#BE123C] flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06)]">
                  <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2.1] group-hover:translate-x-[1px] transition-transform" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] min-[390px]:text-[12px] sm:text-[12.5px] font-bold text-[#062B67] tracking-tight leading-tight truncate group-hover:text-[#BE123C] transition-colors">
                    Enquiry
                  </span>
                  <span className="block text-[9.5px] sm:text-[10.5px] font-medium text-[#4A5872] leading-tight mt-0.5 truncate">
                    Quick Callback
                  </span>
                </span>
              </button>

              {/* 6. Location */}
              <a
                href="#branch-contact"
                className="group flex items-center gap-2.5 h-[62px] sm:h-[68px] lg:h-[70px] px-2.5 sm:px-3 rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] bg-gradient-to-b from-[#F6FDFB] to-[#ECFAF6] border border-[#CCF3EA] hover:border-[#5EEAD4] shadow-[0_2px_6px_-1px_rgba(11,40,88,0.04),0_1px_2px_rgba(11,40,88,0.02),inset_0_1px_0_rgba(255,255,255,0.85)] transition-all duration-150 min-w-0"
              >
                <span className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white border border-[#99F6E4] text-[#0369A1] flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06)]">
                  <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[2]" />
                </span>
                <span className="min-w-0">
                  <span className="block text-[11.5px] min-[390px]:text-[12px] sm:text-[12.5px] font-bold text-[#062B67] tracking-tight leading-tight truncate group-hover:text-[#0369A1] transition-colors">
                    Location
                  </span>
                  <span className="block text-[9.5px] sm:text-[10.5px] font-medium text-[#4A5872] leading-tight mt-0.5 truncate">
                    Budh Vihar, 110086
                  </span>
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ── SECTION 02: EXPLORE OUR PROGRAMS (SEAMLESS CONNECTED TRANSITION) ── */}
      <section className="relative z-10 w-full pt-5 pb-6 sm:pt-6 sm:pb-7 md:pt-7 md:pb-8 lg:pt-8 lg:pb-9">
        <div className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">
          <BranchSectionHeader
            eyebrowPrefix="Explore "
            eyebrowHighlight="Our Programs"
            headingPrefix="Right Batch."
            headingHighlight="Bright"
            headingUnderline="Future."
            singleLine
            className="mb-3.5 sm:mb-4 md:mb-5"
          />

          {/* Clean Equal-Width Rectangular Segmented Category Tabs */}
          <div className="w-full mb-5 sm:mb-6 flex justify-center">
            <div
              role="tablist"
              aria-label="Program categories"
              className="grid grid-cols-3 w-full max-w-[440px] sm:max-w-[520px] p-1.5 rounded-[8px] bg-[#F3F6FB] border border-[#E2ECF8] gap-1 select-none"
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
                      'relative w-full h-[38px] sm:h-[42px] px-2 rounded-[6px] text-[11.5px] sm:text-[12.5px] font-extrabold tracking-[0.04em] uppercase transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/30 whitespace-nowrap inline-flex items-center justify-center',
                      isActive
                        ? 'text-[#062B67]'
                        : 'text-[#4A5872] hover:text-[#062B67]'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="branchProgramTabIndicator"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-[6px] bg-white border border-[#DCE7F7] shadow-[0_2px_6px_-1px_rgba(6,43,103,0.08)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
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
                  image: '/budhvihar/school.png',
                  imageTopClass: 'top-[15.5px] sm:top-[19px]',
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
                  image: '/budhvihar/jee.png',
                  imageTopClass: 'top-[1.5px] sm:top-[2px]',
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
                  id: 'neet-dropper',
                  title: 'NEET Dropper',
                  batchLabel: 'Batch',
                  subtitle: 'Moving to Class 13th',
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/jee.png',
                  imageTopClass: 'top-[1.5px] sm:top-[2px]',
                  alt: 'NEET Dropper Batch Student',
                  priority: true,
                  onEnroll: () => {
                    setEnrollProgramTitle('NEET Dropper Batch (Class 12 PASS)');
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
                  tags: ['JUNIOR FOUNDATION'],
                  statusLabel: 'Admission Open',
                  targetYear: 'Target Year - 2028',
                  image: '/budhvihar/girl.png',
                  imageTopClass: 'top-[14.5px] sm:top-[18px]',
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
                  tags: ['FOUNDATION'],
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
                    setEnrollAllowedClasses(SENIOR_STREAM_CLASSES);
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
                className="group relative h-full w-full text-left rounded-[18px] lg:rounded-[20px] bg-white border border-[#E2ECF8] overflow-hidden shadow-[0_2px_10px_-2px_rgba(6,43,103,0.04)] lg:hover:-translate-y-0.5 lg:hover:border-[#BFDBFE] lg:hover:shadow-[0_8px_24px_-4px_rgba(6,43,103,0.08)] transition-all duration-200 ease-out flex flex-col cursor-pointer select-none outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/35"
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

                {/* Crisp White Card Body with Compact Hierarchy & Refined Royal-Blue CTA */}
                <div className="px-4 pt-3 pb-3.5 sm:px-[18px] sm:pt-3.5 sm:pb-4 flex flex-col flex-1 justify-between w-full">
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <h3 className="text-[17px] sm:text-[18.5px] font-[800] text-[#062B67] tracking-[-0.015em] leading-[1.22] truncate">
                        {program.title}
                      </h3>
                      {program.batchLabel && (
                        <span className="text-[12px] sm:text-[12.5px] font-semibold text-[#64748B] tracking-[0.005em] leading-[1.22] shrink-0 whitespace-nowrap">
                          {program.batchLabel}
                        </span>
                      )}
                    </div>

                    {program.subtitle && (
                      <p className="mt-1 text-[12.5px] sm:text-[13px] font-semibold text-[#155EEF] leading-[1.35]">
                        {program.subtitle}
                      </p>
                    )}

                    {program.tags && program.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        {program.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center h-[22px] px-2 rounded-[6px] bg-[#F0F5FF] text-[#062B67] border border-[#E2ECF8] text-[10px] sm:text-[10.5px] font-bold leading-none tracking-[0.015em] whitespace-nowrap"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Minimal Status Indicator + Opposite-Aligned Target Year Row */}
                    <div className="mt-3 pt-2.5 border-t border-[#EDF2F9] flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-semibold text-[#15803D] whitespace-nowrap leading-none">
                        <span className="w-[5px] h-[5px] rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
                        <span>{program.statusLabel}</span>
                      </span>
                      <span className="text-[11.5px] sm:text-[12px] font-medium text-[#4A5872] tabular-nums whitespace-nowrap leading-none">
                        {program.targetYear}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3.5">
                    <span className="w-full h-[42px] sm:h-[44px] px-4 rounded-[9px] bg-[#155EEF] lg:hover:bg-[#114ED1] text-white text-[13px] sm:text-[13.5px] font-bold tracking-[0.005em] shadow-[0_2px_6px_-2px_rgba(21,94,239,0.28)] lg:hover:shadow-[0_6px_14px_-6px_rgba(21,94,239,0.34)] inline-flex items-center justify-center gap-1.5 transition-all duration-200">
                      <span>Enroll Now</span>
                      <ArrowRight className="w-[15px] h-[15px] stroke-[2.2] lg:group-hover:translate-x-[2px] transition-transform duration-200" />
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

      {/* ── SECTION 04: WEEKLY TIME-TABLE (UNIFIED WITH QUICK INFO & PROGRAM CARDS) ── */}
      <section id="weekly-timetable" className="relative z-10 w-full idl-section-y scroll-mt-20">
        <div className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">

          <BranchSectionHeader
            eyebrowPrefix="Weekly "
            eyebrowHighlight="Time-table"
            headingPrefix="Clear Schedule."
            headingHighlight="Steady"
            headingUnderline="Growth."
            singleLine
            className="mb-3.5 sm:mb-4 md:mb-5"
          />

          {/* Equal-Width Rectangular Segmented Class Tabs (Matches JEE | NEET | FOUNDATION) */}
          <div className="w-full mb-5 sm:mb-6 flex justify-center">
            <div
              role="tablist"
              aria-label="Class timetable tabs"
              className="grid grid-cols-4 w-full max-w-[440px] sm:max-w-[520px] p-1.5 rounded-[8px] bg-[#F3F6FB] border border-[#E2ECF8] gap-1 select-none"
            >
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
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setTimetableTab(tab.id as '9' | '10' | '11' | '12')}
                    className={cn(
                      'relative w-full h-[38px] sm:h-[42px] px-1 sm:px-2 rounded-[6px] text-[11px] min-[390px]:text-[11.5px] sm:text-[12.5px] font-extrabold tracking-[0.015em] transition-colors duration-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/30 whitespace-nowrap inline-flex items-center justify-center',
                      isActive
                        ? 'text-[#062B67]'
                        : 'text-[#4A5872] hover:text-[#062B67]'
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="activeTimetableTabIndicatorBV"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 rounded-[6px] bg-white border border-[#DCE7F7] shadow-[0_2px_6px_-1px_rgba(6,43,103,0.08)]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Unified Porcelain Shell + 3 Equal-Height Flat Pastel Cards */}
          <div className="relative bg-white border border-[#E2ECF8] rounded-[16px] md:rounded-[18px] shadow-[0_4px_20px_-6px_rgba(6,43,103,0.06),0_1px_2px_rgba(6,43,103,0.02)] p-3.5 sm:p-4 lg:p-5">
            {(() => {
              const activeSchedule = BUDHVIHAR_WEEKLY_TIMETABLE[timetableTab];
              return (
                <>
                  {/* Compact Header Bar: Class Title + Secondary Badge + Unified Month & Week Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-3 pb-3 mb-3.5 border-b border-[#EDF2F9]">
                    <div className="flex items-center justify-between sm:justify-start gap-2.5 min-w-0">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-[9px] bg-[#F0F5FF] border border-[#DCE7FA] text-[#155EEF] flex items-center justify-center shrink-0">
                          <Calendar className="w-[15px] h-[15px] stroke-[2]" />
                        </span>
                        <h3 className="text-[17px] sm:text-[18.5px] font-[800] tracking-[-0.02em] text-[#062B67] leading-none">
                          {activeSchedule.classLabel}
                        </h3>
                      </div>
                      <span className="inline-flex items-center h-[22px] px-2 rounded-[5px] bg-[#F3F6FB] text-[#4A5872] border border-[#E2ECF8] text-[9.5px] sm:text-[10px] font-bold tracking-[0.06em] uppercase whitespace-nowrap shrink-0">
                        Weekly Schedule
                      </span>
                    </div>

                    <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-2 min-w-0">
                      <div className="relative shrink-0">
                        <select
                          aria-label="Select timetable month"
                          value={activeSessionWeek?.monthKey ?? ''}
                          onChange={(e) => handleSelectTimetableMonth(e.target.value)}
                          className="h-[34px] sm:h-[32px] pl-2.5 pr-6 rounded-[8px] bg-[#F8FAFD] hover:bg-white border border-[#DCE6F3] hover:border-[#BFD4F5] text-[11.5px] sm:text-[12px] font-semibold text-[#062B67] appearance-none cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/20 focus-visible:border-[#155EEF] transition-colors"
                        >
                          {sessionCalendar.months.map((m) => (
                            <option key={m.key} value={m.key}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-3.5 h-3.5 text-[#64748B] absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                      </div>

                      <div className="inline-flex items-center h-[34px] sm:h-[32px] rounded-[8px] bg-[#F8FAFD] border border-[#DCE6F3] overflow-hidden min-w-0 focus-within:ring-2 focus-within:ring-[#155EEF]/15 focus-within:border-[#BFD4F5] transition-all">
                        <button
                          type="button"
                          onClick={handlePrevTimetableWeek}
                          disabled={safeWeekIndex <= 0}
                          aria-label="Previous week"
                          className="w-[30px] sm:w-[28px] h-full flex items-center justify-center border-r border-[#E2ECF8] text-[#4A5872] hover:bg-white hover:text-[#155EEF] active:bg-[#EFF5FF] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:bg-[#EFF5FF]"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2 sm:px-2.5 inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-semibold text-[#062B67] tabular-nums whitespace-nowrap select-none">
                          <Clock className="hidden min-[390px]:inline-block w-3 h-3 text-[#64748B] shrink-0" />
                          <span>{activeSessionWeek?.rangeLabel}</span>
                        </span>
                        <button
                          type="button"
                          onClick={handleNextTimetableWeek}
                          disabled={safeWeekIndex >= sessionCalendar.currentWeekIndex}
                          aria-label="Next week"
                          className="w-[30px] sm:w-[28px] h-full flex items-center justify-center border-l border-[#E2ECF8] text-[#4A5872] hover:bg-white hover:text-[#155EEF] active:bg-[#EFF5FF] disabled:opacity-30 disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:bg-[#EFF5FF]"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 3 Equal-Height Flat Pastel Schedule Cards (MWF | TTS | Sunday Special) */}
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={`class-${timetableTab}-timetable`}
                      initial={{ opacity: 0.25, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0.25, y: -4 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-3.5 items-stretch"
                    >
                      {activeSchedule.columns.map((col) => {
                        const isMwf = col.dayCode === 'MWF';
                        const cleanDays = col.dayNames.replace(/^\(|\)$/g, '');
                        return (
                          <div
                            key={col.dayCode}
                            className={cn(
                              'rounded-[12px] border p-3.5 flex flex-col h-full',
                              isMwf
                                ? 'bg-[#F7FAFF] border-[#E0ECFD]'
                                : 'bg-[#F6FBF8] border-[#D6EFE2]'
                            )}
                          >
                            {/* Unified Card Header */}
                            <div
                              className={cn(
                                'flex items-center gap-2.5 min-h-[42px] pb-2.5 mb-2.5 border-b',
                                isMwf ? 'border-[#E5EEF9]' : 'border-[#DEEFE6]'
                              )}
                            >
                              <span
                                className={cn(
                                  'w-8 h-8 rounded-full bg-white border flex items-center justify-center shrink-0',
                                  isMwf
                                    ? 'border-[#D8E7FD] text-[#155EEF]'
                                    : 'border-[#C6EBD7] text-[#0F766E]'
                                )}
                              >
                                <Clock className="w-[15px] h-[15px] stroke-[2]" />
                              </span>
                              <div className="min-w-0">
                                <h4 className="text-[14px] sm:text-[15px] font-[800] text-[#062B67] tracking-[-0.012em] leading-tight">
                                  {col.dayCode}
                                </h4>
                                <p className="text-[11px] font-medium text-[#64748B] leading-tight mt-0.5 truncate">
                                  {cleanDays}
                                </p>
                              </div>
                            </div>

                            {/* Compact Aligned Subject Rows & Quiet Unassigned Slots */}
                            <div className="flex flex-col gap-1.5 flex-1">
                              {col.slots.map((slot, slotIdx) => {
                                const isEmptySlot = slot.subject === '---';
                                return (
                                  <div
                                    key={`${col.dayCode}-${slotIdx}`}
                                    className={cn(
                                      'flex items-center justify-between gap-2 min-h-[40px] sm:min-h-[42px] px-2.5 py-2 rounded-[8px] border',
                                      isEmptySlot
                                        ? 'bg-white/45 border-dashed border-[#DDE6F0]'
                                        : isMwf
                                          ? 'bg-white border-[#E4EEFC]'
                                          : 'bg-white border-[#D9EFE4]'
                                    )}
                                  >
                                    <span className="flex items-center gap-2 min-w-0 flex-1">
                                      <span
                                        aria-hidden="true"
                                        className={cn(
                                          'w-[5px] h-[5px] rounded-full shrink-0',
                                          isEmptySlot
                                            ? 'bg-slate-300/60'
                                            : isMwf
                                              ? 'bg-[#155EEF]'
                                              : 'bg-[#10B981]'
                                        )}
                                      />
                                      <span
                                        className={cn(
                                          'leading-snug text-left min-w-0',
                                          isEmptySlot
                                            ? 'text-[12px] font-normal text-slate-300 tracking-[0.16em] select-none'
                                            : 'text-[13px] sm:text-[13.5px] font-medium text-[#062B67]'
                                        )}
                                      >
                                        {slot.subject}
                                      </span>
                                    </span>
                                    {isEmptySlot ? (
                                      <span className="text-[10px] font-normal text-slate-400/80 tabular-nums whitespace-nowrap shrink-0 pr-0.5">
                                        {slot.time}
                                      </span>
                                    ) : (
                                      <span
                                        className={cn(
                                          'inline-flex items-center h-[22px] px-2 rounded-[5px] border text-[10.5px] font-semibold tabular-nums whitespace-nowrap shrink-0',
                                          isMwf
                                            ? 'bg-[#EEF4FF] border-[#DCE8FC] text-[#155EEF]'
                                            : 'bg-[#ECF8F1] border-[#D0ECDD] text-[#0F766E]'
                                        )}
                                      >
                                        {slot.time}
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}

                      {/* 3rd Card: Sunday Special (Subtle Warm Cream Theme) */}
                      <div className="md:col-span-2 lg:col-span-1 rounded-[12px] bg-[#FFFBF2] border border-[#F4E4C1] p-3.5 flex flex-col h-full">
                        <div className="flex items-center gap-2.5 min-h-[42px] pb-2.5 mb-2.5 border-b border-[#F3E7CB]">
                          <span className="w-8 h-8 rounded-full bg-white border border-[#F1DCB0] text-[#B45309] flex items-center justify-center shrink-0">
                            <Calendar className="w-[15px] h-[15px] stroke-[2]" />
                          </span>
                          <div className="min-w-0">
                            <h4 className="text-[14px] sm:text-[15px] font-[800] text-[#062B67] tracking-[-0.012em] leading-tight">
                              Sunday Special
                            </h4>
                            <p className="text-[11px] font-medium text-[#64748B] leading-tight mt-0.5 tabular-nums truncate">
                              {BUDHVIHAR_TIMETABLE_CONFIG.sundaySpecial.timings}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 flex-1">
                          {[
                            'Weekly Subject Tests & Assessment',
                            'Dedicated 1-on-1 Doubt Clearing',
                            'Special Concept & Strategy Workshops',
                            'Comprehensive Revision & Answer Writing',
                          ].map((item) => (
                            <div
                              key={item}
                              className="flex items-start gap-2.5 min-h-[34px] px-2.5 py-[6.5px] rounded-[8px] bg-white border border-[#F3E6CA]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-[1px] w-[18px] h-[18px] rounded-full bg-[#FEF8EB] border border-[#F2DEB4] text-[#B45309] flex items-center justify-center shrink-0"
                              >
                                <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                              </span>
                              <span className="text-[12px] sm:text-[12.5px] font-medium text-[#334155] leading-[1.35] min-w-0">
                                {item}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </>
              );
            })()}
          </div>
        </div>
      </section>

      {/* ── SECTION 05: BRANCH FACILITIES (SEAMLESS CANVAS) ── */}
      <section className="relative z-10 w-full idl-section-y">
        <div className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">
          <BranchSectionHeader
            eyebrowPrefix="Branch "
            eyebrowHighlight="Facilities"
            headingPrefix="Smart Classrooms."
            headingHighlight="Focused"
            headingUnderline="Learning."
            singleLine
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
                className="group relative aspect-[4/3] rounded-[16px] sm:rounded-[18px] overflow-hidden bg-white p-1 border border-[#E2ECF8] shadow-[0_2px_10px_-2px_rgba(6,43,103,0.04)]"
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
      <section className="relative z-10 w-full idl-section-y">
        <div className="relative z-10 w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">

          <BranchSectionHeader
            eyebrowPrefix="Meet "
            eyebrowHighlight="Branch Manager"
            headingPrefix="Dedicated Mentorship."
            headingHighlight="Proven"
            headingUnderline="Guidance."
            singleLine
            className="mb-5 min-[380px]:mb-6 sm:mb-7 md:mb-9"
          />

          {/* ── DESKTOP LEADERSHIP LAYOUT ── */}
          <div className="hidden lg:grid grid-cols-12 gap-10 xl:gap-14 items-center">

            {/* Left Column: Clean Porcelain Leadership Portrait */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[385px] xl:max-w-[400px] aspect-[10/11] rounded-[20px] overflow-hidden bg-[#EBF3FF] border border-white ring-1 ring-[#E2ECF8] shadow-[0_8px_24px_-8px_rgba(6,43,103,0.12)]">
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
                  className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/40"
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
                  <p className="text-[15px] xl:text-[16px] font-semibold text-[#062B67] leading-[1.7] tracking-[-0.008em]">
                    &ldquo;At IDL Education Budh Vihar, our mission is to build deep conceptual clarity, disciplined study habits, and independent analytical thinking in every student. We firmly believe that when provided with the right mentorship, structured guidance, and continuous encouragement, every child has the potential to excel.&rdquo;
                  </p>

                  <p className="text-[13.8px] xl:text-[14.5px] font-medium text-[#4A5872] leading-[1.72]">
                    &ldquo;Through our rigorous weekly test evaluations, personalized one-on-one doubt clearing sessions, and consistent parent-teacher engagement, we ensure steady academic progress, confidence building, and top rank performance across school tests, CBSE Board exams, and competitive entrances.&rdquo;
                  </p>
                </blockquote>

                <div className="mt-6 pt-4 border-t border-[#E2ECF8] flex flex-col items-end text-right">
                  <h4 className="text-[18.5px] xl:text-[20px] font-[800] text-[#062B67] tracking-[-0.015em] leading-tight">
                    Chandra Prakash
                  </h4>
                  <p className="mt-1.5 text-[11px] xl:text-[11.5px] font-bold text-[#155EEF] tracking-[0.12em] uppercase leading-none">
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
              <div className="relative w-full aspect-[10/11] rounded-[18px] overflow-hidden bg-[#EBF3FF] border border-white ring-1 ring-[#E2ECF8] shadow-[0_8px_22px_-8px_rgba(6,43,103,0.12)]">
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
                  className="pointer-events-none absolute inset-0 rounded-[18px] ring-1 ring-inset ring-white/40"
                />
              </div>
            </div>

            {/* 2. Message Area */}
            <div className="w-full mt-5 sm:mt-6 px-0.5 sm:px-2">
              <svg
                aria-hidden="true"
                className="w-5 h-5 text-[#155EEF]/30 mb-2.5 fill-current"
                viewBox="0 0 24 24"
              >
                <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
              </svg>

              <blockquote className="relative pl-4 space-y-3 text-left">
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1 bottom-1 w-[2px] rounded-full bg-gradient-to-b from-[#155EEF]/55 via-[#60A5FA]/35 to-[#93C5FD]/15"
                />
                <p className="text-[13.5px] min-[390px]:text-[14px] sm:text-[15px] font-semibold text-[#062B67] leading-[1.64] tracking-[-0.008em]">
                  &ldquo;At IDL Education Budh Vihar, our mission is to build deep conceptual clarity, disciplined study habits, and independent analytical thinking in every student. We firmly believe that when provided with the right mentorship, structured guidance, and continuous encouragement, every child has the potential to excel.&rdquo;
                </p>

                <p className="text-[12.5px] min-[390px]:text-[13px] sm:text-[14px] font-medium text-[#4A5872] leading-[1.66]">
                  &ldquo;Through our rigorous weekly test evaluations, personalized one-on-one doubt clearing sessions, and consistent parent-teacher engagement, we ensure steady academic progress, confidence building, and top rank performance across school tests, CBSE Board exams, and competitive entrances.&rdquo;
                </p>
              </blockquote>

              {/* 3. Name & Designation */}
              <div className="mt-5 pt-3.5 border-t border-[#E2ECF8] flex flex-col items-end text-right">
                <h3 className="text-[17px] sm:text-[18.5px] font-[800] text-[#062B67] tracking-[-0.015em] leading-tight">
                  Chandra Prakash
                </h3>
                <p className="mt-1.5 text-[11px] sm:text-[11.5px] font-bold text-[#155EEF] tracking-[0.12em] uppercase leading-none">
                  Branch Manager
                </p>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ── SECTION 06: CONTACT & CAMPUS VISIT (EDITORIAL 2-COLUMN CARD WITH LIVE MAP) ── */}
      <section id="branch-contact" className="relative z-10 w-full idl-section-y scroll-mt-20">
        <div className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">
          <BranchSectionHeader
            eyebrowPrefix="Contact "
            eyebrowHighlight="& Campus"
            headingPrefix="Visit Campus."
            headingHighlight="Start"
            headingUnderline="Strong."
            singleLine
            className="mb-2 sm:mb-2.5"
          />

          <p className="text-center text-[12.5px] sm:text-[13.5px] font-medium text-[#4A5872] leading-relaxed max-w-xl mx-auto mb-5 sm:mb-6">
            Meet our academic counsellors, tour the classrooms, or schedule a complimentary demo session at Budh Vihar.
          </p>

          <div className="w-full rounded-[16px] md:rounded-[18px] bg-white border border-[#E2ECF8] shadow-[0_4px_20px_-6px_rgba(6,43,103,0.06),0_1px_2px_rgba(6,43,103,0.02)] overflow-hidden grid grid-cols-1 lg:grid-cols-12">

            {/* Left Column: Campus Details, Metro, Hours, Direct Contact & Primary Actions */}
            <div className="lg:col-span-7 p-4 sm:p-6 lg:p-7 flex flex-col justify-between">
              <div>
                {/* Campus Badge + Status + Address Heading */}
                <div className="pb-4 mb-4 border-b border-[#EDF2F9]">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <span className="inline-flex items-center h-[22px] px-2.5 rounded-[5px] bg-[#F3F6FB] text-[#4A5872] border border-[#E2ECF8] text-[9.5px] sm:text-[10px] font-bold tracking-[0.06em] uppercase select-none">
                      {branch.name || 'Budh Vihar Branch'}
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#15803D] leading-none whitespace-nowrap">
                      <span className="w-[5px] h-[5px] rounded-full bg-[#10B981] shrink-0" aria-hidden="true" />
                      <span>Open Mon – Sat</span>
                    </span>
                  </div>

                  <h3 className="text-[16px] sm:text-[18px] font-[800] text-[#062B67] tracking-[-0.015em] leading-snug flex items-start gap-2">
                    <MapPin className="w-[17px] h-[17px] text-[#155EEF] shrink-0 mt-[3px] stroke-[2.2]" />
                    <span>{branch.fullAddress || 'A-1/6 Budh Vihar, Phase -1, Delhi-110086'}</span>
                  </h3>
                  <p className="mt-1 pl-[25px] text-[12px] sm:text-[13px] font-medium text-[#64748B] leading-relaxed">
                    {branch.landmark || 'Near Pocket-D Park & Brahm Shakti Hospital Road'}
                  </p>
                </div>

                {/* Clean 3-Row Structured Info List (No Box Clutter) */}
                <div className="divide-y divide-[#F1F5FB]">
                  {/* Nearest Metro */}
                  <div className="flex items-start gap-3 py-3 first:pt-0">
                    <span className="w-8 h-8 rounded-full bg-[#ECF9F2] border border-[#D1F4E2] text-[#0F766E] flex items-center justify-center shrink-0 mt-0.5">
                      <Train className="w-[15px] h-[15px] stroke-[2]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#64748B] tracking-[0.07em] uppercase leading-none">
                        Nearest Metro
                      </p>
                      <p className="mt-1 text-[13px] sm:text-[13.5px] font-semibold text-[#062B67] leading-snug">
                        {branch.nearestMetro || 'Rithala Metro Station'}
                        {branch.metroLine ? (
                          <span className="ml-1.5 inline-flex items-center px-1.5 py-[1px] rounded-[4px] bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[9.5px] font-bold align-middle">
                            {branch.metroLine}
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 text-[11.5px] sm:text-[12px] font-medium text-[#64748B] leading-snug">
                        {branch.metroDistance || 'Approx. 7-8 mins by E-Rickshaw / Auto'}
                      </p>
                    </div>
                  </div>

                  {/* Visiting Hours */}
                  <div className="flex items-start gap-3 py-3">
                    <span className="w-8 h-8 rounded-full bg-[#F0F5FF] border border-[#DCE7FA] text-[#155EEF] flex items-center justify-center shrink-0 mt-0.5">
                      <Clock className="w-[15px] h-[15px] stroke-[2]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#64748B] tracking-[0.07em] uppercase leading-none">
                        Visiting Hours
                      </p>
                      <p className="mt-1 text-[13px] sm:text-[13.5px] font-semibold text-[#062B67] leading-snug tabular-nums">
                        {branch.timingsWeekday || 'Monday to Saturday: 8:00 AM – 9:30 PM'}
                      </p>
                      <p className="mt-0.5 text-[11.5px] sm:text-[12px] font-medium text-[#64748B] leading-snug tabular-nums">
                        {branch.timingsSunday || 'Sunday: 9:00 AM – 2:00 PM (Doubt Counters & Test Series)'}
                      </p>
                    </div>
                  </div>

                  {/* Direct Phone & Email */}
                  <div className="flex items-start gap-3 pt-3 pb-1">
                    <span className="w-8 h-8 rounded-full bg-[#FFFBEB] border border-[#F4E4C1] text-[#B45309] flex items-center justify-center shrink-0 mt-0.5">
                      <Phone className="w-[15px] h-[15px] stroke-[2]" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold text-[#64748B] tracking-[0.07em] uppercase leading-none">
                        Direct Contact
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <a
                          href={`tel:${heroTel}`}
                          className="text-[13.5px] sm:text-[14px] font-bold text-[#062B67] hover:text-[#155EEF] tabular-nums transition-colors whitespace-nowrap"
                        >
                          {heroPhone}
                        </a>
                        <span className="hidden sm:inline text-slate-300 select-none" aria-hidden="true">·</span>
                        <a
                          href={`mailto:${branch.email || 'info@idleducation.in'}`}
                          className="inline-flex items-center gap-1.5 text-[12.5px] sm:text-[13px] font-medium text-[#4A5872] hover:text-[#155EEF] transition-colors break-all"
                        >
                          <Mail className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                          <span>{branch.email || 'info@idleducation.in'}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons Row */}
              <div className="mt-5 pt-4 border-t border-[#EDF2F9] grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5">
                <a
                  href={branch.mapLink || 'https://maps.app.goo.gl/uGr9CB7W8fpRUxJD6'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-[40px] sm:h-[42px] px-4 rounded-[9px] bg-[#155EEF] hover:bg-[#114ED1] text-white text-[12.5px] sm:text-[13px] font-bold shadow-[0_2px_6px_-2px_rgba(21,94,239,0.28)] transition-colors whitespace-nowrap cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/30"
                >
                  <Navigation className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
                  <span>Get Directions</span>
                </a>

                <button
                  type="button"
                  onClick={() => setIsBookDemoOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 h-[40px] sm:h-[42px] px-4 rounded-[9px] bg-[#F3F6FB] hover:bg-[#EAF0FA] border border-[#DCE6F3] text-[#062B67] text-[12.5px] sm:text-[13px] font-bold transition-colors whitespace-nowrap cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25"
                >
                  <span>Book Free Demo</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[2.2] shrink-0" />
                </button>
              </div>
            </div>

            {/* Right Column: Live Interactive Campus Map + Compact Social Strip */}
            <div className="lg:col-span-5 bg-[#F7FAFF] border-t lg:border-t-0 lg:border-l border-[#E2ECF8] p-3.5 sm:p-4 lg:p-5 flex flex-col gap-3">
              <div className="relative w-full h-[210px] sm:h-[240px] lg:flex-1 lg:min-h-[250px] rounded-[12px] overflow-hidden border border-[#DCE7F7] bg-[#EAF2FF]">
                <iframe
                  title="IDL Education Budh Vihar Campus Location Map"
                  src={`https://maps.google.com/maps?q=${branch.mapEmbedQuery || 'Budh+Vihar+Phase+1+Delhi+110086'}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
                <a
                  href={branch.mapLink || 'https://maps.app.goo.gl/uGr9CB7W8fpRUxJD6'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Budh Vihar branch location in Google Maps"
                  className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 h-[28px] px-2.5 rounded-[7px] bg-white/95 hover:bg-white border border-[#DCE7F7] shadow-[0_2px_8px_rgba(6,43,103,0.12)] text-[11px] font-bold text-[#062B67] hover:text-[#155EEF] transition-colors whitespace-nowrap"
                >
                  <span>Open in Maps</span>
                  <ExternalLink className="w-3 h-3 stroke-[2.2]" />
                </a>
              </div>

              {/* Compact Follow Campus Bar */}
              <div className="pt-0.5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#64748B] tracking-[0.08em] uppercase select-none">
                    Follow Campus
                  </span>
                  <span className="text-[10.5px] font-medium text-[#64748B]">
                    Updates &amp; Student Stories
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href="https://www.instagram.com/idleducationbudhvihar/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Follow IDL Education Budh Vihar on Instagram"
                    className="group inline-flex items-center justify-center gap-2 h-[36px] px-3 rounded-[8px] bg-white hover:bg-[#FFF5F8] border border-[#E2ECF8] hover:border-[#F2B8CE] text-[#062B67] hover:text-[#BE185D] text-[12px] sm:text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#E1306C]/25"
                  >
                    <Instagram className="w-[14px] h-[14px] stroke-[2] text-[#E1306C] shrink-0" />
                    <span>Instagram</span>
                  </a>

                  <a
                    href="https://www.youtube.com/@IDLEducationBudhVihar"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Subscribe to IDL Education Budh Vihar on YouTube"
                    className="group inline-flex items-center justify-center gap-2 h-[36px] px-3 rounded-[8px] bg-white hover:bg-[#FFF5F5] border border-[#E2ECF8] hover:border-[#EEB5B5] text-[#062B67] hover:text-[#B91C1C] text-[12px] sm:text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-[#E52D27]/25"
                  >
                    <Youtube className="w-[15px] h-[15px] stroke-[2] text-[#E52D27] shrink-0" />
                    <span>YouTube</span>
                  </a>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ── SECTION 07: FREQUENTLY ASKED QUESTIONS (SEAMLESS CANVAS) ── */}
      <section id="branch-faq" className="relative z-10 w-full pt-6 pb-10 sm:pt-7 sm:pb-12 md:pt-8 md:pb-14 lg:pt-9 lg:pb-16">
        <div className="w-full max-w-[1180px] mx-auto px-5 sm:px-8 md:px-10 lg:px-12">
          <BranchSectionHeader
            eyebrowPrefix="Frequently Asked "
            eyebrowHighlight="Questions"
            headingPrefix="Got Questions?"
            headingHighlight="We Have"
            headingUnderline="Answers."
            singleLine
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
                    ? "border-b border-[#E2ECF8] lg:border-t"
                    : "border-t border-[#E2ECF8] border-b lg:border-b"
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
                        <span className="flex-1 min-w-0 text-[13.5px] sm:text-[14.5px] lg:text-[15px] font-bold text-[#062B67] group-hover:text-[#155EEF] tracking-[-0.012em] leading-[1.46] transition-colors">
                          {faq.q}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-[1px] transition-all duration-200",
                            isOpen
                              ? "bg-[#EFF5FF] text-[#155EEF] shadow-[inset_0_0_0_1px_#CFE0FC]"
                              : "bg-white/80 text-[#4A5872] shadow-[inset_0_0_0_1px_#E2ECF8] group-hover:bg-[#EFF5FF] group-hover:text-[#155EEF] group-hover:shadow-[inset_0_0_0_1px_#CFE0FC]"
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
                              <p className="text-[12.5px] sm:text-[13.6px] lg:text-[13.8px] font-medium text-[#4A5872] leading-[1.64]">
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
