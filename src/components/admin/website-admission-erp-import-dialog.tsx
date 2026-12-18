'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  Search,
  ShieldCheck,
} from 'lucide-react';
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
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  getAdmissionsForErpImportAction,
  syncAdmissionToLiveErpAction,
} from '@/app/actions/course-checkout';
import { normalizeBranchId } from '@/lib/branch-utils';
import type { FeeBatch, FeeClass } from '@/types/fee-management';
import { useToast } from '@/hooks/use-toast';

interface WebsiteAdmissionItem {
  id: string;
  studentId: string;
  studentName: string;
  fatherName: string;
  studentPhone?: string;
  fatherPhone?: string;
  email?: string;
  branch?: string;
  branchId?: string;
  classApplied: string;
  courseTitle?: string;
  status?: string;
  erpSyncStatus?: string;
  erpRollNumber?: string;
  feeAmount?: number;
  balanceDue?: number;
  netCourseFee?: number;
  courseFee?: number;
  paymentPlan?: string;
  assignedBatchLabel?: string;
  createdAt?: string;
}

interface WebsiteAdmissionErpImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  classes: FeeClass[];
  batches: FeeBatch[];
  onImported: () => void;
}

export function WebsiteAdmissionErpImportDialog({
  open,
  onOpenChange,
  classes,
  batches,
  onImported,
}: WebsiteAdmissionErpImportDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<WebsiteAdmissionItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<WebsiteAdmissionItem | null>(null);

  const [classId, setClassId] = useState('__auto__');
  const [batchId, setBatchId] = useState('__auto__');
  const [feeType, setFeeType] = useState<'monthly' | 'yearly_package'>('monthly');
  const [baseFee, setBaseFee] = useState('0');
  const [discount, setDiscount] = useState('0');
  const [creditOnlinePayment, setCreditOnlinePayment] = useState(true);
  const [createPortalAccount, setCreatePortalAccount] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    const res = await getAdmissionsForErpImportAction();
    if (res.success && Array.isArray(res.data)) {
      setItems(res.data as WebsiteAdmissionItem[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (open) {
      fetchItems();
      setSelectedItem(null);
    }
  }, [open, fetchItems]);

  const unSyncedItems = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return items
      .filter((item) => item.erpSyncStatus !== 'synced')
      .filter((item) => {
        if (!q) return true;
        return (
          (item.studentName || '').toLowerCase().includes(q) ||
          (item.studentId || '').toLowerCase().includes(q) ||
          (item.branch || '').toLowerCase().includes(q) ||
          (item.classApplied || '').toLowerCase().includes(q)
        );
      });
  }, [items, searchTerm]);

  const selectedBranchId = useMemo(() => {
    if (!selectedItem) return 'budh-vihar';
    const norm = normalizeBranchId(selectedItem.branchId || selectedItem.branch);
    return norm && norm !== 'all' ? norm : 'budh-vihar';
  }, [selectedItem]);

  const branchClasses = useMemo(
    () => classes.filter((c) => c.branchId === selectedBranchId || c.branchId === 'all'),
    [classes, selectedBranchId]
  );

  const classBatches = useMemo(() => {
    if (classId === '__auto__') return [];
    return batches.filter((b) => b.classId === classId);
  }, [batches, classId]);

  const handleSelectItem = (item: WebsiteAdmissionItem) => {
    setSelectedItem(item);
    setClassId('__auto__');
    setBatchId('__auto__');
    const netTotal = Number(item.netCourseFee ?? item.courseFee ?? 0);
    const hasBalance = Number(item.balanceDue || 0) > 0;
    const isFullPaid = !hasBalance && netTotal > 0 && item.paymentPlan === 'full';
    setFeeType(isFullPaid ? 'yearly_package' : 'monthly');
    setBaseFee(String(isFullPaid ? netTotal : netTotal > 0 ? Math.round(netTotal / 12) : 0));
    setDiscount('0');
    setCreditOnlinePayment(Number(item.feeAmount || 0) > 0);
    setCreatePortalAccount(Boolean(item.email));
  };

  const handleConfirmSync = async () => {
    if (!selectedItem) return;
    setSyncing(true);
    const res = await syncAdmissionToLiveErpAction({
      admissionId: selectedItem.id,
      classId,
      batchId,
      feeType,
      baseFee: Math.max(0, Number(baseFee) || 0),
      scholarshipDiscount: Math.max(0, Number(discount) || 0),
      courseMonths: 12,
      creditOnlinePayment,
      assignedBatchLabel: selectedItem.assignedBatchLabel,
      createPortalAccount,
    });
    setSyncing(false);

    if (!res.success) {
      toast({ variant: 'destructive', title: 'ERP Import Failed', description: res.message });
      return;
    }

    toast({ title: 'Student Imported to Fee ERP', description: res.message });
    setSelectedItem(null);
    await fetchItems();
    onImported();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[88vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-[#0B1F4B] dark:text-white">
            <Download className="w-4 h-4 text-[#155EEF]" />
            <span>Import Self-Enrolled Website Students into Fee ERP</span>
          </DialogTitle>
          <DialogDescription>
            Pull approved or pending Classroom admissions directly into /admin/fees classes, batches, ledgers &amp; portal accounts.
          </DialogDescription>
        </DialogHeader>

        {!selectedItem ? (
          <div className="space-y-3 flex-1 min-h-0 flex flex-col">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <Input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search student name, ref ID, branch, or class..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <ScrollArea className="h-[360px] pr-2">
              {loading ? (
                <div className="py-16 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin text-[#155EEF]" />
                  <span>Loading website Classroom queue...</span>
                </div>
              ) : unSyncedItems.length === 0 ? (
                <div className="py-16 text-center text-xs text-slate-500">
                  <ShieldCheck className="w-8 h-8 mx-auto text-emerald-500 mb-2" />
                  <p className="font-semibold text-slate-700">All approved Classroom admissions are already synced to ERP!</p>
                  <p className="mt-0.5">New website self-enrollments will appear here automatically.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {unSyncedItems.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-200 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-[#155EEF]/40 transition-colors bg-white dark:bg-slate-900"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[11px] font-bold text-[#155EEF]">
                            {item.studentId}
                          </span>
                          <span className="text-xs font-bold text-[#0B1F4B] dark:text-white">
                            {item.studentName}
                          </span>
                          {item.status === 'pending_approval' ? (
                            <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 gap-1">
                              <Clock className="w-2.5 h-2.5" /> Pending Approval
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 gap-1">
                              <CheckCircle2 className="w-2.5 h-2.5" /> Ready for ERP
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-600">
                          {item.branch || 'Delhi'} • {item.classApplied} • Parent: {item.fatherName} ({item.studentPhone || item.fatherPhone})
                        </p>
                        <p className="text-[11px] text-emerald-700 font-semibold">
                          Paid Online: ₹{(item.feeAmount ?? 0).toLocaleString('en-IN')}
                          {item.balanceDue ? ` • Balance Due: ₹${item.balanceDue.toLocaleString('en-IN')}` : ''}
                        </p>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleSelectItem(item)}
                        className="bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-semibold shrink-0 cursor-pointer"
                      >
                        Select &amp; Configure ERP
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        ) : (
          <div className="space-y-4 text-xs py-1">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-between gap-3">
              <div>
                <p className="font-bold text-[#0B1F4B] text-sm">
                  {selectedItem.studentName} ({selectedItem.studentId})
                </p>
                <p className="text-slate-600">
                  {selectedItem.branch} • {selectedItem.classApplied} • Paid ₹{(selectedItem.feeAmount ?? 0).toLocaleString('en-IN')}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedItem(null)}
                className="text-xs cursor-pointer"
              >
                Change Student
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold block mb-1">Assign ERP Class</label>
                <Select
                  value={classId}
                  onValueChange={(v) => {
                    setClassId(v);
                    setBatchId('__auto__');
                  }}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__auto__">
                      Auto-Match / Create ({selectedItem.classApplied.split('—')[0].trim()})
                    </SelectItem>
                    {branchClasses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name} ({c.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-[11px] font-semibold block mb-1">Assign ERP Batch</label>
                <Select
                  value={batchId}
                  disabled={classId === '__auto__'}
                  onValueChange={(v) => {
                    setBatchId(v);
                    const b = batches.find((x) => x.id === v);
                    if (b) {
                      setBaseFee(
                        String(
                          feeType === 'yearly_package'
                            ? b.courseFee || b.monthlyFee * 12
                            : b.monthlyFee || 0
                        )
                      );
                    }
                  }}
                >
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__auto__">Auto-Match / Create Batch</SelectItem>
                    {classBatches.map((b) => (
                      <SelectItem key={b.id} value={b.id}>
                        {b.name} (₹{b.monthlyFee}/mo)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-[11px] font-semibold block mb-1">ERP Fee Structure</label>
                <Select value={feeType} onValueChange={(v) => setFeeType(v as any)}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly Tuition Ledger</SelectItem>
                    <SelectItem value="yearly_package">Yearly Package (Paid Full)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-semibold block mb-1">
                    {feeType === 'monthly' ? 'Monthly Fee ₹' : 'Total Package ₹'}
                  </label>
                  <Input
                    type="number"
                    min={0}
                    value={baseFee}
                    onChange={(e) => setBaseFee(e.target.value)}
                    className="h-9 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-semibold block mb-1">Discount ₹</label>
                  <Input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            </div>

            {Number(selectedItem.feeAmount || 0) > 0 && feeType === 'monthly' && (
              <label className="flex items-center gap-2 cursor-pointer">
                <Checkbox
                  checked={creditOnlinePayment}
                  onCheckedChange={(c) => setCreditOnlinePayment(Boolean(c))}
                />
                <span className="text-xs font-medium text-emerald-700">
                  Auto-credit website online payment (₹{selectedItem.feeAmount?.toLocaleString('en-IN')}) in ledger receipt
                </span>
              </label>
            )}

            <label className="flex items-center gap-2 cursor-pointer">
              <Checkbox
                checked={createPortalAccount}
                onCheckedChange={(c) => setCreatePortalAccount(Boolean(c))}
              />
              <span className="text-xs font-medium text-slate-700">
                Create / link Student Portal account ({selectedItem.email || 'no email'})
              </span>
            </label>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setSelectedItem(null)}
                className="text-xs"
              >
                Back
              </Button>
              <Button
                type="button"
                disabled={syncing}
                onClick={handleConfirmSync}
                className="bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold cursor-pointer"
              >
                {syncing && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                Import Student into Live Fee ERP
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
