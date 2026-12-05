'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw, Search, X } from 'lucide-react';
import { SandboxErpShell } from '@/components/sandbox/sandbox-erp-shell';
import {
  CARD_SHELL_STYLE,
  IdCardFaces,
  resolveIdCardRecord,
} from '@/components/sandbox/student-id-card-view';
import { type SandboxIdCardRecord, useSandboxErp } from '@/lib/sandbox-erp-store';

const BLANK_ID_CARD: SandboxIdCardRecord = {
  studentUniqueId: '',
  studentName: '',
  fatherName: '',
  applyFor: '',
  classCourse: '',
  branch: '',
  dob: '',
  joiningDate: '',
  phone: '',
  bloodGroup: '',
  validTill: '',
  photoDataUrl: null,
  generatedAt: '',
};

export default function StudentIdCardStudio() {
  const { state: sandboxState } = useSandboxErp();

  const [idlInput, setIdlInput] = useState<string>('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');
  const [photoAspectRatio, setPhotoAspectRatio] = useState<number | null>(null);
  const searchBoxRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchFocused) return;
    const handlePointerDownOutside = (e: MouseEvent | TouchEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setIsSearchFocused(false);
        searchInputRef.current?.blur();
      }
    };
    document.addEventListener('mousedown', handlePointerDownOutside);
    document.addEventListener('touchstart', handlePointerDownOutside);
    return () => {
      document.removeEventListener('mousedown', handlePointerDownOutside);
      document.removeEventListener('touchstart', handlePointerDownOutside);
    };
  }, [isSearchFocused]);

  const recentSuggestions = useMemo(() => {
    const sorted = [...sandboxState.admissions].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
    const q = idlInput.trim().toUpperCase();
    const list = q
      ? sorted.filter(
          (a) =>
            a.studentUniqueId.toUpperCase().includes(q) ||
            a.studentName.toUpperCase().includes(q)
        )
      : sorted;
    return list.slice(0, 3);
  }, [sandboxState.admissions, idlInput]);

  const matchedCard = useMemo(() => {
    const normalized = idlInput.trim().toUpperCase();
    if (!normalized) return null;

    const adm =
      sandboxState.admissions.find((a) => a.studentUniqueId.toUpperCase() === normalized) || null;
    const saved =
      sandboxState.idCards.find((c) => c.studentUniqueId.toUpperCase() === normalized) || null;

    if (!adm && !saved) return null;
    return resolveIdCardRecord(saved, adm);
  }, [idlInput, sandboxState.admissions, sandboxState.idCards]);

  const cardToDisplay = matchedCard || BLANK_ID_CARD;
  const showSuggestions =
    isSearchFocused &&
    recentSuggestions.length > 0 &&
    (!matchedCard || matchedCard.studentUniqueId.toUpperCase() !== idlInput.trim().toUpperCase());
  const flipLabel = cardSide === 'front' ? 'Flip to Back' : 'Flip to Front';

  const sizeLabel = (
    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 whitespace-nowrap">
      SIZE : 54 × 85.6 MM
    </span>
  );

  const flipIconButton = (
    <button
      type="button"
      onClick={() => setCardSide((s) => (s === 'front' ? 'back' : 'front'))}
      title={flipLabel}
      aria-label={flipLabel}
      className="p-1 bg-transparent border-0 text-slate-500 hover:text-[#2864E8] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
    >
      <RotateCw className="w-4 h-4" />
    </button>
  );

  return (
    <SandboxErpShell state={sandboxState}>
      <div className="w-full max-w-3xl mx-auto">
        {/* Single Unified ID Card Section */}
        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          {/* Centered Pill Search Bar + Recent 3 Admitted Student Suggestions */}
          <div className="flex justify-center pb-4 border-b border-slate-100 dark:border-slate-800/80">
            <div ref={searchBoxRef} className="relative w-full sm:w-[290px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={idlInput}
                onFocus={() => setIsSearchFocused(true)}
                onClick={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape' || e.key === 'Tab') {
                    setIsSearchFocused(false);
                    searchInputRef.current?.blur();
                  }
                }}
                onChange={(e) => {
                  setIdlInput(e.target.value.toUpperCase());
                  setPhotoAspectRatio(null);
                  setIsSearchFocused(true);
                }}
                placeholder="Enter IDL Number (e.g. IDL-2026-001)"
                className="w-full h-9 pl-9 pr-8 rounded-full border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/70 text-[12px] font-mono font-semibold text-[#0B2A6F] dark:text-white placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#2864E8] transition-colors"
              />
              {idlInput && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => {
                    setIdlInput('');
                    setPhotoAspectRatio(null);
                    setIsSearchFocused(false);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                  title="Clear IDL Number"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {showSuggestions && (
                <div className="absolute left-0 right-0 top-full mt-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-lg py-1.5 z-30">
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Recent Admissions
                  </div>
                  {recentSuggestions.map((stu) => (
                    <button
                      key={stu.studentUniqueId}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        setIdlInput(stu.studentUniqueId);
                        setPhotoAspectRatio(null);
                        setIsSearchFocused(false);
                        searchInputRef.current?.blur();
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-blue-50/70 dark:hover:bg-slate-800 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="font-mono text-[11.5px] font-bold text-[#0B2A6F] dark:text-blue-400 shrink-0">
                        {stu.studentUniqueId}
                      </span>
                      <span className="text-[11.5px] text-slate-600 dark:text-slate-300 truncate">
                        {stu.studentName}
                        <span className="text-slate-400 ml-1">({stu.className})</span>
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Left Size Text + Centered Standard ID Card + Right Flip Icon (Same Top Level) */}
          <div className="pt-4 pb-2 grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-start gap-3">
            <div className="flex sm:hidden items-center justify-between w-full">
              {sizeLabel}
              {flipIconButton}
            </div>

            <div className="hidden sm:flex items-center justify-start pt-0.5">
              {sizeLabel}
            </div>

            <div className="flex justify-center">
              <div
                style={{
                  borderRadius: 22,
                  boxShadow:
                    '0 20px 44px -12px rgba(10, 34, 92, 0.28), 0 4px 14px rgba(10, 34, 92, 0.12)',
                }}
              >
                <div style={CARD_SHELL_STYLE}>
                  <IdCardFaces
                    card={cardToDisplay}
                    side={cardSide}
                    portraitAspectRatio={photoAspectRatio}
                    onPhotoLoad={setPhotoAspectRatio}
                  />
                </div>
              </div>
            </div>

            <div className="hidden sm:flex items-center justify-end">
              {flipIconButton}
            </div>
          </div>
        </div>
      </div>
    </SandboxErpShell>
  );
}
