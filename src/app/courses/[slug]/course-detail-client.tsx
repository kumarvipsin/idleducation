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
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-[#E2E8F2] dark:border-slate-800 p-5 shadow-[0_1px_4px_rgba(11,31,75,0.03)]">
            
            {/* Card Title */}
            <h3 className="text-[15.5px] sm:text-[16px] font-bold text-[#0B1F4B] dark:text-white pb-3 border-b border-[#EBF0F7] dark:border-slate-800 tracking-tight">
                Select your course preference
            </h3>

            {/* Preference Sections (Flat with subtle dividers) */}
            <div className="divide-y divide-[#EBF0F7] dark:divide-slate-800">
                
                {/* 1. SELECT LANGUAGE */}
                <div className="py-3.5">
                    <span className="text-[12px] font-semibold text-[#334155] dark:text-slate-200 block mb-2 leading-none">
                        Language
                    </span>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            id="select-lang-english"
                            onClick={() => setSelectedLanguage('English')}
                            className={`h-9 px-3.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                selectedLanguage === 'English'
                                    ? 'bg-[#F2F6FC] border border-[#0B1F4B]/35 text-[#0B1F4B] font-semibold ring-1 ring-[#0B1F4B]/10 dark:bg-slate-800 dark:border-slate-500 dark:text-white'
                                    : 'border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 font-medium hover:border-[#B9C7DC]'
                            }`}
                        >
                            English
                        </button>

                        <button
                            type="button"
                            id="select-lang-hindi"
                            disabled={!hindiEnabled}
                            onClick={() => hindiEnabled && setSelectedLanguage('Hindi')}
                            className={`h-9 px-3.5 rounded-lg text-xs transition-colors ${
                                !hindiEnabled
                                    ? 'font-medium border border-[#E8EEF6] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/50 text-slate-400 dark:text-slate-500 cursor-not-allowed opacity-75'
                                    : selectedLanguage === 'Hindi'
                                        ? 'bg-[#F2F6FC] border border-[#0B1F4B]/35 text-[#0B1F4B] font-semibold ring-1 ring-[#0B1F4B]/10 dark:bg-slate-800 dark:border-slate-500 dark:text-white cursor-pointer'
                                        : 'border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 font-medium hover:border-[#B9C7DC] cursor-pointer'
                            }`}
                        >
                            Hindi
                        </button>
                    </div>
                </div>

                {/* 2. SELECT START DATE */}
                <div className="py-3.5">
                    <span className="text-[12px] font-semibold text-[#334155] dark:text-slate-200 block mb-2 leading-none">
                        Start Date
                    </span>
                    <div className="flex flex-wrap gap-2">
                        {course.startDates.map((date) => (
                            <button
                                key={date}
                                type="button"
                                onClick={() => onSelectStartDate(date)}
                                className={`h-9 px-3.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                    selectedStartDate === date
                                        ? 'bg-[#F2F6FC] border border-[#0B1F4B]/35 text-[#0B1F4B] font-semibold ring-1 ring-[#0B1F4B]/10 dark:bg-slate-800 dark:border-slate-500 dark:text-white'
                                        : 'border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#475569] dark:text-slate-300 font-medium hover:border-[#B9C7DC] hover:text-[#0B1F4B] hover:bg-[#FAFBFD]'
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

                {/* 3. DIRECT BRANCH DISPLAY WITH INLINE CHANGE OPTION */}
                <div className="pt-3.5">
                    <div className="flex items-center justify-between mb-2">
                        <span className="text-[12px] font-semibold text-[#334155] dark:text-slate-200 leading-none">
                            Preferred Branch
                        </span>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    type="button"
                                    id="change-branch-link"
                                    className="text-[12px] font-semibold text-[#155EEF] dark:text-blue-400 hover:text-[#0B1F4B] hover:underline cursor-pointer inline-flex items-center gap-0.5 transition-colors"
                                >
                                    <span>Change</span>
                                    <ChevronDown className="w-3 h-3" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent 
                                align="end" 
                                className="w-[calc(100vw-3rem)] sm:w-[220px] max-w-xs bg-white dark:bg-slate-900 border-[#DCE4F0] dark:border-slate-800 p-1.5 shadow-lg rounded-xl z-50"
                            >
                                <div className="px-2.5 py-1 text-[9.5px] font-bold uppercase tracking-wider text-slate-400">
                                    Change Learning Branch
                                </div>
                                {branches.map((b) => (
                                    <DropdownMenuItem
                                        key={b.id}
                                        onClick={() => setSelectedBranch(b.name)}
                                        className={`flex items-center justify-between px-2.5 py-2 rounded-lg cursor-pointer text-xs my-0.5 focus:bg-[#F2F6FC] focus:text-[#0B1F4B] dark:focus:bg-slate-800 dark:focus:text-white ${
                                            selectedBranch === b.name 
                                                ? 'bg-[#F2F6FC] dark:bg-slate-800 text-[#0B1F4B] dark:text-white font-semibold' 
                                                : 'text-slate-700 dark:text-slate-200 hover:bg-[#FAFBFD] dark:hover:bg-slate-800 font-medium'
                                        }`}
                                    >
                                        <span>{b.name}</span>
                                        {selectedBranch === b.name && (
                                            <Check className="w-3.5 h-3.5 text-[#0B1F4B] dark:text-white shrink-0 ml-2" />
                                        )}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                    <div className="min-h-[40px] px-3 py-2 rounded-lg border border-[#DCE4F0] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/60 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 truncate">
                            <span className="w-5 h-5 rounded-full bg-[#EEF3FB] dark:bg-slate-800 flex items-center justify-center shrink-0">
                                <MapPin className="w-3 h-3 text-[#0B1F4B] dark:text-slate-300" />
                            </span>
                            <span className="text-[12.5px] font-semibold text-[#0B1F4B] dark:text-slate-200 truncate">
                                {selectedBranch}
                            </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#0B1F4B]/80 dark:text-slate-300 uppercase tracking-wider shrink-0 bg-white dark:bg-slate-800 border border-[#DCE4F0] dark:border-slate-700 px-2 py-0.5 rounded-md">
                            <Check className="w-2.5 h-2.5 text-[#155EEF]" aria-hidden="true" />
                            <span>Selected</span>
                        </span>
                    </div>
                </div>

            </div>

            {/* Course Fee & Fee Structure */}
            <div className="mt-4 pt-4 border-t border-[#EBF0F7] dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                        <h4 className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#5B6B86] dark:text-slate-400 leading-tight whitespace-nowrap">
                            Course Fee
                        </h4>
                        <button
                            ref={feeTriggerRef}
                            type="button"
                            id="view-fee-structure-btn"
                            aria-expanded={feeStructureOpen}
                            onClick={onToggleFeeStructure}
                            className="mt-1 text-[12px] sm:text-[12.5px] font-semibold text-[#155EEF] dark:text-blue-400 hover:text-[#0B1F4B] inline-flex items-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                        >
                            <span className="underline underline-offset-2">View fee breakup</span>
                            <ChevronDown
                                className={`w-3.5 h-3.5 transition-transform duration-200 ${feeStructureOpen ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                    <div className="text-right shrink-0">
                        <span className="text-[24px] sm:text-[26px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-none whitespace-nowrap tabular-nums">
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

                {/* Enroll Now Button - Deep Navy Primary CTA */}
                <button
                    type="button"
                    id="enroll-now-button"
                    disabled={isProcessingPayment}
                    onClick={onEnrollNow}
                    className="mt-3.5 w-full h-11 bg-[#0B1F4B] hover:bg-[#143272] text-white font-semibold rounded-lg text-[14px] tracking-[0.01em] shadow-[0_2px_8px_rgba(11,31,75,0.12)] transition-all active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75 disabled:cursor-not-allowed"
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
            </div>

            {/* Counselling Area - Subtle Support Row */}
            <div className="mt-3.5 pt-3 border-t border-[#EBF0F7] dark:border-slate-800 text-center">
                <a 
                    href="tel:+918860040010"
                    className="inline-flex items-center gap-1.5 text-[11px] sm:text-[11.5px] font-medium text-[#64748B] hover:text-[#0B1F4B] dark:text-slate-400 dark:hover:text-white transition-colors"
                >
                    <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>Need Admission Counseling? Call +91 8860040010</span>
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
        <div className="min-h-screen bg-[#F6F8FC] dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100 selection:bg-blue-100 selection:text-blue-900 pt-5 sm:pt-7 pb-14 sm:pb-20">
            <div className="max-w-[1180px] mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
                    
                    {/* ── LEFT COLUMN: Course Overview Hero, Mobile Enrollment, & About the Course ── */}
                    <div className="lg:col-span-7 xl:col-span-8 space-y-4 sm:space-y-5">
                        
                        {/* 1. Course Overview Hero Card */}
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-[#E2E8F2] dark:border-slate-800 p-5 sm:p-6 shadow-[0_1px_4px_rgba(11,31,75,0.03)] space-y-3.5">
                            
                            {/* Main Course Title */}
                            <h1 className="text-[18px] sm:text-[20px] lg:text-[21px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.015em] leading-[1.35] flex items-center flex-wrap gap-x-2.5 gap-y-1">
                                {courseTitleSegments.map((segment, index) => {
                                    const isSession = /^\d{4}[–-]\d{2,4}$/.test(segment.trim());
                                    const containsSession = segment.match(/^(.*?)\s*(\d{4}[–-]\d{2,4})$/);
                                    const separator = index > 0 ? (
                                        <span
                                            aria-hidden="true"
                                            className="hidden sm:inline-block w-px h-4 bg-[#D8E1EE] dark:bg-slate-700 shrink-0"
                                        />
                                    ) : null;

                                    if (isSession) {
                                        return (
                                            <React.Fragment key={index}>
                                                {separator}
                                                <span className="text-[#5B6B86] dark:text-slate-400 font-medium">
                                                    {segment}
                                                </span>
                                            </React.Fragment>
                                        );
                                    }

                                    if (containsSession && index === courseTitleSegments.length - 1) {
                                        const prefix = containsSession[1];
                                        const year = containsSession[2];
                                        return (
                                            <React.Fragment key={index}>
                                                {separator}
                                                <span className="inline-flex items-center gap-1.5 sm:gap-2">
                                                    {prefix && <span>{prefix}</span>}
                                                    <span className="text-[#5B6B86] dark:text-slate-400 font-medium">{year}</span>
                                                </span>
                                            </React.Fragment>
                                        );
                                    }

                                    return (
                                        <React.Fragment key={index}>
                                            {separator}
                                            <span>{segment}</span>
                                        </React.Fragment>
                                    );
                                })}
                            </h1>

                            {/* Course Metadata (Duration, Mode, Subjects) */}
                            <div className="pt-3 border-t border-[#EBF0F7] dark:border-slate-800 space-y-2.5">
                                {/* Row 1: Course Duration & Mode */}
                                <div className="flex items-center flex-wrap gap-y-1 text-[12.5px] sm:text-[13px] leading-normal">
                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="text-[#5B6B86] dark:text-slate-400 font-medium">Course Duration:</span>
                                        <span className="text-[#0B1F4B] dark:text-slate-100 font-semibold">{course.durationLabel}</span>
                                    </div>

                                    <span className="text-slate-300 dark:text-slate-700 font-light select-none mx-2.5 lg:mx-3" aria-hidden="true">|</span>

                                    <div className="flex items-center gap-1.5 shrink-0">
                                        <span className="text-[#5B6B86] dark:text-slate-400 font-medium">Mode:</span>
                                        <span className="text-[#0B1F4B] dark:text-slate-100 font-semibold">{displayMode}</span>
                                    </div>
                                </div>

                                {/* Row 2: Subjects placed below Course Duration & Mode */}
                                {formattedSubjects && (
                                    <div className="pt-2.5 border-t border-[#F0F4F9] dark:border-slate-800 text-[12.5px] sm:text-[13px] leading-relaxed">
                                        <span className="text-[#5B6B86] dark:text-slate-400 font-medium block sm:inline sm:mr-1.5">
                                            Subjects:
                                        </span>
                                        <span className="font-semibold text-[#0B1F4B] dark:text-slate-100 mt-0.5 sm:mt-0 block sm:inline">
                                            {formattedSubjects}
                                        </span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 2. Mobile Enrollment Card (Visible on mobile/tablet, hidden on desktop lg:hidden) */}
                        <div className="block lg:hidden">
                            <CourseEnrollmentCard {...enrollmentCardProps} />
                        </div>

                        {/* 3. About the Course Section */}
                        <div className="bg-white dark:bg-slate-900 border border-[#E2E8F2] dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-[0_1px_4px_rgba(11,31,75,0.03)]">
                            <div className="pb-3 border-b border-[#EBF0F7] dark:border-slate-800 mb-4 sm:mb-5">
                                <h2 className="text-[16px] sm:text-[17.5px] font-bold text-[#0B1F4B] dark:text-white tracking-tight">
                                    About the Course
                                </h2>
                            </div>
                            <div>
                                {course.aboutSections.map((sec, idx) => (
                                    <React.Fragment key={sec.id}>
                                        {idx > 0 && (
                                            <div className="border-t border-[#EBF0F7] dark:border-slate-800 my-4 sm:my-5" />
                                        )}
                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-6">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-[14.5px] sm:text-[15.5px] font-bold text-[#0B1F4B] dark:text-white mb-2 tracking-tight">
                                                    {sec.title}
                                                </h3>
                                                <ul className="space-y-1.5 sm:space-y-2 text-[13px] sm:text-[13.5px] text-[#475569] dark:text-slate-200 leading-[1.6]">
                                                    {sec.points.map((pt, pIdx) => {
                                                        const colonIndex = pt.indexOf(': ');
                                                        const label = colonIndex !== -1 ? pt.slice(0, colonIndex + 1) : '';
                                                        const text = colonIndex !== -1 ? pt.slice(colonIndex + 2) : pt;

                                                        return (
                                                            <li key={pIdx} className="flex items-start gap-2.5">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-[#155EEF]/75 dark:bg-blue-400 mt-[8px] shrink-0" aria-hidden="true" />
                                                                <span className="leading-[1.6]">
                                                                    {label && <strong className="font-semibold text-[#0B1F4B] dark:text-white">{label} </strong>}
                                                                    <span className="text-[#475569] dark:text-slate-300 font-normal">{text}</span>
                                                                </span>
                                                            </li>
                                                        );
                                                    })}
                                                </ul>
                                            </div>
                                            <div className="shrink-0 self-start sm:self-center w-[88px] h-[76px] sm:w-[96px] sm:h-[84px] rounded-xl bg-[#F8FAFD] dark:bg-slate-800/45 border border-[#EDF2F8] dark:border-slate-800 p-2.5 flex items-center justify-center">
                                                {renderIllustration(sec.illustrationType)}
                                            </div>
                                        </div>
                                    </React.Fragment>
                                ))}
                            </div>
                        </div>

                    </div>

                    {/* ── RIGHT COLUMN: Sticky Course Preference & Enrollment Card (Desktop) ── */}
                    <div className="hidden lg:block lg:col-span-5 xl:col-span-4 lg:sticky lg:top-20">
                        <CourseEnrollmentCard {...enrollmentCardProps} />
                    </div>

                </div>

            </div>
        </div>
    );
}
