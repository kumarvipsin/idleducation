'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { useSearchParams } from 'next/navigation';
import {
  Calendar,
  Check,
  CheckCircle2,
  Globe,
  GraduationCap,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { createRazorpayOrder } from '@/app/actions/forms';
import { submitEnrollment } from '@/app/actions/enrollment';
import {
  ONLINE_COURSES_CATALOG,
  ONLINE_COURSE_CATEGORIES,
  resolveOnlineCategoryKey,
  type OnlineCategoryKey,
  type OnlineCourseItem,
} from '@/lib/online-courses-catalog';

export function OnlineCoursesClient() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeCategory, setActiveCategory] = useState<OnlineCategoryKey>(() =>
    resolveOnlineCategoryKey(searchParams.get('category'))
  );
  const [selectedClassFilter, setSelectedClassFilter] = useState<string | null>(() => {
    const c = (searchParams.get('class') || '').trim().toLowerCase();
    return c || null;
  });
  const [detailCourse, setDetailCourse] = useState<OnlineCourseItem | null>(null);
  const [payCourse, setPayCourse] = useState<OnlineCourseItem | null>(null);

  // Quick Online Enrollment form state (for Pay Now modal)
  const [studentName, setStudentName] = useState('');
  const [fatherName, setFatherName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentReceipt, setPaymentReceipt] = useState<{
    courseTitle: string;
    paymentId: string;
    amountPaid: number;
  } | null>(null);

  // Keep active tab and optional class focus synced when navigating via Header / URL query param
  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramClass = (searchParams.get('class') || '').trim().toLowerCase();
    setActiveCategory(resolveOnlineCategoryKey(paramCat));
    setSelectedClassFilter(paramClass || null);
  }, [searchParams]);

  // Pre-fill signed-in student info when opening Pay Now
  useEffect(() => {
    if (user) {
      setStudentName((prev) => prev || user.name || '');
      setEmail((prev) => prev || user.email || '');
      setMobile((prev) => prev || (user.phone || '').replace(/\D/g, '').slice(-10));
    }
  }, [user]);

  const activeCategoryMeta = useMemo(
    () =>
      ONLINE_COURSE_CATEGORIES.find((cat) => cat.key === activeCategory) ||
      ONLINE_COURSE_CATEGORIES[0],
    [activeCategory]
  );

  const visibleCourses = useMemo(() => {
    const inCategory = ONLINE_COURSES_CATALOG.filter((course) => course.categoryKey === activeCategory);
    if (!selectedClassFilter) return inCategory;
    return [...inCategory].sort((a, b) => {
      const aMatch = a.targetClasses.includes(selectedClassFilter) ? 0 : 1;
      const bMatch = b.targetClasses.includes(selectedClassFilter) ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [activeCategory, selectedClassFilter]);

  const handleCategoryChange = (key: OnlineCategoryKey) => {
    setActiveCategory(key);
    setSelectedClassFilter(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('category', key);
      url.searchParams.delete('class');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const handleOpenPayModal = (course: OnlineCourseItem) => {
    setDetailCourse(null);
    setFormError(null);
    setPaymentReceipt(null);
    setPayCourse(course);
  };

  const handleProceedPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payCourse) return;

    const cleanName = studentName.trim();
    const cleanFather = fatherName.trim();
    const cleanPhone = mobile.replace(/\D/g, '').slice(-10);
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setFormError('Please enter student full name.');
      return;
    }
    if (cleanFather.length < 2) {
      setFormError('Please enter father / guardian name.');
      return;
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      setFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    setFormError(null);
    setIsProcessingPayment(true);

    try {
      const orderRes = await createRazorpayOrder(
        { amount: payCourse.discountedFee * 100, currency: 'INR' },
        `online_${payCourse.id}_${Date.now()}`
      );

      if (!orderRes.success || !orderRes.order) {
        toast({
          variant: 'destructive',
          title: 'Payment Initialization Failed',
          description: orderRes.message || 'Unable to start payment. Please try again.',
        });
        setIsProcessingPayment(false);
        return;
      }

      const RazorpayCtor = (window as unknown as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
      if (!RazorpayCtor) {
        toast({
          variant: 'destructive',
          title: 'Checkout Loading',
          description: 'Payment gateway is still loading. Please try again in a moment.',
        });
        setIsProcessingPayment(false);
        return;
      }

      const rzp = new RazorpayCtor({
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_RKEYtYbYMDeMpw',
        amount: orderRes.order.amount,
        currency: orderRes.order.currency || 'INR',
        name: 'IDL Education',
        description: `${payCourse.title} (Live Online)`,
        order_id: orderRes.order.id,
        prefill: {
          name: cleanName,
          email: cleanEmail,
          contact: cleanPhone,
        },
        theme: { color: '#0B1F4B' },
        handler: async (response: { razorpay_payment_id?: string }) => {
          const paymentId = response.razorpay_payment_id || `RZP_${Date.now()}`;
          await submitEnrollment({
            studentName: cleanName,
            fatherName: cleanFather,
            mobile: cleanPhone,
            email: cleanEmail,
            mode: 'Online',
            branch: 'Live Online',
            branchSlug: 'online',
            classLevel: payCourse.classLabel,
            course: payCourse.title,
            programTitle: payCourse.categoryTag,
            subjects: [],
            state: 'Delhi',
            remarks: `Online Course Paid (${paymentId}) — ₹${payCourse.discountedFee.toLocaleString('en-IN')} + GST`,
            source: 'Online Courses Page',
          });

          setPaymentReceipt({
            courseTitle: payCourse.title,
            paymentId,
            amountPaid: payCourse.discountedFee,
          });
          toast({
            title: 'Enrollment Confirmed',
            description: `Payment successful for ${payCourse.title}.`,
          });
          setIsProcessingPayment(false);
        },
        modal: {
          ondismiss: () => {
            setIsProcessingPayment(false);
          },
        },
      });

      rzp.open();
    } catch {
      toast({
        variant: 'destructive',
        title: 'Payment Error',
        description: 'Something went wrong while opening payment checkout.',
      });
      setIsProcessingPayment(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FC] dark:bg-slate-950 text-[#0B1F4B] dark:text-slate-100">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {/* 1. Deep Navy Hero Banner matching reference layout & IDL branding */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071535] via-[#0D2355] to-[#133378] text-white">
        <img
          src="/images/why-choose-student-laptop.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center opacity-[0.15] mix-blend-luminosity"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(21,94,239,0.18)_0%,rgba(7,21,53,0.75)_75%)]"
        />

        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 py-11 sm:py-14 lg:py-16 text-center">
          <h1 className="text-[28px] sm:text-[38px] lg:text-[42px] font-extrabold tracking-[-0.02em] leading-[1.15]">
            IDL Online <span className="text-[#FBBF24]">Program</span>
          </h1>

          <nav
            aria-label="Breadcrumb"
            className="mt-2.5 flex items-center justify-center gap-2 text-[12.5px] sm:text-[13px] font-medium text-slate-300"
          >
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span aria-hidden="true" className="text-slate-400">
              /
            </span>
            <span className="text-white/95 font-semibold">Online Program</span>
          </nav>
        </div>
      </section>

      {/* 2. Four Segmented Category Tabs directly beneath Hero */}
      <section
        aria-label="Online Course Categories"
        className="bg-white dark:bg-slate-900 border-b border-[#E2E8F0] dark:border-slate-800 shadow-[0_2px_10px_rgba(11,31,75,0.03)]"
      >
        <div className="max-w-[1200px] mx-auto">
          <div
            role="tablist"
            aria-label="Select course category"
            className="grid grid-cols-2 md:grid-cols-4 border-x border-[#E8EEF5] dark:border-slate-800"
          >
            {ONLINE_COURSE_CATEGORIES.map((category, idx) => {
              const isActive = activeCategory === category.key;
              return (
                <button
                  key={category.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-online-tab={category.key}
                  onClick={() => handleCategoryChange(category.key)}
                  className={cn(
                    'relative px-3 py-3.5 sm:px-5 sm:py-4 text-center transition-colors duration-150 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#155EEF]',
                    idx % 2 === 0 && 'border-r border-[#E8EEF5] dark:border-slate-800',
                    idx < 2 && 'border-b md:border-b-0 border-[#E8EEF5] dark:border-slate-800',
                    idx < 3 && 'md:border-r md:border-[#E8EEF5] dark:md:border-slate-800',
                    isActive
                      ? 'bg-[#0B1F4B] dark:bg-[#10295E]'
                      : 'bg-white dark:bg-slate-900 hover:bg-[#F5F8FC] dark:hover:bg-slate-800/70'
                  )}
                >
                  <span
                    className={cn(
                      'block text-[14px] sm:text-[15.5px] font-bold tracking-[-0.01em] leading-snug',
                      isActive
                        ? 'text-[#FBBF24]'
                        : 'text-[#0B1F4B] dark:text-white'
                    )}
                  >
                    {category.title}
                  </span>
                  <span
                    className={cn(
                      'block text-[11px] sm:text-[12px] font-medium mt-0.5 leading-snug',
                      isActive
                        ? 'text-white/90'
                        : 'text-[#52627A] dark:text-slate-400'
                    )}
                  >
                    {category.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Main Course Cards Section */}
      <section className="max-w-[1200px] mx-auto px-4 sm:px-6 pt-8 sm:pt-11 pb-16 sm:pb-20">
        {/* Centered Category Heading */}
        <h2
          data-online-category-heading="true"
          className="text-center text-[24px] sm:text-[30px] font-extrabold tracking-[-0.02em] text-[#0B1F4B] dark:text-white"
        >
          {activeCategoryMeta.headingPrefix}{' '}
          <span className="text-[#155EEF] dark:text-blue-400">Courses</span>
        </h2>

        {/* Sub-heading Row: Live Online Courses */}
        <div className="mt-6 sm:mt-8 mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="inline-flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#EAF1FF] dark:bg-blue-950/70 border border-[#D4E2FA] dark:border-blue-800/70 flex items-center justify-center text-[#155EEF] dark:text-blue-400 shrink-0">
              <MonitorPlay className="w-[18px] h-[18px] stroke-[2]" />
            </span>
            <h3 className="text-[16px] sm:text-[18px] font-bold text-[#0B1F4B] dark:text-white tracking-[-0.01em]">
              Live Online Courses
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedClassFilter && (
              <button
                type="button"
                onClick={() => handleCategoryChange(activeCategory)}
                className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-[#EEF4FF] hover:bg-[#DFEAFE] dark:bg-blue-950/60 border border-[#C7DAFA] dark:border-blue-800 text-[11.5px] font-bold text-[#155EEF] dark:text-blue-400 transition-colors cursor-pointer"
              >
                <span>
                  Class:{' '}
                  {selectedClassFilter === '12th-pass'
                    ? '12th PASS'
                    : selectedClassFilter.toUpperCase()}
                </span>
                <span aria-hidden="true" className="text-[10px] opacity-75">
                  ×
                </span>
              </button>
            )}
            <span className="inline-flex items-center gap-1.5 h-7 px-3 rounded-full bg-white dark:bg-slate-900 border border-[#E2E8F0] dark:border-slate-800 text-[11.5px] font-semibold text-[#52627A] dark:text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              <span>{visibleCourses.length} Live Batches</span>
            </span>
          </div>
        </div>

        {/* 3-Column Online Courses Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {visibleCourses.map((course) => {
            const isHighlighted = Boolean(
              selectedClassFilter && course.targetClasses.includes(selectedClassFilter)
            );
            return (
            <article
              key={course.id}
              data-online-course-card={course.id}
              className={cn(
                'bg-white dark:bg-slate-900 rounded-2xl border p-5 sm:p-6 transition-all duration-200 flex flex-col justify-between',
                isHighlighted
                  ? 'border-[#155EEF]/70 ring-2 ring-[#155EEF]/15 shadow-[0_8px_24px_-8px_rgba(21,94,239,0.18)]'
                  : 'border-[#E2E8F0] dark:border-slate-800 shadow-[0_4px_16px_-6px_rgba(11,31,75,0.06)] hover:border-[#C2D0E3] dark:hover:border-slate-700 hover:shadow-[0_12px_28px_-12px_rgba(11,31,75,0.12)]'
              )}
            >
              <div>
                {/* Course Title & Subtitle */}
                <h4 className="text-[16.5px] sm:text-[17.5px] font-bold text-[#0B1F4B] dark:text-white leading-[1.32] min-h-[44px]">
                  {course.title}
                </h4>
                <p className="mt-1.5 text-[12px] sm:text-[12.5px] font-medium text-[#52627A] dark:text-slate-400 leading-snug min-h-[34px]">
                  {course.subtitle}
                </p>

                {/* Compact Target Class / Duration / Category Info Strip */}
                <div className="mt-4 bg-[#F3F6FB] dark:bg-slate-800/80 border border-[#E6ECF5] dark:border-slate-700/80 rounded-xl px-3 py-2.5 grid grid-cols-3 items-center gap-1.5 text-center">
                  <span className="text-[11.5px] sm:text-[12px] font-semibold text-[#0B1F4B] dark:text-slate-200 leading-tight">
                    {course.classLabel}
                  </span>
                  <span className="text-[11.5px] sm:text-[12px] font-semibold text-[#0B1F4B] dark:text-slate-200 leading-tight border-x border-[#DCE4F0] dark:border-slate-700 px-1.5">
                    {course.duration}
                  </span>
                  <span className="text-[11.5px] sm:text-[12px] font-bold text-[#155EEF] dark:text-blue-400 leading-tight">
                    {course.categoryTag}
                  </span>
                </div>
              </div>

              <div className="mt-5 pt-1">
                {/* Actual Fee vs Discounted Fee & % OFF */}
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <span className="block text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                      Actual Fee
                    </span>
                    <div className="mt-0.5 text-[13px] font-semibold text-[#64748B] dark:text-slate-400 tabular-nums">
                      <span className="line-through decoration-slate-500/80">
                        ₹{course.actualFee.toLocaleString('en-IN')}
                      </span>{' '}
                      <span className="text-[11px] font-semibold">+GST</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="block text-[11px] font-semibold text-[#52627A] dark:text-slate-300">
                      Discounted Fee
                    </span>
                    <div className="mt-0.5 flex items-baseline justify-end gap-1 tabular-nums">
                      <span className="text-[19px] sm:text-[21px] font-extrabold text-[#0B1F4B] dark:text-white tracking-tight leading-none">
                        ₹{course.discountedFee.toLocaleString('en-IN')}
                      </span>
                      <span className="text-[11px] font-bold text-[#475E82] dark:text-slate-300">
                        + GST
                      </span>
                    </div>
                    <span className="mt-1.5 inline-flex items-center px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold tracking-wide">
                      {course.discountPercent}% OFF
                    </span>
                  </div>
                </div>

                {/* Action Buttons: View Detail + Pay Now */}
                <div className="mt-4 pt-4 border-t border-[#F1F5F9] dark:border-slate-800 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setDetailCourse(course)}
                    className="h-10 rounded-xl bg-[#155EEF] hover:bg-[#104CC9] text-white text-[13px] font-semibold transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#155EEF]/40"
                  >
                    View Detail
                  </button>
                  <button
                    type="button"
                    onClick={() => handleOpenPayModal(course)}
                    className="h-10 rounded-xl bg-[#0B1F4B] hover:bg-[#143272] text-white text-[13px] font-semibold transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-[#0B1F4B]/40"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </section>

      {/* 4. View Detail Modal */}
      <Dialog open={Boolean(detailCourse)} onOpenChange={(open) => !open && setDetailCourse(null)}>
        <DialogContent className="sm:max-w-[540px] p-0 overflow-hidden bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 rounded-2xl">
          {detailCourse && (
            <div>
              <div className="bg-[#0B1F4B] px-6 py-5 text-white">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/10 text-[#FBBF24] text-[10.5px] font-bold uppercase tracking-wider">
                    <MonitorPlay className="w-3 h-3" />
                    Live Online
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-slate-200 text-[10.5px] font-semibold">
                    {detailCourse.categoryTag}
                  </span>
                </div>
                <DialogTitle className="text-[19px] sm:text-[21px] font-bold text-white leading-snug">
                  {detailCourse.title}
                </DialogTitle>
                <DialogDescription className="text-slate-300 text-xs mt-1">
                  {detailCourse.subtitle}
                </DialogDescription>
              </div>

              <div className="p-6 space-y-5">
                <div className="grid grid-cols-3 gap-2.5 bg-[#F6F8FC] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 rounded-xl p-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <GraduationCap className="w-3 h-3 text-[#155EEF]" />
                      Class
                    </span>
                    <p className="text-xs font-bold text-[#0B1F4B] dark:text-white mt-0.5">
                      {detailCourse.classLabel}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-[#155EEF]" />
                      Duration
                    </span>
                    <p className="text-xs font-bold text-[#0B1F4B] dark:text-white mt-0.5">
                      {detailCourse.duration}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Globe className="w-3 h-3 text-[#155EEF]" />
                      Medium
                    </span>
                    <p className="text-xs font-bold text-[#0B1F4B] dark:text-white mt-0.5">
                      {detailCourse.language}
                    </p>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#52627A] dark:text-slate-400 mb-2.5">
                    What Is Included
                  </h4>
                  <ul className="space-y-2">
                    {detailCourse.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13px] text-[#334155] dark:text-slate-300 leading-snug"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#EFF5FF] text-[#155EEF] flex items-center justify-center shrink-0 mt-0.5">
                          <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#E2E8F0] dark:border-slate-800 bg-[#FAFBFD] dark:bg-slate-800/40 p-4 flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Batch Starts: <strong className="text-[#0B1F4B] dark:text-slate-200">{detailCourse.batchCommencement}</strong>
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold text-[#0B1F4B] dark:text-white tabular-nums">
                        ₹{detailCourse.discountedFee.toLocaleString('en-IN')} + GST
                      </span>
                      <span className="text-xs text-slate-400 line-through tabular-nums">
                        ₹{detailCourse.actualFee.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleOpenPayModal(detailCourse)}
                    className="h-10 px-5 rounded-xl bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold transition-colors shrink-0 cursor-pointer"
                  >
                    Pay Now
                  </button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 5. Pay Now / Online Course Enrollment Modal */}
      <Dialog
        open={Boolean(payCourse)}
        onOpenChange={(open) => {
          if (!open) {
            setPayCourse(null);
            setIsProcessingPayment(false);
            setFormError(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-[460px] p-0 overflow-hidden bg-white dark:bg-slate-900 border-[#E2E8F0] dark:border-slate-800 rounded-2xl">
          {payCourse && (
            <div>
              <div className="bg-[#0B1F4B] px-6 py-4 text-white">
                <span className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider text-[#FBBF24]">
                  <Sparkles className="w-3 h-3" />
                  Online Course Enrollment
                </span>
                <DialogTitle className="text-[17px] font-bold text-white mt-0.5 leading-snug">
                  {payCourse.title}
                </DialogTitle>
                <DialogDescription className="text-slate-300 text-xs mt-0.5">
                  {payCourse.classLabel} · {payCourse.duration} · {payCourse.categoryTag}
                </DialogDescription>
              </div>

              {paymentReceipt ? (
                <div className="p-6 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <h4 className="text-lg font-bold text-[#0B1F4B] dark:text-white">
                    Payment Successful
                  </h4>
                  <p className="text-xs text-[#52627A] dark:text-slate-400">
                    Your online enrollment for <strong>{paymentReceipt.courseTitle}</strong> is confirmed.
                  </p>
                  <div className="rounded-xl bg-[#F6F8FC] dark:bg-slate-800 border border-[#E2E8F0] dark:border-slate-700 p-3 text-xs space-y-1 text-left">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Payment ID</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">{paymentReceipt.paymentId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Amount Paid</span>
                      <span className="font-bold text-[#0B1F4B] dark:text-white">
                        ₹{paymentReceipt.amountPaid.toLocaleString('en-IN')} + GST
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPayCourse(null)}
                    className="w-full h-10 rounded-xl bg-[#0B1F4B] text-white text-xs font-bold cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleProceedPayment} className="p-6 space-y-3.5">
                  <div>
                    <label className="block text-[11.5px] font-semibold text-[#334155] dark:text-slate-300 mb-1">
                      Student Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) =>
                        setStudentName(
                          e.target.value.replace(/\b\w/g, (ch) => ch.toUpperCase())
                        )
                      }
                      placeholder="Enter student full name"
                      className="w-full h-10 px-3 rounded-xl border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#0B1F4B] dark:text-white outline-none focus:border-[#155EEF]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11.5px] font-semibold text-[#334155] dark:text-slate-300 mb-1">
                      Father / Guardian Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={fatherName}
                      onChange={(e) =>
                        setFatherName(
                          e.target.value.replace(/\b\w/g, (ch) => ch.toUpperCase())
                        )
                      }
                      placeholder="Enter father / guardian name"
                      className="w-full h-10 px-3 rounded-xl border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#0B1F4B] dark:text-white outline-none focus:border-[#155EEF]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#334155] dark:text-slate-300 mb-1">
                        Mobile Number <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="tel"
                        maxLength={10}
                        value={mobile}
                        onChange={(e) => setMobile(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="10-digit mobile"
                        className="w-full h-10 px-3 rounded-xl border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#0B1F4B] dark:text-white outline-none focus:border-[#155EEF]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11.5px] font-semibold text-[#334155] dark:text-slate-300 mb-1">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value.toLowerCase())}
                        placeholder="student@example.com"
                        className="w-full h-10 px-3 rounded-xl border border-[#DCE4F0] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#0B1F4B] dark:text-white outline-none focus:border-[#155EEF]"
                      />
                    </div>
                  </div>

                  {formError && (
                    <p className="text-[11.5px] font-semibold text-rose-600 dark:text-rose-400">
                      {formError}
                    </p>
                  )}

                  <div className="rounded-xl bg-[#F6F8FC] dark:bg-slate-800/70 border border-[#E2E8F0] dark:border-slate-700 p-3 flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#52627A] dark:text-slate-300">
                      Payable Course Fee
                    </span>
                    <span className="text-sm font-extrabold text-[#0B1F4B] dark:text-white tabular-nums">
                      ₹{payCourse.discountedFee.toLocaleString('en-IN')} + GST
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={isProcessingPayment}
                    className="w-full h-11 rounded-xl bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-70"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#FBBF24]" />
                    <span>{isProcessingPayment ? 'Starting Payment...' : 'Proceed to Pay'}</span>
                  </button>
                </form>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
