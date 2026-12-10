
'use client';

import { useEffect, useState, useMemo } from 'react';
import { getAdmissions, getSignedUrlForPdf } from '@/app/actions';
import { reviewCourseAdmissionAction } from '@/app/actions/course-checkout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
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
} from 'lucide-react';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { normalizeBranchId, recordMatchesBranch } from '@/lib/branch-utils';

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
  admissionSession?: string;
  previousSchool?: string;
  additionalInfo?: string;
  createdAt: string;
  studentPhotoUrl?: string;
  branch?: string;
  status?: string;
  erpSyncStatus?: string;
  source?: string;
  category?: string;
  nationality?: string;
  language?: string;
  startDate?: string;
  courseFee?: number;
  feeAmount?: number;
  balanceDue?: number;
  paymentPlan?: string;
  paymentStatus?: string;
  transactionId?: string;
  scholarshipCode?: string;
  scholarshipDiscount?: number;
  assignedBatchLabel?: string;
  adminNotes?: string;
}

const DetailItem = ({ icon, label, value }: { icon: React.ReactNode, label: string, value: string | undefined | null }) => (
    <div className="flex items-start gap-3">
        <div className="text-muted-foreground mt-1">{icon}</div>
        <div className="flex-1">
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="font-medium">{value || 'N/A'}</p>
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
    return <Image src={imageUrl} alt="Student photo" width={132} height={170} className="object-cover h-full w-full"/>;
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
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending_approval' | 'approved' | 'rejected'>('all');
  const [selectedAdmission, setSelectedAdmission] = useState<Admission | null>(null);
  const [assignedBatchInput, setAssignedBatchInput] = useState('');
  const [adminNotesInput, setAdminNotesInput] = useState('');
  const [reviewingDecision, setReviewingDecision] = useState<'approve' | 'reject' | null>(null);

  useEffect(() => {
    if (isBranchAdmin && branchAdminBranchId && selectedBranch !== branchAdminBranchId) {
      setSelectedBranch(branchAdminBranchId);
    }
  }, [isBranchAdmin, branchAdminBranchId]);

  useEffect(() => {
    if (authLoading || !user) return;
    const fetchAdmissions = async () => {
      setLoading(true);
      const result = await getAdmissions(isBranchAdmin && branchAdminBranchId ? branchAdminBranchId : undefined);
      if (result.success && result.data) {
        setAdmissions(result.data as Admission[]);
      }
      setLoading(false);
    };
    fetchAdmissions();
  }, [authLoading, user?.uid, isBranchAdmin, branchAdminBranchId]);

  const branchScopedAdmissions = useMemo(() => {
    return admissions.filter(item => {
      const targetBranch = isBranchAdmin ? branchAdminBranchId : selectedBranch;
      if (!targetBranch || targetBranch === 'all') return true;
      return recordMatchesBranch(item, targetBranch);
    });
  }, [admissions, isBranchAdmin, branchAdminBranchId, selectedBranch]);

  const statusCounts = useMemo(() => {
    return {
      all: branchScopedAdmissions.length,
      pending_approval: branchScopedAdmissions.filter((a) => a.status === 'pending_approval').length,
      approved: branchScopedAdmissions.filter((a) => a.status === 'approved').length,
      rejected: branchScopedAdmissions.filter((a) => a.status === 'rejected').length,
    };
  }, [branchScopedAdmissions]);

  const filteredAdmissions = useMemo(() => {
    if (statusFilter === 'all') return branchScopedAdmissions;
    return branchScopedAdmissions.filter((a) => a.status === statusFilter);
  }, [branchScopedAdmissions, statusFilter]);

  const handleOpenAdmission = (admission: Admission) => {
    setSelectedAdmission(admission);
    setAssignedBatchInput(admission.assignedBatchLabel || '');
    setAdminNotesInput(admission.adminNotes || '');
  };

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
    toast({ title: decision === 'approve' ? 'Approved for ERP' : 'Admission Rejected', description: res.message });
  };

  const formatDateForDisplay = (dateString: string) => {
    if (!dateString) return 'N/A';
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return 'N/A';
        return format(date, "dd/MM/yyyy");
    } catch (error) {
        return 'N/A';
    }
  };

  const renderSkeleton = () => (
    [...Array(5)].map((_, i) => (
        <TableRow key={i}>
            <TableCell><Skeleton className="h-4 w-full" /></TableCell>
            <TableCell><Skeleton className="h-4 w-full" /></TableCell>
            <TableCell><Skeleton className="h-4 w-full" /></TableCell>
            <TableCell><Skeleton className="h-4 w-full" /></TableCell>
            <TableCell><Skeleton className="h-4 w-full" /></TableCell>
            <TableCell><Skeleton className="h-8 w-24" /></TableCell>
        </TableRow>
    ))
  );

  return (
    <Dialog open={Boolean(selectedAdmission)} onOpenChange={(open) => { if (!open) setSelectedAdmission(null); }}>
      <Card>
        <CardHeader className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle>Admission Submissions</CardTitle>
                {isBranchAdmin && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 border border-blue-200 flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-blue-600" />
                    {user?.branchName || 'Mangol Puri Branch'}
                  </span>
                )}
              </div>
              <CardDescription className="mt-1">
                {isBranchAdmin
                  ? `Showing admission forms and approval queue for ${user?.branchName || 'your branch'}.`
                  : 'Review Classroom/Hybrid checkouts pending ERP approval and view submitted admission forms.'}
              </CardDescription>
            </div>
            {!isBranchAdmin && (
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-muted-foreground font-medium">Branch:</span>
                <select
                  value={selectedBranch}
                  onChange={e => setSelectedBranch(e.target.value)}
                  className="text-xs border rounded-md px-2.5 py-1.5 bg-background font-medium focus:ring-1 focus:ring-blue-500"
                >
                  <option value="all">🌐 All Branches</option>
                  <option value="budh-vihar">🏢 Budh Vihar</option>
                  <option value="krishan-vihar">🏢 Krishan Vihar</option>
                  <option value="mangolpuri">🏢 Mangol Puri</option>
                  <option value="mukherjee-nagar">🏢 Mukherjee Nagar</option>
                </select>
              </div>
            )}
          </div>

          {/* Approval Status Queue Tabs */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {[
              { id: 'all' as const, label: 'All Admissions', count: statusCounts.all },
              { id: 'pending_approval' as const, label: 'Pending ERP Approval', count: statusCounts.pending_approval },
              { id: 'approved' as const, label: 'Approved (ERP Ready)', count: statusCounts.approved },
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
                <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                  tab.id === 'pending_approval' && tab.count > 0 && statusFilter !== tab.id
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-black/10 dark:bg-white/10'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[calc(100vh-260px)] w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ref / Student ID</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Class</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Submission Date</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? renderSkeleton() : filteredAdmissions.length > 0 ? (
                  filteredAdmissions.map((admission) => {
                    const isPending = admission.status === 'pending_approval';
                    const isApproved = admission.status === 'approved';
                    const isRejected = admission.status === 'rejected';
                    return (
                    <TableRow key={admission.id}>
                      <TableCell className="font-mono text-xs">{admission.studentId}</TableCell>
                      <TableCell className="font-medium">
                        <div>{admission.studentName}</div>
                        {admission.feeAmount ? (
                          <div className="text-[10.5px] text-emerald-600 font-semibold">
                            Paid ₹{admission.feeAmount.toLocaleString('en-IN')}
                            {admission.balanceDue ? ` • Bal ₹${admission.balanceDue.toLocaleString('en-IN')}` : ''}
                          </div>
                        ) : null}
                      </TableCell>
                      <TableCell>{admission.classApplied}</TableCell>
                      <TableCell>
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          {admission.branch || '—'}
                        </span>
                      </TableCell>
                      <TableCell>
                        {isPending ? (
                          <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-[10px] font-bold">
                            Pending Approval
                          </Badge>
                        ) : isApproved ? (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] font-bold">
                            Approved
                          </Badge>
                        ) : isRejected ? (
                          <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 text-[10px] font-bold">
                            Rejected
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-[10px] font-semibold">
                            Submitted
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="text-xs">{admission.email}</div>
                        <div className="text-xs text-muted-foreground">{admission.fatherPhone}</div>
                      </TableCell>
                      <TableCell className="text-xs">
                        {admission.createdAt ? format(new Date(admission.createdAt), 'PPp') : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="outline" size="sm" onClick={() => handleOpenAdmission(admission)}>
                          {isPending ? 'Review & Approve' : 'View Details'}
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
      
      {selectedAdmission && (
          <DialogContent className="sm:max-w-3xl">
              <DialogHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
                    <DialogTitle>Admission Details: {selectedAdmission.studentName}</DialogTitle>
                    {selectedAdmission.status === 'pending_approval' ? (
                      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 gap-1">
                        <Clock className="w-3 h-3" /> Pending ERP Approval
                      </Badge>
                    ) : selectedAdmission.status === 'approved' ? (
                      <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Approved • ERP Ready
                      </Badge>
                    ) : selectedAdmission.status === 'rejected' ? (
                      <Badge variant="outline" className="bg-rose-50 text-rose-700 border-rose-200 gap-1">
                        <XCircle className="w-3 h-3" /> Rejected
                      </Badge>
                    ) : null}
                  </div>
              </DialogHeader>
              <ScrollArea className="max-h-[70vh] p-1">
                 <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4">
                    {/* Left Column for Photo and Basic Info */}
                    <div className="lg:col-span-1 space-y-4">
                        <div className="w-[132px] h-[170px] rounded-md bg-muted flex items-center justify-center overflow-hidden border mx-auto">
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
                            <CardContent className="p-4 space-y-3">
                                <DetailItem icon={<KeyRound size={16}/>} label="Student ID" value={selectedAdmission.studentId} />
                                <DetailItem icon={<User size={16}/>} label="Name" value={selectedAdmission.studentName} />
                                <DetailItem icon={<Calendar size={16}/>} label="Date of Birth" value={formatDateForDisplay(selectedAdmission.dob)} />
                                <DetailItem icon={<VenetianMask size={16}/>} label="Gender" value={selectedAdmission.gender} />
                                <DetailItem icon={<Droplets size={16}/>} label="Blood Group" value={selectedAdmission.bloodGroup} />
                                <DetailItem icon={<KeyRound size={16}/>} label="Category & Nationality" value={[selectedAdmission.category, selectedAdmission.nationality].filter(Boolean).join(' • ')} />
                                <DetailItem icon={<KeyRound size={16}/>} label="Aadhar Number" value={selectedAdmission.aadharNumber} />
                                <DetailItem icon={<KeyRound size={16}/>} label="APAAR/ABC ID" value={selectedAdmission.apaarId} />
                                <DetailItem icon={<Mail size={16}/>} label="Email" value={selectedAdmission.email} />
                                <DetailItem icon={<Phone size={16}/>} label="Student Phone" value={selectedAdmission.studentPhone} />
                                <DetailItem icon={<MapPin size={16}/>} label="Branch" value={selectedAdmission.branch} />
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader className="p-4">
                               <CardTitle className="text-base">Address</CardTitle>
                            </CardHeader>
                            <CardContent className="p-4 pt-0 text-sm">
                                <p>
                                  {[
                                    selectedAdmission.address,
                                    selectedAdmission.city,
                                    selectedAdmission.state,
                                    selectedAdmission.pincode,
                                  ]
                                    .filter(Boolean)
                                    .join(', ') || '—'}
                                </p>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right Column for Family and Academic Info */}
                    <div className="lg:col-span-2 space-y-6">
                        {(selectedAdmission.feeAmount || selectedAdmission.transactionId || selectedAdmission.source === 'website_checkout') && (
                          <Card className="border-blue-200/80 bg-blue-50/40 dark:bg-blue-950/20">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-base flex items-center gap-2">
                                <CreditCard className="w-4 h-4 text-[#155EEF]" />
                                <span>Checkout &amp; Payment Verification</span>
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                              <div>
                                <p className="text-muted-foreground">Amount Paid</p>
                                <p className="font-bold text-emerald-700">₹{(selectedAdmission.feeAmount || 0).toLocaleString('en-IN')}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Balance Due</p>
                                <p className="font-bold">₹{(selectedAdmission.balanceDue || 0).toLocaleString('en-IN')}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Transaction ID</p>
                                <p className="font-mono text-[11px]">{selectedAdmission.transactionId || 'N/A'}</p>
                              </div>
                              {selectedAdmission.scholarshipCode && (
                                <div>
                                  <p className="text-muted-foreground">Scholarship</p>
                                  <p className="font-bold text-blue-700">{selectedAdmission.scholarshipCode} (-₹{(selectedAdmission.scholarshipDiscount || 0).toLocaleString('en-IN')})</p>
                                </div>
                              )}
                              {selectedAdmission.startDate && (
                                <div>
                                  <p className="text-muted-foreground">Preferred Start Date</p>
                                  <p className="font-semibold">{selectedAdmission.startDate}</p>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}

                        <Card>
                             <CardHeader>
                                <CardTitle className="text-lg">Family Information</CardTitle>
                            </CardHeader>
                            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <h4 className="font-semibold text-primary">Father&apos;s Details</h4>
                                    <DetailItem icon={<User size={16}/>} label="Name" value={selectedAdmission.fatherName} />
                                    <DetailItem icon={<Briefcase size={16}/>} label="Occupation" value={selectedAdmission.fatherOccupation} />
                                    <DetailItem icon={<Phone size={16}/>} label="Phone" value={selectedAdmission.fatherPhone} />
                                </div>
                                 <div className="space-y-4">
                                    <h4 className="font-semibold text-primary">Mother&apos;s Details</h4>
                                    <DetailItem icon={<User size={16}/>} label="Name" value={selectedAdmission.motherName} />
                                    <DetailItem icon={<Briefcase size={16}/>} label="Occupation" value={selectedAdmission.motherOccupation} />
                                    <DetailItem icon={<Phone size={16}/>} label="Phone" value={selectedAdmission.motherPhone} />
                                </div>
                            </CardContent>
                        </Card>
                         <Card>
                             <CardHeader>
                                <CardTitle className="text-lg">Academic Information</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <DetailItem icon={<GraduationCap size={16}/>} label="Class Applied For" value={selectedAdmission.classApplied} />
                                <DetailItem icon={<Calendar size={16}/>} label="Session & Mode" value={[selectedAdmission.admissionSession, selectedAdmission.mode].filter(Boolean).join(' • ')} />
                                <DetailItem icon={<Building2 size={16}/>} label="Board & Medium" value={[selectedAdmission.board, selectedAdmission.medium].filter(Boolean).join(' • ')} />
                                <DetailItem icon={<Building size={16}/>} label="Previous School" value={selectedAdmission.previousSchool} />
                                <DetailItem icon={<Info size={16}/>} label="Additional Information" value={selectedAdmission.additionalInfo} />
                            </CardContent>
                        </Card>

                        {(selectedAdmission.status === 'pending_approval' || selectedAdmission.assignedBatchLabel) && (
                          <Card className="border-amber-200/80 bg-amber-50/40 dark:bg-amber-950/20">
                            <CardHeader className="pb-2">
                              <CardTitle className="text-base">Admin ERP Approval Queue</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-3">
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                  <label className="text-xs font-semibold block mb-1">Batch Note (Optional for ERP)</label>
                                  <input
                                    type="text"
                                    value={assignedBatchInput}
                                    disabled={selectedAdmission.status !== 'pending_approval'}
                                    onChange={(e) => setAssignedBatchInput(e.target.value)}
                                    placeholder="e.g. Class 11 Morning Batch"
                                    className="w-full h-9 px-3 rounded-lg border text-xs bg-white dark:bg-slate-900"
                                  />
                                </div>
                                <div>
                                  <label className="text-xs font-semibold block mb-1">Admin Remarks</label>
                                  <input
                                    type="text"
                                    value={adminNotesInput}
                                    disabled={selectedAdmission.status !== 'pending_approval'}
                                    onChange={(e) => setAdminNotesInput(e.target.value)}
                                    placeholder="Photo & documents verified"
                                    className="w-full h-9 px-3 rounded-lg border text-xs bg-white dark:bg-slate-900"
                                  />
                                </div>
                              </div>

                              {selectedAdmission.status === 'pending_approval' && (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    disabled={Boolean(reviewingDecision)}
                                    onClick={() => handleReviewAdmission('approve')}
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                                  >
                                    {reviewingDecision === 'approve'
                                      ? 'Approving...'
                                      : 'Approve & Issue Student ID'}
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    disabled={Boolean(reviewingDecision)}
                                    onClick={() => handleReviewAdmission('reject')}
                                    className="text-rose-600 border-rose-200 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                                  >
                                    {reviewingDecision === 'reject' ? 'Rejecting...' : 'Reject'}
                                  </Button>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )}
                    </div>
                 </div>
              </ScrollArea>
          </DialogContent>
      )}
    </Dialog>
  );
}
