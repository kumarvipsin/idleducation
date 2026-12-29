'use client';

import React, { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface FeeBreakupSlideDownProps {
  open: boolean;
  onClose: () => void;
  courseFee: number;
  administrativeFee: number;
  infraTechFee: number;
  tuitionFee: number;
  triggerRef?: React.RefObject<HTMLElement | null>;
  autoCloseDelayMs?: number;
  showCourseFeeRow?: boolean;
  showTotalRow?: boolean;
  summaryNote?: string;
}

export function FeeBreakupSlideDown({
  open,
  onClose,
  courseFee,
  administrativeFee,
  infraTechFee,
  tuitionFee,
  triggerRef,
  autoCloseDelayMs = 8000,
  showCourseFeeRow = true,
  showTotalRow = true,
  summaryNote = 'Includes study material, regular tests & academic support.',
}: FeeBreakupSlideDownProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (!open || isHovered) return;
    if (panelRef.current && panelRef.current.offsetParent === null) return;

    const timer = window.setTimeout(() => {
      onClose();
    }, autoCloseDelayMs);

    return () => window.clearTimeout(timer);
  }, [open, isHovered, autoCloseDelayMs, courseFee, onClose]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const panelEl = panelRef.current;
      if (!panelEl || panelEl.offsetParent === null) return;
      const target = event.target as Node | null;
      if (!target) return;
      if (panelEl.contains(target)) return;
      if (triggerRef?.current?.contains(target)) return;
      onClose();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('touchstart', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('touchstart', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose, triggerRef]);

  return (
    <div
      ref={panelRef}
      data-fee-breakup-slidedown="true"
      aria-hidden={!open}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out',
        open
          ? 'grid-rows-[1fr] opacity-100 mt-2.5'
          : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
      )}
    >
      <div className="overflow-hidden min-h-0">
        <div className="rounded-[12px] border border-[#DCE6F3] dark:border-slate-700/80 bg-[#F7FAFE] dark:bg-slate-800/60 overflow-hidden">
          <div className="px-3.5 pt-3 pb-2.5 space-y-2.5">
            <p className="text-[12px] font-bold text-[#071B44] dark:text-white leading-tight">
              What&apos;s included in your fees?
            </p>

            {showCourseFeeRow && (
              <div className="flex items-center justify-between text-[12.5px] font-semibold text-[#071B44] dark:text-slate-100">
                <span>Course fee</span>
                <span className="tabular-nums font-bold">
                  ₹{courseFee.toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div className="pl-2.5 border-l-2 border-[#DCE6F3] dark:border-slate-700 space-y-1.5 text-[12px] text-[#475569] dark:text-slate-300">
              <div className="flex items-center justify-between gap-3">
                <span>Administrative fee</span>
                <span className="tabular-nums shrink-0 font-medium text-[#071B44] dark:text-slate-200">
                  ₹{administrativeFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Infrastructure and technology fee</span>
                <span className="tabular-nums shrink-0 font-medium text-[#071B44] dark:text-slate-200">
                  ₹{infraTechFee.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span>Tuition fees</span>
                <span className="tabular-nums shrink-0 font-medium text-[#071B44] dark:text-slate-200">
                  ₹{tuitionFee.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {summaryNote && (
              <p className="text-[11px] text-[#64748B] dark:text-slate-400 leading-snug pt-0.5">
                {summaryNote}
              </p>
            )}
          </div>

          {showTotalRow && (
            <div className="px-3.5 py-2.5 bg-[#EEF4FF]/65 dark:bg-slate-800 border-t border-[#E6EDF6] dark:border-slate-700 flex items-center justify-between">
              <span className="text-[12.5px] font-bold text-[#071B44] dark:text-white">
                Total Payable
              </span>
              <span className="text-[13.5px] font-extrabold tabular-nums text-[#071B44] dark:text-white">
                ₹{courseFee.toLocaleString('en-IN')}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
