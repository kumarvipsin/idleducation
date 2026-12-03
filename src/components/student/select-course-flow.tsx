'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Atom,
  Backpack,
  BookOpen,
  Check,
  ChevronRight,
  FlaskConical,
  Globe,
  Loader2,
  Microscope,
  TrendingUp,
  X,
} from 'lucide-react';
import {
  getRegistrationCourseCatalog,
  saveOwnCourseSelection,
  type RegistrationCourseOption,
} from '@/app/actions/course-selection';
import { useAuth, type UserProfile } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';

export interface StudentCourseSelection {
  studentClass: string;
  selectedCourse: string;
  selectedStream?: string;
}

const STREAM_OPTIONS = [
  {
    id: 'Science',
    label: 'Science',
    icon: FlaskConical,
    badgeBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    id: 'Commerce',
    label: 'Commerce',
    icon: TrendingUp,
    badgeBg: 'bg-amber-50 text-amber-600',
  },
  {
    id: 'Arts (Humanities)',
    label: 'Arts (Humanities)',
    icon: Globe,
    badgeBg: 'bg-sky-50 text-sky-600',
  },
] as const;

const FALLBACK_CATALOG: RegistrationCourseOption[] = [
  { id: 'iit-jee', label: 'IIT-JEE', classValue: 'IIT-JEE', subtitle: 'Main & Advanced', group: 'featured_exam', order: 1 },
  { id: 'neet', label: 'NEET', classValue: 'NEET', subtitle: 'Medical Entrance', group: 'featured_exam', order: 2 },
  { id: 'class-9', label: 'Class 9', classValue: 'Class 9', group: 'primary_class', order: 9 },
  { id: 'class-10', label: 'Class 10', classValue: 'Class 10', group: 'primary_class', order: 10 },
  { id: 'class-11', label: 'Class 11', classValue: 'Class 11', group: 'primary_class', requiresStream: true, order: 11 },
  { id: 'class-12', label: 'Class 12', classValue: 'Class 12', group: 'primary_class', requiresStream: true, order: 12 },
];

const CLASS_BADGE_COLORS = [
  'bg-amber-50 text-amber-600',
  'bg-indigo-50 text-indigo-600',
  'bg-emerald-50 text-emerald-600',
  'bg-rose-50 text-rose-600',
] as const;

export function formatStudentCourseLabel(
  profile?: Partial<Pick<UserProfile, 'studentClass' | 'selectedCourse' | 'selectedStream'>> | null
): string {
  if (!profile) return '';
  const cls = String(profile.studentClass || '').trim();
  const stream = String(profile.selectedStream || '').trim();
  const course = String(profile.selectedCourse || '').trim();
  if (cls && stream) {
    return `${cls} • ${stream}`;
  }
  return course || cls;
}

function getOptionIcon(option: RegistrationCourseOption, index: number) {
  const key = option.label.toLowerCase();
  if (key.includes('jee')) {
    return { Icon: Atom, badgeBg: 'bg-sky-50 text-sky-600' };
  }
  if (key.includes('neet')) {
    return { Icon: Microscope, badgeBg: 'bg-teal-50 text-teal-600' };
  }
  if (key.includes('class')) {
    return {
      Icon: Backpack,
      badgeBg: CLASS_BADGE_COLORS[index % CLASS_BADGE_COLORS.length],
    };
  }
  return { Icon: BookOpen, badgeBg: 'bg-slate-100 text-slate-600' };
}

function normalizeSelectedMatch(
  option: RegistrationCourseOption,
  current?: StudentCourseSelection | null
): boolean {
  if (!current) return false;
  const optionKey = option.classValue.trim().toLowerCase();
  const classKey = (current.studentClass || '').trim().toLowerCase();
  const courseKey = (current.selectedCourse || '').trim().toLowerCase();
  return optionKey === classKey || optionKey === courseKey;
}

export interface SelectCourseFlowProps {
  initialSelection?: StudentCourseSelection | null;
  onSelectCourse: (selection: StudentCourseSelection) => Promise<void> | void;
  onBack?: () => void;
  onClose?: () => void;
  headerTitle?: string;
  headerSubtitle?: string;
  compact?: boolean;
  isSaving?: boolean;
  reserveCloseSpace?: boolean;
  className?: string;
}

/**
 * Shared IDL Education mobile-app-style course, class, and stream selector.
 */
export function SelectCourseFlow({
  initialSelection,
  onSelectCourse,
  onBack,
  onClose,
  headerTitle = 'Select Course',
  headerSubtitle,
  compact = false,
  isSaving = false,
  reserveCloseSpace = false,
  className,
}: SelectCourseFlowProps) {
  const [catalog, setCatalog] = useState<RegistrationCourseOption[]>(FALLBACK_CATALOG);
  const [streamClassTarget, setStreamClassTarget] = useState<string | null>(null);
  const [selected, setSelected] = useState<StudentCourseSelection | null>(
    initialSelection?.studentClass || initialSelection?.selectedCourse ? initialSelection : null
  );

  useEffect(() => {
    setSelected(
      initialSelection?.studentClass || initialSelection?.selectedCourse ? initialSelection : null
    );
  }, [initialSelection?.studentClass, initialSelection?.selectedCourse, initialSelection?.selectedStream]);

  useEffect(() => {
    let active = true;
    getRegistrationCourseCatalog()
      .then((res) => {
        if (active && res.success && Array.isArray(res.data) && res.data.length > 0) {
          setCatalog(res.data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!streamClassTarget) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setStreamClassTarget(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [streamClassTarget]);

  const featuredExams = useMemo(
    () => catalog.filter((item) => item.group === 'featured_exam'),
    [catalog]
  );

  const primaryClasses = useMemo(
    () => catalog.filter((item) => item.group === 'primary_class'),
    [catalog]
  );

  const commitSelection = async (next: StudentCourseSelection) => {
    setSelected(next);
    await onSelectCourse(next);
  };

  const handleOptionClick = async (option: RegistrationCourseOption) => {
    if (isSaving) return;
    if (option.requiresStream) {
      setStreamClassTarget(option.classValue);
      return;
    }
    await commitSelection({
      studentClass: option.classValue,
      selectedCourse: option.label,
      selectedStream: '',
    });
  };

  const handleStreamSelect = async (streamLabel: string) => {
    if (!streamClassTarget || isSaving) return;
    const targetClass = streamClassTarget;
    setStreamClassTarget(null);
    await commitSelection({
      studentClass: targetClass,
      selectedCourse: `${targetClass} - ${streamLabel}`,
      selectedStream: streamLabel,
    });
  };

  return (
    <div
      className={cn(
        'relative w-full bg-white text-[#0B1B43] flex flex-col antialiased',
        streamClassTarget && 'min-h-[340px]',
        className
      )}
    >
      {/* Header matching mobile app "← Select Course" */}
      <div
        className={cn(
          'flex items-center justify-between gap-3 border-b border-[#E8EDF3] shrink-0',
          compact ? 'px-4 py-3' : 'px-5 py-3.5 sm:px-6',
          reserveCloseSpace && !onClose && 'pr-12 sm:pr-14'
        )}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {onBack && (
            <button
              type="button"
              disabled={isSaving}
              onClick={onBack}
              aria-label="Back"
              className="p-1.5 -ml-1.5 rounded-lg text-[#0B1B43] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <div className="min-w-0">
            <h2
              className={cn(
                'font-bold tracking-tight text-[#0B1B43] truncate',
                compact ? 'text-[15px]' : 'text-[17px]'
              )}
            >
              {headerTitle}
            </h2>
            {headerSubtitle && (
              <p className="text-[11.5px] font-medium text-[#5B6E8D] truncate mt-0.5">
                {headerSubtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isSaving && <Loader2 className="w-4 h-4 animate-spin text-[#155EEF]" />}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close course selection"
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#0B1B43] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Selection Options: IIT-JEE / NEET + Class 9–12 */}
      <div className={cn('flex-1 flex flex-col justify-center', compact ? 'p-4 space-y-3.5' : 'p-5 sm:p-6 space-y-4')}>
        {/* Top 2-Column Featured Exams (IIT-JEE | NEET) */}
        <div className="grid grid-cols-2 gap-3">
          {featuredExams.map((exam, idx) => {
            const isSelected = normalizeSelectedMatch(exam, selected);
            const { Icon, badgeBg } = getOptionIcon(exam, idx);
            return (
              <button
                key={exam.id}
                type="button"
                disabled={isSaving}
                onClick={() => void handleOptionClick(exam)}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-xl border transition-colors text-left cursor-pointer disabled:opacity-60',
                  compact ? 'px-3 py-2.5' : 'px-3.5 py-3',
                  isSelected
                    ? 'bg-[#EFF6FF] border-[#93C5FD]'
                    : 'bg-white border-[#E8EDF3] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]'
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={cn(
                      'rounded-full flex items-center justify-center shrink-0',
                      compact ? 'w-8 h-8' : 'w-9 h-9',
                      badgeBg
                    )}
                  >
                    <Icon className={compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'} />
                  </span>
                  <span
                    className={cn(
                      'font-semibold truncate',
                      compact ? 'text-[13px]' : 'text-[14px]',
                      isSelected ? 'text-[#155EEF]' : 'text-[#0B1B43]'
                    )}
                  >
                    {exam.label}
                  </span>
                </div>

                {isSelected ? (
                  <span className="w-5 h-5 rounded-full bg-[#155EEF] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Primary School Classes Vertical Grouped Card (Class 9 - Class 12) */}
        <div className="rounded-2xl border border-[#E8EDF3] bg-white overflow-hidden divide-y divide-[#F1F5F9]">
          {primaryClasses.map((cls, index) => {
            const isSelected = normalizeSelectedMatch(cls, selected);
            const { Icon, badgeBg } = getOptionIcon(cls, index);
            const activeStream =
              isSelected && selected?.selectedStream ? selected.selectedStream : null;

            return (
              <button
                key={cls.id}
                type="button"
                disabled={isSaving}
                onClick={() => void handleOptionClick(cls)}
                className={cn(
                  'w-full flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:opacity-60',
                  compact ? 'px-3.5 py-3' : 'px-4 py-3.5',
                  isSelected ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-[#F8FAFC]'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      'rounded-full flex items-center justify-center shrink-0',
                      compact ? 'w-8 h-8' : 'w-9 h-9',
                      badgeBg
                    )}
                  >
                    <Icon className={compact ? 'w-4 h-4' : 'w-[18px] h-[18px]'} />
                  </span>
                  <div className="min-w-0">
                    <span
                      className={cn(
                        'block truncate font-semibold',
                        compact ? 'text-[13.5px]' : 'text-[14.5px]',
                        isSelected ? 'text-[#155EEF]' : 'text-[#0B1B43]'
                      )}
                    >
                      {cls.label}
                    </span>
                    {activeStream && (
                      <span className="block text-[11.5px] font-medium text-[#64748B] truncate mt-0.5">
                        Stream: {activeStream}
                      </span>
                    )}
                  </div>
                </div>

                {isSelected ? (
                  <span className="w-5 h-5 rounded-full bg-[#155EEF] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                ) : (
                  <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Sheet / Modal for Stream Selection (Class 11 & Class 12) */}
      {streamClassTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Select Stream for ${streamClassTarget}`}
          className="absolute inset-0 z-30 flex items-end sm:items-center justify-center bg-slate-950/45 backdrop-blur-[1px]"
          onClick={() => setStreamClassTarget(null)}
        >
          <div
            className="w-full sm:max-w-[380px] bg-white rounded-t-[22px] sm:rounded-2xl border border-[#E8EDF3] p-5 shadow-lg animate-in fade-in slide-in-from-bottom-4 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-slate-200 mx-auto mb-3.5 sm:hidden" />

            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-[16px] font-bold text-[#0B1B43]">Select Stream</h3>
                <p className="text-[12px] font-medium text-[#64748B] mt-0.5">
                  For {streamClassTarget}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setStreamClassTarget(null)}
                aria-label="Close stream selection"
                className="p-1.5 -mr-1.5 -mt-1 rounded-lg text-[#64748B] hover:text-[#0B1B43] hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl border border-[#E8EDF3] bg-white overflow-hidden divide-y divide-[#F1F5F9]">
              {STREAM_OPTIONS.map((stream) => {
                const Icon = stream.icon;
                const isActiveStream =
                  selected?.studentClass === streamClassTarget &&
                  selected?.selectedStream === stream.label;

                return (
                  <button
                    key={stream.id}
                    type="button"
                    disabled={isSaving}
                    onClick={() => void handleStreamSelect(stream.label)}
                    className={cn(
                      'w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors cursor-pointer disabled:opacity-60',
                      isActiveStream ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-[#F8FAFC]'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={cn(
                          'w-9 h-9 rounded-full flex items-center justify-center shrink-0',
                          stream.badgeBg
                        )}
                      >
                        <Icon className="w-[18px] h-[18px]" />
                      </span>
                      <span
                        className={cn(
                          'text-[14.5px] font-semibold truncate',
                          isActiveStream ? 'text-[#155EEF]' : 'text-[#0B1B43]'
                        )}
                      >
                        {stream.label}
                      </span>
                    </div>

                    {isActiveStream ? (
                      <span className="w-5 h-5 rounded-full bg-[#155EEF] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" strokeWidth={3} />
                      </span>
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface SelectCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * Reusable dialog allowing an authenticated student to view/change their saved class & stream.
 */
export function SelectCourseDialog({ open, onOpenChange }: SelectCourseDialogProps) {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const initialSelection = useMemo<StudentCourseSelection | null>(() => {
    if (!user?.studentClass && !user?.selectedCourse) return null;
    return {
      studentClass: user.studentClass || user.selectedCourse || '',
      selectedCourse: user.selectedCourse || user.studentClass || '',
      selectedStream: user.selectedStream || '',
    };
  }, [user?.studentClass, user?.selectedCourse, user?.selectedStream]);

  const handleSave = async (selection: StudentCourseSelection) => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const res = await saveOwnCourseSelection(selection);
      if (res.success && res.user) {
        login(res.user as UserProfile);
        toast({
          title: 'Course Updated',
          description: `Selected: ${formatStudentCourseLabel(selection)}`,
        });
        onOpenChange(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Update Failed',
          description: res.message || 'Unable to save selected course.',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[490px] sm:max-w-[500px] h-[min(460px,calc(100dvh-32px))] sm:h-[460px] p-0 border border-[#E8EDF3] bg-white rounded-[18px] sm:rounded-[20px] overflow-hidden shadow-lg flex flex-col [&>button]:hidden">
        <DialogTitle className="sr-only">Select Course</DialogTitle>
        <SelectCourseFlow
          initialSelection={initialSelection}
          onSelectCourse={handleSave}
          onClose={() => onOpenChange(false)}
          headerSubtitle="Choose your active class or exam"
          isSaving={isSaving}
          className="flex-1"
        />
      </DialogContent>
    </Dialog>
  );
}
