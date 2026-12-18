'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { getAdmissions, getSignedUrlForPdf } from '@/app/actions';
import {
  getErpPlacementOptionsAction,
  reviewCourseAdmissionAction,
  syncAdmissionToLiveErpAction,
} from '@/app/actions/course-checkout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import Image from 'next/image';
import {
  User,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  Building,
  Info,
  Briefcase,
  MapPin,
  KeyRound,
  Droplets,
  VenetianMask,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  CreditCard,
  Search,
  UserPlus,
  ExternalLink,
  Layers,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { normalizeBranchId, recordMatchesBranch } from '@/lib/branch-utils';
import type { FeeBatch, FeeClass } from '@/types/fee-management';
import { ManualErpAdmissionDialog } from '@/components/admin/manual-erp-admission-dialog';

interface Admission {
  id: string;
  studentId: string;
  studentName: string;
  fatherName: string;
  fatherOccupation?: string;
  motherName: string;
  motherOccupation?: string;
  dob: string;
  gender?: string;
  bloodGroup?: string;
  aadharNumber?: string;
  apaarId?: string;
  email: string;
  studentPhone?: string;
  fatherPhone: string;
  motherPhone: string;
  emergencyContact?: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  classApplied: string;
  board?: string;
  medium?: string;
  mode?: string;
  stream?: string;
  program?: string;
  courseTitle?: string;
  courseSlug?: string;
  admissionSession?: string;
  previousSchool?: string;
  previousPercentage?: string;
  additionalInfo?: string;
  createdAt: string;
  studentPhotoUrl?: string;
  branch?: string;
  branchId?: string;
  status?: string;
  erpSyncStatus?: string;
  erpStudentId?: string;
  erpRollNumber?: string;
  erpClassId?: string;
  erpBatchId?: string;
  erpUserId?: string;
  acceptedTerms?: boolean;
  source?: string;
  category?: string;
  nationality?: string;
  language?: string;
  startDate?: string;
  courseFee?: number;
  netCourseFee?: number;
  feeAmount?: number;
  balanceDue?: number;
  paymentPlan?: string;
  paymentStatus?: string;
  transactionId?: string;
  razorpayOrderId?: string;
  scholarshipCode?: string;
  scholarshipLabel?: string;
  scholarshipDiscount?: number;
  assignedBatchLabel?: string;
  adminNotes?: string;
}

type StatusTab = 'all' | 'pending_approval' | 'ready_for_erp' | 'synced' | 'rejected';

const DetailItem = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string | undefined | null;
}) => (
  <div className="flex items-start gap-2.5">
    <div className="text-muted-foreground mt-0.5 shrink-0">{icon}</div>
    <div className="flex-1 min-w-0">
      <p className="text-[11px] text-muted-foreground leading-tight">{label}</p>
      <p className="text-xs font-medium text-slate-900 dark:text-slate-100 break-words">
        {value || 'N/A'}
      </p>
    </div>
  </div>
);

function AdmissionPhoto({ filePath }: { filePath: string }) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchSignedUrl() {
      if (!filePath) {
        setLoading(false);
        return;
      }
      if (
        filePath.startsWith('data:image/') ||
        filePath.startsWith('http://') ||
        filePath.startsWith('https://')
      ) {
        setImageUrl(filePath);
        setLoading(false);
        return;
      }
      setLoading(true);
      const result = await getSignedUrlForPdf(filePath);
      if (result.success && result.url) {
        setImageUrl(result.url);
      }
      setLoading(false);
    }
    fetchSignedUrl();
  }, [filePath]);

  if (loading) {
    return <Skeleton className="h-full w-full" />;
  }

  if (imageUrl) {
    if (imageUrl.startsWith('data:image/')) {
      return <img src={imageUrl} alt="Student photo" className="object-cover h-full w-full" />;
    }
    return (
      <Image
        src={imageUrl}
        alt="Student photo"
        width={132}
        height={170}
        className="object-cover h-full w-full"
      />
    );
  }

  return (
    <div className="text-center text-muted-foreground p-2">
      <User className="w-8 h-8 mx-auto mb-2" />
      <p className="text-xs">No Photo</p>
    </div>
  );
}

export default function AdminAdmissionsPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const normalizedBranchId = normalizeBranchId(user?.branchId);
  const isBranchAdmin = Boolean(normalizedBranchId && normalizedBranchId !== 'all');
  const branchAdminBranchId = isBranchAdmin ? normalizedBranchId : null;

  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBranch, setSelectedBranch] = useState<string>(branchAdminBranchId || 'all');
  const [statusFilter, setStatusFilter] = useState<StatusTab>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);
  const [assignedBatchInput, setAssignedBatchInput] = useState('');
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [reviewingDecision, setReviewingDecision] = useState<'approve' | 'reject' | null>(null);

  // Live ERP placement & sync state
  const [canSyncToLiveErp, setCanSyncToLiveErp] = useState(false);
  const [erpClasses, setErpClasses] = useState<FeeClass[]>([]);
  const [erpBatches, setErpBatches] = useState<FeeBatch[]>([]);
  const [selectedErpClassId, setSelectedErpClassId] = useState('__auto__');
  const [selectedErpBatchId, setSelectedErpBatchId] = useState('__auto__');
  const [erpFeeType, setErpFeeType] = useState<'monthly' | 'yearly_package'>('monthly');
  const [erpBaseFee, setErpBaseFee] = useState('0');
  const [erpDiscount, setErpDiscount] = useState('0');
  const [creditOnlinePayment, setCreditOnlinePayment] = useState(true);
  const [createPortalAccount, setCreatePortalAccount] = useState(true);
  const [syncingToErp, setSyncingToErp] = useState(false);

  // Manual Add Admission Dialog
  const [manualDialogOpen, setManualDialogOpen] = useState(false);

  useEffect(() => {
    if (isBranchAdmin && branchAdminBranchId && selectedBranch !== branchAdminBranchId) {
      setSelectedBranch(branchAdminBranchId);
    }
  }, [isBranchAdmin, branchAdminBranchId, selectedBranch]);

  const fetchAllData = useCallback(async () => {
    if (authLoading || !user) return;
    setLoading(true);
    const [admRes, erpRes] = await Promise.all([
      getAdmissions(isBranchAdmin && branchAdminBranchId ? branchAdminBranchId : undefined),
      getErpPlacementOptionsAction('all'),
    ]);
    if (admRes.success && admRes.data) {
      setAdmissions(admRes.data as Admission[]);
    }
    if (erpRes.success) {
      setCanSyncToLiveErp(erpRes.canSyncToLiveErp);
      setErpClasses(erpRes.classes);
      setErpBatches(erpRes.batches);
    }
    setLoading(false);
  }, [authLoading, user, isBranchAdmin, branchAdminBranchId]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const branchScopedAdmissions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return admissions
      .filter((item) => {
        const targetBranch = isBranchAdmin ? branchAdminBranchId : selectedBranch;
        if (!targetBranch || targetBranch === 'all') return true;
        return recordMatchesBranch(item, targetBranch);
      })
      .filter((item) => {
        if (!q) return true;
        return (
          (item.studentName || '').toLowerCase().includes(q) ||
          (item.studentId || '').toLowerCase().includes(q) ||
          (item.erpRollNumber || '').toLowerCase().includes(q) ||
          (item.studentPhone || item.fatherPhone || '').includes(q) ||
          (item.email || '').toLowerCase().includes(q) ||
          (item.classApplied || '').toLowerCase().includes(q)
        );
      });
  }, [admissions, isBranchAdmin, branchAdminBranchId, selectedBranch, searchTerm]);

  const statusCounts = useMemo(() => {
    return {
      all: branchScopedAdmissions.length,
      pending_approval: branchScopedAdmissions.filter((a) => a.status === 'pending_approval').length,
      ready_for_erp: branchScopedAdmissions.filter(
        (a) => a.status === 'approved' && a.erpSyncStatus !== 'synced'
      ).length,
      synced: branchScopedAdmissions.filter((a) => a.erpSyncStatus === 'synced').length,
      rejected: branchScopedAdmissions.filter((a) => a.status === 'rejected').length,
    };
  }, [branchScopedAdmissions]);

  const filteredAdmissions = useMemo(() => {
    if (statusFilter === 'all') return branchScopedAdmissions;
    if (statusFilter === 'ready_for_erp') {
      return branchScopedAdmissions.filter(
        (a) => a.status === 'approved' && a.erpSyncStatus !== 'synced'
      );
    }
    if (statusFilter === 'synced') {
      return branchScopedAdmissions.filter((a) => a.erpSyncStatus === 'synced');
    }
    return branchScopedAdmissions.filter((a) => a.status === statusFilter);
  }, [branchScopedAdmissions, statusFilter]);

  const handleOpenAdmission = (admission: Admission) => {
    setSelectedAdmission(admission);
    setAssignedBatchInput(admission.assignedBatchLabel || '');
    setAdminNotesInput(admission.adminNotes || '');
    setSelectedErpClassId('__auto__');
    setSelectedErpBatchId('__auto__');

    const totalNet = Number(admission.netCourseFee ?? admission.courseFee ?? 0);
    const hasBalance = Number(admission.balanceDue || 0) > 0;
    const isFullPaid = !hasBalance && totalNet > 0 && admission.paymentPlan === 'full';
    setErpFeeType(isFullPaid ? 'yearly_package' : 'monthly');
    setErpBaseFee(
      String(isFullPaid ? totalNet : totalNet > 0 ? Math.round(totalNet / 12) : 0)
    );
    setErpDiscount('0');
    setCreditOnlinePayment(Number(admission.feeAmount || 0) > 0);
    setCreatePortalAccount(Boolean(admission.email));
  };

  const admissionBranchId = useMemo(() => {
    if (!selectedAdmission) return 'budh-vihar';
    const norm = normalizeBranchId(selectedAdmission.branchId || selectedAdmission.branch);
    return norm && norm !== 'all' ? norm : 'budh-vihar';
  }, [selectedAdmission]);

  const matchingErpClasses = useMemo(() => {
    return erpClasses.filter((c) => c.branchId === admissionBranchId || c.branchId === 'all');
  }, [erpClasses, admissionBranchId]);

  const matchingErpBatches = useMemo(() => {
    if (selectedErpClassId === '__auto__') return [];
    return erpBatches.filter((b) => b.classId === selectedErpClassId);
  }, [erpBatches, selectedErpClassId]);

  const handleReviewAdmission = async (decision: 'approve' | 'reject') => {
    if (!selectedAdmission) return;
    setReviewingDecision(decision);
    const res = await reviewCourseAdmissionAction({
      admissionId: selectedAdmission.id,
      decision,
      assignedBatchLabel: assignedBatchInput,
      adminNotes: adminNotesInput,
    });
    setReviewingDecision(null);

    if (!res.success) {
      toast({ variant: 'destructive', title: 'Action Failed', description: res.message });
      return;
    }

    const updatedStatus = res.status || (decision === 'approve' ? 'approved' : 'rejected');
    const updatedErpStatus = decision === 'approve' ? 'ready_for_erp' : 'rejected';
    const nextStudentId = res.studentId || selectedAdmission.studentId;

    setAdmissions((prev) =>
      prev.map((item) =>
        item.id === selectedAdmission.id
          ? {
              ...item,
              status: updatedStatus,
              erpSyncStatus: updatedErpStatus,
              studentId: nextStudentId,
              assignedBatchLabel: assignedBatchInput.trim(),
              adminNotes: adminNotesInput.trim(),
            }
          : item
      )
    );
    setSelectedAdmission((prev) =>
      prev
        ? {
            ...prev,
            status: updatedStatus,
            erpSyncStatus: updatedErpStatus,
            studentId: nextStudentId,
            assignedBatchLabel: assignedBatchInput.trim(),
            adminNotes: adminNotesInput.trim(),
          }
        : null
    );
    toast({
      title: decision === 'approve' ? 'Approved (Ready for ERP)' : 'Admission Rejected',
      description: res.message,
    });
  };

  const handlePushToLiveErp = async () => {
    if (!selectedAdmission) return;
    setSyncingToErp(true);
    const res = await syncAdmissionToLiveErpAction({
      admissionId: selectedAdmission.id,
      classId: selectedErpClassId,
      batchId: selectedErpBatchId,
      feeType: erpFeeType,
      baseFee: Math.max(0, Number(erpBaseFee) || 0),
      scholarshipDiscount: Math.max(0, Number(erpDiscount) || 0),
      courseMonths: 12,
      creditOnlinePayment,
      assignedBatchLabel: assignedBatchInput,
      adminNotes: adminNotesInput,
      createPortalAccount,
    });
    setSyncingToErp(false);

    if (!res.success) {
      toast({ variant: 'destructive', title: 'ERP Sync Failed', description: res.message });
      return;
    }

    const patch: Partial<Admission> = {
      status: 'approved',
      erpSyncStatus: 'synced',
      erpStudentId: res.erpStudentId,
      erpRollNumber: res.erpRollNumber,
      studentId: res.studentId || selectedAdmission.studentId,
      assignedBatchLabel: res.erpBatchLabel || assignedBatchInput.trim(),
      adminNotes: adminNotesInput.trim(),
    };

    setAdmissions((prev) =>
      prev.map((item) => (item.id === selectedAdmission.id ? { ...item, ...patch } : item))
    );
    setSelectedAdmission((prev) => (prev ? { ...prev, ...patch } : null));

    toast({ title: 'Synced to Live ERP', description: res.message });
    fetchAllData();
  };

  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return format(date, 'dd/MM/yyyy');
    } catch {
      return 'N/A';
    }
  };

  const renderSkeleton = () =>
    [...Array(5)].map((_, i) => (
      <TableRow key={i}>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-4 w-full" /></TableCell>
        <TableCell><Skeleton className="h-8 w-24" /></TableCell>
      </TableRow>
    ));

  return (
    <Dialog
      open={Boolean(selectedAdmission)}
      onOpenChange={(open) => {
        if (!open) setSelectedAdmission(null);
      }}
    >
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Admission Submissions &amp; ERP Queue</CardTitle>
                {isBranchAdmin && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-blue-600" />
                    {user?.branchName || 'Branch Admin'}
                  </span>
                )}
              </div>
              <CardDescription className="mt-1">
                {isBranchAdmin
                  ? `Review student admission forms for ${user?.branchName || 'your branch'} and issue Student IDs for ERP.`
                  : 'Review Classroom/Hybrid self-enrollments, push verified students into Live ERP (/admin/fees + Portal), or add manual walk-in admissions.'}
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="relative w-52 sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <Input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search name, roll, phone..."
                  className="h-8 pl-8 text-xs"
                />
              </div>

              {!isBranchAdmin && (
                <select
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="h-8 text-xs border rounded-md px-2.5 bg-background font-medium focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">🌐 All Branches</option>
                  <option value="budh-vihar">🏢 Budh Vihar</option>
                  <option value="krishan-vihar">🏢 Krishan Vihar</option>
                  <option value="mangolpuri">🏢 Mangol Puri</option>
                  <option value="mukherjee-nagar">🏢 Mukherjee Nagar</option>
                </select>
              )}

              <Button
                type="button"
                size="sm"
                onClick={() => setManualDialogOpen(true)}
                className="h-8 bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5 mr-1.5" />
                Manual Add to ERP
              </Button>
            </div>
          </div>

          {/* Pipeline Status Queue Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { id: 'all' as const, label: 'All Admissions', count: statusCounts.all },
              {
                id: 'pending_approval' as const,
                label: 'Pending Approval',
                count: statusCounts.pending_approval,
              },
              {
                id: 'ready_for_erp' as const,
                label: 'Ready for ERP',
                count: statusCounts.ready_for_erp,
              },
              { id: 'synced' as const, label: 'Synced to ERP', count: statusCounts.synced },
              { id: 'rejected' as const, label: 'Rejected', count: statusCounts.rejected },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:text-foreground'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    tab.id === 'pending_approval' && tab.count > 0 && statusFilter !== tab.id
                      ? 'bg-amber-100 text-amber-800'
                      : tab.id === 'ready_for_erp' && tab.count > 0 && statusFilter !== tab.id
                        ? 'bg-blue-100 text-blue-800'
                        : tab.id === 'synced' && tab.count > 0 && statusFilter !== tab.id
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-black/10 dark:bg-white/10'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent>
          <ScrollArea className="h-[calc(100vh-290px)] w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref / Student ID</TableHead>
                  <TableHead>Student &amp; Fee</TableHead>
                  <TableHead>Course &amp; Class</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>ERP Status</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  renderSkeleton()
                ) : filteredAdmissions.length > 0 ? (
                  filteredAdmissions.map((admission) => {
                    const isPending = admission.status === 'pending_approval';
                    const isSynced = admission.erpSyncStatus === 'synced';
                    const isApprovedReady = admission.status === 'approved' && !isSynced;
                    const isRejected = admission.status === 'rejected';
                    return (
                      <TableRow key={admission.id}>
                        <TableCell>
                          <div className="font-mono text-xs font-semibold">
                            {admission.erpRollNumber || admission.studentId}
                          </div>
                          <span className="text-[10px] text-slate-400">
                            {admission.source === 'manual_admin_desk'
                              ? 'Manual Desk'
                              : admission.source === 'website_checkout'
                                ? 'Website Self'
                                : 'Admission Form'}
                          </span>
                        </TableCell>
                        <TableCell className="font-medium">
                          <div>{admission.studentName}</div>
                          {typeof admission.feeAmount === 'number' && (
                            <div className="text-[10.5px] text-emerald-600 font-semibold">
                              Paid ₹{admission.feeAmount.toLocaleString('en-IN')}
                              {admission.balanceDue
                                ? ` • Bal ₹${admission.balanceDue.toLocaleString('en-IN')}`
                                : ''}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-xs font-semibold">{admission.classApplied}</div>
                          {(admission.courseTitle || admission.language || admission.startDate) && (
                            <div className="text-[10.5px] text-slate-500 truncate max-w-[200px]">
                              {[admission.language, admission.startDate].filter(Boolean).join(' • ') ||
                                admission.courseTitle}
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {admission.branch || '—'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {isPending ? (
                            <Badge
                              variant="outline"
                              className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold"
                            >
                              Pending Approval
                            </Badge>
                          ) : isSynced ? (
                            <div className="space-y-0.5">
                              <Badge
                                variant="outline"
                                className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold"
                              >
                                Synced to ERP
                              </Badge>
                              {admission.assignedBatchLabel && (
                                <div className="text-[10px] text-slate-500 truncate max-w-[140px]">
                                  {admission.assignedBatchLabel}
                                </div>
                              )}
                            </div>
                          ) : isApprovedReady ? (
                            <Badge
                              variant="outline"
                              className="bg-blue-50 text-blue-700 border-blue-200 text-[10px] font-bold"
                            >
                              Ready for ERP
                            </Badge>
                          ) : isRejected ? (
                            <Badge
                              variant="outline"
                              className="bg-rose-50 text-rose-700 border-rose-200 text-[10px] font-bold"
                            >
                              Rejected
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] font-semibold">
                              Submitted
                            </Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="text-xs">{admission.email || '—'}</div>
                          <div className="text-xs text-muted-foreground">
                            {admission.studentPhone || admission.fatherPhone}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          {admission.createdAt
                            ? format(new Date(admission.createdAt), 'dd MMM yy, hh:mm a')
                            : 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant={isPending || isApprovedReady ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handleOpenAdmission(admission)}
                            className="text-xs cursor-pointer"
                          >
                            {isPending
                              ? 'Review & Push ERP'
                              : isApprovedReady && canSyncToLiveErp
                                ? 'Push to ERP'
                                : 'View Details'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No admission forms found in this view.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </ScrollArea>
        </CardContent>
      </Card>

      {/* COMPLETE ADMISSION DETAILS + ERP SYNC MODAL */}
      {selectedAdmission && (
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
              <div>
                <DialogTitle className="text-lg">
                  Admission Details: {selectedAdmission.studentName}
                </DialogTitle>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ref: <span className="font-mono font-semibold">{selectedAdmission.studentId}</span>
                  {selectedAdmission.source ? ` • Source: ${selectedAdmission.source}` : ''}
                </p>
              </div>
              {selectedAdmission.erpSyncStatus === 'synced' ? (
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" /> Synced to Live ERP ({selectedAdmission.erpRollNumber || selectedAdmission.studentId})
                </Badge>
              ) : selectedAdmission.status === 'pending_approval' ? (
                <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1">
                  <Clock className="w-3 h-3" /> Pending ERP Approval
                </Badge>
              ) : selectedAdmission.status === 'approved' ? (
                <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Approved • Ready for ERP
                </Badge>
              ) : selectedAdmission.status === 'rejected' ? (
                <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 gap-1">
                  <XCircle className="w-3 h-3" /> Rejected
                </Badge>
              ) : null}
            </div>
          </DialogHeader>

          <ScrollArea className="max-h-[74vh] pr-2">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 p-1">
              {/* LEFT COLUMN: Photo + Personal & ID Card Details + Address */}
              <div className="lg:col-span-1 space-y-4">
                <div className="w-[132px] h-[170px] rounded-lg bg-muted flex items-center justify-center overflow-hidden border mx-auto">
                  {selectedAdmission.studentPhotoUrl ? (
                    <AdmissionPhoto filePath={selectedAdmission.studentPhotoUrl} />
                  ) : (
                    <div className="text-center text-muted-foreground p-2">
                      <User className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-xs">No Photo</p>
                    </div>
                  )}
                </div>

                <Card>
                  <CardHeader className="p-3.5 pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Student &amp; ID Card Profile
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-1 space-y-2.5">
                    <DetailItem icon={<KeyRound size={14} />} label="Student / Ref ID" value={selectedAdmission.erpRollNumber || selectedAdmission.studentId} />
                    <DetailItem icon={<User size={14} />} label="Full Name" value={selectedAdmission.studentName} />
                    <DetailItem icon={<Calendar size={14} />} label="Date of Birth" value={formatDateForDisplay(selectedAdmission.dob)} />
                    <DetailItem icon={<VenetianMask size={14} />} label="Gender" value={selectedAdmission.gender} />
                    <DetailItem icon={<Droplets size={14} />} label="Blood Group" value={selectedAdmission.bloodGroup} />
                    <DetailItem icon={<KeyRound size={14} />} label="Category & Nationality" value={[selectedAdmission.category, selectedAdmission.nationality].filter(Boolean).join(' • ')} />
                    <DetailItem icon={<KeyRound size={14} />} label="Aadhar Number" value={selectedAdmission.aadharNumber} />
                    <DetailItem icon={<KeyRound size={14} />} label="APAAR / ABC ID" value={selectedAdmission.apaarId} />
                    <DetailItem icon={<Mail size={14} />} label="Email" value={selectedAdmission.email} />
                    <DetailItem icon={<Phone size={14} />} label="Student Mobile" value={selectedAdmission.studentPhone} />
                    <DetailItem icon={<Phone size={14} />} label="Emergency Contact" value={selectedAdmission.emergencyContact} />
                    <DetailItem icon={<MapPin size={14} />} label="Preferred Branch" value={selectedAdmission.branch} />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="p-3.5 pb-2">
                    <CardTitle className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Communication Address
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-3.5 pt-1 text-xs leading-relaxed">
                    <p>
                      {[
                        selectedAdmission.address,
                        selectedAdmission.city,
                        selectedAdmission.state,
                        selectedAdmission.pincode,
                      ]
                        .filter(Boolean)
                        .join(', ') || 'N/A'}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* RIGHT COLUMN: Fee & Payment, Parent Info, Academic Info, ERP Bridge */}
              <div className="lg:col-span-2 space-y-4">
                {/* Payment & Scholarship Breakdown */}
                {(typeof selectedAdmission.feeAmount === 'number' ||
                  typeof selectedAdmission.courseFee === 'number' ||
                  selectedAdmission.transactionId ||
                  selectedAdmission.source === 'website_checkout') && (
                  <Card className="border-blue-200/80 bg-blue-50/40 dark:bg-blue-950/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#155EEF]" />
                        <span>Fee, Scholarship &amp; Payment Verification</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                      <div>
                        <p className="text-muted-foreground">Course Fee</p>
                        <p className="font-bold">₹{(selectedAdmission.courseFee ?? 0).toLocaleString('en-IN')}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Net Payable</p>
                        <p className="font-bold">
                          ₹{(selectedAdmission.netCourseFee ?? selectedAdmission.courseFee ?? 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Amount Paid</p>
                        <p className="font-bold text-emerald-700">
                          ₹{(selectedAdmission.feeAmount ?? 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Balance Due</p>
                        <p className="font-bold text-amber-700">
                          ₹{(selectedAdmission.balanceDue ?? 0).toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Payment Plan</p>
                        <p className="font-semibold">
                          {selectedAdmission.paymentPlan === 'booking_deposit'
                            ? 'Seat Booking Deposit'
                            : 'Full Fee / Direct'}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Payment Status</p>
                        <p className="font-semibold uppercase">{selectedAdmission.paymentStatus || '—'}</p>
                      </div>
                      <div className="sm:col-span-2">
                        <p className="text-muted-foreground">Transaction / Order ID</p>
                        <p className="font-mono text-[11px] break-all">
                          {selectedAdmission.transactionId || 'N/A'}
                          {selectedAdmission.razorpayOrderId ? ` (${selectedAdmission.razorpayOrderId})` : ''}
                        </p>
                      </div>
                      {selectedAdmission.scholarshipCode && (
                        <div className="sm:col-span-4 pt-1 border-t border-blue-200/60">
                          <span className="font-semibold text-blue-700">
                            Scholarship Applied: {selectedAdmission.scholarshipCode}
                            {selectedAdmission.scholarshipLabel ? ` (${selectedAdmission.scholarshipLabel})` : ''}
                            {' '}-₹{(selectedAdmission.scholarshipDiscount || 0).toLocaleString('en-IN')}
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                {/* Parent Details */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Parent &amp; Guardian Details</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-primary">Father&apos;s Details</h4>
                      <DetailItem icon={<User size={14} />} label="Name" value={selectedAdmission.fatherName} />
                      <DetailItem icon={<Briefcase size={14} />} label="Occupation" value={selectedAdmission.fatherOccupation} />
                      <DetailItem icon={<Phone size={14} />} label="Phone" value={selectedAdmission.fatherPhone} />
                    </div>
                    <div className="space-y-2.5">
                      <h4 className="text-xs font-bold text-primary">Mother&apos;s Details</h4>
                      <DetailItem icon={<User size={14} />} label="Name" value={selectedAdmission.motherName} />
                      <DetailItem icon={<Briefcase size={14} />} label="Occupation" value={selectedAdmission.motherOccupation} />
                      <DetailItem icon={<Phone size={14} />} label="Phone" value={selectedAdmission.motherPhone} />
                    </div>
                  </CardContent>
                </Card>

                {/* Academic & Course Preferences */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Academic &amp; Batch Preferences</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <DetailItem icon={<GraduationCap size={14} />} label="Course Title" value={selectedAdmission.courseTitle || selectedAdmission.program} />
                    <DetailItem icon={<GraduationCap size={14} />} label="Class & Stream" value={selectedAdmission.classApplied} />
                    <DetailItem icon={<Calendar size={14} />} label="Session & Mode" value={[selectedAdmission.admissionSession, selectedAdmission.mode].filter(Boolean).join(' • ')} />
                    <DetailItem icon={<Calendar size={14} />} label="Language & Start Date" value={[selectedAdmission.language, selectedAdmission.startDate].filter(Boolean).join(' • ')} />
                    <DetailItem icon={<Building2 size={14} />} label="Board & Medium" value={[selectedAdmission.board, selectedAdmission.medium].filter(Boolean).join(' • ')} />
                    <DetailItem icon={<Building size={14} />} label="Previous School & %" value={[selectedAdmission.previousSchool, selectedAdmission.previousPercentage].filter(Boolean).join(' • ')} />
                    <div className="sm:col-span-2">
                      <DetailItem icon={<Info size={14} />} label="Additional Info & Terms Consent" value={`${selectedAdmission.additionalInfo || '—'}${selectedAdmission.acceptedTerms ? ' • Terms Consent Accepted' : ''}`} />
                    </div>
                  </CardContent>
                </Card>

                {/* LIVE ERP CONNECTION PANEL */}
                {selectedAdmission.erpSyncStatus === 'synced' ? (
                  <Card className="border-emerald-200 bg-emerald-50/50 dark:bg-emerald-950/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2 text-emerald-800 dark:text-emerald-300">
                        <ShieldCheck className="w-4 h-4" />
                        <span>Connected to Live ERP System</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <div>
                          <span className="text-slate-500 block">ERP Roll No</span>
                          <strong className="font-mono text-emerald-800">{selectedAdmission.erpRollNumber || selectedAdmission.studentId}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Assigned Batch</span>
                          <strong>{selectedAdmission.assignedBatchLabel || '—'}</strong>
                        </div>
                        <div>
                          <span className="text-slate-500 block">Portal Account</span>
                          <strong>{selectedAdmission.erpUserId ? 'Linked / Created' : 'Not Linked'}</strong>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <Link
                          href="/admin/fees"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold"
                        >
                          <span>Open Live Fee ERP</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                        <Link
                          href="/admin/users?tab=students"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-50"
                        >
                          <span>View Student Users</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ) : selectedAdmission.status !== 'rejected' ? (
                  <Card className="border-amber-200/90 bg-amber-50/40 dark:bg-amber-950/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[#155EEF]" />
                        <span>Classroom → ERP Placement &amp; Approval</span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 text-xs">
                      {canSyncToLiveErp && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200/70">
                          <div>
                            <label className="text-[11px] font-semibold block mb-1">ERP Class</label>
                            <Select
                              value={selectedErpClassId}
                              onValueChange={(v) => {
                                setSelectedErpClassId(v);
                                setSelectedErpBatchId('__auto__');
                              }}
                            >
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__auto__">
                                  Auto-Match / Create ({selectedAdmission.classApplied.split('—')[0].trim()})
                                </SelectItem>
                                {matchingErpClasses.map((c) => (
                                  <SelectItem key={c.id} value={c.id}>
                                    {c.name} ({c.code})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold block mb-1">ERP Batch</label>
                            <Select
                              value={selectedErpBatchId}
                              disabled={selectedErpClassId === '__auto__'}
                              onValueChange={(v) => {
                                setSelectedErpBatchId(v);
                                const b = erpBatches.find((x) => x.id === v);
                                if (b) {
                                  setAssignedBatchInput(b.name);
                                  setErpBaseFee(
                                    String(
                                      erpFeeType === 'yearly_package'
                                        ? b.courseFee || b.monthlyFee * 12
                                        : b.monthlyFee || 0
                                    )
                                  );
                                }
                              }}
                            >
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="__auto__">Auto-Match / Create Batch</SelectItem>
                                {matchingErpBatches.map((b) => (
                                  <SelectItem key={b.id} value={b.id}>
                                    {b.name} (₹{b.monthlyFee}/mo)
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label className="text-[11px] font-semibold block mb-1">ERP Fee Plan</label>
                            <Select value={erpFeeType} onValueChange={(v) => setErpFeeType(v as any)}>
                              <SelectTrigger className="h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="monthly">Monthly Ledger</SelectItem>
                                <SelectItem value="yearly_package">Yearly Package (Paid Full)</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <div>
                              <label className="text-[11px] font-semibold block mb-1">
                                {erpFeeType === 'monthly' ? 'Monthly Fee ₹' : 'Total Fee ₹'}
                              </label>
                              <Input
                                type="number"
                                min={0}
                                value={erpBaseFee}
                                onChange={(e) => setErpBaseFee(e.target.value)}
                                className="h-8 text-xs font-bold"
                              />
                            </div>
                            <div>
                              <label className="text-[11px] font-semibold block mb-1">ERP Discount ₹</label>
                              <Input
                                type="number"
                                min={0}
                                value={erpDiscount}
                                onChange={(e) => setErpDiscount(e.target.value)}
                                className="h-8 text-xs"
                              />
                            </div>
                          </div>

                          {Number(selectedAdmission.feeAmount || 0) > 0 && erpFeeType === 'monthly' && (
                            <label className="sm:col-span-2 flex items-center gap-2 pt-0.5 cursor-pointer">
                              <Checkbox
                                checked={creditOnlinePayment}
                                onCheckedChange={(c) => setCreditOnlinePayment(Boolean(c))}
                              />
                              <span className="text-[11px] font-medium text-emerald-800">
                                Auto-credit website online payment (₹{selectedAdmission.feeAmount?.toLocaleString('en-IN')}) in Fee Ledger
                              </span>
                            </label>
                          )}

                          <label className="sm:col-span-2 flex items-center gap-2 cursor-pointer">
                            <Checkbox
                              checked={createPortalAccount}
                              onCheckedChange={(c) => setCreatePortalAccount(Boolean(c))}
                            />
                            <span className="text-[11px] font-medium text-slate-700">
                              Create / update Student Portal login account ({selectedAdmission.email || 'no email'})
                            </span>
                          </label>
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="text-[11px] font-semibold block mb-1">Batch Label / Note</label>
                          <input
                            type="text"
                            value={assignedBatchInput}
                            onChange={(e) => setAssignedBatchInput(e.target.value)}
                            placeholder="e.g. Class 11 Morning Batch"
                            className="w-full h-8 px-3 rounded-lg border text-xs bg-white dark:bg-slate-900"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-semibold block mb-1">Admin Verification Notes</label>
                          <input
                            type="text"
                            value={adminNotesInput}
                            onChange={(e) => setAdminNotesInput(e.target.value)}
                            placeholder="Photo & documents verified"
                            className="w-full h-8 px-3 rounded-lg border text-xs bg-white dark:bg-slate-900"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {canSyncToLiveErp && (
                          <Button
                            type="button"
                            size="sm"
                            disabled={syncingToErp || Boolean(reviewingDecision)}
                            onClick={handlePushToLiveErp}
                            className="bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold cursor-pointer"
                          >
                            {syncingToErp && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                            {selectedAdmission.status === 'pending_approval'
                              ? 'Approve & Push to Live ERP'
                              : 'Push Student to Live ERP'}
                          </Button>
                        )}

                        {selectedAdmission.status === 'pending_approval' && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant={canSyncToLiveErp ? 'outline' : 'default'}
                              disabled={Boolean(reviewingDecision) || syncingToErp}
                              onClick={() => handleReviewAdmission('approve')}
                              className={
                                canSyncToLiveErp
                                  ? 'text-xs font-bold cursor-pointer bg-white'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer'
                              }
                            >
                              {reviewingDecision === 'approve'
                                ? 'Approving...'
                                : canSyncToLiveErp
                                  ? 'Approve Only (Queue Ready)'
                                  : 'Approve & Issue Student ID'}
                            </Button>

                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={Boolean(reviewingDecision) || syncingToErp}
                              onClick={() => handleReviewAdmission('reject')}
                              className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs font-bold cursor-pointer bg-white"
                            >
                              {reviewingDecision === 'reject' ? 'Rejecting...' : 'Reject'}
                            </Button>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ) : null}
              </div>
            </div>
          </ScrollArea>
        </DialogContent>
      )}

      <ManualErpAdmissionDialog
        open={manualDialogOpen}
        onOpenChange={setManualDialogOpen}
        defaultBranchId={branchAdminBranchId || selectedBranch}
        canSyncToLiveErp={canSyncToLiveErp || !isBranchAdmin}
        onCreated={fetchAllData}
      />
    </Dialog>
  );
}
