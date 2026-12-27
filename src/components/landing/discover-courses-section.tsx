'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useCourseOfferingsCatalog } from '@/hooks/use-course-offerings';
import {
    Jee2DIcon,
    Neet2DIcon,
    Cbse2DIcon,
    Cuet2DIcon,
    TestSeries2DIcon,
    Olympiad2DIcon
} from './course-2d-icons';

// ── Course Item Interface & Data ──────────────────────────────────────
interface CourseItem {
    id: string;
    title: string;
    subtitle: string;
    href: string;
    cardBg: string;
    cardBorder: string;
    hoverBorder: string;
    badgeBg: string;
    badgeBorder: string;
    waveColor: string;
    icon: React.ComponentType<{ className?: string }>;
}

const courses: CourseItem[] = [
    {
        id: 'jee',
        title: 'JEE',
        subtitle: 'Class 11th 12th 12th PASS',
        href: '/courses/jee',
        cardBg: 'bg-gradient-to-b from-[#F9FBFF] to-[#F1F6FF] dark:from-blue-950/30 dark:to-blue-900/15',
        cardBorder: 'border-[#E1EDFC] dark:border-blue-900/40',
        hoverBorder: 'hover:border-[#93C5FD] dark:hover:border-blue-500',
        badgeBg: 'bg-white dark:bg-blue-950/80',
        badgeBorder: 'border-[#DBEAFE] dark:border-blue-800/50',
        waveColor: '#BFDBFE',
        icon: Jee2DIcon,
    },
    {
        id: 'neet',
        title: 'NEET',
        subtitle: 'Class 11th 12th 12th PASS',
        href: '/courses/neet',
        cardBg: 'bg-gradient-to-b from-[#F7FDF9] to-[#ECF9F2] dark:from-emerald-950/30 dark:to-emerald-900/15',
        cardBorder: 'border-[#D1F4E2] dark:border-emerald-900/40',
        hoverBorder: 'hover:border-[#86EFAC] dark:hover:border-emerald-500',
        badgeBg: 'bg-white dark:bg-emerald-950/80',
        badgeBorder: 'border-[#BBF7D0] dark:border-emerald-800/50',
        waveColor: '#A7F3D0',
        icon: Neet2DIcon,
    },
    {
        id: 'cbse',
        title: 'CBSE',
        subtitle: 'Class 9th - 12th',
        href: '/courses/cbse',
        cardBg: 'bg-gradient-to-b from-[#FFFDF7] to-[#FEF8EB] dark:from-amber-950/30 dark:to-amber-900/15',
        cardBorder: 'border-[#FDEAC0] dark:border-amber-900/40',
        hoverBorder: 'hover:border-[#FCD34D] dark:hover:border-amber-500',
        badgeBg: 'bg-white dark:bg-amber-950/80',
        badgeBorder: 'border-[#FDE68A] dark:border-amber-800/50',
        waveColor: '#FDE68A',
        icon: Cbse2DIcon,
    },
    {
        id: 'cuet',
        title: 'CUET (UG)',
        subtitle: 'Class 12th 12th PASS',
        href: '#',
        cardBg: 'bg-gradient-to-b from-[#F6FDFB] to-[#ECFAF6] dark:from-teal-950/30 dark:to-teal-900/15',
        cardBorder: 'border-[#CCF3EA] dark:border-teal-900/40',
        hoverBorder: 'hover:border-[#5EEAD4] dark:hover:border-teal-500',
        badgeBg: 'bg-white dark:bg-teal-950/80',
        badgeBorder: 'border-[#99F6E4] dark:border-teal-800/50',
        waveColor: '#99F6E4',
        icon: Cuet2DIcon,
    },
    {
        id: 'olympiad',
        title: 'OLYMPIAD',
        subtitle: 'Class 6th - 10th',
        href: '#',
        cardBg: 'bg-gradient-to-b from-[#FFF8F8] to-[#FDF0F0] dark:from-rose-950/30 dark:to-rose-900/15',
        cardBorder: 'border-[#FDD5D5] dark:border-rose-900/40',
        hoverBorder: 'hover:border-[#FDA4AF] dark:hover:border-rose-500',
        badgeBg: 'bg-white dark:bg-rose-950/80',
        badgeBorder: 'border-[#FECDD3] dark:border-rose-800/50',
        waveColor: '#FECDD3',
        icon: Olympiad2DIcon,
    },
    {
        id: 'test-series',
        title: 'TEST SERIES',
        subtitle: 'Mock Tests & PYQs',
        href: '#',
        cardBg: 'bg-gradient-to-b from-[#FAF7FF] to-[#F4ECFF] dark:from-purple-950/30 dark:to-purple-900/15',
        cardBorder: 'border-[#EBDCFF] dark:border-purple-900/40',
        hoverBorder: 'hover:border-[#D8B4FE] dark:hover:border-purple-500',
        badgeBg: 'bg-white dark:bg-purple-950/80',
        badgeBorder: 'border-[#E9D5FF] dark:border-purple-800/50',
        waveColor: '#E9D5FF',
        icon: TestSeries2DIcon,
    }
];

// ── Subtle Bottom-Right Wave Decoration (Matches Reference Image) ─────
function CardWave({ waveColor }: { waveColor: string }) {
    return (
        <svg
            className="course-offer-wave absolute right-0 bottom-0 pointer-events-none z-0 rounded-br-[12px] md:rounded-br-[14px] w-12 h-8 md:w-[68px] md:h-[44px]"
            viewBox="0 0 68 44"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M0 44C18 44 36 28 68 14V44H0Z"
                fill={waveColor}
                opacity="0.16"
            />
            <path
                d="M18 44C34 44 46 32 68 21V44H18Z"
                fill={waveColor}
                opacity="0.32"
            />
        </svg>
    );
}

// ── Main DiscoverCoursesSection Component ─────────────────────────────
export function DiscoverCoursesSection() {
    const catalog = useCourseOfferingsCatalog();

    const managedCourses = courses
        .map((item) => {
            if (item.id === 'jee' || item.id === 'neet' || item.id === 'cbse') {
                const managed = catalog.programs[item.id];
                if (!managed?.enabled) return null;
                const rawSub = managed.cardSubtitle?.trim();
                const useDefaultOverride =
                    (item.id === 'jee' &&
                        (rawSub === 'Main & Advanced' ||
                            rawSub === 'For 11th 12th 12th PASS' ||
                            rawSub === '11th, 12th & Pass')) ||
                    (item.id === 'neet' &&
                        (rawSub === 'Medical Entrance' ||
                            rawSub === 'For 11th 12th 12th PASS' ||
                            rawSub === '11th, 12th & Pass')) ||
                    (item.id === 'cbse' && rawSub === 'Classes 9–12');
                return {
                    ...item,
                    title: managed.cardTitle || item.title,
                    subtitle: useDefaultOverride ? item.subtitle : rawSub || item.subtitle,
                    order: managed.order ?? 99,
                };
            }
            return { ...item, order: 100 };
        })
        .filter((item): item is CourseItem & { order: number } => Boolean(item));

    return (
        <section 
                id="classroom-program"
                suppressHydrationWarning 
                aria-label="Classroom Program"
                className="relative w-full z-30 scroll-mt-24 sm:scroll-mt-28 -mt-6 min-[390px]:-mt-8 sm:-mt-8 md:-mt-10 lg:-mt-12 px-3 sm:px-4 md:px-6 pointer-events-auto pb-4 sm:pb-5 md:pb-6 lg:pb-7"
            >
                <style dangerouslySetInnerHTML={{ __html: `
                    @keyframes courseCardFadeUp {
                        from {
                            opacity: 0;
                            transform: translate3d(0, 12px, 0);
                        }
                        to {
                            opacity: 1;
                            transform: none;
                        }
                    }
                    .animate-fade-up {
                        animation: courseCardFadeUp 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
                    }

                    /* Refined micro-interactions scoped cleanly so mobile touch never gets sticky hover */
                    .course-offer-card {
                        transition:
                            transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
                            box-shadow 240ms cubic-bezier(0.22, 1, 0.36, 1),
                            border-color 200ms ease-out;
                    }
                    .course-offer-badge {
                        transition:
                            transform 260ms cubic-bezier(0.22, 1, 0.36, 1),
                            box-shadow 260ms cubic-bezier(0.22, 1, 0.36, 1),
                            border-color 200ms ease-out;
                    }
                    .course-offer-icon {
                        transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1);
                    }
                    .course-offer-arrow {
                        transition:
                            transform 240ms cubic-bezier(0.22, 1, 0.36, 1),
                            color 200ms ease-out;
                    }
                    .course-offer-wave {
                        transform-origin: bottom right;
                        transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);
                    }

                    @media (hover: hover) and (pointer: fine) {
                        .course-offer-card:hover {
                            transform: translate3d(0, -2.5px, 0);
                            box-shadow:
                                0 10px 24px -6px rgba(11, 40, 88, 0.10),
                                0 3px 8px -2px rgba(11, 40, 88, 0.04),
                                inset 0 1px 0 rgba(255, 255, 255, 0.92);
                        }
                        .dark .course-offer-card:hover {
                            box-shadow:
                                0 12px 26px -6px rgba(0, 0, 0, 0.55),
                                0 3px 8px -2px rgba(0, 0, 0, 0.35);
                        }
                        .course-offer-card:hover .course-offer-badge {
                            transform: scale(1.06) translate3d(0, -0.5px, 0);
                            box-shadow:
                                0 4px 10px -2px rgba(11, 40, 88, 0.10),
                                0 1px 3px rgba(11, 40, 88, 0.04);
                        }
                        .course-offer-card:hover .course-offer-icon {
                            transform: scale(1.05) rotate(-3deg);
                        }
                        .course-offer-card:hover .course-offer-arrow {
                            transform: translate3d(2.5px, 0, 0);
                        }
                        .course-offer-card:hover .course-offer-wave {
                            transform: scale(1.06);
                        }
                    }

                    /* Clean tactile press feedback on both mobile touch & desktop click */
                    .course-offer-card:active {
                        transform: scale(0.985);
                        transition-duration: 120ms;
                    }
                    .course-offer-card:active .course-offer-badge {
                        transform: scale(0.97);
                        transition-duration: 120ms;
                    }
                    .course-offer-card:active .course-offer-arrow {
                        transform: translate3d(2px, 0, 0);
                        transition-duration: 120ms;
                    }

                    @media (prefers-reduced-motion: reduce) {
                        .animate-fade-up {
                            animation: none !important;
                            opacity: 1 !important;
                            transform: none !important;
                        }
                        .course-offer-card,
                        .course-offer-badge,
                        .course-offer-icon,
                        .course-offer-arrow,
                        .course-offer-wave {
                            transition: border-color 150ms ease-out, color 150ms ease-out !important;
                        }
                        .course-offer-card:hover,
                        .course-offer-card:active,
                        .course-offer-card:hover .course-offer-badge,
                        .course-offer-card:active .course-offer-badge,
                        .course-offer-card:hover .course-offer-icon,
                        .course-offer-card:hover .course-offer-arrow,
                        .course-offer-card:active .course-offer-arrow,
                        .course-offer-card:hover .course-offer-wave {
                            transform: none !important;
                        }
                    }
                ` }} />
                
                {/* Clean Centered Container with Generous Margins */}
                <div className="w-full md:container mx-auto px-0 max-w-[1360px] relative z-10">
                    <div className="relative bg-white dark:bg-slate-900/95 border border-slate-200/70 dark:border-slate-800/80 rounded-[18px] md:rounded-2xl shadow-[0_4px_20px_-4px_rgba(11,40,88,0.05),0_1px_3px_rgba(11,40,88,0.02)] md:shadow-[0_10px_30px_-6px_rgba(11,40,88,0.06),0_2px_6px_rgba(11,40,88,0.02)] p-3 min-[390px]:p-3.5 sm:p-4 md:p-5 overflow-visible">
                        
                        {/* Section Header / Eyebrow */}
                        <div className="relative z-10 flex items-center justify-center mb-3 min-[390px]:mb-3.5 md:mb-5">
                            <p className="inline-flex items-center text-[12.5px] min-[390px]:text-[13px] md:text-sm lg:text-base font-extrabold tracking-[0.03em] text-[#0B2858] select-none bg-[#FCD34D] rounded-full px-4 py-1 md:px-5 md:py-1.5 shadow-none border border-amber-300/40">
                                Classroom Program
                            </p>
                        </div>

                        {/* Six Course Cards: 1 Horizontal Row on Desktop, 2 Columns on Mobile */}
                        <div className="relative z-10 grid grid-cols-2 gap-2 min-[390px]:gap-2.5 sm:gap-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-2 xl:gap-3">
                            {managedCourses.map((course, index) => {
                                const IconComponent = course.icon;

                                return (
                                    <div
                                        key={course.id}
                                        style={{ animationDelay: `${index * 55}ms` }}
                                        className="animate-fade-up relative z-10 min-w-0"
                                    >
                                        <Link
                                            href={course.href}
                                            onClick={(e) => {
                                                if (course.href === '#') {
                                                    e.preventDefault();
                                                }
                                            }}
                                            className={cn(
                                                "course-offer-card group relative flex w-full text-left items-center justify-between rounded-[12px] min-[390px]:rounded-[13px] md:rounded-[14px] border touch-manipulation select-none outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]/35",
                                                "shadow-[0_2px_6px_-1px_rgba(11,40,88,0.045),0_1px_2px_rgba(11,40,88,0.025),inset_0_1px_0_rgba(255,255,255,0.8)] md:shadow-[0_3px_10px_-3px_rgba(11,40,88,0.055),0_1px_3px_rgba(11,40,88,0.025),inset_0_1px_0_rgba(255,255,255,0.85)] dark:shadow-[0_2px_8px_-2px_rgba(0,0,0,0.35)]",
                                                "h-[74px] min-[390px]:h-[78px] sm:h-[84px] md:h-[96px] lg:h-[90px] xl:h-[96px]",
                                                "px-2.5 py-2 min-[390px]:px-2.5 min-[390px]:py-2.5 sm:px-3.5 sm:py-3.5 lg:px-2.5 lg:py-3 xl:px-3 xl:py-3.5",
                                                "overflow-hidden cursor-pointer",
                                                course.cardBg,
                                                course.cardBorder,
                                                course.hoverBorder
                                            )}
                                        >
                                            {/* Subtle Course Color Accent Wave on Bottom-Right */}
                                            <CardWave waveColor={course.waveColor} />

                                            {/* Left: 2D Icon Container with Soft Circular Badge */}
                                            <div className={cn(
                                                "course-offer-badge relative z-10 w-8 h-8 min-[390px]:w-9 min-[390px]:h-9 sm:w-10 sm:h-10 xl:w-11 xl:h-11 rounded-full border flex items-center justify-center shrink-0 shadow-[0_2px_6px_-1px_rgba(11,40,88,0.06),0_1px_2px_rgba(11,40,88,0.03)] dark:shadow-none",
                                                course.badgeBg,
                                                course.badgeBorder
                                            )}>
                                                <IconComponent className="course-offer-icon w-[56%] h-[56%]" />
                                            </div>

                                            {/* Right: Course Title & Subtitle in IDL Navy (#0B2858) — arrow removed for extra breathing room */}
                                            <div className="relative z-10 flex flex-col min-w-0 flex-1 justify-center ml-2 min-[390px]:ml-2.5 sm:ml-3 lg:ml-2 xl:ml-2.5">
                                                <h4 className="text-[11.5px] min-[390px]:text-[12.5px] sm:text-[14px] lg:text-[13px] min-[1150px]:text-[14px] xl:text-[15px] font-bold text-[#0B2858] dark:text-white uppercase tracking-tight leading-tight whitespace-nowrap overflow-visible group-hover:text-[#2563EB] dark:group-hover:text-blue-400 transition-colors duration-200">
                                                    {course.title}
                                                </h4>
                                                <p
                                                    className={cn(
                                                        "font-medium text-slate-500/90 dark:text-slate-400 mt-0.5 leading-[1.2]",
                                                        course.id === 'jee' || course.id === 'neet'
                                                            ? "text-[8px] min-[390px]:text-[8.5px] sm:text-[10px] lg:text-[8px] min-[1150px]:text-[8.5px] xl:text-[9.5px] tracking-[-0.02em] whitespace-nowrap"
                                                            : course.id === 'cuet'
                                                                ? "text-[8.5px] min-[390px]:text-[9px] sm:text-[10.5px] lg:text-[8.5px] min-[1150px]:text-[9px] xl:text-[10px] tracking-[-0.01em] whitespace-nowrap"
                                                                : "text-[9.5px] min-[390px]:text-[10px] sm:text-[11px] lg:text-[9.5px] min-[1150px]:text-[10px] xl:text-[10.5px] tracking-[-0.01em] whitespace-nowrap truncate"
                                                    )}
                                                >
                                                    {course.subtitle}
                                                </p>
                                            </div>
                                        </Link>
                                    </div>
                                );
                            })}
                        </div>

                    </div>
                </div>
            </section>
    );
}
