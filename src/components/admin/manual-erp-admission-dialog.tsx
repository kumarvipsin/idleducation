'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, UserPlus } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  getErpPlacementOptionsAction,
  manualAddErpAdmissionAction,
} from '@/app/actions/course-checkout';
import type { FeeBatch, FeeClass, PaymentMode } from '@/types/fee-management';
import { useToast } from '@/hooks/use-toast';

const BRANCH_OPTIONS = [
  { id: 'budh-vihar', name: 'Budh Vihar' },
  { id: 'krishan-vihar', name: 'Krishan Vihar' },
  { id: 'mangolpuri', name: 'Mangol Puri' },
  { id: 'mukherjee-nagar', name: 'Mukherjee Nagar' },
];

const CLASS_OPTIONS = ['Class 9', 'Class 10', 'Class 11', 'Class 12', 'Class 12 PASS'];
const STREAM_OPTIONS = ['', 'Science', 'Commerce', 'Arts', 'JEE', 'JEE Main', 'JEE Main+Adv.', 'NEET'];

interface ManualErpAdmissionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultBranchId?: string;
  canSyncToLiveErp: boolean;
  onCreated?: () => void;
}

export function ManualErpAdmissionDialog({
  open,
  onOpenChange,
  defaultBranchId,
  canSyncToLiveErp,
  onCreated,
}: ManualErpAdmissionDialogProps) {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [classes, setClasses] = useState<FeeClass[]>([]);
  const [batches, setBatches] = useState<FeeBatch[]>([]);

  // Form Fields
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [email, setEmail] = useState('');
  const [dob, setDob] = useState('2010-01-01');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [bloodGroup, setBloodGroup] = useState('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [apaarId, setApaarId] = useState('');

  const [fatherName, setFatherName] = useState('');
  const [fatherPhone, setFatherPhone] = useState('');
  const [fatherOccupation, setFatherOccupation] = useState('');
  const [motherName, setMotherName] = useState('');
  const [motherPhone, setMotherPhone] = useState('');

  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Delhi');
  const [stateName, setStateName] = useState('Delhi');
  const [pincode, setPincode] = useState('');

  const [branch, setBranch] = useState(
    BRANCH_OPTIONS.find((b) => b.id === defaultBranchId)?.name || 'Budh Vihar'
  );
  const [classApplied, setClassApplied] = useState('Class 10');
  const [stream, setStream] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [previousSchool, setPreviousSchool] = useState('');
  const [previousPercentage, setPreviousPercentage] = useState('');
  const [mode, setMode] = useState<'Offline' | 'Hybrid'>('Offline');

  const [erpClassId, setErpClassId] = useState('__auto__');
  const [erpBatchId, setErpBatchId] = useState('__auto__');
  const [assignedBatchLabel, setAssignedBatchLabel] = useState('');
  const [feeType, setFeeType] = useState<'monthly' | 'yearly_package'>('monthly');
  const [baseFee, setBaseFee] = useState('0');
  const [scholarshipDiscount, setScholarshipDiscount] = useState('0');
  const [upfrontPaidAmount, setUpfrontPaidAmount] = useState('0');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('cash');
  const [adminNotes, setAdminNotes] = useState('');
  const [createPortalAccount, setCreatePortalAccount] = useState(true);

  useEffect(() => {
    if (!open || !canSyncToLiveErp) return;
    getErpPlacementOptionsAction('all').then((res) => {
      if (res.success) {
        setClasses(res.classes);
        setBatches(res.batches);
      }
    });
  }, [open, canSyncToLiveErp]);

  const branchIdForSelected = useMemo(() => {
    return BRANCH_OPTIONS.find((b) => b.name === branch)?.id || 'budh-vihar';
  }, [branch]);

  const branchClasses = useMemo(
    () => classes.filter((c) => c.branchId === branchIdForSelected || c.branchId === 'all'),
    [classes, branchIdForSelected]
  );

  const classBatches = useMemo(() => {
    if (erpClassId === '__auto__') return [];
    return batches.filter((b) => b.classId === erpClassId);
  }, [batches, erpClassId]);

  const handleBatchPick = (val: string) => {
    setErpBatchId(val);
    if (val !== '__auto__') {
      const matched = batches.find((b) => b.id === val);
      if (matched) {
        setBaseFee(String(feeType === 'yearly_package' ? matched.courseFee || matched.monthlyFee * 12 : matched.monthlyFee || 0));
      }
    }
  };

  const resetForm = () => {
    setStudentName('');
    setStudentPhone('');
    setEmail('');
    setDob('2010-01-01');
    setGender('Male');
    setBloodGroup('');
    setAadharNumber('');
    setApaarId('');
    setFatherName('');
    setFatherPhone('');
    setFatherOccupation('');
    setMotherName('');
    setMotherPhone('');
    setAddress('');
    setCity('Delhi');
    setStateName('Delhi');
    setPincode('');
    setPreviousSchool('');
    setPreviousPercentage('');
    setErpClassId('__auto__');
    setErpBatchId('__auto__');
    setAssignedBatchLabel('');
    setBaseFee('0');
    setScholarshipDiscount('0');
    setUpfrontPaidAmount('0');
    setAdminNotes('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const res = await manualAddErpAdmissionAction({
      studentName,
      studentPhone: studentPhone.replace(/\D/g, '').slice(-10),
      email,
      fatherName,
      fatherPhone: fatherPhone.replace(/\D/g, '').slice(-10),
      fatherOccupation,
      motherName,
      motherPhone: motherPhone.replace(/\D/g, '').slice(-10),
      dob,
      gender,
      bloodGroup,
      aadharNumber,
      apaarId,
      emergencyContact: fatherPhone.replace(/\D/g, '').slice(-10),
      address,
      city,
      state: stateName,
      pincode,
      branch,
      classApplied,
      stream,
      courseTitle: `${classApplied}${stream ? ` | ${stream}` : ''} | 2026–27`,
      admissionSession: '2026–27',
      board,
      medium: 'English',
      previousSchool,
      previousPercentage,
      mode,
      classId: erpClassId,
      batchId: erpBatchId,
      assignedBatchLabel,
      feeType,
      baseFee: Math.max(0, Number(baseFee) || 0),
      scholarshipDiscount: Math.max(0, Number(scholarshipDiscount) || 0),
      courseMonths: 12,
      upfrontPaidAmount: Math.max(0, Number(upfrontPaidAmount) || 0),
      paymentMode,
      adminNotes,
      createPortalAccount,
      syncToLiveErp: canSyncToLiveErp,
    });
    setSubmitting(false);

    if (!res.success) {
      toast({ variant: 'destructive', title: 'Validation / Save Failed', description: res.message });
      return;
    }

    toast({
      title: res.erpSynced ? 'Added to Admissions & Live ERP' : 'Added to Ready-for-ERP Queue',
      description: res.message,
    });
    resetForm();
    onOpenChange(false);
    onCreated?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#0B1F4B] dark:text-white">
            <UserPlus className="w-5 h-5 text-[#155EEF]" />
            <span>Manual Classroom Admission &amp; Direct ERP Entry</span>
          </DialogTitle>
          <DialogDescription>
            {canSyncToLiveErp
              ? 'Add a walk-in Classroom student directly into Admission Records, Live ERP Fee Ledger (/admin/fees), and Student Portal.'
              : 'Record a manual branch admission and place it into the Approved / Ready-for-ERP queue.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs py-1">
          {/* 1. Student & ID Info */}
          <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
            <h4 className="font-bold text-[#0B1F4B] uppercase tracking-wider text-[11px]">
              1. Student &amp; ID Card Profile
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <Label className="text-[11px] font-semibold">Student Full Name *</Label>
                <Input value={studentName} onChange={(e) => setStudentName(e.target.value)} required className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Student Mobile (10-digit) *</Label>
                <Input value={studentPhone} maxLength={10} onChange={(e) => setStudentPhone(e.target.value.replace(/\D/g, ''))} required className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Email (for Portal Login)</Label>
                <Input type="email" value={email} onChange={(e) => setEmail(e.target.value.toLowerCase())} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Date of Birth *</Label>
                <Input type="date" value={dob} onChange={(e) => setDob(e.target.value)} required className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Gender *</Label>
                <Select value={gender} onValueChange={(v) => setGender(v as any)}>
                  <SelectTrigger className="h-8 text-xs mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Blood Group</Label>
                <Input value={bloodGroup} placeholder="e.g. B+" onChange={(e) => setBloodGroup(e.target.value.toUpperCase())} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Aadhar Number</Label>
                <Input value={aadharNumber} maxLength={12} onChange={(e) => setAadharNumber(e.target.value.replace(/\D/g, ''))} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">APAAR / ABC ID</Label>
                <Input value={apaarId} onChange={(e) => setApaarId(e.target.value.toUpperCase())} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Board</Label>
                <Select value={board} onValueChange={setBoard}>
                  <SelectTrigger className="h-8 text-xs mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CBSE">CBSE</SelectItem>
                    <SelectItem value="STATE BOARD">STATE BOARD</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* 2. Parents & Address */}
          <div className="rounded-xl border border-slate-200 p-3.5 space-y-3">
            <h4 className="font-bold text-[#0B1F4B] uppercase tracking-wider text-[11px]">
              2. Parent Details &amp; Address
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <Label className="text-[11px] font-semibold">Father Name *</Label>
                <Input value={fatherName} onChange={(e) => setFatherName(e.target.value)} required className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Father Mobile (10-digit) *</Label>
                <Input value={fatherPhone} maxLength={10} onChange={(e) => setFatherPhone(e.target.value.replace(/\D/g, ''))} required className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Father Occupation</Label>
                <Input value={fatherOccupation} onChange={(e) => setFatherOccupation(e.target.value)} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Mother Name</Label>
                <Input value={motherName} onChange={(e) => setMotherName(e.target.value)} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Mother Mobile</Label>
                <Input value={motherPhone} maxLength={10} onChange={(e) => setMotherPhone(e.target.value.replace(/\D/g, ''))} className="h-8 text-xs mt-1" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Previous School &amp; %</Label>
                <div className="flex gap-1.5 mt-1">
                  <Input value={previousSchool} placeholder="School" onChange={(e) => setPreviousSchool(e.target.value)} className="h-8 text-xs" />
                  <Input value={previousPercentage} placeholder="%" onChange={(e) => setPreviousPercentage(e.target.value)} className="h-8 text-xs w-16" />
                </div>
              </div>
              <div className="sm:col-span-2">
                <Label className="text-[11px] font-semibold">Full Address *</Label>
                <Input value={address} onChange={(e) => setAddress(e.target.value)} required className="h-8 text-xs mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <Label className="text-[11px] font-semibold">City</Label>
                  <Input value={city} onChange={(e) => setCity(e.target.value)} className="h-8 text-xs mt-1" />
                </div>
                <div>
                  <Label className="text-[11px] font-semibold">PIN Code</Label>
                  <Input value={pincode} maxLength={6} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} className="h-8 text-xs mt-1" />
                </div>
              </div>
            </div>
          </div>

          {/* 3. Branch, Batch & ERP Fees */}
          <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-3.5 space-y-3">
            <h4 className="font-bold text-[#0B1F4B] uppercase tracking-wider text-[11px]">
              3. Classroom Batch &amp; Live ERP Fee Allocation
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
              <div>
                <Label className="text-[11px] font-semibold">Center Branch *</Label>
                <Select value={branch} onValueChange={setBranch} disabled={Boolean(defaultBranchId && defaultBranchId !== 'all')}>
                  <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BRANCH_OPTIONS.map((b) => (
                      <SelectItem key={b.id} value={b.name}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Class *</Label>
                <Select value={classApplied} onValueChange={setClassApplied}>
                  <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CLASS_OPTIONS.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Stream</Label>
                <Select value={stream || '__none__'} onValueChange={(v) => setStream(v === '__none__' ? '' : v)}>
                  <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">General / Foundation</SelectItem>
                    {STREAM_OPTIONS.filter(Boolean).map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Delivery Mode</Label>
                <Select value={mode} onValueChange={(v) => setMode(v as 'Offline' | 'Hybrid')}>
                  <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Offline">Offline Classroom</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {canSyncToLiveErp && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div>
                  <Label className="text-[11px] font-semibold">ERP Fee Class</Label>
                  <Select
                    value={erpClassId}
                    onValueChange={(v) => {
                      setErpClassId(v);
                      setErpBatchId('__auto__');
                    }}
                  >
                    <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__auto__">Auto-Match / Create ({classApplied})</SelectItem>
                      {branchClasses.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name} ({c.code})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-[11px] font-semibold">ERP Batch</Label>
                  <Select value={erpBatchId} onValueChange={handleBatchPick} disabled={erpClassId === '__auto__'}>
                    <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="__auto__">Auto-Match / Create Batch</SelectItem>
                      {classBatches.map((b) => (
                        <SelectItem key={b.id} value={b.id}>{b.name} (₹{b.monthlyFee}/mo)</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <div>
                <Label className="text-[11px] font-semibold">Fee Structure</Label>
                <Select value={feeType} onValueChange={(v) => setFeeType(v as any)}>
                  <SelectTrigger className="h-8 text-xs mt-1 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly Tuition</SelectItem>
                    <SelectItem value="yearly_package">Yearly Package (Paid)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-[11px] font-semibold">
                  {feeType === 'monthly' ? 'Monthly Base Fee (₹)' : 'Total Yearly Fee (₹)'}
                </Label>
                <Input type="number" min={0} value={baseFee} onChange={(e) => setBaseFee(e.target.value)} className="h-8 text-xs mt-1 bg-white font-bold" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Discount (₹)</Label>
                <Input type="number" min={0} value={scholarshipDiscount} onChange={(e) => setScholarshipDiscount(e.target.value)} className="h-8 text-xs mt-1 bg-white" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Upfront Paid Now (₹)</Label>
                <div className="flex gap-1 mt-1">
                  <Input type="number" min={0} value={upfrontPaidAmount} onChange={(e) => setUpfrontPaidAmount(e.target.value)} className="h-8 text-xs bg-white font-bold" />
                  <Select value={paymentMode} onValueChange={(v) => setPaymentMode(v as PaymentMode)}>
                    <SelectTrigger className="h-8 text-[11px] w-20 bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cash">Cash</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="online">Online</SelectItem>
                      <SelectItem value="card">Card</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <div>
                <Label className="text-[11px] font-semibold">Custom Batch Label (if Auto)</Label>
                <Input value={assignedBatchLabel} onChange={(e) => setAssignedBatchLabel(e.target.value)} placeholder="e.g. Morning Alpha Batch" className="h-8 text-xs mt-1 bg-white" />
              </div>
              <div>
                <Label className="text-[11px] font-semibold">Admin Remarks</Label>
                <Input value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Walk-in desk registration" className="h-8 text-xs mt-1 bg-white" />
              </div>
            </div>

            {canSyncToLiveErp && (
              <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
                <Checkbox checked={createPortalAccount} onCheckedChange={(c) => setCreatePortalAccount(Boolean(c))} />
                <span className="text-[11.5px] font-medium text-slate-700">
                  Create / link Student Portal login account if email is provided (/student/dashboard)
                </span>
              </label>
            )}
          </div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="text-xs">
              Cancel
            </Button>
            <Button type="submit" disabled={submitting} className="bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold cursor-pointer">
              {submitting && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {canSyncToLiveErp ? 'Save Admission & Push to Live ERP' : 'Save Manual Admission'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
