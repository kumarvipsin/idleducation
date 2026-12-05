'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarCheck, ClipboardList, FileCheck2, GraduationCap, Layers, Library, NotebookPen, Radio, SlidersHorizontal } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { useAuth, type UserProfile } from '@/context/auth-context';
import withAuth from '@/components/with-auth';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { GcsImage } from '@/components/gcs-image';
import { Header } from '@/components/header';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import { getBranchDisplayName, normalizeBranchId } from '@/lib/branch-utils';
import { saveOwnCourseSelection } from '@/app/actions/course-selection';
import {
  SelectCourseDialog,
  SelectCourseFlow,
  formatStudentCourseLabel,
  type StudentCourseSelection,
} from '@/components/student/select-course-flow';
import { useToast } from '@/hooks/use-toast';

const DEFAULT_MOBILE_NAVBAR_HEIGHT = 75;

const studentNavLinkClass =
  "relative h-auto gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-bold tracking-[0.005em] [word-spacing:0.03em] text-[#173568] transition-all duration-150 hover:bg-[#E8EEF7]/75 hover:text-[#0B224D] active:bg-[#DCE7F9] active:text-[#1D4ED8] data-[active=true]:bg-[#E8F0FE] data-[active=true]:text-[#1D4ED8] data-[active=true]:font-bold data-[active=true]:ring-1 data-[active=true]:ring-inset data-[active=true]:ring-[#C7DBFC] data-[active=true]:shadow-[0_1px_2px_rgba(23,53,104,0.06)] data-[active=true]:hover:bg-[#E1ECFE] data-[active=true]:hover:text-[#1D4ED8] data-[active=true]:[&_svg]:text-[#2864E8] data-[active=true]:before:content-[''] data-[active=true]:before:absolute data-[active=true]:before:left-0 data-[active=true]:before:top-1.5 data-[active=true]:before:bottom-1.5 data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-r-full data-[active=true]:before:bg-[#2864E8]";

const STUDENT_NAV_ITEMS = [
  { href: '/student/dashboard', label: 'Dashboard', mobileLabel: 'Dashboard', icon: SlidersHorizontal, exact: true },
  { href: '/student/live-classes', label: 'Live Classes', mobileLabel: null, icon: Radio, exact: false },
  { href: '/student/our-courses', label: 'Our Courses', mobileLabel: null, icon: Layers, exact: false },
  { href: '/student/library', label: 'My Library', mobileLabel: 'Library', icon: Library, exact: false },
  { href: '/student/tests', label: 'My Test', mobileLabel: 'Tests', icon: FileCheck2, exact: false },
  { href: '/student/attendance', label: 'My Attendance', mobileLabel: 'Attendance', icon: CalendarCheck, exact: false },
  { href: '/student/study-plan', label: 'My Studyplan', mobileLabel: null, icon: ClipboardList, exact: false },
  { href: '/student/homework', label: 'My Homework', mobileLabel: null, icon: NotebookPen, exact: false },
];

function StudentPortalSidebar({
  pathname,
  navbarHeight,
  onMeasureNavbar,
  isProfileActive,
  user,
  displayName,
  initial,
  roleSubtitle,
  onOpenCoursePicker,
}: {
  pathname: string | null;
  navbarHeight: number;
  onMeasureNavbar: () => void;
  isProfileActive: boolean;
  user: UserProfile | null;
  displayName: string;
  initial: string;
  roleSubtitle: string;
  onOpenCoursePicker: () => void;
}) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();

  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  useEffect(() => {
    if (openMobile) {
      onMeasureNavbar();
    }
  }, [openMobile, onMeasureNavbar]);

  const handleMobileLinkClick = () => {
    if (isMobile) {
      setOpenMobile(false);
    }
  };

  return (
    <Sidebar
      mobileTopOffset={navbarHeight}
      className="md:top-[75px] md:h-[calc(100svh-75px)] antialiased"
    >
      <SidebarHeader className="pt-2.5 md:pt-2 px-2 pb-0 shrink-0">
        <div
          data-testid="student-sidebar-profile-card"
          data-active={isProfileActive}
          className={
            isProfileActive
              ? "relative overflow-hidden group flex items-center gap-2.5 rounded-lg bg-[#E8F0FE] p-2 text-left text-sm ring-1 ring-inset ring-[#C7DBFC] shadow-[0_1px_2px_rgba(23,53,104,0.06)] transition-all duration-150 hover:bg-[#E1ECFE] before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-[#2864E8]"
              : "group flex items-center gap-2.5 rounded-lg bg-transparent p-2 text-left text-sm transition-all duration-150 hover:bg-[#E8EEF7]/75"
          }
        >
          <Link
            href="/student/profile"
            onClick={handleMobileLinkClick}
            className="shrink-0 focus:outline-none"
            aria-label="Open Student Profile"
          >
            <Avatar className="h-10 w-10 shrink-0 overflow-hidden">
              {user?.photoURL ? (
                <GcsImage
                  filePath={user.photoURL}
                  alt={displayName}
                  fill
                  className="object-cover"
                />
              ) : (
                <AvatarFallback
                  className={
                    isProfileActive
                      ? "bg-white text-[#1D4ED8] font-extrabold ring-1 ring-[#C7DBFC]"
                      : "bg-muted text-[#173568] font-extrabold"
                  }
                >
                  {initial}
                </AvatarFallback>
              )}
            </Avatar>
          </Link>
          <div className="flex flex-col min-w-0 flex-1">
            <Link
              href="/student/profile"
              onClick={handleMobileLinkClick}
              className={
                isProfileActive
                  ? "text-[14px] font-extrabold tracking-[-0.01em] leading-snug text-[#1D4ED8] truncate hover:underline"
                  : "text-[14px] font-extrabold tracking-[-0.01em] leading-snug text-[#0B224D] truncate hover:underline"
              }
            >
              {displayName}
            </Link>
            <div className="flex items-center gap-1.5 min-w-0 mt-0.5">
              <span
                className={
                  isProfileActive
                    ? "text-[11.5px] font-semibold tracking-[0.005em] leading-snug text-[#3B62A8] truncate"
                    : "text-[11.5px] font-semibold tracking-[0.005em] leading-snug text-[#475E82] truncate"
                }
              >
                {roleSubtitle}
              </span>
              <button
                type="button"
                onClick={() => {
                  handleMobileLinkClick();
                  onOpenCoursePicker();
                }}
                className="shrink-0 text-[11px] font-semibold text-[#1D4ED8] hover:text-[#102A68] underline underline-offset-2 cursor-pointer focus:outline-none"
              >
                Change
              </button>
            </div>
          </div>
        </div>
        <div className="mt-1.5 border-b border-sidebar-border" />
      </SidebarHeader>

      <SidebarContent className="px-2 pt-2.5 pb-20 md:py-2 overflow-y-auto overflow-x-hidden overscroll-contain">
        <SidebarMenu>
          <div className="space-y-1">
            <p className="px-2 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#475E82]/85">
              Student Portal
            </p>
            {STUDENT_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : Boolean(pathname?.startsWith(item.href));
              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={isActive} className={studentNavLinkClass}>
                    <Link href={item.href} onClick={handleMobileLinkClick}>
                      <Icon />
                      <span>{item.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              );
            })}
          </div>
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
}

function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, loading: authLoading, login } = useAuth();
  const { toast } = useToast();
  const [isSavingCourse, setIsSavingCourse] = useState(false);
  const [isCoursePickerOpen, setIsCoursePickerOpen] = useState(false);
  const [navbarHeight, setNavbarHeight] = useState(DEFAULT_MOBILE_NAVBAR_HEIGHT);

  const measureNavbarHeight = useCallback(() => {
    if (typeof window === 'undefined') return;
    const headerEl = document.querySelector<HTMLElement>('header[data-site-header="true"]');
    if (!headerEl) return;

    const rect = headerEl.getBoundingClientRect();
    const measured = Math.round(rect.bottom > 0 ? rect.bottom : rect.height);
    if (measured > 0) {
      setNavbarHeight((prev) => (prev !== measured ? measured : prev));
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const headerEl = document.querySelector<HTMLElement>('header[data-site-header="true"]');
    if (!headerEl) return;

    measureNavbarHeight();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureNavbarHeight) : null;
    resizeObserver?.observe(headerEl);
    window.addEventListener('resize', measureNavbarHeight);
    window.addEventListener('orientationchange', measureNavbarHeight);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener('resize', measureNavbarHeight);
      window.removeEventListener('orientationchange', measureNavbarHeight);
    };
  }, [measureNavbarHeight]);

  const isProfileActive = Boolean(pathname?.startsWith('/student/profile'));
  const displayName = (user?.name || user?.email?.split('@')[0] || 'Student').trim();
  const initial = displayName.charAt(0).toUpperCase() || 'S';

  const normalizedBranchId = normalizeBranchId(user?.branchId);
  const branchLabel = normalizedBranchId && normalizedBranchId !== 'all'
    ? user?.branchName || getBranchDisplayName(normalizedBranchId, false)
    : user?.branchName || '';
  const selectedCourseLabel = formatStudentCourseLabel(user);
  const roleSubtitle = selectedCourseLabel || (branchLabel ? `Student (${branchLabel})` : 'Student');

  const needsCourseRegistration =
    !authLoading &&
    user?.role === 'student' &&
    !user?.selectedCourse &&
    !user?.studentClass;

  const handleOnboardingSave = async (selection: StudentCourseSelection) => {
    if (isSavingCourse) return;
    setIsSavingCourse(true);
    try {
      const res = await saveOwnCourseSelection(selection);
      if (res.success && res.user) {
        login(res.user as UserProfile);
        toast({
          title: 'Registration Complete',
          description: `Selected: ${formatStudentCourseLabel(selection)}`,
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Unable to Save',
          description: res.message || 'Please try selecting your course again.',
        });
      }
    } finally {
      setIsSavingCourse(false);
    }
  };

  if (needsCourseRegistration) {
    return (
      <>
        <Header />
        <div className="min-h-[calc(100svh-75px)] w-full bg-[#F8FAFC] flex items-center justify-center px-4 py-8 antialiased">
          <div className="w-full max-w-[490px] sm:max-w-[500px] space-y-3">
            <div className="text-center space-y-1">
              <span className="inline-block rounded-full border border-[#C7DBFC] bg-[#EFF6FF] px-3 py-0.5 text-[11px] font-semibold text-[#155EEF]">
                Quick Setup • Welcome, {displayName}
              </span>
              <p className="text-xs text-[#64748B]">
                Select the class or exam you are preparing for to personalize your student portal.
              </p>
            </div>

            <div className="rounded-[18px] sm:rounded-[20px] border border-[#E8EDF3] bg-white min-h-[440px] flex flex-col overflow-hidden">
              <SelectCourseFlow
                headerTitle="Select Course"
                headerSubtitle="Choose your class or target exam"
                isSaving={isSavingCourse}
                onSelectCourse={handleOnboardingSave}
                className="flex-1"
              />
            </div>
          </div>
        </div>
      </>
    );
  }

  const mobileNavLinks = STUDENT_NAV_ITEMS.filter(
    (item): item is typeof item & { mobileLabel: string } => Boolean(item.mobileLabel)
  ).map(({ href, mobileLabel, icon: Icon }) => ({
    href,
    label: mobileLabel,
    icon: <Icon className="w-5 h-5" />,
  }));

  return (
    <>
      <Header />
      <SidebarProvider className="min-h-[calc(100svh-75px)] overflow-x-clip">
        <div className="flex min-h-[calc(100svh-75px)] w-full min-w-0 bg-[#F8FAFC] dark:bg-slate-950">
          <StudentPortalSidebar
            pathname={pathname}
            navbarHeight={navbarHeight}
            onMeasureNavbar={measureNavbarHeight}
            isProfileActive={isProfileActive}
            user={user}
            displayName={displayName}
            initial={initial}
            roleSubtitle={roleSubtitle}
            onOpenCoursePicker={() => setIsCoursePickerOpen(true)}
          />

          <div className="flex flex-col flex-1 min-w-0">
            <header className="px-4 py-3 border-b border-[#E5EAF2] bg-white flex items-center justify-between md:hidden">
              <div className="flex items-center gap-2 min-w-0 antialiased">
                <GraduationCap className="h-4 w-4 text-[#2864E8] shrink-0" />
                <span className="text-[14px] font-extrabold tracking-[-0.01em] [word-spacing:0.03em] text-[#173568] truncate">
                  Student Portal
                </span>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                {user && (
                  <SidebarTrigger className="h-8 w-8 rounded-lg text-[#173568] hover:bg-[#E8EEF7]/75 hover:text-[#1D4ED8]" />
                )}
              </div>
            </header>

            <main
              className={
                isProfileActive ||
                pathname === '/student/dashboard' ||
                pathname?.startsWith('/student/live-classes') ||
                pathname?.startsWith('/student/our-courses') ||
                pathname?.startsWith('/student/library')
                  ? "flex-1 min-w-0 px-4 pt-4 pb-20 md:px-7 md:pt-5 md:pb-10 bg-white"
                  : "flex-1 min-w-0 px-4 pt-3 pb-20 md:px-6 md:pt-4 md:pb-6 bg-[#F8FAFC]"
              }
            >
              {children}
            </main>
          </div>
        </div>

        <MobileBottomNav links={mobileNavLinks} />

        <SelectCourseDialog
          open={isCoursePickerOpen}
          onOpenChange={setIsCoursePickerOpen}
        />
      </SidebarProvider>
    </>
  );
}

export default withAuth(StudentLayout, ['student']);
