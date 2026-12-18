'use server';

import { z } from 'zod';
import { format } from 'date-fns';
import { revalidatePath } from 'next/cache';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import {
  getBranchDisplayName,
  normalizeBranchId,
  recordMatchesBranch,
} from '@/lib/branch-utils';
import {
  getServerAdminContext,
  scopeRecordsToBranchAdmin,
} from '@/lib/server-admin-auth';
import { evaluateScholarshipPreset } from '@/components/courses/course-detail-catalog';
import { getNextStudentId } from './forms';
import { serializeFirestoreData } from './utils';
import {
  collectFeePayment,
  createFeeBatch,
  createFeeClass,
  createFeeStudent,
  getCurrentMonth,
  getFeeBatches,
  getFeeClasses,
} from './fee-management';
import { signUpUser } from './auth';
import type { FeeBatch, FeeClass, PaymentMode } from '@/types/fee-management';

const checkoutSchema = z.object({
  courseSlug: z.string().min(1),
  courseTitle: z.string().min(2),
  classApplied: z.string().min(1),
  stream: z.string().optional().default(''),
  mode: z.enum(['Offline', 'Online', 'Hybrid']),
  language: z.string().default('English'),
  startDate: z.string().min(1),
  branch: z.string().min(1),
  admissionSession: z.string().default('2026–27'),
  userId: z.string().optional().default(''),

  // Step 1 — Student Details
  studentName: z.string().min(2, 'Student full name is required.'),
  studentPhone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit student mobile number.'),
  email: z.string().email('Enter a valid email address.'),
  category: z.enum(['', 'General', 'OBC', 'SC', 'ST', 'EWS']).optional().default(''),
  board: z.string().optional().default(''),
  nationality: z.enum(['', 'India', 'Indian', 'Other']).optional().default(''),
  medium: z.string().optional().default(''),
  previousSchool: z.string().optional().default(''),
  previousPercentage: z.string().optional().default(''),

  // Step 2 — ID Card Details (or Student DOB/Gender for Online)
  dob: z.string().optional().default(''),
  gender: z.string().optional().default(''),
  bloodGroup: z.string().optional().default(''),
  aadharNumber: z.string().optional().default(''),
  apaarId: z.string().optional().default(''),
  emergencyContact: z.string().optional().default(''),
  photoDataUrl: z.string().optional().default(''),

  // Step 3 — Parent Details
  fatherName: z.string().min(2, 'Father full name is required.'),
  fatherPhone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit father mobile number.'),
  fatherOccupation: z.string().optional().default(''),
  motherName: z.string().optional().default(''),
  motherPhone: z.string().optional().default(''),
  motherOccupation: z.string().optional().default(''),

  // Step 4 — Communication Address
  address: z.string().min(5, 'Enter complete residential address.'),
  state: z.string().min(2, 'Select state.'),
  city: z.string().min(2, 'Enter city / district.'),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code.'),

  // Step 5 — Terms (required for Classroom/Hybrid ERP admissions)
  acceptedTerms: z.boolean().optional().default(true),

  // Step 6 — Fee & Payment
  courseFee: z.number().nonnegative(),
  scholarshipCode: z.string().optional().default(''),
  scholarshipLabel: z.string().optional().default(''),
  scholarshipDiscount: z.number().nonnegative().default(0),
  netPayable: z.number().nonnegative(),
  paymentPlan: z.enum(['full', 'booking_deposit']),
  amountPaid: z.number().nonnegative(),
  balanceDue: z.number().nonnegative().default(0),
  razorpayPaymentId: z.string().min(4),
  razorpayOrderId: z.string().optional().default(''),
}).superRefine((vals, ctx) => {
  if (vals.mode !== 'Online') {
    if (!vals.category) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select category.',
        path: ['category'],
      });
    }
    if (!vals.board || vals.board.trim().length < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select education board.',
        path: ['board'],
      });
    }
    if (!vals.nationality) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Select nationality.',
        path: ['nationality'],
      });
    }
    if (!vals.acceptedTerms) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please accept Terms & Consent before continuing.',
        path: ['acceptedTerms'],
      });
    }
  } else {
    if (!vals.gender) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please select gender.',
        path: ['gender'],
      });
    }
    if (!vals.dob) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Please enter date of birth.',
        path: ['dob'],
      });
    }
  }
});

export type CourseCheckoutSubmitInput = z.infer<typeof checkoutSchema>;

export async function validateCourseScholarshipAction(params: {
  code: string;
  courseFee: number;
}): Promise<{
  success: boolean;
  valid: boolean;
  code: string;
  label: string;
  discountAmount: number;
  message: string;
}> {
  const cleanCode = (params.code || '').trim().toUpperCase();
  if (!cleanCode) {
    return {
      success: false,
      valid: false,
      code: '',
      label: '',
      discountAmount: 0,
      message: 'Please enter a scholarship code.',
    };
  }

  const preset = evaluateScholarshipPreset(cleanCode, params.courseFee);
  if (preset.valid) {
    return {
      success: true,
      valid: true,
      code: preset.code,
      label: preset.label,
      discountAmount: preset.discountAmount,
      message: `${preset.label} applied (-₹${preset.discountAmount.toLocaleString('en-IN')}).`,
    };
  }

  try {
    const snap = await getDocs(
      query(
        collection(db, 'scholarshipRegistrations'),
        where('registrationId', '==', cleanCode),
        limit(1)
      )
    );
    if (!snap.empty) {
      const discountAmount = Math.round(params.courseFee * 0.1);
      return {
        success: true,
        valid: true,
        code: cleanCode,
        label: 'Verified IDL Scholarship (10% Waiver)',
        discountAmount,
        message: `Scholarship ID ${cleanCode} verified (-₹${discountAmount.toLocaleString('en-IN')}).`,
      };
    }
  } catch (err) {
    console.error('validateCourseScholarshipAction lookup error:', err);
  }

  return {
    success: false,
    valid: false,
    code: cleanCode,
    label: '',
    discountAmount: 0,
    message: 'Scholarship code not found. Try IDL10, IDL15, IDL20, or your SCH registration ID.',
  };
}

export async function submitCourseCheckoutAction(rawInput: CourseCheckoutSubmitInput): Promise<{
  success: boolean;
  deliveryType?: 'online' | 'classroom';
  referenceId?: string;
  webRefId?: string;
  erpApprovalPending?: boolean;
  message: string;
}> {
  const parsed = checkoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    const firstMsg = parsed.error.errors[0]?.message || 'Please complete all required checkout fields.';
    return { success: false, message: firstMsg };
  }

  const d = parsed.data;
  const isOnlineOnly = d.mode === 'Online';

  try {
    if (isOnlineOnly) {
      // Online students never enter Classroom ERP / Offline admissions queue.
      const docRef = await addDoc(collection(db, 'enrollments'), {
        studentName: d.studentName.trim(),
        fatherName: d.fatherName.trim(),
        mobile: d.studentPhone.trim(),
        fatherPhone: d.fatherPhone.trim(),
        email: d.email.trim(),
        mode: 'Online',
        branch: 'Live Online',
        branchSlug: 'online',
        classLevel: d.classApplied,
        course: d.courseTitle,
        subjects: [],
        programTitle: d.courseTitle,
        state: d.state,
        city: d.city,
        pincode: d.pincode,
        address: d.address.trim(),
        board: d.board,
        previousSchool: d.previousSchool,
        previousPercentage: d.previousPercentage,
        admissionSession: d.admissionSession,
        emergencyContact: (d.emergencyContact || d.fatherPhone || d.studentPhone).trim(),
        remarks:
          d.amountPaid > 0
            ? `Paid ₹${d.amountPaid.toLocaleString('en-IN')} via Website Checkout (${d.razorpayPaymentId})`
            : `Free Test Enrollment (₹0) via Website Checkout (${d.razorpayPaymentId})`,
        source: 'Website Online Checkout',
        deliveryType: 'online',
        erpSyncRequired: false,
        erpSyncStatus: 'not_required',
        courseSlug: d.courseSlug,
        stream: d.stream,
        language: d.language,
        startDate: d.startDate,
        dob: d.dob,
        gender: d.gender,
        courseFee: d.courseFee,
        scholarshipCode: d.scholarshipCode,
        scholarshipLabel: d.scholarshipLabel,
        scholarshipDiscount: d.scholarshipDiscount,
        netPayable: d.netPayable,
        amountPaid: d.amountPaid,
        balanceDue: d.balanceDue,
        paymentStatus: d.amountPaid > 0 ? 'paid' : 'free_waived',
        razorpayPaymentId: d.razorpayPaymentId,
        razorpayOrderId: d.razorpayOrderId,
        userId: d.userId,
        status: 'enrolled',
        createdAt: serverTimestamp(),
      });

      revalidatePath('/admin/enrollments');

      return {
        success: true,
        deliveryType: 'online',
        referenceId: docRef.id,
        erpApprovalPending: false,
        message: 'Online course enrollment confirmed.',
      };
    }

    // Classroom / Hybrid students enter the Pending Approval Queue — NEVER pushed straight into live ERP.
    const branchId = normalizeBranchId(d.branch) || 'budh-vihar';
    const webRefId = `REQ${format(new Date(), 'ddMMyy')}${Date.now().toString().slice(-3)}`;

    const docRef = await addDoc(collection(db, 'admissions'), {
      studentId: webRefId,
      studentName: d.studentName.trim(),
      fatherName: d.fatherName.trim(),
      fatherOccupation: d.fatherOccupation.trim(),
      motherName: d.motherName.trim(),
      motherOccupation: d.motherOccupation.trim(),
      dob: d.dob,
      gender: d.gender,
      bloodGroup: d.bloodGroup.trim(),
      aadharNumber: d.aadharNumber.trim(),
      apaarId: d.apaarId.trim(),
      email: d.email.trim(),
      studentPhone: d.studentPhone.trim(),
      fatherPhone: d.fatherPhone.trim(),
      motherPhone: d.motherPhone.trim(),
      emergencyContact: (d.emergencyContact || d.fatherPhone).trim(),
      address: d.address.trim(),
      city: d.city.trim(),
      state: d.state.trim(),
      pincode: d.pincode.trim(),
      classApplied: d.stream ? `${d.classApplied} — ${d.stream}` : d.classApplied,
      board: d.board,
      medium: d.medium.trim(),
      mode: d.mode === 'Hybrid' ? 'Hybrid' : 'Offline Classroom',
      stream: d.stream,
      program: d.courseTitle,
      previousSchool: d.previousSchool.trim(),
      previousPercentage: d.previousPercentage.trim(),
      admissionSession: d.admissionSession,
      branch: d.branch,
      branchId,
      studentPhotoUrl: d.photoDataUrl || '',
      acceptedTerms: true,

      // Checkout & Approval metadata
      source: 'website_checkout',
      category: d.category,
      nationality: d.nationality,
      language: d.language,
      startDate: d.startDate,
      courseSlug: d.courseSlug,
      courseTitle: d.courseTitle,
      courseFee: d.courseFee,
      scholarshipCode: d.scholarshipCode,
      scholarshipLabel: d.scholarshipLabel,
      scholarshipDiscount: d.scholarshipDiscount,
      netCourseFee: d.netPayable,
      paymentPlan: d.paymentPlan,
      feeAmount: d.amountPaid,
      balanceDue: d.balanceDue,
      paymentStatus: d.amountPaid > 0 ? 'paid' : 'free_waived',
      transactionId: d.razorpayPaymentId,
      razorpayOrderId: d.razorpayOrderId,
      userId: d.userId,
      additionalInfo:
        d.amountPaid === 0
          ? `Free Test Enrollment (₹0)${d.scholarshipCode ? ` • Scholarship: ${d.scholarshipCode}` : ''}`
          : `Checkout Plan: ${d.paymentPlan === 'booking_deposit' ? `Seat Booking Deposit ₹${d.amountPaid.toLocaleString('en-IN')} (Balance ₹${d.balanceDue.toLocaleString('en-IN')})` : `Full Fee Paid ₹${d.amountPaid.toLocaleString('en-IN')}`}${d.scholarshipCode ? ` • Scholarship: ${d.scholarshipCode}` : ''}`,

      status: 'pending_approval',
      erpSyncStatus: 'pending',
      createdAt: serverTimestamp(),
    });

    revalidatePath('/admin/admissions');

    return {
      success: true,
      deliveryType: 'classroom',
      referenceId: docRef.id,
      webRefId,
      erpApprovalPending: true,
      message: 'Classroom enrollment submitted for Admin ERP approval.',
    };
  } catch (error) {
    console.error('submitCourseCheckoutAction error:', error);
    return {
      success: false,
      message: 'Failed to save enrollment record. Please contact support with your payment ID.',
    };
  }
}

export async function reviewCourseAdmissionAction(params: {
  admissionId: string;
  decision: 'approve' | 'reject';
  assignedBatchLabel?: string;
  adminNotes?: string;
}): Promise<{
  success: boolean;
  status?: 'approved' | 'rejected';
  studentId?: string;
  message: string;
}> {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx) {
      return { success: false, message: 'Unauthorized: Valid administrator session required.' };
    }

    const docRef = doc(db, 'admissions', params.admissionId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return { success: false, message: 'Admission record not found.' };
    }

    const existing = snap.data();
    if (adminCtx.isBranchAdmin && !recordMatchesBranch(existing, adminCtx.branchId)) {
      return { success: false, message: 'Forbidden: Admission belongs to a different branch.' };
    }

    if (params.decision === 'approve') {
      let officialStudentId = existing.studentId as string;
      if (!officialStudentId || officialStudentId.startsWith('REQ') || officialStudentId.startsWith('WEB')) {
        const nextIdRes = await getNextStudentId();
        if (nextIdRes.success && nextIdRes.studentId) {
          officialStudentId = nextIdRes.studentId;
        }
      }

      await updateDoc(docRef, {
        studentId: officialStudentId,
        status: 'approved',
        erpSyncStatus: 'ready_for_erp',
        assignedBatchLabel: (params.assignedBatchLabel || '').trim(),
        adminNotes: (params.adminNotes || '').trim(),
        approvedBy: adminCtx.email || adminCtx.uid,
        approvedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      revalidatePath('/admin/admissions');
      return {
        success: true,
        status: 'approved',
        studentId: officialStudentId,
        message: `Admission approved (${officialStudentId}) and marked ready for ERP.`,
      };
    }

    await updateDoc(docRef, {
      status: 'rejected',
      erpSyncStatus: 'rejected',
      adminNotes: (params.adminNotes || '').trim(),
      reviewedBy: adminCtx.email || adminCtx.uid,
      reviewedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    revalidatePath('/admin/admissions');
    return {
      success: true,
      status: 'rejected',
      message: 'Admission marked as rejected.',
    };
  } catch (error) {
    console.error('reviewCourseAdmissionAction error:', error);
    return {
      success: false,
      message: 'Failed to update admission approval status.',
    };
  }
}

export interface ErpPlacementOptionsResult {
  success: boolean;
  canSyncToLiveErp: boolean;
  classes: FeeClass[];
  batches: FeeBatch[];
  message?: string;
}

export async function getErpPlacementOptionsAction(
  branchId?: string
): Promise<ErpPlacementOptionsResult> {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx) {
      return {
        success: false,
        canSyncToLiveErp: false,
        classes: [],
        batches: [],
        message: 'Unauthorized: Valid administrator session required.',
      };
    }
    if (adminCtx.isBranchAdmin) {
      return {
        success: true,
        canSyncToLiveErp: false,
        classes: [],
        batches: [],
      };
    }
    const targetBranch = branchId || 'all';
    const [clsRes, batchRes] = await Promise.all([
      getFeeClasses(targetBranch, { forceFresh: true }),
      getFeeBatches('all', targetBranch, { forceFresh: true }),
    ]);
    return {
      success: true,
      canSyncToLiveErp: true,
      classes: clsRes.data || [],
      batches: batchRes.data || [],
    };
  } catch (error: any) {
    console.error('getErpPlacementOptionsAction error:', error);
    return {
      success: false,
      canSyncToLiveErp: false,
      classes: [],
      batches: [],
      message: error?.message || 'Failed to load ERP classes and batches.',
    };
  }
}

function inferErpSubjects(admissionData: Record<string, any>): string[] {
  const combined = `${admissionData.stream || ''} ${admissionData.classApplied || ''} ${admissionData.courseTitle || ''}`.toLowerCase();
  if (combined.includes('neet')) {
    return ['Physics', 'Chemistry', 'Biology'];
  }
  if (combined.includes('jee')) {
    return ['Physics', 'Chemistry', 'Mathematics'];
  }
  if (combined.includes('commerce')) {
    return ['Accountancy', 'Business Studies', 'Economics', 'Mathematics'];
  }
  if (combined.includes('arts') || combined.includes('humanities')) {
    return ['Economics', 'English Language & Literature', 'Social Science (SST)'];
  }
  if (combined.includes('11') || combined.includes('12')) {
    return ['Physics', 'Chemistry', 'Mathematics'];
  }
  return ['Mathematics', 'Science (PCB/M)', 'English Language & Literature', 'Social Science (SST)'];
}

function extractBaseClassLabel(rawClassApplied: string): string {
  const primary = (rawClassApplied || 'Class 10').split(/[—–|-]/)[0].trim();
  return primary || 'Class 10';
}

function deriveClassCode(classLabel: string): string {
  const match = classLabel.match(/\d+/);
  const passSuffix = /pass/i.test(classLabel) ? 'P' : '';
  if (match) return `C${match[0]}${passSuffix}`;
  return classLabel.replace(/[^A-Za-z0-9]/g, '').slice(0, 5).toUpperCase() || 'GEN';
}

function normalizeErpGender(raw?: string): 'male' | 'female' | 'other' {
  const lower = (raw || '').trim().toLowerCase();
  if (lower === 'female') return 'female';
  if (lower === 'other') return 'other';
  return 'male';
}

function normalizeErpDateIso(raw?: string): string {
  const val = (raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return val;
  const slashMatch = val.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (slashMatch) return `${slashMatch[3]}-${slashMatch[2]}-${slashMatch[1]}`;
  return '2010-01-01';
}

async function ensurePortalStudentUser(params: {
  name: string;
  email: string;
  phone: string;
  branchId: string;
  branchDisplayName: string;
  studentClass: string;
  studentId: string;
  dob: string;
  bloodGroup: string;
  address: string;
  courseTitle: string;
}): Promise<string> {
  const cleanEmail = params.email.trim().toLowerCase();
  if (!cleanEmail) return '';

  try {
    const existingSnap = await getDocs(
      query(collection(db, 'users'), where('email', '==', cleanEmail), limit(1))
    );
    if (!existingSnap.empty) {
      const existingDoc = existingSnap.docs[0];
      await updateDoc(doc(db, 'users', existingDoc.id), {
        status: 'approved',
        branchId: params.branchId,
        branchName: params.branchDisplayName,
        studentClass: params.studentClass,
        studentId: params.studentId,
        phone: params.phone,
        dob: params.dob,
        bloodGroup: params.bloodGroup,
        address: params.address,
      });
      return existingDoc.id;
    }

    const fallbackPassword = `IDL@${params.phone.replace(/\D/g, '').slice(-4) || '2026'}`;
    const res = await signUpUser({
      name: params.name,
      email: cleanEmail,
      password: fallbackPassword,
      role: 'student',
      branchId: params.branchId,
      branchName: params.branchDisplayName,
      studentClass: params.studentClass,
      selectedCourse: params.courseTitle || params.studentClass,
    });
    if (res.success && res.uid) {
      await updateDoc(doc(db, 'users', res.uid), {
        status: 'approved',
        studentId: params.studentId,
        phone: params.phone,
        dob: params.dob,
        bloodGroup: params.bloodGroup,
        address: params.address,
      });
      return res.uid;
    }
  } catch (err) {
    console.warn('ensurePortalStudentUser non-fatal notice:', err);
  }
  return '';
}

async function pushRecordToLiveErp(params: {
  admissionData: Record<string, any>;
  officialStudentId: string;
  classId?: string;
  batchId?: string;
  feeType: 'monthly' | 'yearly_package';
  baseFee: number;
  scholarshipDiscount: number;
  courseMonths: number;
  creditUpfrontAmount: number;
  paymentMode: PaymentMode;
  assignedBatchLabel?: string;
  createPortalAccount: boolean;
}): Promise<{
  success: boolean;
  erpStudentId?: string;
  erpRollNumber?: string;
  erpClassId?: string;
  erpBatchId?: string;
  erpBatchLabel?: string;
  erpUserId?: string;
  paymentReceiptNo?: string;
  message: string;
}> {
  const d = params.admissionData;
  const rawBranch = d.branchId || d.branch || 'Budh Vihar';
  const normBranch = normalizeBranchId(rawBranch);
  const branchId = normBranch && normBranch !== 'all' ? normBranch : 'budh-vihar';
  const branchDisplayName = getBranchDisplayName(branchId, true);

  const classLabel = extractBaseClassLabel(d.classApplied || 'Class 10');
  const defaultMonthly =
    params.feeType === 'monthly'
      ? Math.max(0, Number(params.baseFee || 0))
      : Math.round(Math.max(0, Number(params.baseFee || 0)) / Math.max(1, params.courseMonths));

  const classesRes = await getFeeClasses(branchId, { forceFresh: true });
  let resolvedClass =
    params.classId && params.classId !== '__auto__'
      ? (classesRes.data || []).find((c) => c.id === params.classId)
      : (classesRes.data || []).find(
          (c) => c.name.trim().toLowerCase() === classLabel.toLowerCase()
        );

  if (!resolvedClass) {
    const createdCls = await createFeeClass({
      name: classLabel,
      code: deriveClassCode(classLabel),
      branchId,
      academicSession: String(d.admissionSession || '2026-27').replace('–', '-'),
      division: d.stream || 'CBSE',
      defaultMonthlyFee: defaultMonthly,
    });
    if (!createdCls.success || !createdCls.data) {
      return { success: false, message: createdCls.message || 'Could not resolve ERP class.' };
    }
    resolvedClass = createdCls.data;
  }

  const batchesRes = await getFeeBatches(resolvedClass.id, branchId, { forceFresh: true });
  const preferredBatchName =
    (params.assignedBatchLabel || '').trim() ||
    (d.stream ? `${d.stream} Batch` : `${classLabel} Batch A1`);

  let resolvedBatch =
    params.batchId && params.batchId !== '__auto__'
      ? (batchesRes.data || []).find((b) => b.id === params.batchId)
      : (batchesRes.data || []).find(
          (b) => b.name.trim().toLowerCase() === preferredBatchName.toLowerCase()
        ) || (batchesRes.data || [])[0];

  if (!resolvedBatch) {
    const createdBatch = await createFeeBatch({
      classId: resolvedClass.id,
      branchId,
      name: preferredBatchName,
      duration: `1 Year (${String(d.admissionSession || '2026-27')})`,
      subjects: inferErpSubjects(d),
      monthlyFee: defaultMonthly,
      courseFee: params.feeType === 'yearly_package' ? params.baseFee : undefined,
    });
    if (!createdBatch.success || !createdBatch.data) {
      return { success: false, message: createdBatch.message || 'Could not resolve ERP batch.' };
    }
    resolvedBatch = createdBatch.data;
  }

  const fullAddress = [d.address, d.city, d.state, d.pincode].filter(Boolean).join(', ');
  const joiningDate = new Date().toISOString().slice(0, 10);
  const safeBaseFee = Math.max(0, Number(params.baseFee || 0));
  const safeDiscount = Math.min(safeBaseFee, Math.max(0, Number(params.scholarshipDiscount || 0)));

  const studentRes = await createFeeStudent({
    rollNumber: params.officialStudentId,
    name: String(d.studentName || 'Student').trim(),
    fatherName: String(d.fatherName || 'Parent').trim(),
    fatherOccupation: String(d.fatherOccupation || '').trim(),
    dob: normalizeErpDateIso(d.dob),
    gender: normalizeErpGender(d.gender),
    bloodGroup: String(d.bloodGroup || '').trim(),
    address: fullAddress,
    contact1: String(d.studentPhone || d.fatherPhone || '').trim(),
    fatherContact: String(d.fatherPhone || '').trim(),
    motherContact: String(d.motherPhone || '').trim(),
    contact2: String(d.emergencyContact || d.fatherPhone || '').trim(),
    branchId,
    classId: resolvedClass.id,
    batchId: resolvedBatch.id,
    subjects: resolvedBatch.subjects?.length ? resolvedBatch.subjects : inferErpSubjects(d),
    joiningDate,
    feeType: params.feeType,
    baseFee: safeBaseFee,
    discountAmount: safeDiscount,
    yearlyPackage:
      params.feeType === 'yearly_package'
        ? {
            totalYearlyFee: Math.max(0, safeBaseFee - safeDiscount),
            courseMonths: Math.max(1, params.courseMonths || 12),
            packageSubjects: resolvedBatch.subjects || inferErpSubjects(d),
          }
        : undefined,
  });

  if (!studentRes.success || !studentRes.data) {
    return {
      success: false,
      message: studentRes.message || 'Failed to add student into ERP Fee system.',
    };
  }

  let paymentReceiptNo: string | undefined;
  const creditAmount = Math.max(0, Number(params.creditUpfrontAmount || 0));
  if (params.feeType === 'monthly' && creditAmount > 0) {
    const payRes = await collectFeePayment({
      studentId: studentRes.data.id,
      month: await getCurrentMonth(),
      amount: creditAmount,
      paymentMode: params.paymentMode,
      transactionRef: String(d.transactionId || '').trim(),
      collectedBy: d.source === 'manual_admin_desk' ? 'Admin Desk' : 'Website Checkout',
      remarks:
        d.source === 'manual_admin_desk'
          ? 'Manual Admin Desk upfront fee payment'
          : `Auto-credited from website enrollment (${d.transactionId || params.officialStudentId})`,
      paymentDate: joiningDate,
    });
    if (payRes.success && payRes.receipt) {
      paymentReceiptNo = payRes.receipt.receiptNumber;
    }
  }

  let linkedUserId = '';
  if (params.createPortalAccount && d.email) {
    linkedUserId = await ensurePortalStudentUser({
      name: String(d.studentName || '').trim(),
      email: String(d.email || ''),
      phone: String(d.studentPhone || d.fatherPhone || '').trim(),
      branchId,
      branchDisplayName,
      studentClass: resolvedClass.name,
      studentId: studentRes.data.rollNumber,
      dob: normalizeErpDateIso(d.dob),
      bloodGroup: String(d.bloodGroup || ''),
      address: fullAddress,
      courseTitle: String(d.courseTitle || d.program || resolvedClass.name),
    });
  }

  return {
    success: true,
    erpStudentId: studentRes.data.id,
    erpRollNumber: studentRes.data.rollNumber,
    erpClassId: resolvedClass.id,
    erpBatchId: resolvedBatch.id,
    erpBatchLabel: `${resolvedClass.name} • ${resolvedBatch.name}`,
    erpUserId: linkedUserId,
    paymentReceiptNo,
    message: `Student pushed to ERP (${studentRes.data.rollNumber} in ${resolvedClass.name} / ${resolvedBatch.name}).`,
  };
}

export async function syncAdmissionToLiveErpAction(params: {
  admissionId: string;
  classId?: string;
  batchId?: string;
  feeType: 'monthly' | 'yearly_package';
  baseFee: number;
  scholarshipDiscount?: number;
  courseMonths?: number;
  creditOnlinePayment?: boolean;
  assignedBatchLabel?: string;
  adminNotes?: string;
  createPortalAccount?: boolean;
}): Promise<{
  success: boolean;
  studentId?: string;
  erpStudentId?: string;
  erpRollNumber?: string;
  erpBatchLabel?: string;
  paymentReceiptNo?: string;
  message: string;
}> {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx) {
      return { success: false, message: 'Unauthorized: Valid administrator session required.' };
    }
    if (adminCtx.isBranchAdmin) {
      return {
        success: false,
        message: 'Only Super Admin can push admissions directly into the Live Fee ERP.',
      };
    }

    const docRef = doc(db, 'admissions', params.admissionId);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return { success: false, message: 'Admission record not found.' };
    }

    const existing = snap.data();
    if (existing.erpSyncStatus === 'synced' && existing.erpStudentId) {
      return {
        success: false,
        message: `Already synced to ERP (Roll No: ${existing.erpRollNumber || existing.studentId}).`,
      };
    }

    let officialStudentId = String(existing.studentId || '').trim();
    if (!officialStudentId || officialStudentId.startsWith('REQ') || officialStudentId.startsWith('WEB')) {
      const nextIdRes = await getNextStudentId();
      if (nextIdRes.success && nextIdRes.studentId) {
        officialStudentId = nextIdRes.studentId;
      } else {
        officialStudentId = `IDL-${Date.now().toString().slice(-6)}`;
      }
    }

    const erpRes = await pushRecordToLiveErp({
      admissionData: existing,
      officialStudentId,
      classId: params.classId,
      batchId: params.batchId,
      feeType: params.feeType,
      baseFee: params.baseFee,
      scholarshipDiscount: Number(params.scholarshipDiscount || 0),
      courseMonths: Number(params.courseMonths || 12),
      creditUpfrontAmount:
        params.creditOnlinePayment !== false ? Math.max(0, Number(existing.feeAmount || 0)) : 0,
      paymentMode: 'online',
      assignedBatchLabel: params.assignedBatchLabel || existing.assignedBatchLabel,
      createPortalAccount: params.createPortalAccount !== false,
    });

    if (!erpRes.success) {
      return { success: false, message: erpRes.message };
    }

    await updateDoc(docRef, {
      studentId: officialStudentId,
      status: 'approved',
      erpSyncStatus: 'synced',
      erpStudentId: erpRes.erpStudentId || '',
      erpRollNumber: erpRes.erpRollNumber || officialStudentId,
      erpClassId: erpRes.erpClassId || '',
      erpBatchId: erpRes.erpBatchId || '',
      erpUserId: erpRes.erpUserId || '',
      assignedBatchLabel: erpRes.erpBatchLabel || (params.assignedBatchLabel || '').trim(),
      adminNotes: (params.adminNotes ?? existing.adminNotes ?? '').trim(),
      approvedBy: adminCtx.email || adminCtx.uid,
      approvedAt: serverTimestamp(),
      erpSyncedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    revalidatePath('/admin/admissions');
    revalidatePath('/admin/fees');
    revalidatePath('/admin/users');

    return {
      success: true,
      studentId: officialStudentId,
      erpStudentId: erpRes.erpStudentId,
      erpRollNumber: erpRes.erpRollNumber,
      erpBatchLabel: erpRes.erpBatchLabel,
      paymentReceiptNo: erpRes.paymentReceiptNo,
      message: `${erpRes.message}${erpRes.paymentReceiptNo ? ` Online deposit credited (${erpRes.paymentReceiptNo}).` : ''}`,
    };
  } catch (error: any) {
    console.error('syncAdmissionToLiveErpAction error:', error);
    return { success: false, message: error?.message || 'Failed to sync admission to ERP.' };
  }
}

const manualErpAdmissionSchema = z.object({
  studentName: z.string().min(2, 'Student full name is required.'),
  studentPhone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit student mobile number.'),
  email: z.string().email('Enter a valid email address.').optional().or(z.literal('')),
  fatherName: z.string().min(2, 'Father name is required.'),
  fatherPhone: z.string().regex(/^\d{10}$/, 'Enter a valid 10-digit father mobile number.'),
  fatherOccupation: z.string().optional().default(''),
  motherName: z.string().optional().default(''),
  motherPhone: z.string().optional().default(''),
  dob: z.string().min(4, 'Date of birth is required.'),
  gender: z.enum(['Male', 'Female', 'Other']).default('Male'),
  bloodGroup: z.string().optional().default(''),
  aadharNumber: z.string().optional().default(''),
  apaarId: z.string().optional().default(''),
  emergencyContact: z.string().optional().default(''),
  address: z.string().min(4, 'Complete address is required.'),
  city: z.string().optional().default('Delhi'),
  state: z.string().optional().default('Delhi'),
  pincode: z.string().optional().default(''),
  branch: z.string().min(2, 'Branch is required.'),
  classApplied: z.string().min(2, 'Class is required.'),
  stream: z.string().optional().default(''),
  courseTitle: z.string().optional().default(''),
  admissionSession: z.string().optional().default('2026–27'),
  board: z.string().optional().default('CBSE'),
  medium: z.string().optional().default('English'),
  previousSchool: z.string().optional().default(''),
  previousPercentage: z.string().optional().default(''),
  mode: z.enum(['Offline', 'Hybrid']).optional().default('Offline'),
  classId: z.string().optional().default('__auto__'),
  batchId: z.string().optional().default('__auto__'),
  assignedBatchLabel: z.string().optional().default(''),
  feeType: z.enum(['monthly', 'yearly_package']).default('monthly'),
  baseFee: z.number().nonnegative().default(0),
  scholarshipDiscount: z.number().nonnegative().default(0),
  courseMonths: z.number().int().positive().max(24).optional().default(12),
  upfrontPaidAmount: z.number().nonnegative().default(0),
  paymentMode: z.enum(['cash', 'online', 'upi', 'net_banking', 'cheque', 'card']).optional().default('cash'),
  adminNotes: z.string().optional().default(''),
  createPortalAccount: z.boolean().optional().default(true),
  syncToLiveErp: z.boolean().optional().default(true),
});

export type ManualErpAdmissionInput = z.infer<typeof manualErpAdmissionSchema>;

export async function manualAddErpAdmissionAction(
  rawInput: ManualErpAdmissionInput
): Promise<{
  success: boolean;
  admissionId?: string;
  studentId?: string;
  erpStudentId?: string;
  erpRollNumber?: string;
  erpSynced?: boolean;
  message: string;
}> {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx) {
      return { success: false, message: 'Unauthorized: Valid administrator session required.' };
    }

    const parsed = manualErpAdmissionSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.errors[0]?.message || 'Please complete all required fields.',
      };
    }

    const d = parsed.data;
    const rawBranchId = adminCtx.isBranchAdmin
      ? adminCtx.branchId
      : normalizeBranchId(d.branch) || 'budh-vihar';
    const branchId = rawBranchId === 'all' ? 'budh-vihar' : rawBranchId;
    const branchName = getBranchDisplayName(branchId, true).replace(/\s+Branch$/i, '').trim();

    const nextIdRes = await getNextStudentId();
    const officialStudentId =
      nextIdRes.success && nextIdRes.studentId
        ? nextIdRes.studentId
        : `IDL-${Date.now().toString().slice(-6)}`;

    const resolvedCourseTitle =
      d.courseTitle.trim() ||
      `${d.classApplied}${d.stream ? ` | ${d.stream}` : ''} | ${d.admissionSession}`;

    const basePayload: Record<string, any> = {
      studentId: officialStudentId,
      studentName: d.studentName.trim(),
      fatherName: d.fatherName.trim(),
      fatherOccupation: d.fatherOccupation.trim(),
      motherName: d.motherName.trim(),
      motherOccupation: '',
      dob: d.dob.trim(),
      gender: d.gender,
      bloodGroup: d.bloodGroup.trim(),
      aadharNumber: d.aadharNumber.trim(),
      apaarId: d.apaarId.trim(),
      email: (d.email || '').trim().toLowerCase(),
      studentPhone: d.studentPhone.trim(),
      fatherPhone: d.fatherPhone.trim(),
      motherPhone: d.motherPhone.trim(),
      emergencyContact: (d.emergencyContact || d.fatherPhone).trim(),
      address: d.address.trim(),
      city: d.city.trim(),
      state: d.state.trim(),
      pincode: d.pincode.trim(),
      classApplied: d.stream ? `${d.classApplied} — ${d.stream}` : d.classApplied,
      board: d.board,
      medium: d.medium,
      mode: d.mode === 'Hybrid' ? 'Hybrid' : 'Offline Classroom',
      stream: d.stream,
      program: resolvedCourseTitle,
      courseTitle: resolvedCourseTitle,
      previousSchool: d.previousSchool.trim(),
      previousPercentage: d.previousPercentage.trim(),
      admissionSession: d.admissionSession,
      branch: branchName,
      branchId,
      acceptedTerms: true,
      source: 'manual_admin_desk',
      courseFee: d.baseFee,
      scholarshipDiscount: d.scholarshipDiscount,
      netCourseFee: Math.max(0, d.baseFee - d.scholarshipDiscount),
      feeAmount: d.upfrontPaidAmount,
      paymentStatus: d.upfrontPaidAmount > 0 ? 'paid' : 'free_waived',
      transactionId: d.upfrontPaidAmount > 0 ? `MANUAL-${Date.now().toString().slice(-6)}` : 'MANUAL-ENTRY',
      additionalInfo: `Manual Admin Desk Admission${d.adminNotes ? ` • ${d.adminNotes.trim()}` : ''}`,
      adminNotes: d.adminNotes.trim(),
      approvedBy: adminCtx.email || adminCtx.uid,
    };

    const canSyncNow = d.syncToLiveErp && !adminCtx.isBranchAdmin;
    let erpRes: Awaited<ReturnType<typeof pushRecordToLiveErp>> | null = null;
    if (canSyncNow) {
      erpRes = await pushRecordToLiveErp({
        admissionData: basePayload,
        officialStudentId,
        classId: d.classId,
        batchId: d.batchId,
        feeType: d.feeType,
        baseFee: d.baseFee,
        scholarshipDiscount: d.scholarshipDiscount,
        courseMonths: d.courseMonths,
        creditUpfrontAmount: d.upfrontPaidAmount,
        paymentMode: d.paymentMode,
        assignedBatchLabel: d.assignedBatchLabel,
        createPortalAccount: d.createPortalAccount,
      });
      if (!erpRes.success) {
        return { success: false, message: erpRes.message };
      }
    }

    const docRef = await addDoc(collection(db, 'admissions'), {
      ...basePayload,
      status: 'approved',
      erpSyncStatus: canSyncNow ? 'synced' : 'ready_for_erp',
      erpStudentId: erpRes?.erpStudentId || '',
      erpRollNumber: erpRes?.erpRollNumber || officialStudentId,
      erpClassId: erpRes?.erpClassId || '',
      erpBatchId: erpRes?.erpBatchId || '',
      erpUserId: erpRes?.erpUserId || '',
      assignedBatchLabel: erpRes?.erpBatchLabel || d.assignedBatchLabel.trim(),
      approvedAt: serverTimestamp(),
      ...(canSyncNow ? { erpSyncedAt: serverTimestamp() } : {}),
      createdAt: serverTimestamp(),
    });

    revalidatePath('/admin/admissions');
    revalidatePath('/admin/fees');
    revalidatePath('/admin/users');

    return {
      success: true,
      admissionId: docRef.id,
      studentId: officialStudentId,
      erpStudentId: erpRes?.erpStudentId,
      erpRollNumber: erpRes?.erpRollNumber,
      erpSynced: canSyncNow,
      message: canSyncNow
        ? erpRes!.message
        : `Manual admission saved (${officialStudentId}) and queued in Ready for ERP.`,
    };
  } catch (error: any) {
    console.error('manualAddErpAdmissionAction error:', error);
    return { success: false, message: error?.message || 'Failed to add manual admission.' };
  }
}

export async function getAdmissionsForErpImportAction(): Promise<{
  success: boolean;
  data: any[];
  message?: string;
}> {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx) {
      return { success: false, data: [], message: 'Unauthorized' };
    }
    const snap = await getDocs(
      query(collection(db, 'admissions'), orderBy('createdAt', 'desc'), limit(150))
    );
    const items = snap.docs
      .map((docSnap) => ({ id: docSnap.id, ...serializeFirestoreData(docSnap.data()) }))
      .filter((item: any) => item.status !== 'rejected');

    return {
      success: true,
      data: scopeRecordsToBranchAdmin(items, adminCtx),
    };
  } catch (error: any) {
    console.error('getAdmissionsForErpImportAction error:', error);
    return { success: false, data: [], message: error?.message || 'Failed to load admissions.' };
  }
}
