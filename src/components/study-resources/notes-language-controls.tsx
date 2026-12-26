'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { StudyResourceBreadcrumb } from '@/components/study-resources/study-resource-breadcrumb';
import { cn } from '@/lib/utils';

export type NotesLanguage = 'english' | 'hindi';

export const NOTES_LANGUAGE_STORAGE_KEY = 'idl_notes_language';

export function readStoredNotesLanguage(): NotesLanguage | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(NOTES_LANGUAGE_STORAGE_KEY)?.toLowerCase();
    return raw === 'english' || raw === 'hindi' ? raw : null;
  } catch {
    return null;
  }
}

export function writeStoredNotesLanguage(lang: NotesLanguage): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(NOTES_LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

const LANGUAGE_OPTIONS: readonly {
  value: NotesLanguage;
  label: string;
  helper: string;
  isHindi?: boolean;
}[] = [
  {
    value: 'english',
    label: 'English',
    helper: 'English medium notes',
  },
  {
    value: 'hindi',
    label: 'हिन्दी',
    helper: 'हिंदी माध्यम नोट्स',
    isHindi: true,
  },
];

/**
 * First-step language selection screen displayed when opening /resources/notes
 * without a previously selected language.
 */
export function NotesLanguageGate({
  selectedLanguage,
  onSelectLanguage,
  breadcrumbLabel = 'Notes',
  title = 'Choose Your Notes Language',
  subtitle = 'Select your preferred medium to browse CBSE Notes for Classes 9 to 12.',
  groupAriaLabel = 'Select Notes language',
}: {
  selectedLanguage?: NotesLanguage | null;
  onSelectLanguage: (lang: NotesLanguage) => void;
  breadcrumbLabel?: string;
  title?: string;
  subtitle?: string;
  groupAriaLabel?: string;
}) {
  return (
    <div className="notes-editorial-scope min-h-[calc(100vh-140px)] bg-[#F5F7FB] dark:bg-slate-950 text-[#273244] dark:text-slate-200 pt-3 pb-16 sm:pt-6 sm:pb-20 overflow-x-clip">
      <div className="max-w-[820px] mx-auto sm:px-4">
        <StudyResourceBreadcrumb
          items={[{ label: 'Home', href: '/' }, { label: breadcrumbLabel }]}
          className="px-4 sm:px-0.5 mb-3 text-[#475E82]"
          lastItemClassName="font-[600] text-[#0B224D] dark:text-white"
        />

        <div className="bg-white dark:bg-slate-900 sm:rounded-[10px] border-y border-x-0 sm:border border-[#E5ECF6] dark:border-slate-800 px-5 sm:px-10 py-10 sm:py-14">
          <div className="max-w-[460px] mx-auto text-center">
            <div className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#F0F5FB] dark:bg-slate-800 border border-[#DCE6F5] dark:border-slate-700 text-[#155EEF] dark:text-blue-400 mb-4">
              <Globe className="w-5 h-5" aria-hidden="true" />
            </div>

            <h1 className="text-[22px] sm:text-[26px] font-[700] text-[#0B224D] dark:text-white leading-[1.3] tracking-[-0.01em]">
              {title}
            </h1>
            <p className="mt-2 text-[14px] sm:text-[15px] font-[500] text-[#475E82] dark:text-slate-400 leading-[1.55]">
              {subtitle}
            </p>

            <div
              role="group"
              aria-label={groupAriaLabel}
              className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {LANGUAGE_OPTIONS.map((option) => {
                const isSelected = selectedLanguage === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectLanguage(option.value)}
                    className={cn(
                      'group relative w-full rounded-[10px] border px-5 py-4 text-left transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/40 focus-visible:ring-offset-2',
                      isSelected
                        ? 'bg-[#0B224D] border-[#0B224D] text-white shadow-[0_6px_18px_-8px_rgba(11,34,77,0.45)]'
                        : 'bg-[#F7F9FC] dark:bg-slate-800/70 border-[#DCE6F5] dark:border-slate-700 text-[#0B224D] dark:text-white hover:bg-[#EFF5FF] hover:border-[#93B4E8] dark:hover:bg-slate-800'
                    )}
                  >
                    <div className="min-w-0">
                      <div
                        className={cn(
                          'text-[17px] font-[700] leading-[1.3]',
                          option.isHindi && 'font-hindi',
                          isSelected ? 'text-white' : 'text-[#0B224D] dark:text-white'
                        )}
                      >
                        {option.label}
                      </div>
                      <div
                        className={cn(
                          'mt-0.5 text-[12.5px] font-[500] leading-[1.35]',
                          option.isHindi && 'font-hindi',
                          isSelected ? 'text-[#C5D5EE]' : 'text-[#64748B] dark:text-slate-400'
                        )}
                      >
                        {option.helper}
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-6 h-6 rounded-full flex items-center justify-center shrink-0 border transition-colors',
                        isSelected
                          ? 'bg-white border-white text-[#0B224D]'
                          : 'bg-white dark:bg-slate-900 border-[#CBD8EB] dark:border-slate-600 text-transparent group-hover:border-[#155EEF]'
                      )}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Unobtrusive breadcrumb-bar control allowing students to switch Notes language
 * at any step while keeping their current class, subject, and chapter intact.
 */
export function NotesChangeLanguageButton({
  language,
  onChange,
  menuAriaLabel = 'Choose Notes language',
}: {
  language: NotesLanguage;
  onChange: (lang: NotesLanguage) => void;
  menuAriaLabel?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeLabel = language === 'hindi' ? 'हिन्दी' : 'English';

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Change Language (current: ${activeLabel})`}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 h-[28px] px-2.5 rounded-full bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-700 text-[11.5px] sm:text-[12px] font-[500] leading-none text-[#1E355E] dark:text-slate-200 hover:border-[#93B4E8] hover:text-[#155EEF] transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/35"
      >
        <Globe className="w-3 h-3 text-[#475E82] shrink-0" aria-hidden="true" />
        <span className="hidden min-[400px]:inline">Change Language:</span>
        <span className={cn('font-[600] text-[#0B224D] dark:text-white', language === 'hindi' && 'font-hindi')}>
          {activeLabel}
        </span>
        <ChevronDown
          className={cn(
            'w-3 h-3 text-[#64748B] shrink-0 transition-transform duration-150',
            open && 'rotate-180'
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={menuAriaLabel}
          className="absolute right-0 top-full mt-1.5 z-50 min-w-[144px] rounded-[9px] border border-[#DCE6F5] dark:border-slate-700 bg-white dark:bg-slate-900 shadow-[0_8px_24px_-6px_rgba(11,34,77,0.16)] p-1"
        >
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = option.value === language;
            return (
              <button
                key={option.value}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => {
                  setOpen(false);
                  if (option.value !== language) {
                    onChange(option.value);
                  }
                }}
                className={cn(
                  'w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-[6px] text-[13px] leading-none transition-colors cursor-pointer',
                  option.isHindi && 'font-hindi',
                  isSelected
                    ? 'bg-[#EFF5FF] dark:bg-slate-800 text-[#0B224D] dark:text-white font-[600]'
                    : 'text-[#334155] dark:text-slate-300 font-[500] hover:bg-[#F5F8FC] dark:hover:bg-slate-800/70'
                )}
              >
                <span>{option.label}</span>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#155EEF] shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/**
 * Subtle informational note shown only when Hindi is selected on a view
 * whose prose/PDF content is currently only available in English.
 */
export function NotesHindiFallbackNotice({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <p
      role="status"
      className={cn(
        'text-[12.5px] font-[500] text-[#475E82] dark:text-slate-300 bg-[#F4F8FF] dark:bg-slate-800/70 border border-[#DCE6F5] dark:border-slate-700 rounded-[6px] px-3 py-2 leading-[1.45]',
        className
      )}
    >
      {message}
    </p>
  );
}
