'use client';

import { useEffect, useState } from "react";
import {
  Users, Search, Mail, Phone, Building2, FilePlus, BookOpen
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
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
import { addProgressReport, getStudents } from "@/app/actions";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { TeacherBranchSwitcher, useTeacherBranch } from "@/context/teacher-branch-context";

interface Student {
  id: string;
  name: string;
  email: string;
  batch?: string;
  studentClass?: string;
  selectedCourse?: string;
  branchName?: string;
  phone?: string;
  attendance?: string;
  isAssignedToTeacher?: boolean;
}

const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export default function TeacherStudentsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { activeBranchId, activeBranchName, activeBranchAdminLabel } = useTeacherBranch();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [month, setMonth] = useState('September');
  const [report, setReport] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user?.uid) return;

    const fetchStudents = async () => {
      setLoading(true);
      try {
        const result = await getStudents(user.uid, activeBranchId || undefined);
        if (!active) return;
        if (result.success && Array.isArray(result.data)) {
          setStudents(result.data as Student[]);
        } else {
          setStudents([]);
        }
      } catch {
        if (active) setStudents([]);
      } finally {
        if (active) setLoading(false);
      }
    };
    void fetchStudents();
    return () => {
      active = false;
    };
  }, [user?.uid, activeBranchId]);

  const handleAddReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !month || !report || !user) {
      toast({ variant: "destructive", title: "Missing fields", description: "Please enter report feedback." });
      return;
    }

    try {
      const result = await addProgressReport({
        studentId: selectedStudent.id,
        teacherId: user.uid,
        month: month,
        report: report,
        branchId: activeBranchId || undefined,
      });

      if (result.success) {
        toast({
          title: "Progress Report Saved",
          description: `Report for ${selectedStudent.name} (${activeBranchName}) saved successfully.`,
        });
        setIsDialogOpen(false);
        setReport('');
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message,
        });
      }
    } catch {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Unable to save progress report.",
      });
    }
  };

  const filteredStudents = students.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.email || '').toLowerCase().includes(q) ||
      (s.phone || '').toLowerCase().includes(q) ||
      (s.selectedCourse || s.studentClass || s.batch || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200/80">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            <span>{activeBranchAdminLabel} Students</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            View students registered in {activeBranchAdminLabel} and submit monthly performance evaluations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <TeacherBranchSwitcher />
          <Badge variant="outline" className="text-xs font-bold text-primary bg-primary/5 border-primary/20 py-1 px-3">
            {loading ? '...' : `${students.length} Students`}
          </Badge>
        </div>
      </div>

      {/* Search Filter */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <Input 
          placeholder={`Search students in ${activeBranchName} by name, email, phone, or class...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-10 bg-white border-slate-200/80 rounded-xl text-xs"
        />
      </div>

      {/* Students List Card */}
      <Card className="border border-slate-200/80 bg-white rounded-2xl shadow-none overflow-hidden">
        <CardContent className="p-0 divide-y divide-slate-100">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500 font-medium">
              Loading students for {activeBranchAdminLabel}...
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="p-8 text-center space-y-1">
              <p className="text-sm font-semibold text-slate-700">
                No students found in {activeBranchAdminLabel}
              </p>
              <p className="text-xs text-slate-400">
                {searchQuery.trim()
                  ? 'Try adjusting your search query.'
                  : 'Switch branches from the top bar if you teach at another center.'}
              </p>
            </div>
          ) : (
            filteredStudents.map((st) => (
              <div key={st.id} className="p-4 md:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50/60 transition-colors">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                    {(st.name || 'S').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-bold text-slate-900">{st.name}</h4>
                      {st.isAssignedToTeacher && (
                        <Badge variant="outline" className="text-[10px] font-semibold bg-emerald-50 text-emerald-700 border-emerald-200 px-1.5 py-0">
                          Assigned
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5 flex-wrap">
                      <span className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {st.email}</span>
                      {st.phone && (
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {st.phone}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-[10px] font-bold text-primary uppercase tracking-wider bg-primary/10 px-2 py-0.5 rounded inline-flex items-center gap-1">
                        <BookOpen className="w-2.5 h-2.5" />
                        {st.selectedCourse || st.studentClass || st.batch || 'No course assigned'}
                      </span>
                      {st.branchName && (
                        <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded inline-flex items-center gap-1">
                          <Building2 className="w-2.5 h-2.5 text-slate-400" />
                          {st.branchName}
                        </span>
                      )}
                      {st.attendance && (
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Attendance: {st.attendance}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <Button 
                  size="sm" 
                  variant="outline"
                  onClick={() => {
                    setSelectedStudent(st);
                    setIsDialogOpen(true);
                  }}
                  className="h-8 text-xs font-bold rounded-lg border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer self-end sm:self-center"
                >
                  <FilePlus className="w-3.5 h-3.5 mr-1 text-primary" /> Add Report
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      {/* --- Add Progress Report Modal --- */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[480px] bg-white rounded-2xl p-6 border border-slate-200 shadow-none">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <FilePlus className="w-5 h-5 text-primary" />
              <span>Monthly Progress Report</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Submit monthly evaluation for <strong>{selectedStudent?.name}</strong>.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAddReport} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Evaluation Month</Label>
              <Select onValueChange={setMonth} value={month}>
                <SelectTrigger className="h-10 text-xs bg-slate-50/70 border-slate-200 rounded-lg">
                  <SelectValue placeholder="Select a month" />
                </SelectTrigger>
                <SelectContent>
                  {months.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Performance Assessment & Observations</Label>
              <Textarea 
                placeholder="Detail the student's concept clarity, test performance, class participation, and areas to improve..."
                value={report}
                onChange={(e) => setReport(e.target.value)}
                rows={4}
                className="text-xs bg-slate-50/70 border-slate-200 rounded-lg"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsDialogOpen(false)}
                className="text-xs font-semibold h-9 rounded-lg"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="text-xs font-bold bg-primary hover:bg-primary/95 text-white h-9 rounded-lg shadow-none cursor-pointer"
              >
                Save Progress Report
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
