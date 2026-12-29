'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  BadgePercent,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard,
  FileText,
  GraduationCap,
  IdCard,
  Lock,
  MapPin,
  Pencil,
  ShieldCheck,
  Upload,
  UserCheck,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/auth-context';
import { useToast } from '@/hooks/use-toast';
import { sendPhoneOtp, verifyPhoneOtpAndLogin } from '@/app/actions/auth';
import { createRazorpayOrder } from '@/app/actions/forms';
import {
  submitCourseCheckoutAction,
  validateCourseScholarshipAction,
} from '@/app/actions/course-checkout';
import { compressSandboxStudentPhoto } from '@/lib/sandbox-erp-store';
import { FeeBreakupSlideDown } from '@/components/courses/fee-breakup-panel';
import {
  SCHOLARSHIP_PRESETS,
  calculateFeeBreakdown,
  resolveCourseTitle,
} from '@/components/courses/course-detail-catalog';
import {
  calculateCatalogCourseFee,
  getActiveCatalogBranches,
  getCatalogBookingDeposit,
  resolveCatalogBranch,
  resolveCatalogCourseBySlug,
} from '@/lib/course-offerings-config';
import { useCourseOfferingsCatalog } from '@/hooks/use-course-offerings';

type ModeValue = 'Offline' | 'Online' | 'Hybrid';
type CategoryValue = 'General' | 'OBC' | 'SC' | 'ST' | 'EWS';
type NationalityValue = 'India';
type PaymentPlan = 'full' | 'booking_deposit';
type StepId = 'student' | 'idcard' | 'parent' | 'address' | 'terms' | 'payment';

const STATE_OPTIONS = [
  'Delhi',
  'Haryana',
  'Uttar Pradesh',
  'Bihar',
  'Rajasthan',
  'Other',
] as const;

const BLOOD_GROUPS = ['O+', 'A+', 'B+', 'AB+', 'O-', 'A-', 'B-', 'AB-'] as const;
const EDUCATION_BOARDS = ['CBSE', 'STATE BOARD'] as const;

function parseCourseMetaFromSlug(slug: string): {
  classApplied: string;
  stream: string;
} {
  const s = slug.toLowerCase();
  const classApplied = s.includes('12-pass')
    ? 'Class 12 PASS'
    : s.includes('12')
      ? 'Class 12'
      : s.includes('11')
        ? 'Class 11'
        : s.includes('10')
          ? 'Class 10'
          : s.includes('9')
            ? 'Class 9'
            : s.includes('8')
              ? 'Class 8'
              : s.includes('7')
                ? 'Class 7'
                : s.includes('6')
                  ? 'Class 6'
                  : 'Class 9';

  const stream = s.includes('jee-main-adv')
    ? 'JEE Main+Adv.'
    : s.includes('jee-main')
      ? 'JEE Main'
      : s.includes('jee')
        ? 'JEE'
        : s.includes('neet')
          ? 'NEET'
          : s.includes('commerce')
            ? 'Commerce'
            : s.includes('arts') || s.includes('humanities')
              ? 'Humanities/Arts'
              : s.includes('11') || s.includes('12')
                ? 'Science'
                : s.includes('6') || s.includes('7') || s.includes('8')
                  ? 'Pre-Foundation'
                  : 'Foundation';

  return { classApplied, stream };
}

function toTitleCaseWords(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^|[\s,./(-])([a-z])/g, (_, prefix, ch) => `${prefix}${ch.toUpperCase()}`);
}

function formatLowercaseEmail(value: string): string {
  return value.toLowerCase().replace(/\s+/g, '');
}

function formatUppercaseCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9-]/g, '');
}

function formatDigitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

function formatPercentageInput(value: string): string {
  return value.replace(/[^0-9.%]/g, '').slice(0, 6);
}

function handleFormattedChange(
  event: React.ChangeEvent<HTMLInputElement>,
  formatter: (val: string) => string,
  setter: (val: string) => void
) {
  const inputEl = event.currentTarget;
  const selStart = inputEl.selectionStart;
  const selEnd = inputEl.selectionEnd;
  const raw = event.target.value;
  const formatted = formatter(raw);
  setter(formatted);
  if (selStart !== null && selEnd !== null) {
    const delta = formatted.length - raw.length;
    const nextStart = Math.max(0, selStart + delta);
    const nextEnd = Math.max(0, selEnd + delta);
    requestAnimationFrame(() => {
      if (document.activeElement === inputEl) {
        inputEl.setSelectionRange(nextStart, nextEnd);
      }
    });
  }
}

const CHECKOUT_CARD_CLASS =
  'bg-white dark:bg-slate-900 rounded-[16px] border border-[#DCE6F3] dark:border-slate-800 shadow-[0_1px_2px_rgba(7,27,68,0.04),0_10px_28px_-18px_rgba(7,27,68,0.12)] overflow-hidden';

const CHECKOUT_INPUT_CLASS =
  'w-full h-[42px] px-3.5 rounded-[10px] border border-[#DCE6F3] dark:border-slate-700 bg-white dark:bg-slate-950 text-[13.5px] font-medium text-[#071B44] dark:text-slate-100 placeholder:text-[#94A3B8] outline-none hover:border-[#BFD2EE] focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/12 transition-all';

const CHECKOUT_SAVE_BTN_CLASS =
  'w-full h-[46px] rounded-[10px] bg-[#0B1F4B] hover:bg-[#12306E] text-white text-[14px] font-bold tracking-[0.005em] shadow-[0_6px_16px_-8px_rgba(11,31,75,0.45)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.99] cursor-pointer transition-all duration-150';

function CheckoutFieldLabel({
  children,
  required,
  optional,
}: {
  children: React.ReactNode;
  required?: boolean;
  optional?: boolean;
}) {
  return (
    <label className="text-[12px] font-semibold text-[#334155] dark:text-slate-300 flex items-center gap-1 mb-1.5 leading-none">
      <span>{children}</span>
      {required && <span className="text-rose-500/90 font-semibold">*</span>}
      {optional && (
        <span className="text-[11px] font-normal text-[#94A3B8] dark:text-slate-500">
          (Optional)
        </span>
      )}
    </label>
  );
}

function SummaryOptionList({
  options,
  selectedValue,
  onSelect,
}: {
  options: readonly string[];
  selectedValue: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="mt-1.5 rounded-[10px] border border-[#DCE6F3] dark:border-slate-700/80 bg-[#F7FAFE] dark:bg-slate-800/50 divide-y divide-[#E6EDF6] dark:divide-slate-700/70 overflow-hidden">
      {options.map((opt) => {
        const isSelected = selectedValue === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onSelect(opt)}
            className={cn(
              'w-full px-3 py-2.5 flex items-center justify-between gap-2 text-left text-[12px] transition-colors cursor-pointer',
              isSelected
                ? 'bg-[#EEF4FF] dark:bg-slate-800 text-[#155EEF] dark:text-blue-300 font-semibold'
                : 'bg-white dark:bg-slate-900/60 text-[#475569] dark:text-slate-300 hover:bg-[#F7FAFE] hover:text-[#071B44] font-medium'
            )}
          >
            <span>{opt}</span>
            {isSelected && (
              <Check className="w-3.5 h-3.5 text-[#155EEF] dark:text-blue-400 shrink-0" aria-hidden="true" />
            )}
          </button>
        );
      })}
    </div>
  );
}

export function CourseCheckoutClient({ slug }: { slug: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, login } = useAuth();
  const { toast } = useToast();
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const catalog = useCourseOfferingsCatalog();
  const activeBranches = useMemo(() => getActiveCatalogBranches(catalog), [catalog]);
  const normalizedSlug = (slug || 'class-9').toLowerCase();
  const course = resolveCatalogCourseBySlug(catalog, normalizedSlug);
  const { classApplied, stream: slugStream } = parseCourseMetaFromSlug(normalizedSlug);
  const streamParam = searchParams.get('stream');
  const sessionParam = searchParams.get('session') || '2026–27';
  const resolvedStream = streamParam || slugStream;

  // Course summary state (Classroom only right now; editable branch/date/language inline)
  const [selectedMode] = useState<ModeValue>('Offline');
  const [selectedBranch, setSelectedBranch] = useState<string>(
    () => resolveCatalogBranch(catalog, searchParams.get('center')).name
  );
  const [selectedDate, setSelectedDate] = useState<string>(
    () => searchParams.get('date') || course.startDates[0]
  );
  const [selectedLanguage, setSelectedLanguage] = useState<string>(
    () => searchParams.get('lang') || 'English'
  );
  const [editingSummaryField, setEditingSummaryField] = useState<
    'language' | 'date' | 'campus' | null
  >(null);

  const courseTitle = useMemo(
    () => resolveCourseTitle(course, normalizedSlug, streamParam, sessionParam),
    [course, normalizedSlug, streamParam, sessionParam]
  );

  // Checkout wizard state (Online uses 4 streamlined steps; Classroom/Hybrid uses all 6 ERP steps)
  const isOnlineMode = selectedMode === 'Online';
  const activeSteps: StepId[] = isOnlineMode
    ? ['student', 'parent', 'address', 'payment']
    : ['student', 'idcard', 'parent', 'address', 'terms', 'payment'];

  const [activeStepId, setActiveStepId] = useState<StepId>('student');
  const [unlockedStepIdx, setUnlockedStepIdx] = useState<number>(0);

  // Inline Phone OTP Verification inside Step 1 if student isn't signed in yet
  const [otpRequested, setOtpRequested] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpBusy, setOtpBusy] = useState(false);

  // Step 1 — Student Details
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<CategoryValue | ''>('');
  const [board, setBoard] = useState<string>('');
  const [nationality, setNationality] = useState<NationalityValue | ''>('');
  const [medium, setMedium] = useState<string>('');
  const [previousSchool, setPreviousSchool] = useState('');
  const [previousPercentage, setPreviousPercentage] = useState('');

  // Step 2 — ID Card Details
  const [photoDataUrl, setPhotoDataUrl] = useState('');
  const [dob, setDob] = useState('');
  const [gender, setGender] = useState<'Male' | 'Female' | 'Other' | ''>('');
  const [bloodGroup, setBloodGroup] = useState<string>('');
  const [aadharNumber, setAadharNumber] = useState('');
  const [apaarId, setApaarId] = useState('');
  const [emergencyContact, setEmergencyContact] = useState('');

  // Step 3 — Parent's Details
  const [fatherName, setFatherName] = useState('');
  const [fatherPhone, setFatherPhone] = useState('');
  const [fatherOccupation, setFatherOccupation] = useState('');
  const [motherName, setMotherName] = useState('');
  const [motherPhone, setMotherPhone] = useState('');
  const [motherOccupation, setMotherOccupation] = useState('');

  // Step 4 — Communication Address
  const [address, setAddress] = useState('');
  const [stateName, setStateName] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');

  // Track which profile keys have already been applied so manual student edits are preserved
  const appliedProfileUidRef = useRef<string | null>(null);
  const appliedProfileValuesRef = useRef<Record<string, string>>({});

  // Step 5 — Terms & Consent
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Step 6 — Scholarship, Payment Plan & Razorpay
  const [scholarshipInput, setScholarshipInput] = useState('');
  const [appliedScholarship, setAppliedScholarship] = useState<{
    code: string;
    label: string;
    discountAmount: number;
  } | null>(null);
  const [applyingCode, setApplyingCode] = useState(false);
  const [scholarshipsModalOpen, setScholarshipsModalOpen] = useState(false);
  const [feeBreakupOpen, setFeeBreakupOpen] = useState(false);
  const feeBreakupTriggerRef = useRef<HTMLButtonElement>(null);
  const handleCloseFeeBreakup = useCallback(() => {
    setFeeBreakupOpen(false);
  }, []);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>('full');
  const [isPaying, setIsPaying] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);

  const [completedReceipt, setCompletedReceipt] = useState<{
    deliveryType: 'online' | 'classroom';
    referenceId: string;
    webRefId?: string;
    paymentId: string;
    amountPaid: number;
    balanceDue: number;
  } | null>(null);

  // Autofill strictly from signed-in student's saved profile details (still 100% editable)
  useEffect(() => {
    if (!user?.uid) {
      appliedProfileUidRef.current = null;
      appliedProfileValuesRef.current = {};
      return;
    }
    if (appliedProfileUidRef.current !== user.uid) {
      appliedProfileUidRef.current = user.uid;
      appliedProfileValuesRef.current = {};
    }

    const p = user as Record<string, any>;
    const prevApplied = appliedProfileValuesRef.current;
    const syncField = <T extends string>(
      key: string,
      candidate: T | '',
      current: string,
      setter: (val: T) => void
    ) => {
      if (!candidate || prevApplied[key] !== undefined || current) return;
      setter(candidate);
      prevApplied[key] = candidate;
    };

    syncField('studentName', user.name ? toTitleCaseWords(user.name) : '', studentName, setStudentName);
    const phoneDigits = formatDigitsOnly(user.phone || user.phoneNumber || p.mobile || '').slice(-10);
    syncField('studentPhone', phoneDigits.length === 10 ? phoneDigits : '', studentPhone, setStudentPhone);
    syncField('email', user.email ? formatLowercaseEmail(user.email) : '', email, setEmail);

    const catVal =
      typeof p.category === 'string' && ['General', 'OBC', 'SC', 'ST', 'EWS'].includes(p.category)
        ? (p.category as CategoryValue)
        : '';
    syncField('category', catVal, category, setCategory);

    const boardVal =
      typeof p.board === 'string'
        ? (EDUCATION_BOARDS as readonly string[]).find(
            (b) => b.toUpperCase() === p.board.trim().toUpperCase()
          ) || ''
        : '';
    syncField('board', boardVal, board, setBoard);

    const natVal =
      typeof p.nationality === 'string' &&
      (p.nationality.trim().toLowerCase() === 'india' ||
        p.nationality.trim().toLowerCase() === 'indian')
        ? 'India'
        : '';
    syncField('nationality', natVal, nationality, setNationality);

    const medVal = p.medium === 'English' || p.medium === 'Hindi' ? p.medium : '';
    syncField('medium', medVal, medium, setMedium);

    syncField(
      'previousSchool',
      typeof p.previousSchool === 'string' && p.previousSchool.trim() ? toTitleCaseWords(p.previousSchool) : '',
      previousSchool,
      setPreviousSchool
    );
    syncField(
      'previousPercentage',
      typeof p.previousPercentage === 'string' && p.previousPercentage.trim()
        ? formatPercentageInput(p.previousPercentage)
        : '',
      previousPercentage,
      setPreviousPercentage
    );

    const dobStr = user.dob ? String(user.dob).trim() : '';
    syncField('dob', /^\d{4}-\d{2}-\d{2}/.test(dobStr) ? dobStr.slice(0, 10) : '', dob, setDob);

    const genderVal =
      p.gender === 'Male' || p.gender === 'Female' || p.gender === 'Other' ? p.gender : '';
    syncField('gender', genderVal, gender, setGender);

    const bloodVal =
      user.bloodGroup && (BLOOD_GROUPS as readonly string[]).includes(user.bloodGroup) ? user.bloodGroup : '';
    syncField('bloodGroup', bloodVal, bloodGroup, setBloodGroup);

    const aadharDigits = formatDigitsOnly(String(p.aadharNumber || '')).slice(0, 12);
    syncField('aadharNumber', aadharDigits.length === 12 ? aadharDigits : '', aadharNumber, setAadharNumber);
    syncField(
      'apaarId',
      typeof p.apaarId === 'string' && p.apaarId.trim() ? formatUppercaseCode(p.apaarId) : '',
      apaarId,
      setApaarId
    );
    const emergDigits = formatDigitsOnly(String(p.emergencyContact || '')).slice(-10);
    syncField('emergencyContact', emergDigits.length === 10 ? emergDigits : '', emergencyContact, setEmergencyContact);

    syncField(
      'fatherName',
      typeof p.fatherName === 'string' && p.fatherName.trim() ? toTitleCaseWords(p.fatherName) : '',
      fatherName,
      setFatherName
    );
    const fatherDigits = formatDigitsOnly(String(p.fatherPhone || p.parentPhone || '')).slice(-10);
    syncField('fatherPhone', fatherDigits.length === 10 ? fatherDigits : '', fatherPhone, setFatherPhone);
    syncField(
      'fatherOccupation',
      typeof p.fatherOccupation === 'string' && p.fatherOccupation.trim()
        ? toTitleCaseWords(p.fatherOccupation)
        : '',
      fatherOccupation,
      setFatherOccupation
    );

    syncField(
      'motherName',
      typeof p.motherName === 'string' && p.motherName.trim() ? toTitleCaseWords(p.motherName) : '',
      motherName,
      setMotherName
    );
    const motherDigits = formatDigitsOnly(String(p.motherPhone || '')).slice(-10);
    syncField('motherPhone', motherDigits.length === 10 ? motherDigits : '', motherPhone, setMotherPhone);
    syncField(
      'motherOccupation',
      typeof p.motherOccupation === 'string' && p.motherOccupation.trim()
        ? toTitleCaseWords(p.motherOccupation)
        : '',
      motherOccupation,
      setMotherOccupation
    );

    syncField('address', user.address ? toTitleCaseWords(user.address) : '', address, setAddress);
    const stateVal =
      typeof p.state === 'string' && (STATE_OPTIONS as readonly string[]).includes(p.state) ? p.state : '';
    syncField('stateName', stateVal, stateName, setStateName);
    syncField(
      'city',
      typeof p.city === 'string' && p.city.trim() ? toTitleCaseWords(p.city) : '',
      city,
      setCity
    );
    const pinDigits = formatDigitsOnly(String(p.pincode || '')).slice(0, 6);
    syncField('pincode', pinDigits.length === 6 ? pinDigits : '', pincode, setPincode);
  }, [user]);

  // Ensure Online courses always use full payment and clamp active step cleanly
  useEffect(() => {
    if (isOnlineMode && paymentPlan !== 'full') {
      setPaymentPlan('full');
    }
    if (isOnlineMode && (activeStepId === 'idcard' || activeStepId === 'terms')) {
      setActiveStepId('student');
    }
  }, [isOnlineMode, paymentPlan, activeStepId]);

  // Pricing calculation
  const baseCourseFee = calculateCatalogCourseFee(catalog, course.slug, selectedMode);
  const bookingDepositAmount = getCatalogBookingDeposit(catalog, course.slug);
  const scholarshipDiscount = appliedScholarship ? appliedScholarship.discountAmount : 0;
  const netPayable = Math.max(0, baseCourseFee - scholarshipDiscount);
  const feeBreakup = calculateFeeBreakdown(netPayable);
  const canUseDeposit = !isOnlineMode && bookingDepositAmount > 0 && netPayable > bookingDepositAmount;
  const amountDueNow =
    canUseDeposit && paymentPlan === 'booking_deposit' ? bookingDepositAmount : netPayable;
  const balanceDue = Math.max(0, netPayable - amountDueNow);

  const handleSendQuickOtp = async () => {
    const cleanPhone = studentPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      toast({
        variant: 'destructive',
        title: 'Valid Mobile Required',
        description: 'Enter your 10-digit student mobile number to verify.',
      });
      return;
    }
    setOtpBusy(true);
    const res = await sendPhoneOtp(cleanPhone, 'student');
    setOtpBusy(false);
    if (res.success) {
      setOtpRequested(true);
      toast({
        title: 'OTP Sent',
        description: `${res.message} (Test OTP: 123456)`,
      });
    } else {
      toast({ variant: 'destructive', title: 'Error', description: res.message });
    }
  };

  const handleVerifyQuickOtp = async () => {
    const cleanPhone = studentPhone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10 || otpCode.trim().length < 4) {
      toast({
        variant: 'destructive',
        title: 'Invalid OTP',
        description: 'Enter the 6-digit OTP sent to your mobile.',
      });
      return;
    }
    setOtpBusy(true);
    const res = await verifyPhoneOtpAndLogin({
      phone: cleanPhone,
      otp: otpCode.trim(),
      role: 'student',
      name: studentName.trim() || undefined,
    });
    setOtpBusy(false);
    if (res.success && res.user) {
      login(res.user as any);
      setOtpRequested(false);
      toast({ title: 'Verified & Linked', description: 'Mobile number verified with your student account.' });
    } else {
      toast({ variant: 'destructive', title: 'Verification Failed', description: res.message });
    }
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressSandboxStudentPhoto(file, 360, 0.8);
    if (compressed) {
      setPhotoDataUrl(compressed);
      setStepError(null);
    }
  };

  const handleApplyScholarshipCode = async (overrideCode?: string) => {
    const targetCode = (overrideCode ?? scholarshipInput).trim().toUpperCase();
    if (!targetCode) return;
    setApplyingCode(true);
    const res = await validateCourseScholarshipAction({
      code: targetCode,
      courseFee: baseCourseFee,
    });
    setApplyingCode(false);
    if (res.valid) {
      setAppliedScholarship({
        code: res.code,
        label: res.label,
        discountAmount: res.discountAmount,
      });
      setScholarshipInput(res.code);
      setScholarshipsModalOpen(false);
      toast({ title: 'Scholarship Applied', description: res.message });
    } else {
      toast({ variant: 'destructive', title: 'Invalid Code', description: res.message });
    }
  };

  const validateAndAdvance = (stepId: StepId) => {
    setStepError(null);
    if (stepId === 'student') {
      if (studentName.trim().length < 2) {
        setStepError('Please enter student full name.');
        return;
      }
      if (!/^\d{10}$/.test(studentPhone.trim())) {
        setStepError('Please enter a valid 10-digit student mobile number.');
        return;
      }
      if (isOnlineMode) {
        if (!gender) {
          setStepError('Please select gender.');
          return;
        }
        if (!dob) {
          setStepError('Please enter date of birth.');
          return;
        }
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setStepError('Please enter a valid email ID.');
        return;
      }
      if (!isOnlineMode) {
        if (!category) {
          setStepError('Please select category.');
          return;
        }
        if (!board.trim()) {
          setStepError('Please select education board.');
          return;
        }
        if (!nationality) {
          setStepError('Please select nationality.');
          return;
        }
      }
    }

    if (stepId === 'idcard') {
      if (!photoDataUrl) {
        setStepError('Passport photograph is required for Classroom / Hybrid Student ID Card.');
        return;
      }
      if (!dob) {
        setStepError('Please enter date of birth.');
        return;
      }
      if (!gender) {
        setStepError('Please select gender.');
        return;
      }
      if (aadharNumber && !/^\d{12}$/.test(aadharNumber.trim())) {
        setStepError('Aadhaar number must be 12 digits if provided.');
        return;
      }
      if (!emergencyContact && /^\d{10}$/.test(studentPhone.trim())) {
        setEmergencyContact(studentPhone.trim());
      }
    }

    if (stepId === 'parent') {
      if (fatherName.trim().length < 2) {
        setStepError("Please enter father's full name.");
        return;
      }
      if (!/^\d{10}$/.test(fatherPhone.trim())) {
        setStepError("Please enter a valid 10-digit father's mobile number.");
        return;
      }
      if (motherPhone.trim() && !/^\d{10}$/.test(motherPhone.trim())) {
        setStepError("Mother's mobile number must be 10 digits if entered.");
        return;
      }
    }

    if (stepId === 'address') {
      if (address.trim().length < 5) {
        setStepError('Please enter complete residential address.');
        return;
      }
      if (!stateName.trim() || city.trim().length < 2) {
        setStepError('Please enter state and city.');
        return;
      }
      if (!/^\d{6}$/.test(pincode.trim())) {
        setStepError('Please enter a valid 6-digit PIN code.');
        return;
      }
    }

    if (stepId === 'terms') {
      if (!acceptedTerms) {
        setStepError('Please accept the Terms & Consent declaration to proceed.');
        return;
      }
    }

    const currentIdx = activeSteps.indexOf(stepId);
    const nextIdx = Math.min(activeSteps.length - 1, currentIdx + 1);
    setUnlockedStepIdx((prev) => Math.max(prev, nextIdx));
    setActiveStepId(activeSteps[nextIdx]);
  };

  const ensureRazorpayLoaded = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const completeCheckoutSubmission = async (paymentId: string, orderId: string = '') => {
    const saveRes = await submitCourseCheckoutAction({
      courseSlug: normalizedSlug,
      courseTitle,
      classApplied,
      stream: resolvedStream,
      mode: selectedMode,
      language: selectedLanguage,
      startDate: selectedDate,
      branch: isOnlineMode ? 'Live Online' : selectedBranch,
      admissionSession: sessionParam,
      userId: user?.uid || `phone_${studentPhone.trim()}_student`,
      studentName: toTitleCaseWords(studentName.trim()),
      studentPhone: studentPhone.trim(),
      email: formatLowercaseEmail(email.trim()),
      category,
      board,
      nationality,
      medium,
      previousSchool: toTitleCaseWords(previousSchool.trim()),
      previousPercentage: formatPercentageInput(previousPercentage.trim()),
      dob,
      gender,
      bloodGroup,
      aadharNumber: aadharNumber.trim(),
      apaarId: formatUppercaseCode(apaarId.trim()),
      emergencyContact: (emergencyContact || fatherPhone || studentPhone).trim(),
      photoDataUrl,
      fatherName: toTitleCaseWords(fatherName.trim()),
      fatherPhone: fatherPhone.trim(),
      fatherOccupation: toTitleCaseWords(fatherOccupation.trim()),
      motherName: toTitleCaseWords(motherName.trim()),
      motherPhone: motherPhone.trim(),
      motherOccupation: toTitleCaseWords(motherOccupation.trim()),
      address: toTitleCaseWords(address.trim()),
      state: stateName,
      city: toTitleCaseWords(city.trim()),
      pincode: pincode.trim(),
      acceptedTerms: true,
      courseFee: baseCourseFee,
      scholarshipCode: appliedScholarship?.code || '',
      scholarshipLabel: appliedScholarship?.label || '',
      scholarshipDiscount,
      netPayable,
      paymentPlan: canUseDeposit ? paymentPlan : 'full',
      amountPaid: amountDueNow,
      balanceDue,
      razorpayPaymentId: paymentId,
      razorpayOrderId: orderId,
    });

    setIsPaying(false);
    if (!saveRes.success) {
      toast({
        variant: 'destructive',
        title: amountDueNow <= 0 ? 'Submission Issue' : 'Payment Captured — Submission Issue',
        description:
          amountDueNow <= 0
            ? saveRes.message
            : `${saveRes.message} Payment ID: ${paymentId}`,
      });
      return;
    }

    setCompletedReceipt({
      deliveryType: saveRes.deliveryType || (isOnlineMode ? 'online' : 'classroom'),
      referenceId: saveRes.referenceId || '',
      webRefId: saveRes.webRefId,
      paymentId,
      amountPaid: amountDueNow,
      balanceDue,
    });
  };

  const handlePayAndSubmit = async () => {
    setStepError(null);
    if (!isOnlineMode && !acceptedTerms) {
      setActiveStepId('terms');
      setStepError('Please accept Terms & Consent first.');
      return;
    }

    try {
      setIsPaying(true);

      // Direct submission bypass when testing fee / waiver net payable is ₹0
      if (amountDueNow <= 0) {
        const testPaymentId = `FREE-TEST-${Date.now().toString().slice(-6)}`;
        await completeCheckoutSubmission(testPaymentId, '');
        return;
      }

      const loaded = await ensureRazorpayLoaded();
      if (!loaded) {
        toast({
          variant: 'destructive',
          title: 'Payment Service Unavailable',
          description: 'Unable to load Razorpay checkout. Please check your internet connection.',
        });
        setIsPaying(false);
        return;
      }

      const orderRes = await createRazorpayOrder({
        amount: amountDueNow * 100,
        currency: 'INR',
      });

      if (!orderRes.success || !orderRes.orderId) {
        toast({
          variant: 'destructive',
          title: 'Order Error',
          description: orderRes.message || 'Could not initiate Razorpay order.',
        });
        setIsPaying(false);
        return;
      }

      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_RKEYtYbYMDeMpw';
      const options = {
        key: razorpayKey,
        amount: orderRes.amount,
        currency: orderRes.currency || 'INR',
        name: 'IDL Education',
        description: `${courseTitle} (${selectedMode})${!isOnlineMode ? ` - ${selectedBranch}` : ''}`,
        order_id: orderRes.orderId,
        prefill: {
          name: toTitleCaseWords(studentName.trim()),
          email: formatLowercaseEmail(email.trim()),
          contact: studentPhone.trim(),
        },
        theme: { color: '#155EEF' },
        handler: async (response: any) => {
          await completeCheckoutSubmission(
            response.razorpay_payment_id,
            response.razorpay_order_id || orderRes.orderId
          );
        },
        modal: {
          ondismiss: () => setIsPaying(false),
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', (resp: any) => {
        setIsPaying(false);
        toast({
          variant: 'destructive',
          title: 'Payment Failed',
          description: resp?.error?.description || 'Transaction was cancelled or failed.',
        });
      });
      rzp.open();
    } catch (err: any) {
      setIsPaying(false);
      toast({
        variant: 'destructive',
        title: 'Checkout Error',
        description: err?.message || 'Unable to process checkout.',
      });
    }
  };

  const renderAccordionHeader = (
    stepId: StepId,
    title: string,
    _iconBgClass: string,
    IconComponent: React.ComponentType<{ className?: string }>
  ) => {
    const stepIndex = activeSteps.indexOf(stepId);
    const isUnlocked = stepIndex !== -1 && stepIndex <= unlockedStepIdx;
    const isActive = activeStepId === stepId;
    const isDone = stepIndex !== -1 && stepIndex < unlockedStepIdx && activeStepId !== stepId;

    return (
      <button
        type="button"
        disabled={!isUnlocked}
        onClick={() => {
          if (!isUnlocked) return;
          setStepError(null);
          setActiveStepId(stepId);
        }}
        className={cn(
          'w-full min-h-[58px] px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left transition-colors',
          isUnlocked ? 'cursor-pointer hover:bg-[#F7FAFE] dark:hover:bg-slate-800/40' : 'cursor-not-allowed',
          isActive && 'bg-white dark:bg-slate-900 border-b border-[#E6EDF6] dark:border-slate-800'
        )}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            className={cn(
              'w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-colors',
              isActive
                ? 'bg-[#EEF4FF] border border-[#C9DDFB] text-[#155EEF] dark:bg-blue-950/60 dark:border-blue-800 dark:text-blue-400'
                : isDone
                  ? 'bg-[#EEF4FF] border border-[#DCE6F3] text-[#155EEF] dark:bg-blue-950/50 dark:border-blue-900 dark:text-blue-400'
                  : isUnlocked
                    ? 'bg-[#F7FAFE] border border-[#E6EDF6] text-[#475569] dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                    : 'bg-[#F7FAFE] border border-[#EDF1F7] text-[#94A3B8] dark:bg-slate-800/40 dark:border-slate-800 dark:text-slate-500'
            )}
          >
            <IconComponent className="w-4 h-4 stroke-[1.85]" />
          </span>
          <span
            className={cn(
              'text-[12.5px] sm:text-[13px] font-bold uppercase tracking-[0.045em] truncate transition-colors',
              isActive || isDone
                ? 'text-[#071B44] dark:text-white'
                : isUnlocked
                  ? 'text-[#334155] dark:text-slate-200'
                  : 'text-[#94A3B8] dark:text-slate-500'
            )}
          >
            {title}
          </span>
        </div>

        <div className="shrink-0 flex items-center gap-2">
          {!isUnlocked ? (
            <Lock className="w-3.5 h-3.5 text-[#94A3B8]" aria-hidden="true" />
          ) : isActive ? (
            <ChevronUp className="w-4 h-4 text-[#155EEF] dark:text-blue-400 stroke-[2]" aria-hidden="true" />
          ) : isDone ? (
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#155EEF]">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#155EEF]" />
              <span>Edit</span>
            </span>
          ) : (
            <ChevronDown className="w-4 h-4 text-[#94A3B8]" aria-hidden="true" />
          )}
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7FAFE] dark:bg-slate-950 text-[#071B44] dark:text-slate-100 py-5 sm:py-8 lg:py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main 2-Column Checkout Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 xl:gap-10 items-start">
          {/* LEFT COLUMN: Stepped Student Profile + Review and Pay */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-3.5 min-w-0">
            {/* STEP 1: STUDENT DETAILS */}
            <div className={CHECKOUT_CARD_CLASS}>
              {renderAccordionHeader(
                'student',
                'Student Details',
                '',
                GraduationCap
              )}

              {activeStepId === 'student' && (
                <div className="p-4 sm:p-6 space-y-4">
                  {/* Inline Auth Link / OTP Quick Verify */}
                  {!user ? (
                    <div className="rounded-[10px] bg-[#F3F7FD] dark:bg-slate-800/50 border border-[#DCE6F3] dark:border-slate-700/80 px-3.5 py-2.5 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                        <span className="font-medium text-[#334155] dark:text-slate-200 leading-relaxed">
                          Link or verify your Student Mobile via OTP, or{' '}
                          <Link
                            href={`/login?redirect=${encodeURIComponent(`/courses/${normalizedSlug}/enroll?${searchParams.toString()}`)}`}
                            className="text-[#155EEF] font-semibold underline underline-offset-2 hover:text-[#071B44] transition-colors"
                          >
                            Sign in to existing account
                          </Link>
                        </span>
                      </div>
                      {otpRequested && (
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={otpCode}
                            onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setOtpCode)}
                            placeholder="Enter 6-digit OTP (123456)"
                            className="h-10 flex-1 px-3 rounded-[10px] border border-[#DCE6F3] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#071B44] dark:text-white outline-none focus:border-[#155EEF] focus:ring-2 focus:ring-[#155EEF]/12"
                          />
                          <Button
                            type="button"
                            size="sm"
                            disabled={otpBusy}
                            onClick={handleVerifyQuickOtp}
                            className="h-10 px-4 bg-[#0B1F4B] hover:bg-[#12306E] text-white text-xs font-semibold rounded-[10px] cursor-pointer"
                          >
                            {otpBusy ? 'Verifying...' : 'Verify OTP'}
                          </Button>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="rounded-[10px] bg-[#F3F7FD] dark:bg-slate-800/50 border border-[#DCE6F3] dark:border-slate-700/80 px-3.5 py-2.5 flex items-center gap-2 text-[12px] text-[#334155] dark:text-slate-200 font-medium">
                      <UserCheck className="w-4 h-4 text-[#155EEF] shrink-0" />
                      <span className="truncate">
                        Signed in as{' '}
                        {user.name
                          ? toTitleCaseWords(user.name)
                          : user.email
                            ? formatLowercaseEmail(user.email)
                            : user.phone}
                      </span>
                    </div>
                  )}

                  {isOnlineMode ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                      <div>
                        <CheckoutFieldLabel required>Student Full Name</CheckoutFieldLabel>
                        <input
                          type="text"
                          autoCapitalize="words"
                          value={studentName}
                          onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setStudentName)}
                          placeholder="e.g. Aarav Sharma"
                          className={CHECKOUT_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Student Mobile Number</CheckoutFieldLabel>
                        <div className="flex gap-2">
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={studentPhone}
                            onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setStudentPhone)}
                            placeholder="10-digit mobile"
                            className={CHECKOUT_INPUT_CLASS}
                          />
                          {!user && (
                            <button
                              type="button"
                              disabled={otpBusy}
                              onClick={handleSendQuickOtp}
                              className="shrink-0 h-[42px] px-3.5 rounded-[10px] border border-[#155EEF] bg-[#EEF4FF]/60 text-[#155EEF] text-xs font-semibold hover:bg-[#EEF4FF] cursor-pointer transition-colors"
                            >
                              {otpRequested ? 'Resend' : 'OTP'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Gender</CheckoutFieldLabel>
                        <div className="grid grid-cols-3 h-[42px] p-1 rounded-[10px] border border-[#DCE6F3] dark:border-slate-700 bg-[#F5F8FD] dark:bg-slate-950 gap-1">
                          {(['Male', 'Female', 'Other'] as const).map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setGender(g)}
                              className={cn(
                                'h-full rounded-[7px] text-[13px] transition-all cursor-pointer',
                                gender === g
                                  ? 'bg-[#EEF4FF] dark:bg-slate-800 text-[#155EEF] dark:text-blue-300 font-semibold border border-[#155EEF]/55'
                                  : 'bg-transparent border border-transparent text-[#475569] hover:text-[#071B44] dark:text-slate-400 dark:hover:text-white font-medium'
                              )}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Date of birth</CheckoutFieldLabel>
                        <input
                          type="date"
                          value={dob}
                          onChange={(e) => setDob(e.target.value)}
                          className={CHECKOUT_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Email ID</CheckoutFieldLabel>
                        <input
                          type="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={email}
                          onChange={(e) => handleFormattedChange(e, formatLowercaseEmail, setEmail)}
                          placeholder="Enter e-mail Id"
                          className={CHECKOUT_INPUT_CLASS}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                      <div>
                        <CheckoutFieldLabel required>Student Full Name</CheckoutFieldLabel>
                        <input
                          type="text"
                          autoCapitalize="words"
                          value={studentName}
                          onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setStudentName)}
                          placeholder="e.g. Aarav Sharma"
                          className={CHECKOUT_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Student Mobile Number</CheckoutFieldLabel>
                        <div className="flex gap-2">
                          <input
                            type="tel"
                            inputMode="numeric"
                            maxLength={10}
                            value={studentPhone}
                            onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setStudentPhone)}
                            placeholder="10-digit mobile"
                            className={CHECKOUT_INPUT_CLASS}
                          />
                          {!user && (
                            <button
                              type="button"
                              disabled={otpBusy}
                              onClick={handleSendQuickOtp}
                              className="shrink-0 h-[42px] px-3.5 rounded-[10px] border border-[#155EEF] bg-[#EEF4FF]/60 text-[#155EEF] text-xs font-semibold hover:bg-[#EEF4FF] cursor-pointer transition-colors"
                            >
                              {otpRequested ? 'Resend' : 'OTP'}
                            </button>
                          )}
                        </div>
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Email ID</CheckoutFieldLabel>
                        <input
                          type="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          value={email}
                          onChange={(e) => handleFormattedChange(e, formatLowercaseEmail, setEmail)}
                          placeholder="student@example.com"
                          className={CHECKOUT_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Category</CheckoutFieldLabel>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as CategoryValue | '')}
                          className={cn(CHECKOUT_INPUT_CLASS, !category && 'text-[#94A3B8] dark:text-slate-500')}
                        >
                          <option value="">Select Category</option>
                          {(['General', 'OBC', 'SC', 'ST', 'EWS'] as const).map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Education board</CheckoutFieldLabel>
                        <select
                          value={board}
                          onChange={(e) => setBoard(e.target.value)}
                          className={cn(CHECKOUT_INPUT_CLASS, !board && 'text-[#94A3B8] dark:text-slate-500')}
                        >
                          <option value="">Select Board</option>
                          {EDUCATION_BOARDS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <CheckoutFieldLabel required>Nationality</CheckoutFieldLabel>
                        <button
                          type="button"
                          role="radio"
                          aria-checked={nationality === 'India'}
                          onClick={() => setNationality((prev) => (prev === 'India' ? '' : 'India'))}
                          className={cn(
                            'group w-full h-[42px] px-3.5 rounded-[10px] border bg-white dark:bg-slate-950 flex items-center gap-2.5 text-left transition-all cursor-pointer outline-none focus-visible:border-[#155EEF] focus-visible:ring-2 focus-visible:ring-[#155EEF]/12',
                            nationality === 'India'
                              ? 'border-[#155EEF]/60 bg-[#EEF4FF]/45 dark:border-blue-500/60'
                              : 'border-[#DCE6F3] dark:border-slate-700 hover:border-[#BFD2EE]'
                          )}
                        >
                          <span
                            className={cn(
                              'w-[16px] h-[16px] rounded-full flex items-center justify-center transition-all duration-150 shrink-0',
                              nationality === 'India'
                                ? 'border-[2px] border-[#155EEF] bg-white dark:bg-slate-900 shadow-[0_0_0_2px_rgba(21,94,239,0.12)]'
                                : 'border-[1.5px] border-slate-300 dark:border-slate-600 bg-transparent group-hover:border-slate-400'
                            )}
                          >
                            {nationality === 'India' && (
                              <span className="w-[6px] h-[6px] rounded-full bg-[#155EEF]" />
                            )}
                          </span>
                          <span
                            className={cn(
                              'text-[13.5px] leading-none transition-colors',
                              nationality === 'India'
                                ? 'font-semibold text-[#071B44] dark:text-white'
                                : 'font-medium text-[#475569] dark:text-slate-300 group-hover:text-[#071B44]'
                            )}
                          >
                            India
                          </span>
                        </button>
                      </div>

                      <div>
                        <CheckoutFieldLabel optional>Previous School Name</CheckoutFieldLabel>
                        <input
                          type="text"
                          autoCapitalize="words"
                          value={previousSchool}
                          onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setPreviousSchool)}
                          placeholder="School name"
                          className={CHECKOUT_INPUT_CLASS}
                        />
                      </div>

                      <div>
                        <CheckoutFieldLabel optional>Medium &amp; Previous %</CheckoutFieldLabel>
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={medium}
                            onChange={(e) => setMedium(e.target.value)}
                            className={cn(CHECKOUT_INPUT_CLASS, 'px-2.5', !medium && 'text-[#94A3B8] dark:text-slate-500')}
                          >
                            <option value="">Medium</option>
                            <option value="English">English</option>
                            <option value="Hindi">Hindi</option>
                          </select>
                          <input
                            type="text"
                            maxLength={6}
                            value={previousPercentage}
                            onChange={(e) =>
                              handleFormattedChange(e, formatPercentageInput, setPreviousPercentage)
                            }
                            placeholder="% (e.g. 92%)"
                            className={CHECKOUT_INPUT_CLASS}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {stepError && activeStepId === 'student' && (
                    <p className="rounded-[8px] bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 px-3 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                      {stepError}
                    </p>
                  )}

                  <div className="pt-1">
                    <Button
                      type="button"
                      onClick={() => validateAndAdvance('student')}
                      className={CHECKOUT_SAVE_BTN_CLASS}
                    >
                      Save &amp; continue
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* STEP 2 (Classroom / Hybrid only): ID CARD DETAILS */}
            {!isOnlineMode && (
            <div className={CHECKOUT_CARD_CLASS}>
              {renderAccordionHeader(
                'idcard',
                'ID Card Details',
                '',
                IdCard
              )}

              {activeStepId === 'idcard' && (
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-[12px] bg-[#F7FAFE] dark:bg-slate-800/60 border border-[#E6EDF6] dark:border-slate-700">
                    <div className="w-[82px] h-[104px] rounded-[10px] bg-white dark:bg-slate-900 border border-dashed border-[#BFD2EE] dark:border-slate-600 flex items-center justify-center overflow-hidden shrink-0">
                      {photoDataUrl ? (
                        <img
                          src={photoDataUrl}
                          alt="Student passport"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="text-[10px] font-semibold text-[#94A3B8] text-center px-2">
                          Passport Photo
                        </span>
                      )}
                    </div>
                    <div className="flex-1 text-center sm:text-left space-y-1.5">
                      <p className="text-[12.5px] font-bold text-[#071B44] dark:text-white">
                        Student Passport Photograph {!isOnlineMode && <span className="text-rose-500/90">*</span>}
                      </p>
                      <p className="text-[12px] text-[#64748B] dark:text-slate-400">
                        {isOnlineMode
                          ? 'Optional for Online students.'
                          : 'Used directly on your Physical ID Card & ERP Admission profile once approved.'}
                      </p>
                      <input
                        ref={photoInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoSelect}
                        className="hidden"
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => photoInputRef.current?.click()}
                        className="h-9 rounded-[10px] text-xs font-semibold gap-1.5 border-[#DCE6F3] bg-white text-[#071B44] hover:bg-[#EEF4FF] hover:border-[#BFD2EE] cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-[#155EEF]" />
                        <span>{photoDataUrl ? 'Change Photo' : 'Upload Photo'}</span>
                      </Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                    <div>
                      <CheckoutFieldLabel required>Date of Birth</CheckoutFieldLabel>
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <CheckoutFieldLabel required>Gender</CheckoutFieldLabel>
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value as any)}
                        className={cn(CHECKOUT_INPUT_CLASS, !gender && 'text-[#94A3B8] dark:text-slate-500')}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>

                    <div>
                      <CheckoutFieldLabel optional>Blood Group</CheckoutFieldLabel>
                      <select
                        value={bloodGroup}
                        onChange={(e) => setBloodGroup(e.target.value)}
                        className={cn(CHECKOUT_INPUT_CLASS, !bloodGroup && 'text-[#94A3B8] dark:text-slate-500')}
                      >
                        <option value="">Select Blood Group</option>
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <CheckoutFieldLabel optional>Emergency Contact Number</CheckoutFieldLabel>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={emergencyContact}
                        onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setEmergencyContact)}
                        placeholder="10-digit emergency contact"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <CheckoutFieldLabel optional>Aadhaar Number</CheckoutFieldLabel>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        value={aadharNumber}
                        onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setAadharNumber)}
                        placeholder="12-digit Aadhaar"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <CheckoutFieldLabel optional>APAAR / ABC ID</CheckoutFieldLabel>
                      <input
                        type="text"
                        autoCapitalize="characters"
                        value={apaarId}
                        onChange={(e) => handleFormattedChange(e, formatUppercaseCode, setApaarId)}
                        placeholder="APAAR ID"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {stepError && activeStepId === 'idcard' && (
                    <p className="rounded-[8px] bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 px-3 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                      {stepError}
                    </p>
                  )}

                  <Button
                    type="button"
                    onClick={() => validateAndAdvance('idcard')}
                    className={CHECKOUT_SAVE_BTN_CLASS}
                  >
                    Save &amp; continue
                  </Button>
                </div>
              )}
            </div>
            )}

            {/* STEP: PARENT'S DETAILS */}
            <div className={CHECKOUT_CARD_CLASS}>
              {renderAccordionHeader(
                'parent',
                "Parent's Details",
                '',
                Users
              )}

              {activeStepId === 'parent' && (
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-4">
                    <div>
                      <CheckoutFieldLabel required>Father&apos;s Full Name</CheckoutFieldLabel>
                      <input
                        type="text"
                        autoCapitalize="words"
                        value={fatherName}
                        onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setFatherName)}
                        placeholder="Father's name"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <CheckoutFieldLabel required>Father&apos;s Mobile Number</CheckoutFieldLabel>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={fatherPhone}
                        onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setFatherPhone)}
                        placeholder="10-digit father mobile"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    {!isOnlineMode && (
                    <div>
                      <CheckoutFieldLabel optional>Father&apos;s Occupation</CheckoutFieldLabel>
                      <input
                        type="text"
                        autoCapitalize="words"
                        value={fatherOccupation}
                        onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setFatherOccupation)}
                        placeholder="Occupation"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>
                    )}

                    <div>
                      <CheckoutFieldLabel optional>Mother&apos;s Full Name</CheckoutFieldLabel>
                      <input
                        type="text"
                        autoCapitalize="words"
                        value={motherName}
                        onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setMotherName)}
                        placeholder="Mother's name"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    {!isOnlineMode && (
                    <>
                    <div>
                      <CheckoutFieldLabel optional>Mother&apos;s Mobile Number</CheckoutFieldLabel>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={motherPhone}
                        onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setMotherPhone)}
                        placeholder="10-digit mobile"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <CheckoutFieldLabel optional>Mother&apos;s Occupation</CheckoutFieldLabel>
                      <input
                        type="text"
                        autoCapitalize="words"
                        value={motherOccupation}
                        onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setMotherOccupation)}
                        placeholder="Occupation"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>
                    </>
                    )}
                  </div>

                  {stepError && activeStepId === 'parent' && (
                    <p className="rounded-[8px] bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 px-3 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                      {stepError}
                    </p>
                  )}

                  <Button
                    type="button"
                    onClick={() => validateAndAdvance('parent')}
                    className={CHECKOUT_SAVE_BTN_CLASS}
                  >
                    Save &amp; continue
                  </Button>
                </div>
              )}
            </div>

            {/* STEP: COMMUNICATION ADDRESS */}
            <div className={CHECKOUT_CARD_CLASS}>
              {renderAccordionHeader(
                'address',
                'Communication Address',
                '',
                MapPin
              )}

              {activeStepId === 'address' && (
                <div className="p-4 sm:p-6 space-y-4">
                  <div>
                    <CheckoutFieldLabel required>Full Residential Address</CheckoutFieldLabel>
                    <input
                      type="text"
                      autoCapitalize="words"
                      value={address}
                      onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setAddress)}
                      placeholder="House No., Street, Sector / Locality"
                      className={CHECKOUT_INPUT_CLASS}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-4 gap-y-4">
                    <div>
                      <CheckoutFieldLabel required>State</CheckoutFieldLabel>
                      <select
                        value={stateName}
                        onChange={(e) => setStateName(e.target.value)}
                        className={cn(CHECKOUT_INPUT_CLASS, !stateName && 'text-[#94A3B8] dark:text-slate-500')}
                      >
                        <option value="">Select State</option>
                        {STATE_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <CheckoutFieldLabel required>City</CheckoutFieldLabel>
                      <input
                        type="text"
                        autoCapitalize="words"
                        value={city}
                        onChange={(e) => handleFormattedChange(e, toTitleCaseWords, setCity)}
                        placeholder="e.g. New Delhi"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <CheckoutFieldLabel required>PIN Code</CheckoutFieldLabel>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => handleFormattedChange(e, formatDigitsOnly, setPincode)}
                        placeholder="6-digit PIN"
                        className={CHECKOUT_INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {stepError && activeStepId === 'address' && (
                    <p className="rounded-[8px] bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 px-3 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                      {stepError}
                    </p>
                  )}

                  <Button
                    type="button"
                    onClick={() => validateAndAdvance('address')}
                    className={CHECKOUT_SAVE_BTN_CLASS}
                  >
                    Save &amp; continue
                  </Button>
                </div>
              )}
            </div>

            {/* STEP 5 (Classroom / Hybrid only): TERMS & CONSENT */}
            {!isOnlineMode && (
            <div className={CHECKOUT_CARD_CLASS}>
              {renderAccordionHeader(
                'terms',
                'Terms & Consent',
                '',
                FileText
              )}

              {activeStepId === 'terms' && (
                <div className="p-4 sm:p-6 space-y-4">
                  <div className="rounded-[12px] bg-[#F3F7FD] dark:bg-slate-800/60 border border-[#DCE6F3] dark:border-slate-700 p-4 text-[12.5px] text-[#475569] dark:text-slate-300 space-y-1.5">
                    <p className="font-bold text-[#071B44] dark:text-white flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#155EEF] shrink-0" />
                      <span>Classroom ERP Approval &amp; Seat Allocation Policy</span>
                    </p>
                    <p className="leading-relaxed">
                      Your submitted profile &amp; payment will first go to IDL Branch Admin for verification, Student ID assignment, and Classroom batch allocation before activating in our ERP.
                    </p>
                  </div>

                  <label className="flex items-start gap-2.5 text-[12.5px] sm:text-[13px] text-[#334155] dark:text-slate-300 cursor-pointer select-none leading-relaxed">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="mt-0.5 w-4 h-4 rounded border-[#DCE6F3] accent-[#0B1F4B] shrink-0"
                    />
                    <span>
                      I confirm that all student, ID card, parent, and address details entered above are accurate and agree to IDL Education&apos;s enrollment &amp; fee terms.
                    </span>
                  </label>

                  {stepError && activeStepId === 'terms' && (
                    <p className="rounded-[8px] bg-rose-50/80 dark:bg-rose-950/40 border border-rose-200/70 dark:border-rose-900/50 px-3 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                      {stepError}
                    </p>
                  )}

                  <Button
                    type="button"
                    onClick={() => validateAndAdvance('terms')}
                    className={CHECKOUT_SAVE_BTN_CLASS}
                  >
                    Save &amp; continue
                  </Button>
                </div>
              )}
            </div>
            )}

            {/* REVIEW AND PAY HEADING */}
            <div className="pt-3 space-y-3.5">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="w-[3px] h-[18px] rounded-full bg-[#155EEF] shrink-0"
                />
                <h2 className="text-[18px] sm:text-[19px] leading-snug font-bold text-[#071B44] dark:text-white tracking-[-0.02em]">
                  Review &amp; Pay
                </h2>
              </div>

              {/* STEP: PAYMENT METHOD */}
              <div className={CHECKOUT_CARD_CLASS}>
                {renderAccordionHeader(
                  'payment',
                  'Payment Method',
                  '',
                  CreditCard
                )}

                {activeStepId === 'payment' && (
                  <div className="p-4 sm:p-6 space-y-4">
                    {canUseDeposit && (
                      <div className="space-y-2.5">
                        <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#64748B]">
                          Choose Payment Option
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setPaymentPlan('full')}
                            className={cn(
                              'p-4 rounded-[12px] border text-left transition-all cursor-pointer',
                              paymentPlan === 'full'
                                ? 'bg-[#EEF4FF] border-[#155EEF] ring-1 ring-[#155EEF]/15 dark:bg-blue-950/50 dark:border-blue-600'
                                : 'bg-white dark:bg-slate-900 border-[#DCE6F3] dark:border-slate-700 hover:border-[#BFD2EE]'
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#071B44] dark:text-white">
                                Full Course Fee
                              </span>
                              {paymentPlan === 'full' && (
                                <Check className="w-4 h-4 text-[#155EEF]" />
                              )}
                            </div>
                            <p className="text-[16px] font-extrabold text-[#071B44] dark:text-white mt-1.5 tabular-nums">
                              ₹{netPayable.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11.5px] text-[#64748B] mt-0.5">
                              Zero remaining balance in ERP
                            </p>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPaymentPlan('booking_deposit')}
                            className={cn(
                              'p-4 rounded-[12px] border text-left transition-all cursor-pointer',
                              paymentPlan === 'booking_deposit'
                                ? 'bg-[#EEF4FF] border-[#155EEF] ring-1 ring-[#155EEF]/15 dark:bg-blue-950/50 dark:border-blue-600'
                                : 'bg-white dark:bg-slate-900 border-[#DCE6F3] dark:border-slate-700 hover:border-[#BFD2EE]'
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#071B44] dark:text-white">
                                Seat Booking Deposit
                              </span>
                              {paymentPlan === 'booking_deposit' && (
                                <Check className="w-4 h-4 text-[#155EEF]" />
                              )}
                            </div>
                            <p className="text-[16px] font-extrabold text-[#071B44] dark:text-white mt-1.5 tabular-nums">
                              ₹{bookingDepositAmount.toLocaleString('en-IN')}
                            </p>
                            <p className="text-[11.5px] text-[#64748B] mt-0.5">
                              Balance ₹{(netPayable - bookingDepositAmount).toLocaleString('en-IN')} in ERP after approval
                            </p>
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="rounded-[12px] bg-[#F7FAFE] dark:bg-slate-800/60 border border-[#E6EDF6] dark:border-slate-700 px-4 py-3 text-[12.5px] divide-y divide-[#E6EDF6] dark:divide-slate-700/80">
                      <div className="py-2 first:pt-0 flex justify-between gap-3">
                        <span className="text-[#64748B]">Student Name</span>
                        <span className="font-semibold text-[#071B44] dark:text-white text-right">{studentName}</span>
                      </div>
                      <div className="py-2 flex justify-between gap-3">
                        <span className="text-[#64748B]">Father&apos;s Name</span>
                        <span className="font-semibold text-[#071B44] dark:text-white text-right">{fatherName}</span>
                      </div>
                      <div className="py-2 last:pb-0 flex justify-between gap-3">
                        <span className="text-[#64748B]">Mode &amp; Campus</span>
                        <span className="font-semibold text-[#071B44] dark:text-white text-right">
                          {selectedMode === 'Offline' ? 'Classroom' : selectedMode} •{' '}
                          {isOnlineMode ? 'Live Online' : selectedBranch}
                        </span>
                      </div>
                    </div>

                    <Button
                      type="button"
                      disabled={isPaying}
                      onClick={handlePayAndSubmit}
                      className="w-full h-[50px] rounded-[10px] bg-[#0B1F4B] hover:bg-[#12306E] text-white text-[14.5px] font-bold tracking-[0.005em] cursor-pointer shadow-[0_6px_16px_-8px_rgba(11,31,75,0.45)] hover:-translate-y-[1px] active:translate-y-0 transition-all duration-150"
                    >
                      {isPaying
                        ? amountDueNow <= 0
                          ? 'Submitting Enrollment...'
                          : 'Opening Razorpay Checkout...'
                        : amountDueNow <= 0
                          ? 'Submit Enrollment (₹0 Test)'
                          : `Pay ₹${amountDueNow.toLocaleString('en-IN')} & Submit Admission`}
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Unified Course & Payment Summary */}
          <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-[84px] lg:self-start lg:max-h-[calc(100vh-100px)] lg:overflow-y-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
            <div className={CHECKOUT_CARD_CLASS}>
              {/* 1. Course Header Block */}
              <div className="px-5 py-4 bg-[#F7FAFE] dark:bg-slate-800/50 border-b border-[#E6EDF6] dark:border-slate-800">
                <h3 className="text-[14px] sm:text-[14.5px] font-extrabold text-[#071B44] dark:text-white uppercase leading-[1.35] tracking-[-0.015em] text-balance">
                  {courseTitle}
                </h3>
                <p className="text-[12px] font-medium text-[#64748B] dark:text-slate-400 mt-1">
                  {classApplied} • {course.durationLabel}
                </p>
              </div>

              {/* 2. Selected Course Preferences */}
              <div className="px-5 py-3.5 space-y-2.5 text-[12.5px]">
                  {/* Language */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#64748B] dark:text-slate-400">Language</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSummaryField((p) => (p === 'language' ? null : 'language'))
                      }
                      className="group inline-flex items-center gap-1.5 font-semibold text-[#071B44] dark:text-white hover:text-[#155EEF] cursor-pointer transition-colors"
                    >
                      <span>{selectedLanguage}</span>
                      <Pencil className="w-3 h-3 text-[#94A3B8] group-hover:text-[#155EEF] transition-colors" />
                    </button>
                  </div>
                  {editingSummaryField === 'language' && (
                    <SummaryOptionList
                      options={course.languages?.length ? course.languages : ['English']}
                      selectedValue={selectedLanguage}
                      onSelect={(lang) => {
                        setSelectedLanguage(lang);
                        setEditingSummaryField(null);
                      }}
                    />
                  )}

                  {/* Start Date */}
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#64748B] dark:text-slate-400">Start Date</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSummaryField((p) => (p === 'date' ? null : 'date'))
                      }
                      className="group inline-flex items-center gap-1.5 font-semibold text-[#071B44] dark:text-white hover:text-[#155EEF] cursor-pointer transition-colors tabular-nums"
                    >
                      <span>{selectedDate}</span>
                      <Pencil className="w-3 h-3 text-[#94A3B8] group-hover:text-[#155EEF] transition-colors" />
                    </button>
                  </div>
                  {editingSummaryField === 'date' && (
                    <SummaryOptionList
                      options={course.startDates}
                      selectedValue={selectedDate}
                      onSelect={(d) => {
                        setSelectedDate(d);
                        setEditingSummaryField(null);
                      }}
                    />
                  )}

                  {/* Campus (Classroom / Hybrid only) */}
                  {!isOnlineMode && (
                  <>
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#64748B] dark:text-slate-400">Campus</span>
                    <button
                      type="button"
                      onClick={() =>
                        setEditingSummaryField((p) => (p === 'campus' ? null : 'campus'))
                      }
                      className="group inline-flex items-center gap-1.5 font-semibold text-[#071B44] dark:text-white hover:text-[#155EEF] uppercase cursor-pointer transition-colors"
                    >
                      <span>{selectedBranch}</span>
                      <Pencil className="w-3 h-3 text-[#94A3B8] group-hover:text-[#155EEF] transition-colors" />
                    </button>
                  </div>
                  {editingSummaryField === 'campus' && (
                    <SummaryOptionList
                      options={activeBranches.map((b) => b.name)}
                      selectedValue={selectedBranch}
                      onSelect={(branchName) => {
                        setSelectedBranch(branchName);
                        setEditingSummaryField(null);
                      }}
                    />
                  )}
                  </>
                  )}
              </div>

              {/* 3. Scholarships Section */}
              <div className="px-5 py-3.5 border-t border-[#E6EDF6] dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[12.5px] font-bold text-[#071B44] dark:text-white tracking-[-0.01em]">
                    Scholarships
                  </h3>
                  <button
                    type="button"
                    onClick={() => setScholarshipsModalOpen(true)}
                    className="text-[12px] font-semibold text-[#155EEF] hover:text-[#071B44] hover:underline underline-offset-2 cursor-pointer transition-colors"
                  >
                    View all
                  </button>
                </div>

                <div className="h-[42px] rounded-[10px] border border-[#DCE6F3] dark:border-slate-700 bg-[#F7FAFE] dark:bg-slate-950 px-3 flex items-center justify-between gap-2 focus-within:bg-white focus-within:border-[#155EEF] focus-within:ring-2 focus-within:ring-[#155EEF]/12 transition-all">
                  <input
                    type="text"
                    autoCapitalize="characters"
                    value={scholarshipInput}
                    disabled={Boolean(appliedScholarship)}
                    onChange={(e) =>
                      handleFormattedChange(
                        e,
                        (v) => v.toUpperCase().replace(/[^A-Z0-9]/g, ''),
                        setScholarshipInput
                      )
                    }
                    placeholder="Enter scholarship code"
                    className="flex-1 min-w-0 bg-transparent text-[13px] font-medium text-[#071B44] dark:text-white placeholder:text-[#94A3B8] outline-none disabled:opacity-75"
                  />
                  {appliedScholarship ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedScholarship(null);
                        setScholarshipInput('');
                      }}
                      className="text-xs font-semibold text-rose-600 hover:underline shrink-0 cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={applyingCode || !scholarshipInput.trim()}
                      onClick={() => handleApplyScholarshipCode()}
                      className="text-xs font-semibold text-[#155EEF] hover:text-[#071B44] hover:underline shrink-0 cursor-pointer disabled:opacity-45 transition-colors"
                    >
                      {applyingCode ? '...' : 'Apply'}
                    </button>
                  )}
                </div>
                {appliedScholarship && (
                  <p className="text-[11.5px] font-semibold text-[#071B44] dark:text-slate-200 inline-flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#155EEF]" />
                    <span>
                      {appliedScholarship.label} (-₹
                      {appliedScholarship.discountAmount.toLocaleString('en-IN')})
                    </span>
                  </p>
                )}
              </div>

              {/* 4. Price Breakdown Section */}
              <div className="px-5 py-3.5 border-t border-[#E6EDF6] dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[12.5px] font-bold text-[#071B44] dark:text-white tracking-[-0.01em]">
                    Price Breakdown
                  </h3>
                  {!isOnlineMode && (
                    <button
                      ref={feeBreakupTriggerRef}
                      type="button"
                      aria-expanded={feeBreakupOpen}
                      onClick={() => setFeeBreakupOpen((prev) => !prev)}
                      className="text-[12px] font-semibold text-[#155EEF] hover:text-[#071B44] inline-flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span className="underline underline-offset-2">View fee breakup</span>
                      <ChevronDown
                        className={cn(
                          'w-3.5 h-3.5 transition-transform duration-200',
                          feeBreakupOpen && 'rotate-180'
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>

                <div className="text-[13px]">
                  <div className="flex items-start justify-between gap-2 text-[#334155] dark:text-slate-300">
                    <div>
                      <span className="font-medium text-[#334155] dark:text-slate-200">Course fee</span>
                      {scholarshipDiscount > 0 && (
                        <p className="text-[11.5px] font-semibold text-[#155EEF] dark:text-blue-400">
                          {appliedScholarship?.label}: -₹{scholarshipDiscount.toLocaleString('en-IN')}
                        </p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-semibold text-[#071B44] dark:text-white tabular-nums block">
                        ₹{netPayable.toLocaleString('en-IN')}
                      </span>
                      {scholarshipDiscount > 0 && (
                        <span className="text-[11px] text-[#94A3B8] line-through tabular-nums">
                          ₹{baseCourseFee.toLocaleString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  {!isOnlineMode && (
                    <FeeBreakupSlideDown
                      open={feeBreakupOpen}
                      onClose={handleCloseFeeBreakup}
                      courseFee={netPayable}
                      administrativeFee={feeBreakup.administrativeFee}
                      infraTechFee={feeBreakup.infraTechFee}
                      tuitionFee={feeBreakup.tuitionFee}
                      triggerRef={feeBreakupTriggerRef}
                      showCourseFeeRow={false}
                      showTotalRow={false}
                    />
                  )}

                  {isOnlineMode && (
                    <div className="mt-2 pl-3 border-l border-[#E6EDF6] dark:border-slate-800 space-y-1.5 text-[12px] text-[#64748B] dark:text-slate-400 pt-0.5">
                      <div className="flex items-center justify-between gap-3">
                        <span>Administrative fee</span>
                        <span className="tabular-nums font-medium text-[#071B44] dark:text-slate-200">
                          ₹{feeBreakup.administrativeFee.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span>Infrastructure and technology fee</span>
                        <span className="tabular-nums font-medium text-[#071B44] dark:text-slate-200">
                          ₹{feeBreakup.infraTechFee.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-3">
                        <span>Tuition fees</span>
                        <span className="tabular-nums font-medium text-[#071B44] dark:text-slate-200">
                          ₹{feeBreakup.tuitionFee.toLocaleString('en-IN')}
                        </span>
                      </div>
                    </div>
                  )}

                  {balanceDue > 0 && (
                    <div className="mt-2 flex items-center justify-between text-[#64748B] text-[12px] pt-2 border-t border-[#E6EDF6] dark:border-slate-800">
                      <span>Balance due (after approval)</span>
                      <span className="font-semibold text-[#071B44] dark:text-slate-300 tabular-nums">
                        ₹{balanceDue.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* 5. Emphasized Total Payable Footer */}
              <div className="px-5 py-4 bg-[#F7FAFE] dark:bg-slate-800/60 border-t border-[#E6EDF6] dark:border-slate-800 flex items-center justify-between">
                <span className="text-[14px] font-bold text-[#071B44] dark:text-white">
                  Total Payable
                </span>
                <span className="text-[18px] sm:text-[19px] font-extrabold tabular-nums text-[#071B44] dark:text-white tracking-[-0.02em]">
                  ₹{amountDueNow.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Scholarships List Dialog */}
      <Dialog open={scholarshipsModalOpen} onOpenChange={setScholarshipsModalOpen}>
        <DialogContent className="w-[92vw] max-w-[440px] rounded-[16px] bg-white dark:bg-slate-900 border border-[#DCE6F3] dark:border-slate-800 p-5">
          <DialogDescription className="sr-only">
            Available IDL scholarships and merit fee waiver codes.
          </DialogDescription>
          <DialogTitle className="text-base font-bold text-[#071B44] dark:text-white flex items-center gap-2">
            <BadgePercent className="w-5 h-5 text-[#155EEF]" />
            <span>Available Scholarships</span>
          </DialogTitle>
          <div className="space-y-2.5 mt-2">
            {SCHOLARSHIP_PRESETS.map((item) => (
              <div
                key={item.code}
                className="p-3.5 rounded-[12px] border border-[#DCE6F3] dark:border-slate-700 bg-[#F7FAFE] dark:bg-slate-900 flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#EEF4FF] text-[#155EEF] font-mono text-xs font-bold">
                      {item.code}
                    </span>
                    <span className="text-xs font-bold text-[#071B44] dark:text-white">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-1">{item.description}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => handleApplyScholarshipCode(item.code)}
                  className="bg-[#0B1F4B] hover:bg-[#12306E] text-white text-xs font-semibold rounded-[8px] shrink-0 cursor-pointer"
                >
                  Apply
                </Button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Final Confirmation Modal */}
      {completedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#071B44]/45 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 rounded-[16px] max-w-md w-full p-6 text-center shadow-2xl border border-[#DCE6F3] dark:border-slate-800">
            <div className="w-14 h-14 rounded-full bg-[#EEF4FF] border border-[#C9DDFB] text-[#155EEF] flex items-center justify-center mx-auto mb-3.5">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-[#071B44] dark:text-white mb-1">
              {completedReceipt.deliveryType === 'online'
                ? 'Online Enrollment Confirmed!'
                : 'Admission Submitted for Approval!'}
            </h3>
            <p className="text-xs text-[#64748B] dark:text-slate-400 mb-4">
              {completedReceipt.deliveryType === 'online'
                ? 'Your Online batch seat & payment receipt are confirmed.'
                : `Your Classroom admission at ${selectedBranch} is queued for Branch Admin review & batch allocation before ERP sync.`}
            </p>

            <div className="bg-[#F7FAFE] dark:bg-slate-800/60 border border-[#E6EDF6] dark:border-slate-700 rounded-[12px] p-3.5 text-xs text-left space-y-2 mb-4">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Course:</span>
                <strong className="text-[#071B44] dark:text-white font-bold">{courseTitle}</strong>
              </div>
              {completedReceipt.webRefId && (
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Reference No:</span>
                  <strong className="font-mono text-[#155EEF]">{completedReceipt.webRefId}</strong>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#64748B]">Amount Paid:</span>
                <strong className="text-[#071B44] dark:text-white font-bold tabular-nums">
                  ₹{completedReceipt.amountPaid.toLocaleString('en-IN')}
                </strong>
              </div>
              {completedReceipt.balanceDue > 0 && (
                <div className="flex justify-between">
                  <span className="text-[#64748B]">Balance Due:</span>
                  <strong className="text-amber-600 font-bold tabular-nums">
                    ₹{completedReceipt.balanceDue.toLocaleString('en-IN')}
                  </strong>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-[#E6EDF6] dark:border-slate-700">
                <span className="text-[#64748B]">Payment ID:</span>
                <span className="font-mono text-[11px]">{completedReceipt.paymentId}</span>
              </div>
            </div>

            <div className="flex gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push(`/courses/${normalizedSlug}`)}
                className="flex-1 rounded-[10px] border-[#DCE6F3] text-[#071B44] hover:bg-[#F7FAFE] text-xs font-semibold cursor-pointer"
              >
                Course Page
              </Button>
              <Button
                type="button"
                onClick={() => router.push('/student/dashboard')}
                className="flex-1 bg-[#0B1F4B] hover:bg-[#12306E] text-white rounded-[10px] text-xs font-semibold cursor-pointer"
              >
                Student Dashboard
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
