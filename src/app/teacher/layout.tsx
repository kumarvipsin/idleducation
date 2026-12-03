'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  FileText,
  LayoutDashboard,
  Newspaper,
  ShieldCheck,
  Upload,
  User,
  Users,
  Video,
} from 'lucide-react';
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
import { Button } from '@/components/ui/button';
import { MobileBottomNav } from '@/components/mobile-bottom-nav';
import {
  TeacherBranchProvider,
  TeacherBranchSwitcher,
  useTeacherBranch,
} from '@/context/teacher-branch-context';

const DEFAULT_MOBILE_NAVBAR_HEIGHT = 75;

const teacherNavLinkClass =
  "relative h-auto gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] font-bold tracking-[0.005em] [word-spacing:0.03em] text-[#173568] transition-all duration-150 hover:bg-[#E8EEF7]/75 hover:text-[#0B224D] active:bg-[#DCE7F9] active:text-[#1D4ED8] data-[active=true]:bg-[#E8F0FE] data-[active=true]:text-[#1D4ED8] data-[active=true]:font-bold data-[active=true]:ring-1 data-[active=true]:ring-inset data-[active=true]:ring-[#C7DBFC] data-[active=true]:shadow-[0_1px_2px_rgba(23,53,104,0.06)] data-[active=true]:hover:bg-[#E1ECFE] data-[active=true]:hover:text-[#1D4ED8] data-[active=true]:[&_svg]:text-[#2864E8] data-[active=true]:before:content-[''] data-[active=true]:before:absolute data-[active=true]:before:left-0 data-[active=true]:before:top-1.5 data-[active=true]:before:bottom-1.5 data-[active=true]:before:w-[3px] data-[active=true]:before:rounded-r-full data-[active=true]:before:bg-[#2864E8]";

const TEACHER_NAV_ITEMS = [
  { href: '/teacher/dashboard', label: 'Dashboard', mobileLabel: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/teacher/students', label: 'My Students', mobileLabel: 'Students', icon: Users, exact: false },
  { href: '/teacher/classes', label: 'Class Schedules', mobileLabel: 'Classes', icon: BookOpen, exact: false },
  { href: '/teacher/blog', label: 'Faculty Blogs', mobileLabel: 'Blogs', icon: Newspaper, exact: false },
  { href: '/teacher/reports', label: 'Progress & Tests', mobileLabel: 'Reports', icon: FileText, exact: false },
  { href: '/teacher/materials', label: 'Notes & Materials', mobileLabel: null, icon: Upload, exact: false },
  { href: '/teacher/profile', label: 'Faculty Profile', mobileLabel: 'Profile', icon: User, exact: false },
];

function TeacherPortalSidebar({
  pathname,
  navbarHeight,
  onMeasureNavbar,
  isProfileActive,
  user,
  displayName,
  initial,
}: {
  pathname: string | null;
  navbarHeight: number;
  onMeasureNavbar: () => void;
  isProfileActive: boolean;
  user: UserProfile | null;
  displayName: string;
  initial: string;
}) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();
  const { activeBranchAdminLabel, hasMultipleBranches, assignedBranches } = useTeacherBranch();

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
        <Link
          href="/teacher/profile"
          onClick={handleMobileLinkClick}
          data-testid="teacher-sidebar-profile-card"
          data-active={isProfileActive}
          className={
            isProfileActive
              ? "relative overflow-hidden group flex items-center gap-2.5 rounded-lg bg-[#E8F0FE] p-2 text-left text-sm ring-1 ring-inset ring-[#C7DBFC] shadow-[0_1px_2px_rgba(23,53,104,0.06)] transition-all duration-150 hover:bg-[#E1ECFE] before:content-[''] before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-r-full before:bg-[#2864E8]"
              : "group flex items-center gap-2.5 rounded-lg bg-transparent p-2 text-left text-sm transition-all duration-150 hover:bg-[#E8EEF7]/75"
          }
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
          <div className="flex flex-col min-w-0">
            <span
              className={
                isProfileActive
                  ? "text-[14px] font-extrabold tracking-[-0.01em] leading-snug text-[#1D4ED8] truncate"
                  : "text-[14px] font-extrabold tracking-[-0.01em] leading-snug text-[#0B224D] truncate"
              }
            >
              {displayName}
            </span>
            <span
              className={
                isProfileActive
                  ? "text-[11.5px] font-semibold tracking-[0.005em] leading-snug text-[#3B62A8] flex items-center gap-1.5 truncate"
                  : "text-[11.5px] font-semibold tracking-[0.005em] leading-snug text-emerald-700 flex items-center gap-1.5 truncate"
              }
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
              <span className="truncate">
                {assignedBranches.length > 0
                  ? hasMultipleBranches
                    ? `${activeBranchAdminLabel} (+${assignedBranches.length - 1})`
                    : activeBranchAdminLabel
                  : 'Verified Faculty'}
              </span>
            </span>
          </div>
        </Link>
        <div className="mt-1.5 border-b border-sidebar-border" />
      </SidebarHeader>

      <SidebarContent className="px-2 pt-2.5 pb-20 md:py-2 overflow-y-auto overflow-x-hidden overscroll-contain">
        <SidebarMenu>
          <div className="space-y-1">
            <p className="px-2 pb-1 text-[10.5px] font-extrabold uppercase tracking-[0.08em] text-[#475E82]/85">
              Instructor Portal
            </p>
            {TEACHER_NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? pathname === item.href
                : Boolean(pathname?.startsWith(item.href));
              return (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton asChild isActive={isActive} className={teacherNavLinkClass}>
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

function TeacherLayoutShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user } = useAuth();
  const { assignedBranches, hasMultipleBranches, activeBranchName } = useTeacherBranch();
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

  const isProfileActive = Boolean(pathname?.startsWith('/teacher/profile'));
  const displayName = (user?.name || user?.email?.split('@')[0] || 'Faculty Member').trim();
  const initial = displayName.charAt(0).toUpperCase() || 'T';

  const mobileNavLinks = TEACHER_NAV_ITEMS.filter(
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
          <TeacherPortalSidebar
            pathname={pathname}
            navbarHeight={navbarHeight}
            onMeasureNavbar={measureNavbarHeight}
            isProfileActive={isProfileActive}
            user={user}
            displayName={displayName}
            initial={initial}
          />

          <div className="flex flex-col flex-1 min-w-0">
            {/* Desktop Sticky Branch Workspace Toolbar */}
            <div className="hidden md:flex items-center justify-between gap-3 px-6 py-2 bg-white/95 backdrop-blur-sm border-b border-[#E5EAF2] md:sticky md:top-[75px] z-30">
              <div className="flex items-center gap-3 min-w-0">
                <TeacherBranchSwitcher />
                {assignedBranches.length > 0 && (
                  <span className="text-[11.5px] font-medium text-[#64748B] truncate">
                    {hasMultipleBranches
                      ? `Managing ${activeBranchName} branch (${assignedBranches.length} branches assigned)`
                      : 'Viewing students & workspace for your assigned branch'}
                  </span>
                )}
              </div>
              <Link
                href="/teacher/students"
                className="text-xs font-semibold text-[#1D4ED8] hover:underline shrink-0"
              >
                Manage Branch Students
              </Link>
            </div>

            <header className="px-4 py-2.5 border-b border-[#E5EAF2] bg-white flex items-center justify-between gap-2 md:hidden">
              <div className="flex items-center gap-2 min-w-0 antialiased">
                <TeacherBranchSwitcher compact />
              </div>
              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                <Link href="/teacher/classes">
                  <Button
                    size="sm"
                    className="h-8 px-2.5 text-xs font-semibold bg-[#102A68] hover:bg-[#0c2255] text-white rounded-lg shadow-none cursor-pointer"
                  >
                    <Video className="w-3.5 h-3.5 mr-1" />
                    <span>Go Live</span>
                  </Button>
                </Link>
                {user && (
                  <SidebarTrigger className="h-8 w-8 rounded-lg text-[#173568] hover:bg-[#E8EEF7]/75 hover:text-[#1D4ED8]" />
                )}
              </div>
            </header>

            <main
              className={
                isProfileActive
                  ? "flex-1 min-w-0 px-4 pt-4 pb-20 md:px-8 md:pt-6 md:pb-10 bg-white"
                  : "flex-1 min-w-0 px-4 pt-3 pb-20 md:px-6 md:pt-4 md:pb-8 bg-[#F8FAFC]"
              }
            >
              {children}
            </main>
          </div>
        </div>

        <MobileBottomNav links={mobileNavLinks} />
      </SidebarProvider>
    </>
  );
}

function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TeacherBranchProvider>
      <TeacherLayoutShell>{children}</TeacherLayoutShell>
    </TeacherBranchProvider>
  );
}

export default withAuth(TeacherLayout, ['teacher']);
