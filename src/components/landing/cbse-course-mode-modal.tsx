'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import {
  formatStreamOptionLabel,
  getClassesForProgram,
  getStreamGroupsForClass,
  getStreamsForClass,
  STUDIO_CENTERS,
  type ProgramKey,
  type StreamOption,
} from '@/components/courses/program-catalog';

type ModalCourseMode = 'Online' | 'Classroom';
type ModalStep = 'branch' | 'class' | 'stream';

interface CbseCourseModeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  programKey?: ProgramKey;
}

interface EditorialOptionRowProps {
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
  dataClassOption?: string;
}

const MODE_OPTIONS: {
  id: ModalCourseMode;
  title: string;
}[] = [
  {
    id: 'Classroom',
    title: 'Classroom',
  },
  {
    id: 'Online',
    title: 'Online',
  },
];

function EditorialOptionRow({
  label,
  active,
  onClick,
  className,
  dataClassOption,
}: EditorialOptionRowProps) {
  return (
    <button
      type="button"
      data-cbse-class-option={dataClassOption}
      onClick={onClick}
      className={cn(
        'group relative w-full min-h-[40px] px-3.5 py-2.5 rounded-lg text-left transition-colors duration-150 cursor-pointer flex items-center outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25',
        active
          ? 'bg-[#EEF3FC] dark:bg-slate-800 text-[#0F172A] dark:text-white font-semibold pl-[18px]'
          : 'bg-[#F6F7FA] dark:bg-slate-800/45 text-[#475569] hover:bg-[#EFF3F9] hover:text-[#0F172A] dark:text-slate-300 dark:hover:bg-slate-800/75 dark:hover:text-white font-medium',
        className
      )}
    >
      {active && (
        <span
          aria-hidden="true"
          className="absolute left-2 top-2 bottom-2 w-[2.5px] rounded-full bg-[#155EEF]"
        />
      )}
      <span className="text-[13px] sm:text-[13.5px] leading-snug tracking-[0.005em] truncate">
        {label}
      </span>
    </button>
  );
}

interface EditorialOptionGridItem {
  key: string;
  label: string;
  active: boolean;
  onClick: () => void;
  dataClassOption?: string;
}

function EditorialOptionGrid({ items }: { items: EditorialOptionGridItem[] }) {
  const isMulti = items.length > 1;
  return (
    <div
      className={cn(
        'grid gap-2.5 pt-0.5',
        isMulti ? 'grid-cols-1 min-[360px]:grid-cols-2' : 'grid-cols-1'
      )}
    >
      {items.map((item) => (
        <EditorialOptionRow
          key={item.key}
          label={item.label}
          dataClassOption={item.dataClassOption}
          active={item.active}
          onClick={item.onClick}
        />
      ))}
    </div>
  );
}

export function CbseCourseModeModal({
  open,
  onOpenChange,
  programKey = 'cbse',
}: CbseCourseModeModalProps) {
  const router = useRouter();
  const [courseMode, setCourseMode] = useState<ModalCourseMode | null>(null);
  const [activeStep, setActiveStep] = useState<ModalStep>('branch');
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [selectedStream, setSelectedStream] = useState<StreamOption | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const prevProgramRef = useRef<ProgramKey>(programKey);

  useEffect(() => {
    if (prevProgramRef.current === programKey) return;
    prevProgramRef.current = programKey;
    setCourseMode(null);
    setSelectedBranch(null);
    setSelectedClass(null);
    setSelectedStream(null);
    setValidationError(null);
    setActiveStep('branch');
  }, [programKey]);

  const programClasses = getClassesForProgram(programKey);
  const availableStreams = selectedClass ? getStreamsForClass(selectedClass, programKey) : [];
  const hasStreamOptions = availableStreams.length > 0;
  const streamGroups = getStreamGroupsForClass(selectedClass || 'All', programKey);
  const programLabel = programKey.toUpperCase();

  const handleDialogOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setValidationError(null);
    }
    onOpenChange(nextOpen);
  };

  const handleModeChange = (mode: ModalCourseMode) => {
    setCourseMode(mode);
    setValidationError(null);
    if (mode === 'Online') {
      if (activeStep === 'branch') {
        setActiveStep('class');
      }
    } else if (!selectedBranch) {
      setActiveStep('branch');
    } else if (activeStep === 'branch') {
      setActiveStep('class');
    }
  };

  const handleBranchSelect = (branchName: string) => {
    setSelectedBranch(branchName);
    setValidationError(null);
    setActiveStep('class');
  };

  const handleClassSelect = (cls: string) => {
    setSelectedClass(cls);
    const nextStreams = getStreamsForClass(cls, programKey);
    if (selectedStream && !nextStreams.includes(selectedStream)) {
      setSelectedStream(null);
    }
    setValidationError(null);
    if (nextStreams.length > 0) {
      setActiveStep('stream');
    }
  };

  const handleBack = () => {
    setValidationError(null);
    if (activeStep === 'stream') {
      setActiveStep('class');
    } else if (activeStep === 'class' && courseMode === 'Classroom') {
      setActiveStep('branch');
    }
  };

  const handleExplore = () => {
    if (!courseMode) {
      setValidationError('Please select Classroom or Online mode.');
      return;
    }

    if (courseMode === 'Online') {
      if (!selectedClass) {
        setActiveStep('class');
        setValidationError('Please select a class to continue.');
        return;
      }
      const params = new URLSearchParams({
        mode: 'Online',
        class: selectedClass,
      });
      if (hasStreamOptions && selectedStream) {
        params.set('stream', selectedStream);
      }
      onOpenChange(false);
      router.push(`/courses/${programKey}?${params.toString()}`);
      return;
    }

    if (!selectedBranch) {
      setActiveStep('branch');
      setValidationError('Please select a Delhi branch.');
      return;
    }

    if (!selectedClass) {
      setActiveStep('class');
      setValidationError('Please select a class.');
      return;
    }

    const params = new URLSearchParams({
      mode: 'Offline',
      state: 'Delhi',
      center: selectedBranch,
      class: selectedClass,
    });
    if (hasStreamOptions && selectedStream) {
      params.set('stream', selectedStream);
    }
    onOpenChange(false);
    router.push(`/courses/${programKey}?${params.toString()}`);
  };

  const canGoBack =
    activeStep === 'stream' || (activeStep === 'class' && courseMode === 'Classroom');

  const steps: { id: ModalStep; num: number; label: string; done: boolean; enabled: boolean }[] =
    courseMode === 'Classroom'
      ? [
          {
            id: 'branch',
            num: 1,
            label: selectedBranch || 'Branch',
            done: Boolean(selectedBranch),
            enabled: true,
          },
          {
            id: 'class',
            num: 2,
            label: selectedClass || 'Class',
            done: Boolean(selectedClass),
            enabled: Boolean(selectedBranch),
          },
          ...(hasStreamOptions
            ? [
                {
                  id: 'stream' as ModalStep,
                  num: 3,
                  label: selectedStream ? formatStreamOptionLabel(selectedStream) : 'Stream',
                  done: Boolean(selectedStream),
                  enabled: Boolean(selectedBranch && selectedClass),
                },
              ]
            : []),
        ]
      : [
          {
            id: 'class',
            num: 1,
            label: selectedClass || 'Class',
            done: Boolean(selectedClass),
            enabled: true,
          },
          ...(hasStreamOptions
            ? [
                {
                  id: 'stream' as ModalStep,
                  num: 2,
                  label: selectedStream ? formatStreamOptionLabel(selectedStream) : 'Stream',
                  done: Boolean(selectedStream),
                  enabled: Boolean(selectedClass),
                },
              ]
            : []),
        ];

  const activeHeading =
    activeStep === 'branch'
      ? 'Select Delhi Branch'
      : activeStep === 'class'
        ? 'Select Your Class'
        : 'Select Stream';

  const footerSummary = !courseMode
    ? 'Select Classroom or Online mode'
    : selectedClass
      ? [
          courseMode,
          courseMode === 'Classroom' && selectedBranch ? selectedBranch : null,
          selectedClass,
          hasStreamOptions && selectedStream ? formatStreamOptionLabel(selectedStream) : null,
        ]
          .filter(Boolean)
          .join('  ·  ')
      : courseMode === 'Online'
        ? 'Online Live Classes'
        : selectedBranch
          ? `Classroom  ·  ${selectedBranch}`
          : 'Classroom Centers';

  return (
    <Dialog open={open} onOpenChange={handleDialogOpenChange}>
      <DialogContent
        hideCloseButton
        overlayClassName="bg-[#1A2B4D]/25 backdrop-blur-[2.5px]"
        className="font-sans w-[calc(100vw-24px)] max-w-[520px] max-h-[88dvh] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E5E9F0] dark:border-slate-800 rounded-2xl shadow-[0_18px_48px_-22px_rgba(26,43,77,0.14)] overflow-hidden flex flex-col"
      >
        <DialogDescription className="sr-only">
          Step-by-step {programLabel} course selector for mode, branch, class, and stream.
        </DialogDescription>

        {/* 1. Editorial Header + Inline Borderless Mode Selector */}
        <div className="shrink-0 bg-white dark:bg-slate-900 mx-5 pt-4 pb-3.5 sm:mx-6 sm:pt-5 sm:pb-4 border-b border-[#EEF1F6] dark:border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between gap-4">
            <div className="inline-flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B8924A]" aria-hidden="true" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#1A2B4D]/65 dark:text-slate-400">
                {programLabel}
              </span>
            </div>

            <DialogClose
              aria-label="Close"
              className="w-7 h-7 -mt-1 -mr-1.5 rounded-full text-slate-400 hover:text-[#1A2B4D] hover:bg-[#FAF8F4] dark:hover:bg-slate-800 dark:hover:text-slate-200 transition-colors duration-150 flex items-center justify-center shrink-0 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#1A2B4D]/20"
            >
              <X className="w-4 h-4 stroke-[1.5]" />
            </DialogClose>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2.5">
            <DialogTitle className="text-[18px] sm:text-[19px] font-bold tracking-[-0.02em] text-[#1A2B4D] dark:text-white leading-tight">
              Select Course Mode
            </DialogTitle>

            <div
              role="radiogroup"
              aria-label="Course mode"
              className="flex items-center gap-4 sm:gap-5 shrink-0"
            >
              {MODE_OPTIONS.map(({ id, title }) => {
                const isSelected = courseMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-cbse-mode-option={id}
                    onClick={() => handleModeChange(id)}
                    className="group inline-flex items-center gap-2 py-0.5 text-left transition-colors duration-150 cursor-pointer bg-transparent outline-none focus-visible:underline"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'w-[15px] h-[15px] rounded-full flex items-center justify-center transition-all duration-150 shrink-0',
                        isSelected
                          ? 'bg-[#1A2B4D] text-white dark:bg-[#B8924A] dark:text-slate-950'
                          : 'border border-[#CBD5E1] dark:border-slate-600 bg-transparent group-hover:border-[#1A2B4D]/60'
                      )}
                    >
                      {isSelected && <Check className="w-2.5 h-2.5 stroke-[2.75]" />}
                    </span>
                    <span
                      className={cn(
                        'text-[13px] sm:text-[13.5px] leading-none transition-colors duration-150',
                        isSelected
                          ? 'font-semibold text-[#1A2B4D] dark:text-white'
                          : 'font-medium text-[#64748B] group-hover:text-[#1A2B4D] dark:text-slate-400'
                      )}
                    >
                      {title}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 3. Editorial Step Content Body (Fixed height to prevent resize jump) */}
        <div className="flex-1 min-h-[186px] sm:min-h-[192px] bg-white dark:bg-slate-900 px-5 pt-4 pb-5 sm:px-6 sm:pt-4 sm:pb-6 overflow-y-auto flex flex-col">
          {!courseMode ? (
            <div
              aria-hidden="true"
              className="flex-1 w-full rounded-xl bg-[#F7F9FC] dark:bg-slate-800/45"
            />
          ) : (
            <div className="space-y-4">
              {/* Editorial Progress Track + Minimal Back Control */}
              <div className="flex items-center justify-between gap-3">
                <div
                  data-cbse-modal-steps="true"
                  className="flex flex-wrap items-center gap-x-2 gap-y-1 min-w-0 flex-1"
                >
                  {steps.map((step, idx) => {
                    const isCurrent = activeStep === step.id;
                    const isDone = step.done && !isCurrent;
                    return (
                      <React.Fragment key={step.id}>
                        {idx > 0 && (
                          <span
                            aria-hidden="true"
                            className="w-3 h-[1px] bg-[#D9DFE9] dark:bg-slate-700 shrink-0"
                          />
                        )}
                        <button
                          type="button"
                          disabled={!step.enabled}
                          onClick={() => {
                            if (!step.enabled) return;
                            setActiveStep(step.id);
                            setValidationError(null);
                          }}
                          className={cn(
                            'inline-flex items-center gap-1.5 py-0.5 text-[11.5px] leading-none tracking-[-0.005em] transition-colors duration-150 min-w-0 max-w-full outline-none focus-visible:underline',
                            isCurrent
                              ? 'text-[#1A2B4D] dark:text-white font-semibold'
                              : isDone
                                ? 'text-[#4B586E] dark:text-slate-300 font-medium hover:text-[#1A2B4D] cursor-pointer'
                                : step.enabled
                                  ? 'text-[#64748B] dark:text-slate-400 font-medium hover:text-[#1A2B4D] cursor-pointer'
                                  : 'text-[#94A3B8] dark:text-slate-600 font-normal cursor-not-allowed'
                          )}
                        >
                          {isCurrent && (
                            <span
                              className="w-1.5 h-1.5 rounded-full bg-[#B8924A] shrink-0"
                              aria-hidden="true"
                            />
                          )}
                          <span className="truncate max-w-[140px] sm:max-w-none">
                            {step.label}
                          </span>
                        </button>
                      </React.Fragment>
                    );
                  })}
                </div>

                {canGoBack ? (
                  <button
                    type="button"
                    onClick={handleBack}
                    className="inline-flex items-center gap-1 text-[11.5px] leading-none font-medium text-[#5A667A] hover:text-[#1A2B4D] dark:text-slate-400 dark:hover:text-white transition-colors duration-150 shrink-0 cursor-pointer outline-none focus-visible:underline"
                  >
                    <ArrowLeft className="w-3 h-3 stroke-[1.75]" aria-hidden="true" />
                    <span>Back</span>
                  </button>
                ) : (
                  <span className="h-[16px] shrink-0" aria-hidden="true" />
                )}
              </div>

              {/* Step Heading + Framed Option Panel */}
              <div className="space-y-2">
                <h3 className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6E7A8D] dark:text-slate-400">
                  {activeHeading}
                </h3>

                {/* STEP: BRANCH (Architectural 2x2 grid) */}
                {activeStep === 'branch' && courseMode === 'Classroom' && (
                  <EditorialOptionGrid
                    items={STUDIO_CENTERS.map((branch) => ({
                      key: branch.id,
                      label: branch.name,
                      active: selectedBranch === branch.name,
                      onClick: () => handleBranchSelect(branch.name),
                    }))}
                  />
                )}

                {/* STEP: CLASS (Uniform 2-column grid) */}
                {activeStep === 'class' && (
                  <EditorialOptionGrid
                    items={programClasses.map((cls) => ({
                      key: cls,
                      label: cls,
                      dataClassOption: cls,
                      active: selectedClass === cls,
                      onClick: () => handleClassSelect(cls),
                    }))}
                  />
                )}

                {/* STEP: STREAM (Uniform 2-column grid) */}
                {activeStep === 'stream' && hasStreamOptions && (
                  <div className="space-y-2.5">
                    {streamGroups.map((group) => (
                      <div key={group.label} className="space-y-1.5">
                        {streamGroups.length > 1 && group.label !== 'CBSE BOARD' && (
                          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
                            {group.label}
                          </p>
                        )}
                        <EditorialOptionGrid
                          items={group.items.map((stream) => {
                            const active = selectedStream === stream;
                            return {
                              key: stream,
                              label: formatStreamOptionLabel(stream),
                              active,
                              onClick: () => {
                                setSelectedStream(active ? null : stream);
                                setValidationError(null);
                              },
                            };
                          })}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. Subtle Neutral Footer (Summary on Left, Text-Led Explore CTA on Right) */}
        <div className="shrink-0 bg-[#F9FAFC] dark:bg-slate-900/95 border-t border-[#EEF1F6] dark:border-slate-800 px-5 py-3.5 sm:px-6 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            {validationError ? (
              <p className="text-[11.5px] font-medium text-rose-700 dark:text-rose-400 truncate">
                {validationError}
              </p>
            ) : (
              <p className="text-[11.5px] font-medium text-[#64748B] dark:text-slate-400 tracking-[0.005em] truncate">
                {footerSummary}
              </p>
            )}
          </div>

          <button
            type="button"
            id="cbse-modal-explore-btn"
            onClick={handleExplore}
            className="group inline-flex items-center gap-1.5 py-1 text-[12.5px] sm:text-[13px] font-semibold tracking-[0.01em] text-[#1A2B4D] dark:text-white transition-colors duration-150 cursor-pointer shrink-0 outline-none focus-visible:underline"
          >
            <span className="border-b border-[#1A2B4D]/25 dark:border-white/40 group-hover:border-[#1A2B4D] dark:group-hover:border-white pb-[2px] transition-colors duration-150">
              Explore Courses
            </span>
            <ArrowRight
              className="w-3.5 h-3.5 stroke-[1.9] text-[#B8924A] group-hover:translate-x-0.5 transition-transform duration-150"
              aria-hidden="true"
            />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
