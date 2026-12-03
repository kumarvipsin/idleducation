'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { format } from 'date-fns';
import {
  Briefcase,
  Building2,
  Check,
  CheckCircle,
  ChevronDown,
  Edit,
  Eye,
  Globe,
  GraduationCap,
  KeyRound,
  MoreVertical,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Trash2,
  UserCheck,
  Users,
  UserX,
  X,
  XCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { GcsImage } from '@/components/gcs-image';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/context/auth-context';
import {
  approveUser,
  assignTeachersToStudent,
  deleteUser,
  denyUser,
  getAdmins,
  getStudents,
  getTeachers,
  resetUserPassword,
  setUserStatus,
} from '@/app/actions';
import { IDL_BRANCHES } from '@/types/fee-management';
import {
  extractRecordBranchIds,
  formatBranchSummary,
  getBranchDisplayName,
  normalizeBranchId,
  recordMatchesBranch,
} from '@/lib/branch-utils';
import {
  AdminFormDialogContent,
  type ManagedUserRecord,
  StudentFormDialogContent,
  TeacherFormDialogContent,
  ViewUserDialogContent,
} from './manage-user-dialogs';

export type ManageUserTab = 'all' | 'admins' | 'students' | 'teachers';

type ConfirmActionType = 'resetPassword' | 'deny' | 'toggleStatus' | 'delete';

type ActiveModalState =
  | { kind: 'view'; user: ManagedUserRecord }
  | { kind: 'student-form'; user: ManagedUserRecord | null }
  | { kind: 'teacher-form'; user: ManagedUserRecord | null }
  | { kind: 'admin-form'; user: ManagedUserRecord | null }
  | null;

const TOOLBAR_CONTROL_CLASS =
  'h-7 px-0.5 py-0.5 bg-transparent hover:bg-transparent border-0 rounded-none shadow-none ring-0 outline-none focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0 text-xs sm:text-[13px] font-semibold text-[#172033] dark:text-slate-100 hover:text-[#2864E8] dark:hover:text-blue-400 inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0';

const FILTER_TRIGGER_CLASS =
  'h-7 !border-0 !border-b-0 !shadow-none !ring-0 !outline-none px-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white focus:!outline-none focus:!ring-0 focus:!ring-offset-0 focus:!shadow-none data-[state=open]:!shadow-none data-[state=open]:!border-b-0 gap-1 cursor-pointer w-auto [&>span]:line-clamp-none [&>svg]:w-3 [&>svg]:h-3 [&>svg]:opacity-60 tracking-wider uppercase';

const TAB_TRIGGER_CLASS =
  'flex items-center gap-1.5 py-1 px-2 text-[12px] sm:text-[12.5px] font-semibold tracking-[0.3px] transition-colors bg-transparent rounded-lg border-0 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 data-[state=active]:text-[#2864E8] data-[state=active]:font-semibold data-[state=active]:bg-transparent data-[state=active]:shadow-none shadow-none ring-0 outline-none focus:outline-none focus-visible:ring-0 uppercase cursor-pointer';

function formatJoinedDate(dateString?: string): string {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '—';
  return format(date, 'dd-MM-yyyy');
}

function isSuperAdminUser(record: ManagedUserRecord): boolean {
  if (record.role !== 'admin') return false;
  const branch = normalizeBranchId(record.branchId || record.branchName);
  return !branch || branch === 'all';
}

function getBranchLabel(record: ManagedUserRecord): string {
  if (record.role === 'admin' && isSuperAdminUser(record)) {
    return 'All Branches';
  }
  const branchIds = extractRecordBranchIds(record);
  if (branchIds.length > 1) {
    return formatBranchSummary(branchIds);
  }
  const branchId = branchIds[0] || normalizeBranchId(record.branchId || record.branchName);
  if (record.branchName) return record.branchName;
  if (branchId && branchId !== 'all') return getBranchDisplayName(branchId, true);
  return 'Unassigned';
}

function StatusPill({ status }: { status: ManagedUserRecord['status'] }) {
  if (status === 'approved') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60">
        APPROVED
      </span>
    );
  }
  if (status === 'pending') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60">
        PENDING
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-rose-50 text-rose-700 border border-rose-200/80 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60">
      INACTIVE
    </span>
  );
}

function RoleBadge({ record }: { record: ManagedUserRecord }) {
  if (record.role === 'admin') {
    const superAdmin = isSuperAdminUser(record);
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
          superAdmin
            ? 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800'
            : 'bg-blue-50 text-[#2864E8] border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800'
        }`}
      >
        <Shield className="w-2.5 h-2.5" />
        {superAdmin ? 'Super Admin' : 'Branch Admin'}
      </span>
    );
  }
  if (record.role === 'teacher') {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950/50 dark:text-cyan-300 dark:border-cyan-800">
        <Briefcase className="w-2.5 h-2.5" />
        Teacher
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800">
      <GraduationCap className="w-2.5 h-2.5" />
      Student
    </span>
  );
}

function MetricCard({
  dotClass,
  labelClass,
  valueClass,
  captionClass,
  label,
  value,
  caption,
}: {
  dotClass: string;
  labelClass: string;
  valueClass: string;
  captionClass: string;
  label: string;
  value: number;
  caption: string;
}) {
  return (
    <Card className="rounded-2xl border border-[#E9EEF5] dark:border-slate-800 hover:border-slate-300/80 dark:hover:border-slate-700 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)] transition-all h-full flex flex-col justify-between">
      <CardContent className="p-3.5 sm:p-4 flex flex-col justify-between h-full">
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
          <span className={`text-[11.5px] font-semibold uppercase tracking-[0.4px] ${labelClass}`}>
            {label}
          </span>
        </div>
        <div className={`text-[24px] sm:text-[25px] font-bold tracking-tight mt-1.5 tabular-nums leading-tight ${valueClass}`}>
          {value.toLocaleString('en-IN')}
        </div>
        <p className={`text-[11px] font-normal mt-0.5 truncate ${captionClass}`}>{caption}</p>
      </CardContent>
    </Card>
  );
}

export function ManageUserWorkspace({
  defaultTab = 'all',
}: {
  defaultTab?: ManageUserTab;
}) {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const normalizedUserBranch = normalizeBranchId(user?.branchId);
  const isBranchAdmin = Boolean(normalizedUserBranch && normalizedUserBranch !== 'all');
  const branchAdminBranchId = isBranchAdmin ? normalizedUserBranch : null;

  const initialTab: ManageUserTab =
    isBranchAdmin && defaultTab === 'admins' ? 'students' : defaultTab;

  const [activeTab, setActiveTab] = useState<ManageUserTab>(initialTab);
  const [selectedBranch, setSelectedBranch] = useState<string>(branchAdminBranchId || 'all');
  const [isBranchPickerOpen, setIsBranchPickerOpen] = useState(false);

  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [students, setStudents] = useState<ManagedUserRecord[]>([]);
  const [teachers, setTeachers] = useState<ManagedUserRecord[]>([]);
  const [admins, setAdmins] = useState<ManagedUserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncState, setSyncState] = useState<'idle' | 'syncing' | 'saved' | 'failed'>('idle');

  const [modalState, setModalState] = useState<ActiveModalState>(null);
  const [confirmState, setConfirmState] = useState<{
    user: ManagedUserRecord;
    type: ConfirmActionType;
  } | null>(null);

  useEffect(() => {
    setActiveTab(isBranchAdmin && defaultTab === 'admins' ? 'students' : defaultTab);
  }, [defaultTab, isBranchAdmin]);

  useEffect(() => {
    if (isBranchAdmin && branchAdminBranchId) {
      setSelectedBranch(branchAdminBranchId);
    }
  }, [isBranchAdmin, branchAdminBranchId]);

  const fetchAllUsers = useCallback(
    async (isManualSync = false) => {
      if (!user) return;
      if (isManualSync) {
        setSyncState('syncing');
      } else {
        setLoading(true);
      }

      const scopeArg = isBranchAdmin && branchAdminBranchId ? branchAdminBranchId : undefined;
      try {
        const [studentsRes, teachersRes, adminsRes] = await Promise.all([
          getStudents(undefined, scopeArg),
          getTeachers({ narrowBranchId: scopeArg }),
          !isBranchAdmin ? getAdmins() : Promise.resolve({ success: true, data: [] as any[] }),
        ]);

        if (studentsRes.success && Array.isArray(studentsRes.data)) {
          const list = (studentsRes.data as ManagedUserRecord[]).map((u) => ({
            ...u,
            role: 'student' as const,
            status: (u.status === 'inactive' ? 'inactive' : 'approved') as ManagedUserRecord['status'],
          }));
          setStudents(
            isBranchAdmin && branchAdminBranchId
              ? list.filter((item) => recordMatchesBranch(item as any, branchAdminBranchId))
              : list
          );
        } else {
          setStudents([]);
        }

        if (teachersRes.success && Array.isArray(teachersRes.data)) {
          const list = (teachersRes.data as ManagedUserRecord[]).map((u) => ({
            ...u,
            role: 'teacher' as const,
          }));
          setTeachers(
            isBranchAdmin && branchAdminBranchId
              ? list.filter((item) => recordMatchesBranch(item as any, branchAdminBranchId))
              : list
          );
        } else {
          setTeachers([]);
        }

        if (!isBranchAdmin && adminsRes.success && Array.isArray(adminsRes.data)) {
          setAdmins(
            (adminsRes.data as ManagedUserRecord[]).map((u) => ({
              ...u,
              role: 'admin' as const,
            }))
          );
        } else {
          setAdmins([]);
        }

        if (isManualSync) {
          setSyncState('saved');
        }
      } catch {
        if (isManualSync) {
          setSyncState('failed');
        }
      } finally {
        setLoading(false);
      }
    },
    [user, isBranchAdmin, branchAdminBranchId]
  );

  useEffect(() => {
    if (!authLoading && user) {
      void fetchAllUsers(false);
    }
  }, [authLoading, user?.uid, fetchAllUsers]);

  const effectiveBranch = isBranchAdmin && branchAdminBranchId ? branchAdminBranchId : selectedBranch;

  const filterBySelectedBranch = useCallback(
    (records: ManagedUserRecord[], includeGlobalSuperAdmins = false) => {
      if (!effectiveBranch || effectiveBranch === 'all') return records;
      return records.filter((item) => {
        if (includeGlobalSuperAdmins && item.role === 'admin' && isSuperAdminUser(item)) {
          return false;
        }
        return recordMatchesBranch(item as any, effectiveBranch);
      });
    },
    [effectiveBranch]
  );

  const scopedStudents = useMemo(
    () => filterBySelectedBranch(students),
    [students, filterBySelectedBranch]
  );
  const scopedTeachers = useMemo(
    () => filterBySelectedBranch(teachers),
    [teachers, filterBySelectedBranch]
  );
  const scopedAdmins = useMemo(
    () => (isBranchAdmin ? [] : filterBySelectedBranch(admins, true)),
    [admins, isBranchAdmin, filterBySelectedBranch]
  );

  const scopedAllUsers = useMemo(
    () => [...scopedAdmins, ...scopedTeachers, ...scopedStudents],
    [scopedAdmins, scopedTeachers, scopedStudents]
  );

  const metrics = useMemo(() => {
    const total = scopedAllUsers.length;
    const approved = scopedAllUsers.filter((u) => u.status === 'approved').length;
    const inactive = scopedAllUsers.filter((u) => u.status === 'inactive').length;
    const pending = scopedAllUsers.filter((u) => u.role !== 'student' && u.status === 'pending').length;

    const studentsApproved = scopedStudents.filter((u) => u.status === 'approved').length;
    const studentsInactive = scopedStudents.filter((u) => u.status === 'inactive').length;

    const teachersApproved = scopedTeachers.filter((u) => u.status === 'approved').length;
    const teachersPending = scopedTeachers.filter((u) => u.status === 'pending').length;

    const superAdminCount = scopedAdmins.filter((u) => isSuperAdminUser(u)).length;
    const branchAdminCount = scopedAdmins.length - superAdminCount;

    return {
      total,
      approved,
      inactive,
      pending,
      studentsTotal: scopedStudents.length,
      studentsApproved,
      studentsInactive,
      teachersTotal: scopedTeachers.length,
      teachersApproved,
      teachersPending,
      adminsTotal: scopedAdmins.length,
      superAdminCount,
      branchAdminCount,
    };
  }, [scopedAllUsers, scopedStudents, scopedTeachers, scopedAdmins]);

  const tabRecords = useMemo(() => {
    let base: ManagedUserRecord[];
    switch (activeTab) {
      case 'admins':
        base = scopedAdmins;
        break;
      case 'students':
        base = scopedStudents;
        break;
      case 'teachers':
        base = scopedTeachers;
        break;
      case 'all':
      default:
        base = scopedAllUsers;
        break;
    }

    return base
      .filter((record) => {
        if (activeTab === 'all' && roleFilter !== 'all' && record.role !== roleFilter) {
          return false;
        }
        if (statusFilter !== 'all' && record.status !== statusFilter) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          return (
            (record.name || '').toLowerCase().includes(q) ||
            (record.email || '').toLowerCase().includes(q) ||
            (record.phone || '').toLowerCase().includes(q) ||
            (record.selectedCourse || record.studentClass || '').toLowerCase().includes(q) ||
            (record.designation || '').toLowerCase().includes(q) ||
            getBranchLabel(record).toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return (a.name || '').localeCompare(b.name || '', undefined, { sensitivity: 'base' });
      });
  }, [activeTab, scopedAllUsers, scopedAdmins, scopedStudents, scopedTeachers, roleFilter, statusFilter, searchQuery]);

  const handleApproveUser = async (userId: string) => {
    const result = await approveUser(userId);
    if (result.success) {
      toast({ title: 'User Approved', description: result.message });
      await fetchAllUsers(false);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
  };

  const handleAssignTeachers = async (studentId: string, teacherIds: string[]) => {
    const result = await assignTeachersToStudent(studentId, teacherIds);
    if (result.success) {
      toast({ title: 'Teachers Updated', description: result.message });
      setStudents((prev) => prev.map((s) => (s.id === studentId ? { ...s, teacherIds } : s)));
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
  };

  const executeConfirmedAction = async () => {
    if (!confirmState) return;
    const { user: targetUser, type } = confirmState;
    let result;

    switch (type) {
      case 'resetPassword':
        result = await resetUserPassword(targetUser.email);
        break;
      case 'deny':
        result = await denyUser(targetUser.id);
        break;
      case 'toggleStatus': {
        const nextStatus = targetUser.status === 'approved' ? 'inactive' : 'approved';
        result = await setUserStatus(targetUser.id, nextStatus);
        break;
      }
      case 'delete':
        result = await deleteUser(targetUser.id);
        break;
    }

    if (result?.success) {
      toast({ title: 'Success', description: result.message });
      await fetchAllUsers(false);
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result?.message || 'Action failed.' });
    }
    setConfirmState(null);
  };

  const getDirectoryHeading = () => {
    switch (activeTab) {
      case 'admins':
        return {
          title: `ADMIN DIRECTORY (${tabRecords.length})`,
          desc: 'Manage Super Admin and Branch Admin accounts and branch permissions.',
        };
      case 'students':
        return {
          title: `STUDENT DIRECTORY (${tabRecords.length})`,
          desc: 'Manage student accounts, teacher assignments and course profiles.',
        };
      case 'teachers':
        return {
          title: `TEACHER DIRECTORY (${tabRecords.length})`,
          desc: 'Approve teachers, manage faculty designations and branch assignments.',
        };
      case 'all':
      default:
        return {
          title: `USER DIRECTORY (${tabRecords.length})`,
          desc: 'Manage all registered user accounts, roles, branches and approval status.',
        };
    }
  };

  const directoryHeading = getDirectoryHeading();

  return (
    <div className="min-h-[calc(100svh-75px)] flex-1 flex flex-col">
      {/* Top Sticky Control Toolbar matching Fee Management */}
      <section
        aria-label="Manage user toolbar"
        className="w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-[#E5EAF2] dark:border-slate-800 md:sticky md:top-[75px] z-40"
      >
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between flex-wrap gap-4 min-w-0">
          <div className="flex items-center justify-start flex-wrap gap-4 sm:gap-6 min-w-0">
            {/* 1. Branch Selector */}
            {isBranchAdmin ? (
              <div className="h-7 inline-flex items-center gap-1.5 bg-transparent border-0 text-xs sm:text-[13px] font-semibold text-[#172033] dark:text-slate-100 shrink-0">
                <Building2 className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                <span className="whitespace-nowrap">
                  {user?.branchName || getBranchDisplayName(branchAdminBranchId, true)}
                </span>
              </div>
            ) : (
              <Popover open={isBranchPickerOpen} onOpenChange={setIsBranchPickerOpen}>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Select branch"
                    className={TOOLBAR_CONTROL_CLASS}
                  >
                    <Building2 className="w-3.5 h-3.5 text-[#2864E8] dark:text-blue-400 shrink-0" />
                    <span className="whitespace-nowrap">
                      {selectedBranch === 'all'
                        ? 'All Branches'
                        : IDL_BRANCHES.find((b) => b.id === selectedBranch)?.name ||
                          getBranchDisplayName(selectedBranch)}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 shrink-0 ${
                        isBranchPickerOpen ? 'rotate-180 text-slate-700 dark:text-slate-200' : ''
                      }`}
                    />
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  sideOffset={8}
                  className="w-[216px] p-2 rounded-xl border border-slate-200/90 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBranch('all');
                      setIsBranchPickerOpen(false);
                    }}
                    className={`h-8 w-full px-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer select-none ${
                      selectedBranch === 'all'
                        ? 'bg-blue-100/80 dark:bg-blue-950/60 text-[#2864E8] dark:text-blue-400 font-semibold'
                        : 'bg-blue-50/75 hover:bg-blue-100/70 dark:bg-blue-950/35 text-[#2864E8] dark:text-blue-400 font-semibold'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Globe className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />
                      <span className="truncate">All Branches</span>
                    </span>
                    {selectedBranch === 'all' && <Check className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />}
                  </button>

                  <div className="my-1.5 border-t border-slate-100 dark:border-slate-800/80" />

                  <div className="space-y-0.5">
                    {IDL_BRANCHES.filter((b) => b.id !== 'all').map((b) => {
                      const isSelected = selectedBranch === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => {
                            setSelectedBranch(b.id);
                            setIsBranchPickerOpen(false);
                          }}
                          className={`h-8 w-full px-2.5 rounded-lg text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer select-none ${
                            isSelected
                              ? 'bg-blue-50/90 dark:bg-blue-950/40 text-[#2864E8] dark:text-blue-400 font-semibold'
                              : 'text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span className="flex items-center gap-2 min-w-0">
                            <Building2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isSelected ? 'text-[#2864E8]' : 'text-slate-400'
                              }`}
                            />
                            <span className="truncate">{b.name}</span>
                          </span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-[#2864E8] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </PopoverContent>
              </Popover>
            )}

            {/* 2. Sync Button */}
            <button
              type="button"
              onClick={() => void fetchAllUsers(true)}
              disabled={syncState === 'syncing' || loading}
              className={`${TOOLBAR_CONTROL_CLASS} disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <RefreshCw
                className={`w-3.5 h-3.5 shrink-0 ${
                  syncState === 'failed'
                    ? 'text-rose-500'
                    : syncState === 'saved'
                      ? 'text-emerald-500'
                      : 'text-[#2864E8] dark:text-blue-400'
                } ${syncState === 'syncing' || loading ? 'animate-spin' : ''}`}
              />
              <span>
                {syncState === 'syncing'
                  ? 'Syncing...'
                  : syncState === 'saved'
                    ? 'Synced'
                    : syncState === 'failed'
                      ? 'Retry Sync'
                      : 'Sync'}
              </span>
              {syncState === 'saved' && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="container mx-auto p-4 sm:p-6 lg:p-8 max-w-7xl flex-1 space-y-6 pb-12">
        {/* TOP 5 SUMMARY METRIC CARDS matching Fee System */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
          <MetricCard
            dotClass="bg-slate-400"
            labelClass="text-slate-500 dark:text-slate-400"
            valueClass="text-slate-900 dark:text-white"
            captionClass="text-slate-500 dark:text-slate-400"
            label="Total Users"
            value={metrics.total}
            caption={`${metrics.approved} Approved | ${metrics.inactive} Inactive`}
          />

          {!isBranchAdmin ? (
            <MetricCard
              dotClass="bg-[#2864E8]"
              labelClass="text-blue-700 dark:text-blue-400"
              valueClass="text-[#2864E8] dark:text-blue-400"
              captionClass="text-slate-500 dark:text-slate-400"
              label="Admins"
              value={metrics.adminsTotal}
              caption={`${metrics.superAdminCount} Super | ${metrics.branchAdminCount} Branch`}
            />
          ) : (
            <MetricCard
              dotClass="bg-emerald-500"
              labelClass="text-emerald-700 dark:text-emerald-400"
              valueClass="text-emerald-600 dark:text-emerald-400"
              captionClass="text-emerald-700/80 dark:text-emerald-400/80"
              label="Approved Active"
              value={metrics.approved}
              caption={`${metrics.studentsApproved} Students | ${metrics.teachersApproved} Teachers`}
            />
          )}

          <MetricCard
            dotClass="bg-cyan-500"
            labelClass="text-cyan-700 dark:text-cyan-400"
            valueClass="text-slate-900 dark:text-white"
            captionClass="text-slate-500 dark:text-slate-400"
            label="Teachers"
            value={metrics.teachersTotal}
            caption={`${metrics.teachersApproved} Approved | ${metrics.teachersPending} Pending`}
          />

          <MetricCard
            dotClass="bg-emerald-500"
            labelClass="text-emerald-700 dark:text-emerald-400"
            valueClass="text-emerald-600 dark:text-emerald-400"
            captionClass="text-emerald-700/80 dark:text-emerald-400/80"
            label="Students"
            value={metrics.studentsTotal}
            caption={`${metrics.studentsApproved} Active | ${metrics.studentsInactive} Inactive`}
          />

          <MetricCard
            dotClass={metrics.pending > 0 ? 'bg-amber-500 animate-pulse' : 'bg-slate-400'}
            labelClass={metrics.pending > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'}
            valueClass={metrics.pending > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-800 dark:text-slate-200'}
            captionClass={metrics.pending > 0 ? 'text-amber-700/80 dark:text-amber-400/80' : 'text-slate-400'}
            label="Pending Approval"
            value={metrics.pending}
            caption={metrics.pending > 0 ? 'Awaiting admin review' : 'All requests reviewed'}
          />
        </div>

        {/* NAVIGATION TABS & QUICK ACTIONS matching Fee System */}
        <Tabs
          value={activeTab}
          onValueChange={(val) => setActiveTab(val as ManageUserTab)}
          className="space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-[#2864E8] pb-2 sm:pb-2.5">
            <div className="overflow-x-auto no-scrollbar -mx-1 px-1">
              <TabsList className="bg-transparent dark:bg-transparent p-0 rounded-none h-auto flex items-center gap-1 sm:gap-6 min-w-max border-0 shadow-none">
                <TabsTrigger value="all" className={TAB_TRIGGER_CLASS}>
                  <Users className="w-[15px] h-[15px] shrink-0" />
                  <span>ALL USERS</span>
                </TabsTrigger>

                {!isBranchAdmin && (
                  <TabsTrigger value="admins" className={TAB_TRIGGER_CLASS}>
                    <Shield className="w-[15px] h-[15px] shrink-0" />
                    <span>ADMIN</span>
                  </TabsTrigger>
                )}

                <TabsTrigger value="teachers" className={TAB_TRIGGER_CLASS}>
                  <Briefcase className="w-[15px] h-[15px] shrink-0" />
                  <span>TEACHER</span>
                  {metrics.teachersPending > 0 && (
                    <span className="ml-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-amber-500 text-white text-[9.5px] font-bold inline-flex items-center justify-center leading-none">
                      {metrics.teachersPending}
                    </span>
                  )}
                </TabsTrigger>

                <TabsTrigger value="students" className={TAB_TRIGGER_CLASS}>
                  <GraduationCap className="w-[15px] h-[15px] shrink-0" />
                  <span>STUDENT</span>
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Right Quick Action Controls (right-to-left: + ADMIN, + TEACHER, + STUDENT) */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0 px-1 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setModalState({ kind: 'student-form', user: null })}
                className="group flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 uppercase tracking-[0.3px] transition-colors bg-transparent border-0 p-0 cursor-pointer"
                title="Add Student"
              >
                <span className="w-[18px] h-[18px] rounded-full border border-slate-300 dark:border-slate-600 group-hover:border-slate-500 flex items-center justify-center shrink-0 transition-colors">
                  <Plus className="w-2.5 h-2.5 text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200" strokeWidth={2.5} />
                </span>
                <span>STUDENT</span>
              </button>

              <button
                type="button"
                onClick={() => setModalState({ kind: 'teacher-form', user: null })}
                className="group flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 uppercase tracking-[0.3px] transition-colors bg-transparent border-0 p-0 cursor-pointer"
                title="Add Teacher"
              >
                <span className="w-[18px] h-[18px] rounded-full border border-slate-300 dark:border-slate-600 group-hover:border-slate-500 flex items-center justify-center shrink-0 transition-colors">
                  <Plus className="w-2.5 h-2.5 text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200" strokeWidth={2.5} />
                </span>
                <span>TEACHER</span>
              </button>

              {!isBranchAdmin && (
                <button
                  type="button"
                  onClick={() => setModalState({ kind: 'admin-form', user: null })}
                  className="group flex items-center gap-1.5 text-[12px] sm:text-[12.5px] font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 uppercase tracking-[0.3px] transition-colors bg-transparent border-0 p-0 cursor-pointer"
                  title="Add Admin"
                >
                  <span className="w-[18px] h-[18px] rounded-full border border-slate-300 dark:border-slate-600 group-hover:border-slate-500 flex items-center justify-center shrink-0 transition-colors">
                    <Plus className="w-2.5 h-2.5 text-slate-500 group-hover:text-slate-800 dark:group-hover:text-slate-200" strokeWidth={2.5} />
                  </span>
                  <span>ADMIN</span>
                </button>
              )}
            </div>
          </div>

          {/* DIRECTORY CARD matching Student Directory */}
          <Card className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-[0_1px_3px_rgba(15,23,42,0.03)]">
            <CardHeader className="py-2.5 sm:py-3 px-4 sm:px-6 border-b border-slate-100 dark:border-slate-800/80">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base sm:text-[17px] font-bold text-slate-900 dark:text-white tracking-tight uppercase">
                    {directoryHeading.title}
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-400 font-normal mt-0.5">
                    {directoryHeading.desc}
                  </CardDescription>
                </div>

                {/* Inline Filter Row matching Fee Management */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-wrap justify-end">
                  {activeTab === 'all' && (
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className={FILTER_TRIGGER_CLASS}>
                        <SelectValue placeholder="ROLE">
                          {roleFilter === 'all' ? 'ROLE' : roleFilter.toUpperCase()}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs font-semibold">All Roles</SelectItem>
                        {!isBranchAdmin && <SelectItem value="admin" className="text-xs">Admins</SelectItem>}
                        <SelectItem value="teacher" className="text-xs">Teachers</SelectItem>
                        <SelectItem value="student" className="text-xs">Students</SelectItem>
                      </SelectContent>
                    </Select>
                  )}

                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className={FILTER_TRIGGER_CLASS}>
                      <SelectValue placeholder="STATUS">
                        {statusFilter === 'all' ? 'STATUS' : statusFilter.toUpperCase()}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all" className="text-xs font-semibold">All Status</SelectItem>
                      <SelectItem value="approved" className="text-xs">Approved Only</SelectItem>
                      <SelectItem value="pending" className="text-xs">Pending Only</SelectItem>
                      <SelectItem value="inactive" className="text-xs">Inactive Only</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Expanding Round Search Input matching Fee System */}
                  <div className="relative flex items-center justify-end">
                    <div
                      onClick={() => {
                        if (!isSearchOpen && !searchQuery) {
                          setIsSearchOpen(true);
                          setTimeout(() => searchInputRef.current?.focus(), 120);
                        }
                      }}
                      className={`flex items-center rounded-full transition-all duration-300 ease-in-out border ${
                        isSearchOpen || searchQuery
                          ? 'w-48 sm:w-64 h-7 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 shadow-xs px-2.5'
                          : 'w-7 h-7 bg-slate-100/90 hover:bg-slate-200/80 dark:bg-slate-800 border-transparent justify-center cursor-pointer'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!isSearchOpen && !searchQuery) {
                            setIsSearchOpen(true);
                            setTimeout(() => searchInputRef.current?.focus(), 120);
                          } else if (isSearchOpen && !searchQuery) {
                            setIsSearchOpen(false);
                          }
                        }}
                        className={`shrink-0 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 cursor-pointer ${
                          isSearchOpen || searchQuery ? 'w-4 h-4' : 'w-7 h-7 rounded-full'
                        }`}
                        title="Search users"
                      >
                        <Search className="w-3.5 h-3.5" />
                      </button>

                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search name, email, phone..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => setIsSearchOpen(true)}
                        onBlur={() => {
                          if (!searchQuery.trim()) setIsSearchOpen(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Escape') {
                            setSearchQuery('');
                            setIsSearchOpen(false);
                            searchInputRef.current?.blur();
                          }
                        }}
                        className={`bg-transparent border-0 outline-none text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 font-normal transition-all duration-300 ${
                          isSearchOpen || searchQuery
                            ? 'w-full ml-1.5 opacity-100'
                            : 'w-0 p-0 ml-0 opacity-0 pointer-events-none'
                        }`}
                      />

                      {searchQuery && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSearchQuery('');
                            searchInputRef.current?.focus();
                          }}
                          className="shrink-0 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 ml-1 cursor-pointer"
                          title="Clear search"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-slate-50/80 dark:bg-slate-900/60 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[10.5px] border-b border-slate-200/70 dark:border-slate-800/80">
                    <tr>
                      <th className="py-2.5 sm:py-3 px-3.5 pl-5 whitespace-nowrap min-w-[240px]">USER NAME &amp; DETAILS</th>
                      <th className="py-2.5 sm:py-3 px-3.5 whitespace-nowrap min-w-[190px]">ROLE &amp; BRANCH</th>
                      <th className="py-2.5 sm:py-3 px-3.5 whitespace-nowrap min-w-[180px]">CONTACT / INFO</th>
                      <th className="py-2.5 sm:py-3 px-3.5 text-center whitespace-nowrap min-w-[110px]">STATUS</th>
                      <th className="py-2.5 sm:py-3 px-3.5 text-right pr-5 whitespace-nowrap min-w-[140px]">ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                    {loading ? (
                      [...Array(5)].map((_, idx) => (
                        <tr key={idx}>
                          <td className="py-3 px-3.5 pl-5">
                            <div className="flex items-center gap-3">
                              <Skeleton className="h-9 w-9 rounded-full" />
                              <div className="space-y-1.5">
                                <Skeleton className="h-3.5 w-32" />
                                <Skeleton className="h-3 w-44" />
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3.5"><Skeleton className="h-5 w-28" /></td>
                          <td className="py-3 px-3.5"><Skeleton className="h-4 w-28" /></td>
                          <td className="py-3 px-3.5"><Skeleton className="h-5 w-20 mx-auto" /></td>
                          <td className="py-3 px-3.5 pr-5"><Skeleton className="h-7 w-20 ml-auto" /></td>
                        </tr>
                      ))
                    ) : tabRecords.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                          <p className="font-semibold text-xs text-slate-600 dark:text-slate-300">
                            No matching user accounts
                          </p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Try switching branch, role tab, status filter or clearing search.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      tabRecords.map((record) => {
                        const branchLabel = getBranchLabel(record);
                        const secondaryDetail =
                          record.role === 'student'
                            ? record.selectedCourse || record.studentClass || 'No course assigned'
                            : record.role === 'teacher'
                              ? record.designation || 'Faculty Member'
                              : isSuperAdminUser(record)
                                ? 'Full Multi-Branch Access'
                                : 'Branch Administrator';

                        const branchTeachers = teachers.filter((t) => {
                          const recordBranch = normalizeBranchId(record.branchId);
                          if (!recordBranch || recordBranch === 'all') return true;
                          return recordMatchesBranch(t as any, recordBranch) || !normalizeBranchId(t.branchId);
                        });

                        return (
                          <tr
                            key={`${record.role}-${record.id}`}
                            className={`transition-colors duration-150 ${
                              record.status === 'pending'
                                ? 'bg-amber-50/25 hover:bg-amber-50/45 dark:bg-amber-950/10'
                                : 'bg-white hover:bg-slate-50/70 dark:bg-slate-900 dark:hover:bg-slate-800/40'
                            }`}
                          >
                            {/* Column 1: User Name & Details */}
                            <td className="py-3 px-3.5 pl-5 align-middle">
                              <button
                                type="button"
                                onClick={() => setModalState({ kind: 'view', user: record })}
                                className="flex items-center gap-3 text-left group cursor-pointer"
                              >
                                <Avatar className="h-9 w-9 shrink-0 border border-slate-200 dark:border-slate-700">
                                  {record.photoURL ? (
                                    <GcsImage
                                      filePath={record.photoURL}
                                      alt={record.name}
                                      width={36}
                                      height={36}
                                      className="rounded-full object-cover"
                                    />
                                  ) : (
                                    <AvatarFallback className="text-xs font-bold bg-[#EFF6FF] text-[#2864E8]">
                                      {record.name ? record.name.charAt(0).toUpperCase() : 'U'}
                                    </AvatarFallback>
                                  )}
                                </Avatar>
                                <div className="min-w-0">
                                  <div className="font-semibold text-slate-900 dark:text-white text-[13.5px] group-hover:text-[#2864E8] transition-colors truncate">
                                    {record.name}
                                  </div>
                                  <div className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate">
                                    {record.email}
                                  </div>
                                  <div className="text-[11px] font-medium text-[#155EEF] truncate mt-0.5">
                                    {secondaryDetail}
                                  </div>
                                </div>
                              </button>
                            </td>

                            {/* Column 2: Role & Branch */}
                            <td className="py-3 px-3.5 align-middle whitespace-nowrap">
                              <div>
                                <RoleBadge record={record} />
                              </div>
                              <div className="text-[11.5px] text-slate-600 dark:text-slate-300 font-medium mt-1">
                                {branchLabel}
                              </div>
                              <div className="text-[10.5px] text-slate-400 mt-0.5 tabular-nums">
                                Joined: {formatJoinedDate(record.createdAt)}
                              </div>
                            </td>

                            {/* Column 3: Contact / Role Assignment */}
                            <td className="py-3 px-3.5 align-middle whitespace-nowrap">
                              <div className="font-medium text-slate-800 dark:text-slate-200 text-xs tabular-nums">
                                {record.phone || '—'}
                              </div>
                              {record.role === 'student' && (
                                <div className="mt-1">
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-[11px] font-medium border-slate-200"
                                      >
                                        <span>
                                          {record.teacherIds && record.teacherIds.length > 0
                                            ? `${record.teacherIds.length} Teacher${record.teacherIds.length > 1 ? 's' : ''}`
                                            : 'Assign Teachers'}
                                        </span>
                                        <ChevronDown className="ml-1 h-3 w-3 opacity-70" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="start">
                                      <DropdownMenuLabel className="text-xs">Assign Teachers</DropdownMenuLabel>
                                      <DropdownMenuSeparator />
                                      <ScrollArea className="h-40 w-48">
                                        {branchTeachers.length === 0 ? (
                                          <p className="px-2 py-3 text-xs text-slate-400 text-center">No teachers found</p>
                                        ) : (
                                          branchTeachers.map((teacher) => (
                                            <DropdownMenuCheckboxItem
                                              key={teacher.id}
                                              checked={Boolean(record.teacherIds?.includes(teacher.id))}
                                              onCheckedChange={(checked) => {
                                                const current = record.teacherIds || [];
                                                const next = checked
                                                  ? [...current, teacher.id]
                                                  : current.filter((id) => id !== teacher.id);
                                                void handleAssignTeachers(record.id, next);
                                              }}
                                            >
                                              {teacher.name}
                                            </DropdownMenuCheckboxItem>
                                          ))
                                        )}
                                      </ScrollArea>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              )}
                              {record.role === 'teacher' && record.experience && (
                                <div className="text-[11px] text-slate-400 mt-0.5">
                                  Exp: {record.experience}
                                </div>
                              )}
                            </td>

                            {/* Column 4: Status */}
                            <td className="py-3 px-3.5 text-center align-middle whitespace-nowrap">
                              <StatusPill status={record.status} />
                            </td>

                            {/* Column 5: Actions matching VIEW button + menu */}
                            <td className="py-3 px-3.5 pr-5 text-right align-middle whitespace-nowrap">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {record.role !== 'student' && record.status === 'pending' && (
                                  <>
                                    <Button
                                      size="sm"
                                      onClick={() => void handleApproveUser(record.id)}
                                      className="h-7 px-2.5 text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-700 text-white"
                                    >
                                      <CheckCircle className="w-3 h-3 mr-1" />
                                      Approve
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => setConfirmState({ user: record, type: 'deny' })}
                                      className="h-7 px-2 text-[11px] font-semibold border-rose-200 text-rose-600 hover:bg-rose-50"
                                    >
                                      <XCircle className="w-3 h-3 mr-1" />
                                      Deny
                                    </Button>
                                  </>
                                )}

                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setModalState({ kind: 'view', user: record })}
                                  className="h-7 px-2.5 text-[11px] font-bold uppercase tracking-wider border-slate-200 text-slate-700 hover:text-[#2864E8] hover:border-blue-200"
                                >
                                  VIEW <Eye className="w-3 h-3 ml-1" />
                                </Button>

                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-7 w-7">
                                      <MoreVertical className="h-4 w-4 text-slate-500" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onSelect={() => {
                                        if (record.role === 'student') {
                                          setModalState({ kind: 'student-form', user: record });
                                        } else if (record.role === 'teacher') {
                                          setModalState({ kind: 'teacher-form', user: record });
                                        } else {
                                          setModalState({ kind: 'admin-form', user: record });
                                        }
                                      }}
                                    >
                                      <Edit className="mr-2 h-4 w-4" /> Edit Details
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onSelect={() => setConfirmState({ user: record, type: 'toggleStatus' })}
                                    >
                                      {record.status === 'approved' ? (
                                        <>
                                          <UserX className="mr-2 h-4 w-4" /> Deactivate
                                        </>
                                      ) : (
                                        <>
                                          <UserCheck className="mr-2 h-4 w-4" /> Activate
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onSelect={() => setConfirmState({ user: record, type: 'resetPassword' })}
                                    >
                                      <KeyRound className="mr-2 h-4 w-4" /> Reset Password
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      className="text-destructive focus:text-destructive"
                                      onSelect={() => setConfirmState({ user: record, type: 'delete' })}
                                    >
                                      <Trash2 className="mr-2 h-4 w-4" /> Delete Account
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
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
        </Tabs>
      </div>

      {/* Unified View / Edit / Add User Dialog */}
      <Dialog open={Boolean(modalState)} onOpenChange={(open) => { if (!open) setModalState(null); }}>
        {modalState?.kind === 'view' && (
          <ViewUserDialogContent userRecord={modalState.user} onClose={() => setModalState(null)} />
        )}
        {modalState?.kind === 'student-form' && (
          <StudentFormDialogContent
            student={modalState.user}
            defaultBranchId={effectiveBranch}
            isBranchAdmin={isBranchAdmin}
            onSuccess={() => {
              setModalState(null);
              void fetchAllUsers(false);
            }}
          />
        )}
        {modalState?.kind === 'teacher-form' && (
          <TeacherFormDialogContent
            teacher={modalState.user}
            defaultBranchId={effectiveBranch}
            isBranchAdmin={isBranchAdmin}
            onSuccess={() => {
              setModalState(null);
              void fetchAllUsers(false);
            }}
          />
        )}
        {modalState?.kind === 'admin-form' && (
          <AdminFormDialogContent
            admin={modalState.user}
            defaultBranchId={effectiveBranch}
            onSuccess={() => {
              setModalState(null);
              void fetchAllUsers(false);
            }}
          />
        )}
      </Dialog>

      {/* Confirmation AlertDialog for Destructive / Status Actions */}
      <AlertDialog open={Boolean(confirmState)} onOpenChange={(open) => { if (!open) setConfirmState(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Action</AlertDialogTitle>
            <AlertDialogDescription>
              {confirmState?.type === 'resetPassword' &&
                `This will send a password reset email to ${confirmState.user.email}.`}
              {confirmState?.type === 'deny' &&
                `This will deny the registration for ${confirmState.user.name} and archive their record.`}
              {confirmState?.type === 'toggleStatus' &&
                `This will ${
                  confirmState.user.status === 'approved' ? 'deactivate' : 'activate'
                } the account for ${confirmState.user.name}.`}
              {confirmState?.type === 'delete' &&
                `This will permanently remove ${confirmState.user.name} (${confirmState.user.role}) from the database. This action cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmState(null)}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => void executeConfirmedAction()}>Continue</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
