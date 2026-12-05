'use client';

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Users,
  Search,
  X,
  Eye,
  FilePlus,
  Building2,
  User,
  Hash,
  BookOpen,
  FileText,
  Calendar,
  Droplets,
  GraduationCap,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  addProgressReport,
  getProgressReportsForTeacher,
  getStudentProgressReports,
  getStudents,
} from "@/app/actions";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { useTeacherBranch } from "@/context/teacher-branch-context";

interface Student {
  id: string;
  name: string;
  fatherName?: string;
  rollNumber?: string;
  batch?: string;
  studentClass?: string;
  selectedCourse?: string;
  selectedStream?: string;
  branchId?: string;
  branchName?: string;
  dob?: string;
  bloodGroup?: string;
  status?: string;
  isAssignedToTeacher?: boolean;
  createdAt?: string;
}

type ReportPeriodType = "weekly" | "monthly";

interface ProgressReportItem {
  id: string;
  studentId: string;
  teacherId?: string;
  teacherName?: string;
  reportType?: ReportPeriodType;
  year?: number;
  month: string;
  week?: string;
  report: string;
  branchId?: string;
  branchName?: string;
  createdAt?: string;
}

const EVALUATION_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const EVALUATION_WEEKS = [
  "Week 1 (1–7)",
  "Week 2 (8–14)",
  "Week 3 (15–21)",
  "Week 4 (22–28)",
  "Week 5 (29–31)",
];

function getCurrentWeekLabel(): string {
  const day = new Date().getDate();
  if (day <= 7) return EVALUATION_WEEKS[0];
  if (day <= 14) return EVALUATION_WEEKS[1];
  if (day <= 21) return EVALUATION_WEEKS[2];
  if (day <= 28) return EVALUATION_WEEKS[3];
  return EVALUATION_WEEKS[4];
}

function isWeeklyReportItem(item: ProgressReportItem): boolean {
  return item.reportType === "weekly" || Boolean(item.week?.trim());
}

const SELECT_TRIGGER_CLASS =
  "h-7 !border-0 !border-b-0 !shadow-none !ring-0 !outline-none px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus:!outline-none focus:!ring-0 focus:!ring-offset-0 focus:!shadow-none data-[state=open]:!shadow-none data-[state=open]:!border-b-0 gap-1 cursor-pointer w-auto [&>span]:line-clamp-none [&>svg]:w-3 [&>svg]:h-3 [&>svg]:opacity-60 tracking-wider uppercase bg-transparent";

interface NormalizedClassMeta {
  key: string;
  label: string;
  order: number;
}

function normalizeStudentClass(student: Student): NormalizedClassMeta | null {
  let raw = (student.studentClass || "").trim();

  if (!raw) {
    const coursePrefix = (student.selectedCourse || student.batch || "").trim();
    const matched = coursePrefix.match(/^(Class\s+\d{1,2}(?:th|st|nd|rd)?)/i);
    if (matched) {
      raw = matched[1];
    }
  }

  if (!raw) return null;

  const numMatch = raw.match(/^(?:class\s*)?(\d{1,2})(?:st|nd|rd|th)?$/i);
  if (numMatch) {
    const num = Number(numMatch[1]);
    return {
      key: `class-${num}`,
      label: `Class ${num}`,
      order: num,
    };
  }

  const leadClassNum = raw.match(/^class\s*(\d{1,2})\b/i);
  return {
    key: raw.toLowerCase().replace(/\s+/g, "-"),
    label: raw,
    order: leadClassNum ? Number(leadClassNum[1]) + 0.5 : 1000,
  };
}

export default function TeacherStudentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { activeBranchId, activeBranchName } = useTeacherBranch();

  const [students, setStudents] = useState<Student[]>([]);
  const [reports, setReports] = useState<ProgressReportItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Class-wise Switch Tabs & Directory Filters matching Attendance System
  const [classFilter, setClassFilter] = useState<string>("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [assignmentFilter, setAssignmentFilter] = useState<"all" | "assigned">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  // View Student Profile & Reports Modal
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [viewReportTab, setViewReportTab] = useState<"all" | ReportPeriodType>("all");
  const [extraStudentReports, setExtraStudentReports] = useState<ProgressReportItem[]>([]);
  const [loadingStudentReports, setLoadingStudentReports] = useState(false);

  // Add Progress Report Modal
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [reportType, setReportType] = useState<ReportPeriodType>("weekly");
  const [reportYear, setReportYear] = useState<number>(() => new Date().getFullYear());
  const [month, setMonth] = useState("January");
  const [week, setWeek] = useState(getCurrentWeekLabel);
  const [report, setReport] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submittingReport, setSubmittingReport] = useState(false);

  const fetchStudentsData = useCallback(async () => {
    if (!user?.uid) {
      setStudents([]);
      setReports([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const [studentsRes, reportsRes] = await Promise.all([
        getStudents(user.uid, activeBranchId || undefined),
        getProgressReportsForTeacher(user.uid, activeBranchId || undefined),
      ]);

      if (studentsRes.success && Array.isArray(studentsRes.data)) {
        setStudents(studentsRes.data as Student[]);
      } else {
        setStudents([]);
      }

      if (reportsRes.success && Array.isArray(reportsRes.data)) {
        setReports(reportsRes.data as ProgressReportItem[]);
      } else {
        setReports([]);
      }
    } catch (error) {
      console.error("Failed to fetch branch students", error);
      setStudents([]);
      setReports([]);
    } finally {
      setLoading(false);
    }
  }, [user?.uid, activeBranchId]);

  useEffect(() => {
    setClassFilter("all");
    setCourseFilter("all");
    fetchStudentsData();
  }, [fetchStudentsData]);

  const reportsByStudent = useMemo(() => {
    const map = new Map<string, ProgressReportItem[]>();
    for (const item of reports) {
      if (!item.studentId) continue;
      const list = map.get(item.studentId) || [];
      list.push(item);
      map.set(item.studentId, list);
    }
    return map;
  }, [reports]);

  // Dynamic Class Tabs containing ONLY classes that have students
  const classGroups = useMemo(() => {
    const map = new Map<string, { key: string; label: string; order: number; count: number }>();
    for (const s of students) {
      const meta = normalizeStudentClass(s);
      if (!meta) continue;
      const existing = map.get(meta.key);
      if (existing) {
        existing.count += 1;
      } else {
        map.set(meta.key, { ...meta, count: 1 });
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.order !== b.order ? a.order - b.order : a.label.localeCompare(b.label)
    );
  }, [students]);

  const courseOptions = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      if (classFilter !== "all") {
        const meta = normalizeStudentClass(s);
        if (!meta || meta.key !== classFilter) continue;
      }
      const label = (s.selectedCourse || s.studentClass || s.batch || "").trim();
      if (label) set.add(label);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [students, classFilter]);

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return students.filter((s) => {
      if (classFilter !== "all") {
        const meta = normalizeStudentClass(s);
        if (!meta || meta.key !== classFilter) return false;
      }
      if (assignmentFilter === "assigned" && !s.isAssignedToTeacher) {
        return false;
      }
      if (courseFilter !== "all") {
        const label = (s.selectedCourse || s.studentClass || s.batch || "").trim();
        if (label !== courseFilter) return false;
      }
      if (!q) return true;
      return (
        s.name?.toLowerCase().includes(q) ||
        s.fatherName?.toLowerCase().includes(q) ||
        s.rollNumber?.toLowerCase().includes(q) ||
        s.studentClass?.toLowerCase().includes(q) ||
        s.selectedCourse?.toLowerCase().includes(q) ||
        s.batch?.toLowerCase().includes(q) ||
        s.branchName?.toLowerCase().includes(q)
      );
    });
  }, [students, classFilter, assignmentFilter, courseFilter, searchTerm]);

  const assignedCount = useMemo(
    () => students.filter((s) => Boolean(s.isAssignedToTeacher)).length,
    [students]
  );

  const uniqueCoursesCount = useMemo(() => {
    const set = new Set<string>();
    for (const s of students) {
      const label = (s.selectedCourse || s.studentClass || s.batch || "").trim();
      if (label) set.add(label);
    }
    return set.size;
  }, [students]);
  const weeklyTotalCount = useMemo(
    () => reports.filter((r) => isWeeklyReportItem(r)).length,
    [reports]
  );
  const monthlyTotalCount = reports.length - weeklyTotalCount;
  const activeClassLabel = classGroups.find((c) => c.key === classFilter)?.label;
  const hasActiveFilters =
    classFilter !== "all" || courseFilter !== "all" || assignmentFilter !== "all" || Boolean(searchTerm.trim());

  const openStudentViewModal = async (student: Student) => {
    setViewStudent(student);
    setViewReportTab("all");
    setExtraStudentReports([]);
    setLoadingStudentReports(true);
    try {
      const res = await getStudentProgressReports(student.id);
      if (res?.success && Array.isArray(res.data)) {
        setExtraStudentReports(res.data as ProgressReportItem[]);
      }
    } catch {
      // Branch reports map remains visible
    } finally {
      setLoadingStudentReports(false);
    }
  };

  const openReportModal = (student: Student, defaultType: ReportPeriodType = "weekly") => {
    const now = new Date();
    setSelectedStudent(student);
    setReportType(defaultType);
    setReportYear(now.getFullYear());
    setMonth(EVALUATION_MONTHS[now.getMonth()] || "January");
    setWeek(getCurrentWeekLabel());
    setReport("");
    setIsDialogOpen(true);
  };

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !user?.uid) return;

    const trimmedReport = report.trim();
    if (trimmedReport.length < 10) {
      toast({
        variant: "destructive",
        title: "Report Too Short",
        description: "Please write at least 10 characters in your evaluation.",
      });
      return;
    }

    setSubmittingReport(true);
    try {
      const res = await addProgressReport({
        studentId: selectedStudent.id,
        teacherId: user.uid,
        reportType,
        year: reportYear,
        month,
        week: reportType === "weekly" ? week : undefined,
        report: trimmedReport,
        branchId: selectedStudent.branchId || activeBranchId || undefined,
      });

      if (res.success) {
        toast({
          title: reportType === "weekly" ? "Weekly Report Submitted" : "Monthly Report Submitted",
          description: `${reportType === "weekly" ? `Weekly (${week}, ${month} ${reportYear})` : `Monthly (${month} ${reportYear})`} report saved for ${selectedStudent.name}.`,
        });
        setReport("");
        setIsDialogOpen(false);
        await fetchStudentsData();
      } else {
        toast({
          variant: "destructive",
          title: "Submission Failed",
          description: res.message || "Could not save report.",
        });
      }
    } finally {
      setSubmittingReport(false);
    }
  };

  const viewedStudentReports = useMemo(() => {
    if (!viewStudent) return [];
    const byId = new Map<string, ProgressReportItem>();
    for (const item of reportsByStudent.get(viewStudent.id) || []) {
      byId.set(item.id, item);
    }
    for (const item of extraStudentReports) {
      byId.set(item.id, item);
    }
    return Array.from(byId.values()).sort((a, b) => {
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return (Number.isNaN(tB) ? 0 : tB) - (Number.isNaN(tA) ? 0 : tA);
    });
  }, [viewStudent, reportsByStudent, extraStudentReports]);

  const viewedWeeklyCount = useMemo(
    () => viewedStudentReports.filter((r) => isWeeklyReportItem(r)).length,
    [viewedStudentReports]
  );
  const viewedMonthlyCount = viewedStudentReports.length - viewedWeeklyCount;
  const filteredViewedStudentReports = useMemo(() => {
    if (viewReportTab === "weekly") {
      return viewedStudentReports.filter((r) => isWeeklyReportItem(r));
    }
    if (viewReportTab === "monthly") {
      return viewedStudentReports.filter((r) => !isWeeklyReportItem(r));
    }
    return viewedStudentReports;
  }, [viewedStudentReports, viewReportTab]);

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-7xl flex-1 space-y-6 pb-8">
      {/* 4-Column KPI Summary Cards Grid (Attendance System Style) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl border border-[#E9EEF5] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.4px] text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
            <span>Total Students</span>
          </div>
          <div className="mt-2 text-[24px] sm:text-[25px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums leading-none">
            {loading ? "—" : students.length}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
            {activeBranchName ? `${activeBranchName} branch` : "All active branches"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9EEF5] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.4px] text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span>Assigned To You</span>
          </div>
          <div className="mt-2 text-[24px] sm:text-[25px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums leading-none">
            {loading ? "—" : assignedCount}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
            Direct batch allocations
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9EEF5] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.4px] text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
            <span>Active Classes</span>
          </div>
          <div className="mt-2 text-[24px] sm:text-[25px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums leading-none">
            {loading ? "—" : classGroups.length}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
            {uniqueCoursesCount > 0
              ? `Across ${uniqueCoursesCount} program${uniqueCoursesCount > 1 ? "s" : ""}`
              : "Class groups with students"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E9EEF5] dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 sm:px-5 sm:py-4 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.4px] text-slate-500 dark:text-slate-400">
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
            <span>Reports Submitted</span>
          </div>
          <div className="mt-2 text-[24px] sm:text-[25px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums leading-none">
            {loading ? "—" : reports.length}
          </div>
          <p className="mt-1.5 text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
            {reports.length > 0
              ? `${weeklyTotalCount} Weekly • ${monthlyTotalCount} Monthly`
              : "Weekly & Monthly evaluations"}
          </p>
        </div>
      </div>

      {/* Class-Wise Switcher Tabs Bar (Attendance Dashboard Tabs Style — shows only classes with students) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#2864E8] pb-2 sm:pb-2.5">
        <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
          <div
            role="tablist"
            aria-label="Class-wise student switch"
            className="bg-transparent dark:bg-transparent p-0 rounded-none h-auto flex items-center gap-1 sm:gap-6 min-w-max border-0 shadow-none"
          >
            <button
              type="button"
              role="tab"
              aria-selected={classFilter === "all"}
              onClick={() => {
                setClassFilter("all");
                setCourseFilter("all");
              }}
              className={`flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 uppercase cursor-pointer whitespace-nowrap focus:outline-none ${
                classFilter === "all"
                  ? "text-[#2864E8] dark:text-blue-400 font-semibold"
                  : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Users className="w-[15px] h-[15px] shrink-0" />
              <span>ALL STUDENTS</span>
              <span
                className={`ml-0.5 min-w-[16px] h-[16px] px-1.5 rounded-full text-[9.5px] font-bold inline-flex items-center justify-center leading-none tabular-nums ${
                  classFilter === "all"
                    ? "bg-[#2864E8]/10 text-[#2864E8] dark:bg-blue-500/20 dark:text-blue-300"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                {students.length}
              </span>
            </button>

            {classGroups.map((cls) => {
              const isActive = classFilter === cls.key;
              return (
                <button
                  key={cls.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setClassFilter(cls.key);
                    setCourseFilter("all");
                  }}
                  className={`flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 uppercase cursor-pointer whitespace-nowrap focus:outline-none ${
                    isActive
                      ? "text-[#2864E8] dark:text-blue-400 font-semibold"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  <GraduationCap className="w-[15px] h-[15px] shrink-0" />
                  <span>{cls.label}</span>
                  <span
                    className={`ml-0.5 min-w-[16px] h-[16px] px-1.5 rounded-full text-[9.5px] font-bold inline-flex items-center justify-center leading-none tabular-nums ${
                      isActive
                        ? "bg-[#2864E8]/10 text-[#2864E8] dark:bg-blue-500/20 dark:text-blue-300"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                    }`}
                  >
                    {cls.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Integrated Student Directory Card (Attendance System Style) */}
      <Card className="rounded-2xl border border-[#E9EEF5] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden">
        <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="min-w-0">
              <CardTitle className="text-[12.5px] font-bold text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-2">
                <span>
                  {activeClassLabel
                    ? `${activeClassLabel.toUpperCase()} DIRECTORY (${filteredStudents.length})`
                    : `STUDENT DIRECTORY (${filteredStudents.length})`}
                </span>
              </CardTitle>
              <CardDescription className="text-[11px] font-normal text-slate-500 dark:text-slate-400 mt-0.5">
                {activeBranchName
                  ? `View registered students and submit monthly progress evaluations in ${activeBranchName} branch`
                  : "View branch students and submit monthly performance evaluations"}
              </CardDescription>
            </div>

            {/* Inline Filters: [ CLASS ] [ COURSE ] [ SCOPE ] [ Search ] */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 lg:justify-end">
              {classGroups.length > 0 && (
                <Select
                  value={classFilter}
                  onValueChange={(val) => {
                    setClassFilter(val);
                    setCourseFilter("all");
                  }}
                >
                  <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                    <SelectValue placeholder="CLASS">
                      {classFilter === "all"
                        ? "CLASS"
                        : (activeClassLabel || "CLASS").toUpperCase()}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent align="end" className="rounded-xl border-slate-200 dark:border-slate-800 shadow-lg text-xs">
                    <SelectItem value="all" className="text-xs font-semibold cursor-pointer">
                      All Classes
                    </SelectItem>
                    {classGroups.map((cls) => (
                      <SelectItem key={cls.key} value={cls.key} className="text-xs font-medium cursor-pointer">
                        {cls.label} ({cls.count})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}

              <Select value={courseFilter} onValueChange={setCourseFilter}>
                <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                  <SelectValue placeholder="COURSE" />
                </SelectTrigger>
                <SelectContent align="end" className="rounded-xl border-slate-200 dark:border-slate-800 shadow-lg text-xs">
                  <SelectItem value="all" className="text-xs font-medium cursor-pointer">
                    All Courses
                  </SelectItem>
                  {courseOptions.map((course) => (
                    <SelectItem key={course} value={course} className="text-xs font-medium cursor-pointer">
                      {course}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={assignmentFilter}
                onValueChange={(v) => setAssignmentFilter(v as "all" | "assigned")}
              >
                <SelectTrigger className={SELECT_TRIGGER_CLASS}>
                  <SelectValue placeholder="SCOPE">
                    {assignmentFilter === "all" ? "ALL STUDENTS" : "ASSIGNED ONLY"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent align="end" className="rounded-xl border-slate-200 dark:border-slate-800 shadow-lg text-xs">
                  <SelectItem value="all" className="text-xs font-medium cursor-pointer">
                    All Students
                  </SelectItem>
                  <SelectItem value="assigned" className="text-xs font-medium cursor-pointer">
                    Assigned Only
                  </SelectItem>
                </SelectContent>
              </Select>

              <div className="relative flex items-center justify-end h-7 shrink-0">
                {!isSearchOpen ? (
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(true)}
                    aria-label="Search students"
                    className="w-7 h-7 rounded-full bg-slate-100/90 dark:bg-slate-800 hover:bg-slate-200/80 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-300 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div className="relative flex items-center w-48 sm:w-60 h-7 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-full px-2.5 transition-all">
                    <Search className="w-3.5 h-3.5 text-slate-400 shrink-0 mr-1.5" />
                    <input
                      type="text"
                      autoFocus
                      placeholder="Search name, father, class..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      onBlur={() => {
                        if (!searchTerm.trim()) setIsSearchOpen(false);
                      }}
                      className="w-full bg-transparent text-[11.5px] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setSearchTerm("");
                        setIsSearchOpen(false);
                      }}
                      aria-label="Clear search"
                      className="ml-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50/80 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px] border-b border-slate-200/70 dark:border-slate-800/80">
                <tr>
                  <th className="py-3 px-4 sm:px-6 whitespace-nowrap">Student Name & Details</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Class / Course</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Branch / Batch</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Evaluations</th>
                  <th className="py-3 px-3.5 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 sm:px-6 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {loading ? (
                  Array.from({ length: 4 }).map((_, idx) => (
                    <tr key={idx} className="animate-pulse">
                      <td className="py-3.5 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800" />
                          <div className="space-y-1.5">
                            <div className="h-3.5 w-32 bg-slate-100 dark:bg-slate-800 rounded" />
                            <div className="h-2.5 w-40 bg-slate-100 dark:bg-slate-800 rounded" />
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="h-3.5 w-24 bg-slate-100 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="h-3.5 w-24 bg-slate-100 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="h-3.5 w-16 bg-slate-100 dark:bg-slate-800 rounded" />
                      </td>
                      <td className="py-3.5 px-3.5">
                        <div className="h-6 w-16 bg-slate-100 dark:bg-slate-800 rounded-md" />
                      </td>
                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        <div className="h-7 w-24 bg-slate-100 dark:bg-slate-800 rounded-md ml-auto" />
                      </td>
                    </tr>
                  ))
                ) : filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-14 px-4 text-center">
                      <Users className="w-8 h-8 text-slate-300 dark:text-slate-700 mx-auto mb-2.5" />
                      <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                        {hasActiveFilters
                          ? "No matching students found"
                          : activeBranchName
                            ? `No students found in ${activeBranchName} Branch`
                            : "No students found in your directory"}
                      </p>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-md mx-auto">
                        {hasActiveFilters
                          ? "Try switching the class tab, clearing active filters, or searching with a different keyword."
                          : "Switch branches from the top bar if you teach at another center."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const studentReports = reportsByStudent.get(student.id) || [];
                    const initial = (student.name || "S").trim().charAt(0).toUpperCase();
                    const primaryCourse = student.selectedCourse || student.batch || "General Course";
                    const secondaryClass = [student.studentClass, student.selectedStream]
                      .filter(Boolean)
                      .join(" • ");

                    return (
                      <tr
                        key={student.id}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="py-3 px-4 sm:px-6">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-bold text-xs flex items-center justify-center shrink-0 border border-slate-200/70 dark:border-slate-700/70">
                              {initial}
                            </div>
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 dark:text-slate-100 text-[13px] truncate">
                                {student.name}
                              </div>
                              <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate">
                                {student.fatherName ? `Father: ${student.fatherName}` : "Father: —"}
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3 px-3.5">
                          <div className="font-medium text-slate-700 dark:text-slate-200 text-xs truncate max-w-[190px]">
                            {primaryCourse}
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 truncate max-w-[190px]">
                            {secondaryClass || "Class Not Set"}
                          </div>
                        </td>

                        <td className="py-3 px-3.5">
                          <div className="text-xs font-medium text-slate-700 dark:text-slate-300">
                            {student.branchName || activeBranchName || "Main Center"} Branch
                          </div>
                          <div className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                            {student.rollNumber
                              ? `Roll No: ${student.rollNumber}`
                              : student.batch || "Regular Batch"}
                          </div>
                        </td>

                        <td className="py-3 px-3.5">
                          {(() => {
                            const weeklyCount = studentReports.filter((r) => isWeeklyReportItem(r)).length;
                            const monthlyCount = studentReports.length - weeklyCount;
                            return (
                              <button
                                type="button"
                                onClick={() => void openStudentViewModal(student)}
                                className="text-left group cursor-pointer focus:outline-none"
                              >
                                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 group-hover:text-[#2864E8] tabular-nums transition-colors">
                                  {studentReports.length > 0
                                    ? `${studentReports.length} Report${studentReports.length > 1 ? "s" : ""}`
                                    : "No Reports"}
                                </div>
                                <div className="text-[11px] text-slate-400 dark:text-slate-500">
                                  {studentReports.length > 0
                                    ? `${weeklyCount} Weekly • ${monthlyCount} Monthly`
                                    : "Pending evaluation"}
                                </div>
                              </button>
                            );
                          })()}
                        </td>

                        <td className="py-3 px-3.5">
                          {student.isAssignedToTeacher ? (
                            <Badge className="h-[24px] px-2 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-50 shadow-none">
                              ASSIGNED
                            </Badge>
                          ) : (
                            <Badge className="h-[24px] px-2 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-50 shadow-none">
                              ACTIVE
                            </Badge>
                          )}
                        </td>

                        <td className="py-3 px-4 sm:px-6 text-right">
                          <div className="inline-flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              title="Add Weekly / Monthly Report"
                              aria-label={`Add progress report for ${student.name}`}
                              onClick={() => openReportModal(student, "weekly")}
                              className="h-[28px] w-[28px] inline-flex items-center justify-center rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-emerald-400 hover:border-emerald-300 hover:bg-emerald-50/50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <FilePlus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void openStudentViewModal(student)}
                              className="h-[28px] min-w-[78px] px-2.5 inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold tracking-wider rounded-md border border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:text-[#2864E8] dark:hover:text-blue-400 hover:border-[#2864E8]/50 hover:bg-blue-50/40 dark:hover:bg-slate-800 transition-colors cursor-pointer uppercase shadow-none"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>VIEW</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* --- View Student Profile & Evaluations Modal --- */}
      <Dialog open={Boolean(viewStudent)} onOpenChange={(open) => !open && setViewStudent(null)}>
        <DialogContent className="sm:max-w-[560px] bg-white dark:bg-slate-900 rounded-2xl p-6 border border-[#E9EEF5] dark:border-slate-800 shadow-lg">
          {viewStudent && (
            <>
              <DialogHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-blue-50 dark:bg-blue-950/60 text-[#2864E8] dark:text-blue-400 font-bold text-base flex items-center justify-center shrink-0 border border-blue-100 dark:border-blue-900">
                      {(viewStudent.name || "S").trim().charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 flex-wrap">
                        <span className="truncate">{viewStudent.name}</span>
                        {viewStudent.isAssignedToTeacher ? (
                          <Badge className="h-5 px-2 rounded-md text-[9.5px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80 hover:bg-emerald-50 shadow-none">
                            ASSIGNED
                          </Badge>
                        ) : (
                          <Badge className="h-5 px-2 rounded-md text-[9.5px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200/80 hover:bg-blue-50 shadow-none">
                            ACTIVE
                          </Badge>
                        )}
                      </DialogTitle>
                      <DialogDescription className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                        <span>{viewStudent.branchName || activeBranchName || "Main Center"} Branch</span>
                      </DialogDescription>
                    </div>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-4 py-2 max-h-[65vh] overflow-y-auto pr-1">
                {/* Student Basic & Academic Metadata Grid (No contact details exposed to teachers) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-3.5 text-xs">
                  <div className="flex items-start gap-2">
                    <User className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Father&apos;s Name
                      </p>
                      <p className="font-medium text-slate-800 dark:text-slate-200 truncate">
                        {viewStudent.fatherName || "Not provided"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Hash className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Roll No / Batch
                      </p>
                      <p className="font-medium text-slate-800 dark:text-slate-200 tabular-nums">
                        {viewStudent.rollNumber || viewStudent.batch || "Not assigned"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <BookOpen className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Class & Program
                      </p>
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {[viewStudent.studentClass, viewStudent.selectedCourse, viewStudent.selectedStream]
                          .filter(Boolean)
                          .join(" • ") || "Not set"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Date of Birth
                      </p>
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {viewStudent.dob || "Not provided"}
                      </p>
                    </div>
                  </div>

                  {viewStudent.bloodGroup && (
                    <div className="flex items-start gap-2">
                      <Droplets className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                          Blood Group
                        </p>
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {viewStudent.bloodGroup}
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Weekly & Monthly Progress Evaluations */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-[#2864E8]" />
                      <span>Progress Evaluations ({viewedStudentReports.length})</span>
                    </h4>

                    <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                      <button
                        type="button"
                        onClick={() => setViewReportTab("all")}
                        className={`px-2 py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                          viewReportTab === "all"
                            ? "bg-white dark:bg-slate-900 text-[#2864E8] shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                        }`}
                      >
                        All ({viewedStudentReports.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewReportTab("weekly")}
                        className={`px-2 py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                          viewReportTab === "weekly"
                            ? "bg-white dark:bg-slate-900 text-emerald-700 shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                        }`}
                      >
                        Weekly ({viewedWeeklyCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewReportTab("monthly")}
                        className={`px-2 py-1 rounded-md text-[10.5px] font-semibold transition-colors cursor-pointer ${
                          viewReportTab === "monthly"
                            ? "bg-white dark:bg-slate-900 text-[#2864E8] shadow-xs"
                            : "text-slate-500 hover:text-slate-800 dark:text-slate-400"
                        }`}
                      >
                        Monthly ({viewedMonthlyCount})
                      </button>
                    </div>
                  </div>

                  {loadingStudentReports && viewedStudentReports.length === 0 ? (
                    <div className="rounded-xl border border-slate-100 dark:border-slate-800 p-4 text-center text-xs text-slate-400">
                      Loading evaluation history...
                    </div>
                  ) : filteredViewedStudentReports.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-4 text-center text-xs text-slate-500 dark:text-slate-400">
                      {viewReportTab === "weekly"
                        ? "No weekly progress reports recorded yet for this student."
                        : viewReportTab === "monthly"
                          ? "No monthly progress reports recorded yet for this student."
                          : "No weekly or monthly progress reports recorded yet for this student."}
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {filteredViewedStudentReports.map((item) => {
                        const isWeekly = isWeeklyReportItem(item);
                        return (
                          <div
                            key={item.id}
                            className="rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-3 text-xs space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9.5px] font-bold uppercase tracking-wider border ${
                                    isWeekly
                                      ? "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60"
                                      : "bg-blue-50 text-[#2864E8] border-blue-200/80 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800/60"
                                  }`}
                                >
                                  {isWeekly ? "WEEKLY" : "MONTHLY"}
                                </span>
                                <span className="font-bold text-slate-800 dark:text-slate-100">
                                  {item.month}{item.year ? ` ${item.year}` : ""}
                                  {isWeekly && item.week ? ` • ${item.week}` : ""}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 text-[10.5px] text-slate-400">
                                {item.teacherName && <span>By {item.teacherName}</span>}
                                {item.createdAt && (
                                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                                )}
                              </div>
                            </div>
                            <p className="text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                              {item.report}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter className="pt-3 border-t border-slate-100 dark:border-slate-800 gap-2 flex-wrap">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setViewStudent(null)}
                  className="text-xs font-semibold h-9 rounded-lg"
                >
                  Close
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const target = viewStudent;
                    setViewStudent(null);
                    openReportModal(target, "weekly");
                  }}
                  className="text-xs font-bold border-emerald-200 text-emerald-700 hover:bg-emerald-50 h-9 rounded-lg shadow-none cursor-pointer gap-1.5"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                  <span>+ Weekly Report</span>
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    const target = viewStudent;
                    setViewStudent(null);
                    openReportModal(target, "monthly");
                  }}
                  className="text-xs font-bold bg-[#102A68] hover:bg-[#0c2255] text-white h-9 rounded-lg shadow-none cursor-pointer gap-1.5"
                >
                  <FilePlus className="w-3.5 h-3.5" />
                  <span>+ Monthly Report</span>
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* --- Add Weekly / Monthly Progress Report Modal --- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[500px] bg-white dark:bg-slate-900 rounded-2xl p-6 border border-[#E9EEF5] dark:border-slate-800 shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <FilePlus className="w-5 h-5 text-[#2864E8]" />
              <span>
                {reportType === "weekly" ? "Weekly Progress Report" : "Monthly Progress Report"}
              </span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
              Submit {reportType} performance evaluation for <strong>{selectedStudent?.name}</strong>.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddReport} className="space-y-4 py-2">
            {/* Report Frequency Toggle */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Report Type
              </Label>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  type="button"
                  onClick={() => setReportType("weekly")}
                  className={`h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    reportType === "weekly"
                      ? "bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  Weekly Report
                </button>
                <button
                  type="button"
                  onClick={() => setReportType("monthly")}
                  className={`h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    reportType === "monthly"
                      ? "bg-white dark:bg-slate-900 text-[#2864E8] dark:text-blue-400 shadow-xs"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900"
                  }`}
                >
                  Monthly Report
                </button>
              </div>
            </div>

            <div className={reportType === "weekly" ? "grid grid-cols-1 sm:grid-cols-3 gap-3" : "grid grid-cols-1 sm:grid-cols-2 gap-3"}>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Evaluation Year
                </Label>
                <Select onValueChange={(v) => setReportYear(Number(v))} value={String(reportYear)}>
                  <SelectTrigger className="h-10 text-xs bg-slate-50/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg">
                    <SelectValue placeholder="Year" />
                  </SelectTrigger>
                  <SelectContent>
                    {[new Date().getFullYear(), new Date().getFullYear() - 1].map((y) => (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Evaluation Month
                </Label>
                <Select onValueChange={setMonth} value={month}>
                  <SelectTrigger className="h-10 text-xs bg-slate-50/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg">
                    <SelectValue placeholder="Select a month" />
                  </SelectTrigger>
                  <SelectContent>
                    {EVALUATION_MONTHS.map((m) => (
                      <SelectItem key={m} value={m}>
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {reportType === "weekly" && (
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Evaluation Week
                  </Label>
                  <Select onValueChange={setWeek} value={week}>
                    <SelectTrigger className="h-10 text-xs bg-slate-50/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg">
                      <SelectValue placeholder="Select week" />
                    </SelectTrigger>
                    <SelectContent>
                      {EVALUATION_WEEKS.map((w) => (
                        <SelectItem key={w} value={w}>
                          {w}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Performance Assessment &amp; Observations
                </Label>
                <span className="text-[10.5px] text-slate-400 tabular-nums">
                  {report.trim().length < 10
                    ? `${report.trim().length}/10 min chars`
                    : `${report.trim().length} chars`}
                </span>
              </div>
              <Textarea
                placeholder={
                  reportType === "weekly"
                    ? "Detail weekly topic coverage, homework completion, quiz performance, and next week's focus..."
                    : "Detail the student's concept clarity, test performance, class participation, and areas to improve..."
                }
                value={report}
                onChange={(e) => setReport(e.target.value)}
                rows={4}
                className="text-xs bg-slate-50/70 dark:bg-slate-800 border-slate-200 dark:border-slate-700 rounded-lg"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={submittingReport}
                className="text-xs font-semibold h-9 rounded-lg"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={submittingReport || report.trim().length < 10}
                className="text-xs font-bold bg-[#102A68] hover:bg-[#0c2255] text-white h-9 rounded-lg shadow-none cursor-pointer"
              >
                {submittingReport
                  ? "Saving..."
                  : reportType === "weekly"
                    ? "Save Weekly Report"
                    : "Save Monthly Report"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
