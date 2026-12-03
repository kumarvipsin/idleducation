'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Building2,
  Clock,
  FileText,
  Mail,
  MessageSquare,
  Phone,
  Play,
  Send,
  Upload,
  Users,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { getProgressReportsForTeacher, getStudents } from "@/app/actions";
import { TeacherBranchSwitcher, useTeacherBranch } from "@/context/teacher-branch-context";

interface DashboardStudent {
  id: string;
  name: string;
  email: string;
  phone?: string;
  studentClass?: string;
  selectedCourse?: string;
  branchName?: string;
  isAssignedToTeacher?: boolean;
}

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const {
    activeBranchId,
    activeBranchName,
    activeBranchAdminLabel,
    hasMultipleBranches,
  } = useTeacherBranch();

  const [branchStudents, setBranchStudents] = useState<DashboardStudent[]>([]);
  const [branchReportsCount, setBranchReportsCount] = useState(0);
  const [loadingBranchData, setLoadingBranchData] = useState(true);

  useEffect(() => {
    let active = true;
    if (!user?.uid) return;

    const loadBranchData = async () => {
      setLoadingBranchData(true);
      try {
        const [studentsRes, reportsRes] = await Promise.all([
          getStudents(user.uid, activeBranchId || undefined),
          getProgressReportsForTeacher(user.uid, activeBranchId || undefined),
        ]);
        if (!active) return;

        if (studentsRes?.success && Array.isArray(studentsRes.data)) {
          setBranchStudents(studentsRes.data as DashboardStudent[]);
        } else {
          setBranchStudents([]);
        }
        if (reportsRes?.success && Array.isArray(reportsRes.data)) {
          setBranchReportsCount(reportsRes.data.length);
        } else {
          setBranchReportsCount(0);
        }
      } catch {
        if (!active) return;
        setBranchStudents([]);
      } finally {
        if (active) setLoadingBranchData(false);
      }
    };

    void loadBranchData();
    return () => {
      active = false;
    };
  }, [user?.uid, activeBranchId]);

  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  // Form states
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialBatch, setMaterialBatch] = useState("UPSC GS Foundation (Batch A)");
  const [noticeText, setNoticeText] = useState("");

  // Live classes schedule
  const todayClasses = [
    {
      id: "live-1",
      title: "Indian Polity & Governance: Fundamental Rights",
      batch: "UPSC GS Foundation (Batch A)",
      time: "04:00 PM - 05:30 PM",
      studentsCount: 48,
      status: "Starting Soon",
      isLive: true,
      roomLink: "https://meet.google.com/idl-upsc-polity",
    },
    {
      id: "live-2",
      title: "Modern Indian History: 1857 Revolt to Independence",
      batch: "BPSC Prelims Special",
      time: "06:30 PM - 08:00 PM",
      studentsCount: 62,
      status: "Scheduled",
      isLive: false,
      roomLink: "https://meet.google.com/idl-bpsc-history",
    },
  ];

  // Active Batches
  const activeBatches = [
    {
      id: 1,
      name: "UPSC GS Foundation (Batch A)",
      subject: "General Studies & CSAT",
      students: 54,
      attendance: 92,
      progress: 68,
      nextSession: "Today, 4:00 PM",
      status: "Active",
    },
    {
      id: 2,
      name: "BPSC 70th CCE Target Batch",
      subject: "State History & Geography",
      students: 62,
      attendance: 88,
      progress: 45,
      nextSession: "Today, 6:30 PM",
      status: "Active",
    },
    {
      id: 3,
      name: "Ethics, Integrity & Aptitude (GS IV)",
      subject: "Case Studies & Ethics",
      students: 38,
      attendance: 95,
      progress: 82,
      nextSession: "Tomorrow, 11:00 AM",
      status: "Active",
    },
    {
      id: 4,
      name: "NCERT Comprehensive Foundation",
      subject: "Class 6-12 Core Subjects",
      students: 76,
      attendance: 85,
      progress: 30,
      nextSession: "Friday, 3:00 PM",
      status: "Active",
    },
  ];

  // Pending Submissions & Doubts
  const recentSubmissions = [
    {
      id: "sub-1",
      studentName: "Rahul Sharma",
      assignment: "Answer Writing: Article 21 & Judicial Review",
      batch: "UPSC Batch A",
      submittedAt: "25 mins ago",
      type: "Test Copy",
    },
    {
      id: "sub-2",
      studentName: "Pooja Verma",
      assignment: "Modern History Quiz 4",
      batch: "BPSC Target",
      submittedAt: "1 hour ago",
      type: "Assignment",
    },
    {
      id: "sub-3",
      studentName: "Aman Gupta",
      assignment: "Case Study on Administrative Ethics",
      batch: "GS IV Ethics",
      submittedAt: "3 hours ago",
      type: "Case Study",
    },
  ];

  // Doubts
  const recentDoubts = [
    {
      id: "d-1",
      student: "Sneha Patel",
      question: "Sir, what is the key difference between Writ of Prohibition and Certiorari?",
      topic: "Polity",
      time: "10 mins ago",
    },
    {
      id: "d-2",
      student: "Vikram Kumar",
      question: "Please clarify the Mahalwari vs Ryotwari land revenue system impact.",
      topic: "Modern History",
      time: "45 mins ago",
    },
  ];

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!materialTitle) {
      toast({ variant: "destructive", title: "Title required", description: "Please enter material title." });
      return;
    }
    toast({
      title: "Material Uploaded Successfully",
      description: `"${materialTitle}" is now available for ${materialBatch} (${activeBranchAdminLabel}).`,
    });
    setMaterialTitle("");
    setIsUploadModalOpen(false);
  };

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeText) {
      toast({ variant: "destructive", title: "Notice empty", description: "Please enter announcement text." });
      return;
    }
    toast({
      title: "Announcement Broadcasted",
      description: `Notice sent to enrolled students in ${activeBranchAdminLabel}.`,
    });
    setNoticeText("");
    setIsNoticeModalOpen(false);
  };

  const formattedToday = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5 antialiased">
      {/* 1. Faculty Workspace Header Card */}
      <section className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] px-5 py-4 sm:px-7 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8] bg-[#EEF4FF] border border-[#C7DBFC] px-2.5 py-0.5 rounded-md">
              Faculty Workspace
            </span>
            <TeacherBranchSwitcher />
            <span className="inline-flex items-center rounded-md border border-[#E8EDF3] bg-[#F8FAFC] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B]">
              {formattedToday}
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-[#0B1B43] mt-2 truncate">
            Welcome back, {user?.name || 'Professor'}!
          </h1>
          <p className="text-xs sm:text-[13px] text-[#64748B] mt-0.5 leading-relaxed">
            Currently managing <strong className="font-semibold text-[#0B1B43]">{activeBranchAdminLabel}</strong>{' '}
            ({loadingBranchData ? '...' : branchStudents.length} active students
            {hasMultipleBranches ? ' · switch branches anytime above' : ''}).
          </p>
        </div>

        {/* Quick Action CTAs */}
        <div className="flex flex-wrap items-center gap-2 shrink-0 w-full lg:w-auto">
          <Button
            onClick={() => setIsUploadModalOpen(true)}
            variant="outline"
            size="sm"
            className="h-9 px-3.5 rounded-lg border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] text-xs font-medium shadow-none flex-1 sm:flex-initial cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 mr-1.5 text-[#1D4ED8]" />
            Upload Notes
          </Button>

          <Button
            onClick={() => setIsNoticeModalOpen(true)}
            variant="outline"
            size="sm"
            className="h-9 px-3.5 rounded-lg border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] text-xs font-medium shadow-none flex-1 sm:flex-initial cursor-pointer"
          >
            <Send className="w-3.5 h-3.5 mr-1.5 text-[#2563EB]" />
            Post Notice
          </Button>

          <Link href="/teacher/classes" className="w-full sm:w-auto">
            <Button
              size="sm"
              className="h-9 px-4 rounded-lg bg-[#102A68] hover:bg-[#0c2255] text-white text-xs font-medium shadow-none w-full cursor-pointer"
            >
              <Video className="w-3.5 h-3.5 mr-1.5" />
              Live Classroom
            </Button>
          </Link>
        </div>
      </section>

      {/* 2. Key Performance Metrics (Clean Student-Style KPI Cards) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Branch Students
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-[#0B1B43] mt-1 tabular-nums">
              {loadingBranchData ? '—' : branchStudents.length}
            </p>
            <p className="text-[11px] font-medium text-[#1D4ED8] mt-1.5 inline-flex items-center gap-1 truncate max-w-full">
              <Building2 className="w-3 h-3 shrink-0" />
              <span className="truncate">{activeBranchName}</span>
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg border border-[#DBEAFE] bg-[#EEF4FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Progress Reports
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-[#0B1B43] mt-1 tabular-nums">
              {loadingBranchData ? '—' : branchReportsCount}
            </p>
            <p className="text-[11px] font-medium text-[#64748B] mt-1.5 truncate">
              Submitted in {activeBranchName}
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg border border-indigo-200/80 bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Today&apos;s Lectures
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-[#0B1B43] mt-1 tabular-nums">
              2 Classes
            </p>
            <p className="text-[11px] font-medium text-emerald-700 mt-1.5">
              Starts 4:00 PM
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg border border-emerald-200/80 bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Video className="w-4 h-4" />
          </div>
        </div>

        <div className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] p-4 sm:p-5 flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Copies to Grade
            </p>
            <p className="text-xl sm:text-2xl font-semibold text-[#0B1B43] mt-1 tabular-nums">
              3 Pending
            </p>
            <p className="text-[11px] font-medium text-amber-700 mt-1.5">
              Evaluation queue
            </p>
          </div>
          <div className="w-9 h-9 rounded-lg border border-amber-200/80 bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
        </div>
      </section>

      {/* Branch Students Live Roster Preview */}
      <section className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
        <div className="px-5 py-4 sm:px-7 border-b border-[#E8EDF3] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[15px] sm:text-base font-semibold tracking-tight text-[#0B1B43] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>{activeBranchAdminLabel} Students ({branchStudents.length})</span>
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Students registered or assigned in {activeBranchAdminLabel}. Switch branch above to view other centers.
            </p>
          </div>
          <Link
            href="/teacher/students"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0"
          >
            <span>Open Student Roster</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-[#E8EDF3]">
          {loadingBranchData ? (
            <div className="px-5 py-6 text-xs text-[#64748B]">Loading students for {activeBranchAdminLabel}...</div>
          ) : branchStudents.length === 0 ? (
            <div className="px-5 py-6 text-xs text-[#64748B]">
              No active students found in {activeBranchAdminLabel} yet.
            </div>
          ) : (
            branchStudents.slice(0, 5).map((st) => (
              <div key={st.id} className="px-5 py-3.5 sm:px-7 flex flex-wrap items-center justify-between gap-3 hover:bg-[#F8FAFC]/70 transition-colors">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-[#EEF4FF] text-[#1D4ED8] font-bold text-xs flex items-center justify-center shrink-0">
                    {(st.name || 'S').charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-sm font-semibold text-[#0B1B43] truncate">{st.name}</p>
                      {st.isAssignedToTeacher && (
                        <Badge variant="outline" className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 px-1.5 py-0">
                          Assigned
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11.5px] text-[#64748B] mt-0.5">
                      <span className="inline-flex items-center gap-1 truncate">
                        <Mail className="w-3 h-3 text-[#94A3B8]" />
                        {st.email}
                      </span>
                      {st.phone && (
                        <span className="inline-flex items-center gap-1">
                          <Phone className="w-3 h-3 text-[#94A3B8]" />
                          {st.phone}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-semibold text-[#1D4ED8] bg-[#EEF4FF] border border-[#DBEAFE] px-2 py-0.5 rounded-md">
                    {st.selectedCourse || st.studentClass || 'General'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* 3. Today's Live Class Schedule */}
      <section className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
        <div className="px-5 py-4 sm:px-7 border-b border-[#E8EDF3] flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[15px] sm:text-base font-semibold tracking-tight text-[#0B1B43] flex items-center gap-2">
              <Video className="w-4 h-4 text-[#1D4ED8] shrink-0" />
              <span>Today&apos;s Live Class Schedule</span>
            </h2>
            <p className="text-xs text-[#64748B] mt-0.5">
              Interactive live lectures and doubt sessions scheduled for today.
            </p>
          </div>
          <Link
            href="/teacher/classes"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0"
          >
            <span>Full Schedule</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-[#E8EDF3]">
          {todayClasses.map((item) => (
            <div
              key={item.id}
              className="px-5 py-4 sm:px-7 flex flex-col md:flex-row md:items-center justify-between gap-3.5"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                    item.isLive
                      ? 'bg-rose-50 border-rose-200 text-rose-600'
                      : 'bg-[#F8FAFC] border-[#E8EDF3] text-[#64748B]'
                  }`}
                >
                  <Video className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#0B1B43] leading-snug">
                      {item.title}
                    </h3>
                    {item.isLive ? (
                      <Badge className="bg-rose-600 hover:bg-rose-600 text-white text-[10px] font-semibold uppercase px-2 py-0.5">
                        ● LIVE READY
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-[#64748B] border-[#E8EDF3] bg-[#F8FAFC] text-[10px] font-medium"
                      >
                        {item.status}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#64748B] mt-1">
                    <span className="font-semibold text-[#1D4ED8]">{item.batch}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#94A3B8]" />
                      {item.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                      {item.studentsCount} Students
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
                <Button
                  size="sm"
                  onClick={() => {
                    navigator.clipboard.writeText(item.roomLink);
                    toast({ title: "Link Copied!", description: "Live classroom link copied to clipboard." });
                  }}
                  variant="outline"
                  className="h-9 px-3 text-xs font-medium rounded-lg text-[#0B1B43] border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] shadow-none flex-1 md:flex-initial cursor-pointer"
                >
                  Copy Link
                </Button>
                <a
                  href={item.roomLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 md:flex-initial"
                >
                  <Button
                    size="sm"
                    className="h-9 px-3.5 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-none w-full cursor-pointer"
                  >
                    <Play className="w-3 h-3 mr-1.5 fill-white" />
                    Start Class
                  </Button>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Two Columns: Active Batches & Submissions/Doubts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left Column: Active Batches (2 Cols on LG) */}
        <section className="lg:col-span-2 bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden self-start">
          <div className="px-5 py-4 sm:px-7 border-b border-[#E8EDF3] flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-[15px] sm:text-base font-semibold tracking-tight text-[#0B1B43] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#1D4ED8] shrink-0" />
                <span>My Active Batches</span>
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Track course syllabus completion and student engagement.
              </p>
            </div>
            <Link
              href="/teacher/classes"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0"
            >
              <span>View All Batches</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-5 sm:p-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeBatches.map((batch) => (
              <div
                key={batch.id}
                className="p-4 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC]/55 hover:bg-white hover:border-[#C7DBFC] transition-colors flex flex-col justify-between gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="inline-block text-[10.5px] font-semibold text-[#1D4ED8] bg-[#EEF4FF] border border-[#DBEAFE] px-2 py-0.5 rounded-md">
                      {batch.subject}
                    </span>
                    <h3 className="font-semibold text-[13.5px] text-[#0B1B43] mt-2 leading-snug">
                      {batch.name}
                    </h3>
                  </div>
                  <Badge
                    variant="outline"
                    className="text-[10.5px] font-medium text-emerald-700 bg-emerald-50 border-emerald-200/80 shrink-0"
                  >
                    {batch.status}
                  </Badge>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11.5px] text-[#64748B]">
                    <span>Syllabus Covered</span>
                    <span className="font-semibold text-[#0B1B43] tabular-nums">{batch.progress}%</span>
                  </div>
                  <Progress value={batch.progress} className="h-1.5 bg-[#E8EDF3]" />
                </div>

                <div className="pt-2.5 border-t border-[#E8EDF3] flex items-center justify-between gap-2 text-[11.5px] text-[#64748B]">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-[#94A3B8]" />
                    <strong className="font-semibold text-[#0B1B43]">{batch.students}</strong> Enrolled
                  </span>
                  <span className="truncate">
                    Next: <strong className="font-semibold text-[#0B1B43]">{batch.nextSession}</strong>
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link href="/teacher/students" className="flex-1">
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full h-8 text-xs font-medium rounded-lg border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] shadow-none cursor-pointer"
                    >
                      Students
                    </Button>
                  </Link>
                  <Button
                    onClick={() => {
                      setMaterialBatch(batch.name);
                      setIsUploadModalOpen(true);
                    }}
                    size="sm"
                    className="flex-1 h-8 text-xs font-medium bg-[#102A68] hover:bg-[#0c2255] text-white rounded-lg shadow-none cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 mr-1.5" />
                    Notes
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Right Column: Pending Test Copies & Student Doubts */}
        <div className="space-y-5">
          {/* Submissions to Evaluate */}
          <section className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8EDF3] flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[#0B1B43] flex items-center gap-1.5 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>Submissions to Evaluate</span>
              </h2>
              <Badge
                variant="secondary"
                className="text-[10.5px] font-semibold bg-amber-50 border border-amber-200/80 text-amber-800"
              >
                3 Pending
              </Badge>
            </div>
            <div className="divide-y divide-[#E8EDF3]">
              {recentSubmissions.map((sub) => (
                <div key={sub.id} className="px-5 py-3.5 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B1B43]">{sub.studentName}</span>
                    <span className="text-[11px] text-[#94A3B8] shrink-0">{sub.submittedAt}</span>
                  </div>
                  <p className="text-xs text-[#64748B] line-clamp-1">{sub.assignment}</p>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-[11px] font-semibold text-[#1D4ED8]">{sub.batch}</span>
                    <Link
                      href="/teacher/reports"
                      className="inline-flex items-center gap-0.5 text-[11.5px] font-semibold text-amber-700 hover:underline"
                    >
                      <span>Evaluate</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Student Doubt Box */}
          <section className="bg-white border border-[#E8EDF3] rounded-xl shadow-[0_1px_2px_rgba(11,27,67,0.03)] overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#E8EDF3] flex items-center justify-between gap-2">
              <h2 className="text-xs font-semibold text-[#0B1B43] flex items-center gap-1.5 uppercase tracking-wider">
                <MessageSquare className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
                <span>Student Doubt Box</span>
              </h2>
              <Badge
                variant="secondary"
                className="text-[10.5px] font-semibold bg-[#EEF4FF] border border-[#DBEAFE] text-[#1D4ED8]"
              >
                2 New
              </Badge>
            </div>
            <div className="divide-y divide-[#E8EDF3]">
              {recentDoubts.map((doubt) => (
                <div key={doubt.id} className="px-5 py-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0B1B43]">{doubt.student}</span>
                    <Badge
                      variant="outline"
                      className="text-[10px] font-medium border-[#E8EDF3] bg-[#F8FAFC] text-[#64748B] px-1.5 py-0"
                    >
                      {doubt.topic}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    &ldquo;{doubt.question}&rdquo;
                  </p>
                  <div className="flex items-center justify-between pt-0.5">
                    <span className="text-[11px] text-[#94A3B8]">{doubt.time}</span>
                    <button
                      type="button"
                      onClick={() => {
                        toast({ title: "Doubt Reply Opened", description: `Drafting reply for ${doubt.student}.` });
                      }}
                      className="text-[11.5px] font-semibold text-[#1D4ED8] hover:underline cursor-pointer"
                    >
                      Reply Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* --- MODAL 1: Upload Study Material --- */}
      <Dialog open={isUploadModalOpen} onOpenChange={setIsUploadModalOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white rounded-xl p-6 border border-[#E8EDF3] shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#0B1B43] flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#1D4ED8]" />
              <span>Upload Notes / Material</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-[#64748B]">
              Share lecture slides, PDF notes, reference materials, or practice questions with your batch.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUploadSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#0B1B43]">Target Batch / Course</Label>
              <select
                value={materialBatch}
                onChange={(e) => setMaterialBatch(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[#E8EDF3] bg-[#F8FAFC] text-xs font-medium text-[#0B1B43] focus:outline-none focus:ring-1 focus:ring-[#1D4ED8]"
              >
                {activeBatches.map((b) => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#0B1B43]">Document Title</Label>
              <Input
                placeholder="e.g. Fundamental Rights Handout & Case Studies PDF"
                value={materialTitle}
                onChange={(e) => setMaterialTitle(e.target.value)}
                className="h-10 text-xs bg-[#F8FAFC] border-[#E8EDF3] rounded-lg"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#0B1B43]">Select File (PDF, DOCX, ZIP)</Label>
              <Input
                type="file"
                className="h-10 text-xs bg-[#F8FAFC] border-[#E8EDF3] rounded-lg cursor-pointer"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsUploadModalOpen(false)}
                className="text-xs font-medium h-9 rounded-lg border-[#CBD5E1]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="text-xs font-semibold bg-[#102A68] hover:bg-[#0c2255] text-white h-9 rounded-lg shadow-none cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5 mr-1.5" />
                Upload &amp; Share
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* --- MODAL 2: Post Announcement / Notice --- */}
      <Dialog open={isNoticeModalOpen} onOpenChange={setIsNoticeModalOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white rounded-xl p-6 border border-[#E8EDF3] shadow-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-semibold text-[#0B1B43] flex items-center gap-2">
              <Send className="w-4 h-4 text-[#1D4ED8]" />
              <span>Broadcast Announcement</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-[#64748B]">
              Send an instant notification/notice to your students&apos; dashboard.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleNoticeSubmit} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-[#0B1B43]">Announcement Text</Label>
              <Textarea
                placeholder="Write your announcement or notice here (e.g. Tomorrow's live lecture will start at 4:30 PM instead of 4:00 PM)..."
                value={noticeText}
                onChange={(e) => setNoticeText(e.target.value)}
                rows={4}
                className="text-xs bg-[#F8FAFC] border-[#E8EDF3] rounded-lg"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsNoticeModalOpen(false)}
                className="text-xs font-medium h-9 rounded-lg border-[#CBD5E1]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="text-xs font-semibold bg-[#102A68] hover:bg-[#0c2255] text-white h-9 rounded-lg shadow-none cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 mr-1.5" />
                Broadcast Notice
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
