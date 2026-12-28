'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
    Check,
    MapPin,
    ChevronDown,
    Phone,
} from 'lucide-react';
import { FeeBreakupSlideDown } from '@/components/courses/fee-breakup-panel';
import { CourseOverviewTabs } from '@/components/courses/course-overview-tabs';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    type AboutSection,
    type CourseDetailData,
    calculateCourseFee,
    calculateFeeBreakdown,
    resolveCourseTitle,
} from '@/components/courses/course-detail-catalog';
import {
    calculateCatalogCourseFee,
    getActiveCatalogBranches,
    resolveCatalogBranch,
    resolveCatalogCourseBySlug,
    type ManagedCourseBranch,
    type ManagedCourseDetail,
} from '@/lib/course-offerings-config';
import { useCourseOfferingsCatalog } from '@/hooks/use-course-offerings';

export { calculateCourseFee };

// ── Illustrations matching user reference screenshot ───────────────────
function ConceptBuildingIllustration() {
    return (
        <svg width="112" height="96" viewBox="0 0 112 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-[110px]">
            {/* Back light blue card */}
            <rect x="42" y="28" width="58" height="38" rx="6" fill="#93C5FD" fillOpacity="0.75" />
            {/* Middle teal card */}
            <rect x="32" y="18" width="58" height="38" rx="6" fill="#0D9488" />
            <rect x="38" y="24" width="20" height="4" rx="2" fill="white" fillOpacity="0.8" />
            {/* Front royal blue card */}
            <rect x="14" y="6" width="58" height="38" rx="6" fill="#2563EB" />
            <circle cx="23" cy="15" r="3.5" fill="#FCD34D" />
            <rect x="32" y="13" width="28" height="5" rx="2.5" fill="white" />
            {/* Green connection flow lines and arrow heads */}
            <path d="M14 26H5V58H30" stroke="#10B981" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M27 55L31 58L27 61" stroke="#10B981" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 42H30" stroke="#10B981" strokeWidth="1.75" strokeLinecap="round" />
            <path d="M27 39L31 42L27 45" stroke="#10B981" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

function SmartStudyMaterialIllustration() {
    return (
        <svg width="124" height="96" viewBox="0 0 124 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-[120px]">
            {/* Blue device outer body */}
            <rect x="8" y="20" width="108" height="66" rx="14" fill="#3B82F6" />
            <rect x="12" y="24" width="100" height="58" rx="10" fill="white" />
            {/* Quizzes card (Blue) */}
            <rect x="18" y="30" width="42" height="46" rx="6" fill="#2563EB" />
            <text x="39" y="41" fill="white" fontSize="7.5" fontWeight="bold" textAnchor="middle" fontFamily="system-ui, sans-serif">Quizzes</text>
            <rect x="25" y="47" width="8" height="8" rx="2" fill="white" fillOpacity="0.9" />
            <rect x="37" y="47" width="8" height="8" rx="2" fill="white" fillOpacity="0.9" />
            <rect x="25" y="58" width="8" height="8" rx="2" fill="white" fillOpacity="0.9" />
            <rect x="37" y="58" width="8" height="8" rx="2" fill="white" fillOpacity="0.9" />
            {/* Revision Byte card (Yellow) */}
            <rect x="64" y="30" width="42" height="30" rx="6" fill="#FBBF24" />
            <text x="85" y="41" fill="#78350F" fontSize="7" fontWeight="bold" textAnchor="middle" fontFamily="system-ui, sans-serif">Revision</text>
            <text x="85" y="49" fill="#78350F" fontSize="7" fontWeight="bold" textAnchor="middle" fontFamily="system-ui, sans-serif">Byte</text>
            <rect x="70" y="53" width="30" height="2" rx="1" fill="#78350F" fillOpacity="0.4" />
            {/* Homework card (Emerald) */}
            <rect x="26" y="66" width="64" height="15" rx="5" fill="#10B981" />
            <text x="58" y="77" fill="white" fontSize="7.5" fontWeight="bold" textAnchor="middle" fontFamily="system-ui, sans-serif">Home work</text>
        </svg>
    );
}

function IntelligentTestSystemIllustration() {
    return (
        <svg width="112" height="96" viewBox="0 0 112 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-[110px]">
            {/* Yellow Sparkle at top */}
            <path d="M16 12L17.5 17L22.5 18.5L17.5 20L16 25L14.5 20L9.5 18.5L14.5 17L16 12Z" fill="#F59E0B" />
            {/* Blue device casing */}
            <rect x="14" y="24" width="84" height="54" rx="12" fill="#2563EB" />
            <rect x="18" y="28" width="76" height="46" rx="8" fill="white" />
            {/* Slider / toggle */}
            <rect x="25" y="36" width="30" height="14" rx="7" fill="#E2E8F0" />
            <circle cx="32" cy="43" r="5" fill="#3B82F6" />
            {/* Test progress score circle */}
            <circle cx="70" cy="48" r="14" stroke="#E2E8F0" strokeWidth="3" />
            <circle cx="70" cy="48" r="14" stroke="#10B981" strokeWidth="3" strokeDasharray="60 30" strokeLinecap="round" />
            <text x="70" y="51" fill="#1E293B" fontSize="8" fontWeight="bold" textAnchor="middle" fontFamily="system-ui, sans-serif">95%</text>
            {/* Check lines */}
            <path d="M25 58H45" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </svg>
    );
}

function DoubtResolutionIllustration() {
    return (
        <svg width="112" height="96" viewBox="0 0 112 96" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-[110px]">
            {/* Sparkle */}
            <path d="M96 14L97.5 18L101.5 19.5L97.5 21L96 25L94.5 21L90.5 19.5L94.5 18L96 14Z" fill="#6366F1" />
            {/* Mentor Bubble */}
            <rect x="12" y="18" width="50" height="36" rx="10" fill="#4F46E5" />
            <circle cx="26" cy="33" r="5" fill="#C7D2FE" />
            <rect x="35" y="31" width="18" height="4" rx="2" fill="white" />
            {/* Student Bubble with Checkmark */}
            <rect x="46" y="38" width="52" height="38" rx="10" fill="#10B981" />
            <circle cx="61" cy="54" r="5" fill="#A7F3D0" />
            <path d="M72 54L75 57L83 49" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}

// ── Reusable Course Enrollment Card ──────────────────────────────────────
function CourseEnrollmentCard({
    course,
    branches,
    selectedLanguage,
    setSelectedLanguage,
    selectedStartDate,
    onSelectStartDate,
    startDateError,
    selectedBranch,
    setSelectedBranch,
    currentFee,
    feeBreakdown,
    feeStructureOpen,
    onToggleFeeStructure,
    onCloseFeeStructure,
    isProcessingPayment,
    onEnrollNow,
}: {
    course: ManagedCourseDetail;
    branches: ManagedCourseBranch[];
    selectedLanguage: 'English' | 'Hindi';
    setSelectedLanguage: (lang: 'English' | 'Hindi') => void;
    selectedStartDate: string;
    onSelectStartDate: (date: string) => void;
    startDateError: string | null;
    selectedBranch: string;
    setSelectedBranch: (branch: string) => void;
    currentFee: number;
    feeBreakdown: ReturnType<typeof calculateFeeBreakdown>;
    feeStructureOpen: boolean;
    onToggleFeeStructure: () => void;
    onCloseFeeStructure: () => void;
    isProcessingPayment: boolean;
    onEnrollNow: () => void;
}) {
    const feeTriggerRef = useRef<HTMLButtonElement>(null);
    const hindiEnabled = course.languages?.includes('Hindi');

    return (
        <div
            data-enrollment-panel="true"
            className="w-full bg-white dark:bg-slate-900 rounded-[20px] border border-[#DDE6F3] dark:border-slate-800 p-5 sm:p-6 shadow-[0_20px_44px_-20px_rgba(11,31,75,0.16),0_2px_10px_-3px_rgba(11,31,75,0.04)]"
        >

            {/* Panel Header — Structured Configurator Title with Subtle Blue Marker */}
            <div className="flex items-center gap-2.5 pb-[18px] border-b border-[#EBF0F7] dark:border-slate-800">
                <span
                    aria-hidden="true"
                    data-panel-header-accent="true"
                    className="w-[3px] h-[18px] rounded-full bg-[#155EEF] shrink-0"
                />
                <h3 className="text-[17.5px] sm:text-[18.5px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.025em] leading-[1.28]">
                    Select your course preference
                </h3>
            </div>

            {/* Preference Sections — Consistent Rhythm, Minimal Visual Noise */}
            <div className="space-y-4 pt-[18px]">

                {/* 1. SELECT LANGUAGE — Recessed Segmented Control */}
                <div>
                    <span className="text-[12px] font-semibold text-[#334155] dark:text-slate-200 block mb-2 leading-none">
                        Language
                    </span>
                    <div className="grid grid-cols-2 gap-1 p-1 rounded-[12px] bg-[#F1F5FB] dark:bg-slate-800/75">
                        <button
                            type="button"
                            id="select-lang-english"
                            onClick={() => setSelectedLanguage('English')}
                            className={`h-[40px] px-3 rounded-[9px] text-[12.5px] transition-all duration-150 cursor-pointer flex items-center justify-center ${
                                selectedLanguage === 'English'
                                    ? 'bg-[#EAF2FF] border border-[#B9D2FA] text-[#155EEF] font-semibold shadow-[0_1px_2px_rgba(21,94,239,0.08)] dark:bg-blue-950/70 dark:border-blue-700/60 dark:text-blue-300'
                                    : 'border border-transparent bg-transparent text-[#475569] dark:text-slate-300 font-medium hover:text-[#071B44] hover:bg-white/65 dark:hover:bg-slate-800'
                            }`}
                        >
                            English
                        </button>

                        <button
                            type="button"
                            id="select-lang-hindi"
                            disabled={!hindiEnabled}
                            onClick={() => hindiEnabled && setSelectedLanguage('Hindi')}
                            className={`h-[40px] px-3 rounded-[9px] text-[12.5px] transition-all duration-150 flex items-center justify-center ${
                                !hindiEnabled
                                    ? 'border border-transparent bg-transparent font-medium text-[#94A3B8] dark:text-slate-500 cursor-not-allowed opacity-75'
                                    : selectedLanguage === 'Hindi'
                                        ? 'bg-[#EAF2FF] border border-[#B9D2FA] text-[#155EEF] font-semibold shadow-[0_1px_2px_rgba(21,94,239,0.08)] dark:bg-blue-950/70 dark:border-blue-700/60 dark:text-blue-300 cursor-pointer'
                                        : 'border border-transparent bg-transparent text-[#475569] dark:text-slate-300 font-medium hover:text-[#071B44] hover:bg-white/65 dark:hover:bg-slate-800 cursor-pointer'
                            }`}
                        >
                            Hindi
                        </button>
                    </div>
                </div>

                {/* 2. SELECT START DATE — Refined Selection Tiles */}
                <div>
                    <span className="text-[12px] font-semibold text-[#334155] dark:text-slate-200 block mb-2 leading-none">
                        Start Date
                    </span>
                    <div className="grid grid-cols-2 gap-2.5">
                        {course.startDates.map((date) => (
                            <button
                                key={date}
                                type="button"
                                onClick={() => onSelectStartDate(date)}
                                className={`h-[40px] px-2.5 rounded-[10px] text-[12.5px] transition-all duration-150 cursor-pointer whitespace-nowrap flex items-center justify-center ${
                                    selectedStartDate === date
                                        ? 'bg-[#EAF2FF] border border-[#155EEF]/65 text-[#155EEF] font-semibold shadow-[0_1px_3px_rgba(21,94,239,0.10)] dark:bg-blue-950/70 dark:border-blue-500/70 dark:text-blue-300'
                                        : 'border border-[#E0E8F4] dark:border-slate-700/80 bg-[#F7FAFD] dark:bg-slate-800/50 text-[#334155] dark:text-slate-300 font-medium hover:border-[#B8CBE5] hover:text-[#071B44] hover:bg-[#EFF5FD] dark:hover:bg-slate-800'
                                }`}
                            >
                                {date}
                            </button>
                        ))}
                    </div>
                    {startDateError && (
                        <p className="mt-2 text-[11.5px] font-medium text-rose-600 dark:text-rose-400">
                            {startDateError}
                        </p>
                    )}
                </div>

                {/* 3. PREFERRED BRANCH — Full Interactive Branch Selector Dropdown */}
                <div>
                    <span className="text-[12px] font-semibold text-[#334155] dark:text-slate-200 block mb-2 leading-none">
                        Preferred Branch
                    </span>
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                id="change-branch-link"
                                className="group w-full min-h-[46px] px-3 py-2 rounded-[12px] border border-[#E0E8F4] dark:border-slate-800 bg-[#F7FAFD] hover:bg-[#F1F6FE] hover:border-[#B8CBE5] data-[state=open]:bg-[#EEF4FF] data-[state=open]:border-[#155EEF]/55 dark:bg-slate-800/55 dark:hover:bg-slate-800 flex items-center justify-between gap-2.5 text-left transition-all duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/25"
                            >
                                <span className="flex items-center gap-2.5 min-w-0">
                                    <span className="w-7 h-7 rounded-[9px] bg-[#E6EFFD] dark:bg-blue-950/70 flex items-center justify-center shrink-0">
                                        <MapPin className="w-3.5 h-3.5 text-[#155EEF] dark:text-blue-400 stroke-[2.2]" />
                                    </span>
                                    <span className="text-[13.5px] font-semibold text-[#071B44] dark:text-slate-100 truncate">
                                        {selectedBranch}
                                    </span>
                                </span>
                                <ChevronDown
                                    aria-hidden="true"
                                    className="w-4 h-4 text-[#64748B] group-hover:text-[#155EEF] group-data-[state=open]:text-[#155EEF] group-data-[state=open]:rotate-180 shrink-0 transition-all duration-150"
                                />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                            align="start"
                            sideOffset={6}
                            className="w-[var(--radix-dropdown-menu-trigger-width)] min-w-[220px] bg-white dark:bg-slate-900 border-[#DCE4F0] dark:border-slate-800 p-1.5 shadow-[0_12px_28px_-8px_rgba(11,31,75,0.16)] rounded-xl z-50"
                        >
                            <div className="px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                                Change Learning Branch
                            </div>
                            {branches.map((b) => (
                                <DropdownMenuItem
                                    key={b.id}
                                    onClick={() => setSelectedBranch(b.name)}
                                    className={`flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer text-xs my-0.5 focus:bg-[#EEF4FF] focus:text-[#155EEF] dark:focus:bg-slate-800 dark:focus:text-white ${selectedBranch === b.name
                                        ? 'bg-[#EEF4FF] dark:bg-blue-950/60 text-[#155EEF] dark:text-blue-300 font-semibold'
                                        : 'text-slate-700 dark:text-slate-200 hover:bg-[#F8FAFE] dark:hover:bg-slate-800 font-medium'
                                        }`}
                                >
                                    <span>{b.name}</span>
                                    {selectedBranch === b.name && (
                                        <Check className="w-3.5 h-3.5 text-[#155EEF] dark:text-blue-400 shrink-0 ml-2" />
                                    )}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>

            </div>

            {/* Course Fee Section — Soft Tinted Structured Summary */}
            <div className="mt-5 px-4 py-3.5 rounded-[14px] bg-[#F5F8FE] dark:bg-slate-800/50 border border-[#E8EFF9] dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h4 className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#64748B] dark:text-slate-400 leading-tight whitespace-nowrap">
                            Course Fee
                        </h4>
                        <button
                            ref={feeTriggerRef}
                            type="button"
                            id="view-fee-structure-btn"
                            aria-expanded={feeStructureOpen}
                            onClick={onToggleFeeStructure}
                            className="mt-1.5 text-[12px] font-semibold text-[#155EEF] dark:text-blue-400 hover:text-[#0B1F4B] inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                        >
                            <span className="underline underline-offset-2">View fee breakup</span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-200 ${feeStructureOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                    <div className="text-right shrink-0">
                        <span className="text-[27px] sm:text-[29px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.03em] leading-none whitespace-nowrap tabular-nums">
                            ₹{currentFee.toLocaleString('en-IN')}
                        </span>
                    </div>
                </div>

                <FeeBreakupSlideDown
                    open={feeStructureOpen}
                    onClose={onCloseFeeStructure}
                    courseFee={currentFee}
                    administrativeFee={feeBreakdown.administrativeFee}
                    infraTechFee={feeBreakdown.infraTechFee}
                    tuitionFee={feeBreakdown.tuitionFee}
                    triggerRef={feeTriggerRef}
                />
            </div>

            {/* Enroll Now Button — Strongest Primary CTA */}
            <button
                type="button"
                id="enroll-now-button"
                disabled={isProcessingPayment}
                onClick={onEnrollNow}
                className="mt-4 w-full h-[50px] bg-[#0B1F4B] hover:bg-[#12306E] text-white font-bold rounded-[12px] text-[15px] tracking-[0.01em] shadow-[0_10px_22px_-10px_rgba(11,31,75,0.50),inset_0_1px_0_rgba(255,255,255,0.14)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.985] transition-all duration-150 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
            >
                {isProcessingPayment ? (
                    <>
                        <div className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                        <span>Opening Checkout...</span>
                    </>
                ) : (
                    <span>Enroll Now</span>
                )}
            </button>

            {/* Counseling Area — Non-Wrapping Phone Number & Clean Divider */}
            <div className="mt-4 pt-3.5 border-t border-[#EBF0F7] dark:border-slate-800">
                <a
                    href="tel:+918860040010"
                    className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-[11.5px] sm:text-[12px] font-medium text-[#475569] hover:text-[#155EEF] dark:text-slate-400 dark:hover:text-blue-400 leading-snug text-center transition-colors"
                >
                    <span className="inline-flex items-center gap-1.5">
                        <span className="w-6 h-6 rounded-full bg-[#EEF4FF] dark:bg-blue-950/60 flex items-center justify-center shrink-0">
                            <Phone className="w-3 h-3 text-[#155EEF] dark:text-blue-400 stroke-[2.2]" />
                        </span>
                        <span>Need Admission Counseling?</span>
                    </span>
                    <span className="whitespace-nowrap font-semibold text-[#071B44] dark:text-slate-200">
                        Call +91 8860040010
                    </span>
                </a>
            </div>

        </div>
    );
}

export function CourseDetailClient({ slug }: { slug: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Normalized slug + live backend catalog
    const catalog = useCourseOfferingsCatalog();
    const activeBranches = useMemo(() => getActiveCatalogBranches(catalog), [catalog]);
    const normalizedSlug = (slug || 'class-9').toLowerCase();
    const course = resolveCatalogCourseBySlug(catalog, normalizedSlug);

    // Keep courses in Classroom (Offline Mode) only
    const selectedMode = 'Offline Mode';

    const displayMode = useMemo(() => {
        return selectedMode.replace(/\s*mode\s*/i, '').trim();
    }, [selectedMode]);

    // Dynamically calculate course fee and itemized structure breakdown
    const currentFee = calculateCatalogCourseFee(catalog, course.slug, selectedMode);
    const feeBreakdown = calculateFeeBreakdown(currentFee);
    const [feeStructureOpen, setFeeStructureOpen] = useState(false);

    // Branch selection (defaults to search param or first branch Budh Vihar)
    const [selectedBranch, setSelectedBranch] = useState<string>(() => {
        return resolveCatalogBranch(catalog, searchParams.get('center')).name;
    });

    // Preferences
    const [selectedLanguage, setSelectedLanguage] = useState<'English' | 'Hindi'>('English');
    const [selectedStartDate, setSelectedStartDate] = useState<string>('');
    const [startDateError, setStartDateError] = useState<string | null>(null);
    const [isNavigatingToCheckout, setIsNavigatingToCheckout] = useState(false);

    // Unified compact course title based on class, stream & selected session
    const courseTitle = useMemo(() => {
        return resolveCourseTitle(
            course,
            normalizedSlug,
            searchParams.get('stream'),
            searchParams.get('session')
        );
    }, [course, normalizedSlug, searchParams]);

    const courseTitleSegments = useMemo(() => {
        return courseTitle.split('|').map(s => s.trim());
    }, [courseTitle]);

    // Structured hero heading, meta, and selection badge matching flagship classroom layout
    const heroHeader = useMemo(() => {
        const rawSession = (searchParams.get('session') || courseTitleSegments[2] || '2027–28').trim();
        const isClass11 = normalizedSlug.startsWith('class-11');
        const isClass12Pass = normalizedSlug.includes('12-pass');
        const isClass12 = normalizedSlug.startsWith('class-12') && !isClass12Pass;
        const classMeta = isClass11
            ? 'Class 11'
            : isClass12Pass
                ? 'Class 12 PASS'
                : isClass12
                    ? 'Class 12'
                    : courseTitleSegments[0] || '';
        const targetYear = isClass11 ? '2029' : '2028';
        const batchName = isClass11 ? 'NURTURE' : isClass12Pass ? 'DROPPER' : 'ENTHUSE';
        const durationMeta =
            isClass11 && normalizedSlug.includes('jee') ? '2 Years' : course.durationLabel;

        if (normalizedSlug.includes('jee')) {
            return {
                title: `JEE (Main + Advanced) : TARGET ${targetYear}`,
                metaItems: [classMeta, durationMeta, rawSession].filter(Boolean),
                selections: '1000+ IIT Selections',
            };
        }
        if (normalizedSlug.includes('neet')) {
            const neetBatch = isClass12Pass ? 'ACHIEVER' : batchName;
            return {
                title: `NEET (UG) ${neetBatch} : TARGET ${targetYear}`,
                metaItems: [classMeta, durationMeta, rawSession].filter(Boolean),
                selections: '1000+ Medical Selections',
            };
        }
        return {
            title: courseTitleSegments.slice(0, 2).join(' — ').toUpperCase(),
            metaItems: [classMeta, course.durationLabel, rawSession].filter(Boolean),
            selections: '1000+ Selections',
        };
    }, [course.durationLabel, courseTitleSegments, normalizedSlug, searchParams]);


    // Format subjects cleanly with interpuncts ' · '
    const formattedSubjects = useMemo(() => {
        if (!course.subjects) return '';
        if (course.subjects.includes(' · ')) return course.subjects;
        return course.subjects
            .split(',')
            .map(s => s.trim())
            .join(' · ');
    }, [course.subjects]);

    // Reset start date on course slug change (no default date pre-selected)
    useEffect(() => {
        setSelectedStartDate('');
        setStartDateError(null);
    }, [course.slug]);

    const handleSelectStartDate = useCallback((date: string) => {
        setSelectedStartDate((prev) => (prev === date ? '' : date));
        setStartDateError(null);
    }, []);

    // Handle "Enroll Now" click -> open dedicated stepped checkout & profile page
    const handleEnrollNow = () => {
        if (course.startDates.length > 0 && !selectedStartDate) {
            setStartDateError('Please select a start date.');
            return;
        }
        setIsNavigatingToCheckout(true);
        const params = new URLSearchParams({
            mode: displayMode,
            center: selectedBranch,
            date: selectedStartDate,
            lang: selectedLanguage,
        });
        const streamParam = searchParams.get('stream');
        const sessionParam = searchParams.get('session');
        if (streamParam) params.set('stream', streamParam);
        if (sessionParam) params.set('session', sessionParam);
        router.push(`/courses/${normalizedSlug}/enroll?${params.toString()}`);
    };

    // Helper for rendering section illustrations
    const renderIllustration = (type: AboutSection['illustrationType']) => {
        switch (type) {
            case 'concept':
                return <ConceptBuildingIllustration />;
            case 'material':
                return <SmartStudyMaterialIllustration />;
            case 'test':
                return <IntelligentTestSystemIllustration />;
            case 'doubt':
                return <DoubtResolutionIllustration />;
            default:
                return <ConceptBuildingIllustration />;
        }
    };

    const handleCloseFeeStructure = useCallback(() => {
        setFeeStructureOpen(false);
    }, []);

    const handleToggleFeeStructure = useCallback(() => {
        setFeeStructureOpen((prev) => !prev);
    }, []);

    const enrollmentCardProps = {
        course,
        branches: activeBranches,
        selectedLanguage,
        setSelectedLanguage,
        selectedStartDate,
        onSelectStartDate: handleSelectStartDate,
        startDateError,
        selectedBranch,
        setSelectedBranch,
        currentFee,
        feeBreakdown,
        feeStructureOpen,
        onToggleFeeStructure: handleToggleFeeStructure,
        onCloseFeeStructure: handleCloseFeeStructure,
        isProcessingPayment: isNavigatingToCheckout,
        onEnrollNow: handleEnrollNow,
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100 selection:bg-blue-100 selection:text-blue-900">
            <div className="relative w-full pb-16 sm:pb-24">
                {/* Full-bleed cool sapphire-ice hero band on desktop (matches IDL navy & royal-blue identity) */}
                <div
                    aria-hidden="true"
                    data-course-hero-band="true"
                    className="hidden lg:block absolute inset-x-0 top-0 h-[312px] bg-[linear-gradient(120deg,#E8F1FF_0%,#F2F7FE_52%,#E3EEFC_100%)] dark:bg-[linear-gradient(120deg,#0A162D_0%,#0E1D39_52%,#112242_100%)] border-b border-[#D6E3F4] dark:border-slate-800 pointer-events-none overflow-hidden"
                >
                    <div className="absolute inset-0 bg-[radial-gradient(circle,_rgba(21,94,239,0.12)_1px,_transparent_1px)] [background-size:24px_24px] opacity-[0.4]" />
                    <div
                        className="absolute -top-20 right-[12%] w-[440px] h-[300px] rounded-full"
                        style={{
                            background:
                                'radial-gradient(circle, rgba(255,255,255,0.68) 0%, rgba(255,255,255,0) 70%)',
                        }}
                    />
                </div>

                <div className="relative z-10 max-w-[1200px] mx-auto px-5 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-12 xl:gap-14 items-start">

                        {/* ── LEFT COLUMN: Top Hero Band + Unified Seamless White Background Below ── */}
                        <div className="lg:col-span-7 xl:col-span-8 min-w-0">

                            {/* 1. Course Overview Hero Header */}
                            <header className="-mx-5 px-5 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 py-7 sm:py-8 lg:py-0 lg:h-[312px] bg-[linear-gradient(120deg,#E8F1FF_0%,#F2F7FE_52%,#E3EEFC_100%)] dark:bg-[linear-gradient(120deg,#0A162D_0%,#0E1D39_52%,#112242_100%)] lg:bg-none dark:lg:bg-none border-b border-[#D6E3F4] dark:border-slate-800 lg:border-b-0 flex flex-col justify-center">
                                <h1 className="text-[22px] sm:text-[26px] lg:text-[29px] font-extrabold text-[#071B44] dark:text-white tracking-[-0.02em] leading-[1.2] max-w-[620px]">
                                    {heroHeader.title}
                                </h1>

                                <div className="mt-3 flex items-center flex-wrap gap-x-3 gap-y-1 text-[13.5px] sm:text-[14.5px] font-medium text-[#475569] dark:text-slate-300 tracking-[0.005em]">
                                    {heroHeader.metaItems.map((item, idx) => (
                                        <React.Fragment key={item}>
                                            {idx > 0 && (
                                                <span
                                                    aria-hidden="true"
                                                    className="w-1 h-1 rounded-full bg-[#94A3B8] dark:bg-slate-500 shrink-0"
                                                />
                                            )}
                                            <span className="whitespace-nowrap">{item}</span>
                                        </React.Fragment>
                                    ))}
                                </div>

                                <div className="mt-5 space-y-3">
                                    {course.subjects && (
                                        <div className="flex items-center gap-3">
                                            <svg
                                                data-hero-icon="subjects"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                aria-hidden="true"
                                                className="w-[22px] h-[22px] shrink-0"
                                            >
                                                <defs>
                                                    <mask id="idl-subjects-cutout">
                                                        <rect x="0" y="0" width="24" height="24" fill="white" />
                                                        <rect
                                                            x="8.2"
                                                            y="1.9"
                                                            width="13.2"
                                                            height="16.2"
                                                            rx="4.2"
                                                            transform="rotate(10 14.8 10)"
                                                            fill="black"
                                                        />
                                                    </mask>
                                                    <mask id="idl-subjects-lines">
                                                        <rect x="0" y="0" width="24" height="24" fill="white" />
                                                        <g transform="rotate(10 14.8 10)">
                                                            <rect x="11.7" y="7.5" width="6.2" height="1.9" rx="0.95" fill="black" />
                                                            <rect x="11.7" y="10.9" width="3.9" height="1.9" rx="0.95" fill="black" />
                                                        </g>
                                                    </mask>
                                                </defs>
                                                <rect
                                                    x="2.8"
                                                    y="4.8"
                                                    width="11.2"
                                                    height="14.4"
                                                    rx="3.4"
                                                    transform="rotate(-14 8.4 12)"
                                                    fill="#F97316"
                                                    mask="url(#idl-subjects-cutout)"
                                                />
                                                <rect
                                                    x="9.0"
                                                    y="2.7"
                                                    width="11.6"
                                                    height="14.6"
                                                    rx="3.6"
                                                    transform="rotate(10 14.8 10)"
                                                    fill="#F97316"
                                                    mask="url(#idl-subjects-lines)"
                                                />
                                            </svg>
                                            <span className="text-[14px] sm:text-[15px] font-medium text-[#1E293B] dark:text-slate-200 leading-snug">
                                                {course.subjects}
                                            </span>
                                        </div>
                                    )}

                                    <div className="flex items-center gap-3">
                                        <svg
                                            data-hero-icon="classroom"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            aria-hidden="true"
                                            className="w-[22px] h-[22px] shrink-0"
                                        >
                                            <defs>
                                                <mask id="idl-classroom-cutout">
                                                    <rect x="0" y="0" width="24" height="24" fill="white" />
                                                    {/* Center student (largest) */}
                                                    <circle cx="12" cy="11.4" r="2.6" fill="black" />
                                                    <circle cx="12" cy="11.4" r="1.0" fill="white" />
                                                    <path d="M8.1 17.6C8.1 15.3 9.85 13.7 12 13.7C14.15 13.7 15.9 15.3 15.9 17.6" fill="none" stroke="black" strokeWidth="1.55" strokeLinecap="round" />
                                                    {/* Left student */}
                                                    <circle cx="6.5" cy="12.5" r="2.15" fill="black" />
                                                    <circle cx="6.5" cy="12.5" r="0.75" fill="white" />
                                                    <path d="M3.6 17.6C3.6 15.9 4.9 14.8 6.5 14.8C7.6 14.8 8.5 15.2 9.0 15.9" fill="none" stroke="black" strokeWidth="1.45" strokeLinecap="round" />
                                                    {/* Right student */}
                                                    <circle cx="17.5" cy="12.5" r="2.15" fill="black" />
                                                    <circle cx="17.5" cy="12.5" r="0.75" fill="white" />
                                                    <path d="M20.4 17.6C20.4 15.9 19.1 14.8 17.5 14.8C16.4 14.8 15.5 15.2 15.0 15.9" fill="none" stroke="black" strokeWidth="1.45" strokeLinecap="round" />
                                                </mask>
                                            </defs>
                                            <rect
                                                x="2.4"
                                                y="2.6"
                                                width="19.2"
                                                height="14.6"
                                                rx="4"
                                                fill="#F97316"
                                                mask="url(#idl-classroom-cutout)"
                                            />
                                            <rect x="3.2" y="19.2" width="17.6" height="2" rx="1" fill="#F97316" />
                                        </svg>
                                        <span className="text-[14px] sm:text-[15px] font-medium text-[#1E293B] dark:text-slate-200 leading-snug">
                                            {displayMode === 'Offline' ? 'Classroom Program' : displayMode}
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6">
                                    <span
                                        data-selections-badge="true"
                                        className="inline-flex items-center px-4 py-2 rounded-[10px] bg-[#0B1F4B] dark:bg-white text-white dark:text-[#071B44] text-[12.5px] sm:text-[13px] font-bold tracking-[0.01em] shadow-[0_6px_16px_-8px_rgba(11,31,75,0.45)]"
                                    >
                                        {heroHeader.selections}
                                    </span>
                                </div>
                            </header>

                            {/* 2. Mobile Enrollment Card (Floating sheet on mobile/tablet, hidden on desktop) */}
                            <div className="block lg:hidden py-6 border-b border-[#E6ECF5] dark:border-slate-800">
                                <CourseEnrollmentCard {...enrollmentCardProps} />
                            </div>

                            {/* 3. Unified Course Offering + Explore Fee Structure Tabbed Section */}
                            <div className="pt-8 sm:pt-10">
                                <CourseOverviewTabs
                                    languages={course.languages}
                                    selectedLanguage={selectedLanguage}
                                    onSelectLanguage={setSelectedLanguage}
                                    startDates={course.startDates}
                                    selectedStartDate={selectedStartDate}
                                    onSelectStartDate={handleSelectStartDate}
                                    branches={activeBranches}
                                    selectedBranch={selectedBranch}
                                    onSelectBranch={setSelectedBranch}
                                />
                            </div>

                        </div>

                        {/* ── RIGHT COLUMN: Fixed/Sticky Floating Preference & Fee Popup Card (Desktop) ── */}
                        <aside className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:pt-8 lg:sticky lg:top-[84px] lg:self-start lg:max-h-[calc(100vh-100px)] lg:overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                            <CourseEnrollmentCard {...enrollmentCardProps} />
                        </aside>

                    </div>
                </div>
            </div>
        </div>
    );
}
