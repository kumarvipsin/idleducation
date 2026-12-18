'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download } from 'lucide-react';
import type { FeeBatch, FeeClass } from '@/types/fee-management';
import { getAdmissionsForErpImportAction } from '@/app/actions/course-checkout';
import { WebsiteAdmissionErpImportDialog } from './website-admission-erp-import-dialog';

interface FeesWebsiteImportTriggerProps {
  classes: FeeClass[];
  batches: FeeBatch[];
}

export function FeesWebsiteImportTrigger({
  classes,
  batches,
}: FeesWebsiteImportTriggerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const loadPendingCount = async () => {
    const res = await getAdmissionsForErpImportAction();
    if (res.success && Array.isArray(res.data)) {
      const unsynced = res.data.filter((item: any) => item.erpSyncStatus !== 'synced').length;
      setPendingCount(unsynced);
    }
  };

  useEffect(() => {
    loadPendingCount();
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold shadow-[0_10px_28px_rgba(11,31,75,0.28)] border border-white/15 cursor-pointer transition-all"
        title="Import self-enrolled website Classroom students into Live Fee ERP"
      >
        <Download className="w-3.5 h-3.5 text-[#FCD34D]" />
        <span>Website Admission Import</span>
        {pendingCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-[#2864E8] text-white text-[10px] font-extrabold tabular-nums">
            {pendingCount}
          </span>
        )}
      </button>

      <WebsiteAdmissionErpImportDialog
        open={open}
        onOpenChange={setOpen}
        classes={classes}
        batches={batches}
        onImported={() => {
          loadPendingCount();
          router.refresh();
        }}
      />
    </>
  );
}
