'use client';

import { useEffect, useState } from "react";
import Link from "next/link";
import { Send, Upload, Video } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import { getStudents } from "@/app/actions";
import { TeacherBranchSwitcher, useTeacherBranch } from "@/context/teacher-branch-context";

const UPLOAD_BATCH_OPTIONS = [
  "UPSC GS Foundation (Batch A)",
  "BPSC 70th CCE Target Batch",
  "Ethics, Integrity & Aptitude (GS IV)",
  "NCERT Comprehensive Foundation",
];

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const {
    activeBranchId,
    activeBranchAdminLabel,
    hasMultipleBranches,
  } = useTeacherBranch();

  const [branchStudentsCount, setBranchStudentsCount] = useState(0);
  const [loadingBranchData, setLoadingBranchData] = useState(true);

  useEffect(() => {
    let active = true;
    if (!user?.uid) return;

    const loadBranchData = async () => {
      setLoadingBranchData(true);
      try {
        const studentsRes = await getStudents(user.uid, activeBranchId || undefined);
        if (!active) return;

        if (studentsRes?.success && Array.isArray(studentsRes.data)) {
          setBranchStudentsCount(studentsRes.data.length);
        } else {
          setBranchStudentsCount(0);
        }
      } catch {
        if (!active) return;
        setBranchStudentsCount(0);
      } finally {
        if (active) setLoadingBranchData(false);
      }
    };

    void loadBranchData();
    return () => {
      active = false;
    };
  }, [user?.uid, activeBranchId]);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);

  const [materialTitle, setMaterialTitle] = useState("");
  const [materialBatch, setMaterialBatch] = useState(UPLOAD_BATCH_OPTIONS[0]);
  const [noticeText, setNoticeText] = useState("");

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
      {/* Faculty Workspace Header Card */}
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
            ({loadingBranchData ? '...' : branchStudentsCount} active students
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
                {UPLOAD_BATCH_OPTIONS.map((batchName) => (
                  <option key={batchName} value={batchName}>{batchName}</option>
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
