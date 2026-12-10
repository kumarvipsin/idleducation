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
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { normalizeBranchId, recordMatchesBranch } from '@/lib/branch-utils';
import { getServerAdminContext } from '@/lib/server-admin-auth';
import { evaluateScholarshipPreset } from '@/components/courses/course-detail-catalog';
import { getNextStudentId } from './forms';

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
        previousSchool: d.previousSchool,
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
