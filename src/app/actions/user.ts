// src/app/actions/user.ts
'use server';

import { deleteApp, initializeApp } from "firebase/app";
import fs from "fs";
import path from "path";
import { getAuth, signInWithEmailAndPassword, updatePassword } from "firebase/auth";
import { db, firebaseConfig } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, query, updateDoc, where } from "firebase/firestore";
import { serializeFirestoreData } from './utils';
import { uploadFileToGCS } from '@/lib/gcs';
import {
  getServerAdminContext,
  getVerifiedSessionUserProfile,
  scopeRecordsToBranchAdmin,
} from '@/lib/server-admin-auth';
import {
  extractRecordBranchIds,
  normalizeBranchId,
  recordMatchesBranch,
} from '@/lib/branch-utils';

function normalizePhone10(value: unknown): string {
  const digits = String(value || '').replace(/\D+/g, '');
  if (digits.length >= 10) return digits.slice(-10);
  return digits;
}

function normalizePersonName(value: unknown): string {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

interface StudentBasicMeta {
  fatherName?: string;
  rollNumber?: string;
}

async function loadFeeManagementStudentsRaw(): Promise<any[]> {
  try {
    const feeSnap = await getDoc(doc(db, 'feeManagement', 'students'));
    if (feeSnap.exists() && Array.isArray(feeSnap.data()?.items)) {
      return feeSnap.data()!.items;
    }
    const diskPath = path.join(process.cwd(), 'src', 'data', 'fee-management-db.json');
    if (fs.existsSync(diskPath)) {
      const raw = JSON.parse(fs.readFileSync(diskPath, 'utf-8'));
      if (Array.isArray(raw?.students)) {
        return raw.students;
      }
    }
  } catch (err) {
    console.warn('Fee student lookup failed:', err);
  }
  return [];
}

function parseValidDate(raw: unknown): Date | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed;
}

async function resolveStudentJoiningDateIso(studentId: string): Promise<string> {
  const now = new Date();
  const candidates: Date[] = [];

  try {
    const userSnap = await getDoc(doc(db, 'users', studentId));
    const userData = userSnap.exists() ? serializeFirestoreData(userSnap.data()) : null;

    if (userData) {
      for (const rawDate of [userData.joiningDate, userData.joinedAt, userData.createdAt]) {
        const d = parseValidDate(rawDate);
        if (d) candidates.push(d);
      }

      const feeStudents = await loadFeeManagementStudentsRaw();
      const phoneKey = normalizePhone10(
        userData.phone || userData.mobile || userData.contact1 || userData.contact2
      );
      const emailKey = String(userData.email || '').trim().toLowerCase();
      const nameKey = normalizePersonName(userData.name);
      const stuBranches = extractRecordBranchIds(userData);
      const primaryBranch = stuBranches[0] || normalizeBranchId(userData.branchName || '') || '';

      const matchedFee = feeStudents.find((fsStu: any) => {
        const fsPhones = [
          fsStu?.contact1,
          fsStu?.contact2,
          fsStu?.fatherContact,
          fsStu?.motherContact,
        ].map(normalizePhone10);
        if (phoneKey && fsPhones.includes(phoneKey)) return true;
        const fsEmail = String(fsStu?.email || '').trim().toLowerCase();
        if (emailKey && fsEmail && fsEmail === emailKey) return true;
        const fsName = normalizePersonName(fsStu?.name);
        const fsBranch = normalizeBranchId(fsStu?.branchId || '') || '';
        if (nameKey && fsName === nameKey && (!primaryBranch || !fsBranch || fsBranch === primaryBranch)) {
          return true;
        }
        return false;
      });

      if (matchedFee) {
        for (const rawDate of [matchedFee.joiningDate, matchedFee.createdAt]) {
          const d = parseValidDate(rawDate);
          if (d) candidates.push(d);
        }
      }
    }
  } catch (err) {
    console.warn('Error resolving student joining date:', err);
  }

  if (candidates.length === 0) {
    return now.toISOString();
  }

  const earliest = candidates.reduce((min, cur) => (cur.getTime() < min.getTime() ? cur : min));
  const clamped = earliest.getTime() > now.getTime() ? now : earliest;
  return clamped.toISOString();
}

async function resolveTeacherStudentBasicMetaLookup(students: Record<string, any>[]) {
  const byPhone = new Map<string, StudentBasicMeta>();
  const byEmail = new Map<string, StudentBasicMeta>();
  const byBranchName = new Map<string, StudentBasicMeta>();
  const byNameOnly = new Map<string, StudentBasicMeta>();

  const needsMeta = students.some(
    (s) => !String(s.fatherName || s.parentName || s.guardianName || '').trim()
  );
  if (!needsMeta) {
    return { byPhone, byEmail, byBranchName, byNameOnly };
  }

  const indexEntry = (
    fatherRaw: unknown,
    rollRaw: unknown,
    branchRaw: unknown,
    nameRaw: unknown,
    emailRaw: unknown,
    phones: unknown[]
  ) => {
    const fatherName = String(fatherRaw || '').trim();
    const rollNumber = String(rollRaw || '').trim();
    if (!fatherName && !rollNumber) return;

    const meta: StudentBasicMeta = {
      ...(fatherName ? { fatherName } : {}),
      ...(rollNumber ? { rollNumber } : {}),
    };

    for (const p of phones) {
      const p10 = normalizePhone10(p);
      if (p10 && !byPhone.has(p10)) {
        byPhone.set(p10, meta);
      }
    }

    const emailKey = String(emailRaw || '').trim().toLowerCase();
    if (emailKey && !byEmail.has(emailKey)) {
      byEmail.set(emailKey, meta);
    }

    const nameKey = normalizePersonName(nameRaw);
    const branchKey = normalizeBranchId(typeof branchRaw === 'string' ? branchRaw : '') || '';
    if (nameKey) {
      if (branchKey && !byBranchName.has(`${branchKey}|${nameKey}`)) {
        byBranchName.set(`${branchKey}|${nameKey}`, meta);
      }
      if (!byNameOnly.has(nameKey)) {
        byNameOnly.set(nameKey, meta);
      }
    }
  };

  try {
    const feeStudents = await loadFeeManagementStudentsRaw();

    for (const fsStu of feeStudents) {
      indexEntry(
        fsStu?.fatherName,
        fsStu?.rollNumber,
        fsStu?.branchId,
        fsStu?.name,
        fsStu?.email,
        [fsStu?.contact1, fsStu?.contact2, fsStu?.fatherContact, fsStu?.motherContact]
      );
    }
  } catch (err) {
    console.warn('Teacher student fee metadata lookup failed:', err);
  }

  // Fallback to enrollments collection when still needed
  try {
    const enrollSnap = await getDocs(collection(db, 'enrollments'));
    for (const d of enrollSnap.docs) {
      const data = d.data();
      indexEntry(
        data?.fatherName,
        undefined,
        data?.branchSlug || data?.branch,
        data?.studentName || data?.name,
        data?.email,
        [data?.mobile, data?.phone]
      );
    }
  } catch (err) {
    console.warn('Teacher student enrollment metadata lookup failed:', err);
  }

  return { byPhone, byEmail, byBranchName, byNameOnly };
}

export async function getStudents(teacherId?: string, narrowBranchId?: string) {
  try {
    const adminCtx = await getServerAdminContext();
    let teacherSession: Record<string, any> | null = null;
    if (!adminCtx) {
      if (!teacherId) {
        return { success: false, message: "Unauthorized: Administrator session required.", data: [] };
      }
      teacherSession = await getVerifiedSessionUserProfile();
      if (!teacherSession || teacherSession.uid !== teacherId || teacherSession.role !== 'teacher') {
        return { success: false, message: "Unauthorized: Teacher session required.", data: [] };
      }
    }

    const studentsQuery = query(collection(db, "users"), where("role", "==", "student"));
    const querySnapshot = await getDocs(studentsQuery);
    const students = querySnapshot.docs.map(doc => {
      const data = serializeFirestoreData(doc.data());
      const statusLower = String(data.status || 'approved').trim().toLowerCase();
      return {
        id: doc.id,
        ...data,
        status: statusLower === 'inactive' ? 'inactive' : 'approved',
      };
    });

    if (teacherSession && teacherId) {
      const allowedBranches = extractRecordBranchIds(teacherSession);
      const requestedBranch = normalizeBranchId(narrowBranchId);

      if (
        requestedBranch &&
        requestedBranch !== 'all' &&
        allowedBranches.length > 0 &&
        !allowedBranches.includes('all') &&
        !allowedBranches.includes(requestedBranch)
      ) {
        return { success: false, message: "Forbidden: You are not assigned to this branch.", data: [] };
      }

      const activeStudents = students.filter((s: any) => s.status !== 'inactive');
      const branchFiltered = activeStudents.filter((student: any) => {
        const isExplicitlyAssigned = Array.isArray(student.teacherIds) && student.teacherIds.includes(teacherId);
        const studentBranches = extractRecordBranchIds(student);

        if (requestedBranch && requestedBranch !== 'all') {
          if (recordMatchesBranch(student, requestedBranch)) return true;
          return isExplicitlyAssigned && studentBranches.length === 0;
        }

        if (allowedBranches.length > 0) {
          if (allowedBranches.includes('all')) return true;
          if (allowedBranches.some((branch) => recordMatchesBranch(student, branch))) return true;
          return isExplicitlyAssigned && studentBranches.length === 0;
        }

        return isExplicitlyAssigned;
      });

      const metaLookup = await resolveTeacherStudentBasicMetaLookup(branchFiltered);

      const filtered = branchFiltered
        .map((student: any) => {
          const directFather = String(
            student.fatherName || student.parentName || student.guardianName || ''
          ).trim();
          const directRoll = String(student.rollNumber || '').trim();

          const phoneKey = normalizePhone10(
            student.phone || student.mobile || student.contact1 || student.contact2
          );
          const emailKey = String(student.email || '').trim().toLowerCase();
          const nameKey = normalizePersonName(student.name);
          const stuBranches = extractRecordBranchIds(student);
          const primaryBranch = stuBranches[0] || normalizeBranchId(student.branchName || '') || '';

          const matchedMeta =
            (phoneKey ? metaLookup.byPhone.get(phoneKey) : undefined) ||
            (emailKey ? metaLookup.byEmail.get(emailKey) : undefined) ||
            (primaryBranch && nameKey ? metaLookup.byBranchName.get(`${primaryBranch}|${nameKey}`) : undefined) ||
            (nameKey ? metaLookup.byNameOnly.get(nameKey) : undefined);

          // Explicitly sanitize for teachers: omit email, phone, mobile, address, and contact fields
          return {
            id: student.id,
            name: student.name || '',
            fatherName: directFather || matchedMeta?.fatherName || '',
            rollNumber: directRoll || matchedMeta?.rollNumber || '',
            batch: student.batch || '',
            studentClass: student.studentClass || '',
            selectedCourse: student.selectedCourse || '',
            selectedStream: student.selectedStream || '',
            branchId: student.branchId || '',
            branchName: student.branchName || '',
            dob: student.dob || '',
            bloodGroup: student.bloodGroup || '',
            status: student.status,
            teacherIds: Array.isArray(student.teacherIds) ? student.teacherIds : [],
            isAssignedToTeacher: Array.isArray(student.teacherIds) && student.teacherIds.includes(teacherId),
            createdAt: student.createdAt,
          };
        })
        .sort((a: any, b: any) => {
          if (a.isAssignedToTeacher !== b.isAssignedToTeacher) {
            return a.isAssignedToTeacher ? -1 : 1;
          }
          return String(a.name || '').localeCompare(String(b.name || ''), undefined, { sensitivity: 'base' });
        });

      return { success: true, data: filtered };
    }

    const adminFiltered = teacherId
      ? students.filter((s: any) => Array.isArray(s.teacherIds) && s.teacherIds.includes(teacherId))
      : students;

    return {
      success: true,
      data: scopeRecordsToBranchAdmin(adminFiltered, adminCtx, { narrowBranchId }),
    };
  } catch (error) {
    console.error("Error fetching students:", error);
    return { success: false, message: "Failed to fetch students." };
  }
}

export async function getTeachers(options?: { publicDirectory?: boolean; narrowBranchId?: string }) {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx && !options?.publicDirectory) {
      return { success: false, message: "Unauthorized: Administrator session required.", data: [] };
    }

    const teachersQuery = query(collection(db, "users"), where("role", "==", "teacher"));
    const querySnapshot = await getDocs(teachersQuery);
    const teachers = querySnapshot.docs.map(doc => ({ id: doc.id, ...serializeFirestoreData(doc.data()) }));

    if (options?.publicDirectory && !adminCtx) {
      return {
        success: true,
        data: teachers.filter((teacher: any) => String(teacher.status || '').toLowerCase() === 'approved'),
      };
    }

    return {
      success: true,
      data: scopeRecordsToBranchAdmin(teachers, adminCtx, { narrowBranchId: options?.narrowBranchId }),
    };
  } catch (error) {
    console.error("Error fetching teachers:", error);
    return { success: false, message: "Failed to fetch teachers." };
  }
}

export async function getAdmins() {
  try {
    const adminCtx = await getServerAdminContext();
    if (!adminCtx || adminCtx.isBranchAdmin) {
      return { success: false, message: "Forbidden: Super Admin access required.", data: [] };
    }
    const adminsQuery = query(collection(db, "users"), where("role", "==", "admin"));
    const querySnapshot = await getDocs(adminsQuery);
    const admins = querySnapshot.docs.map(doc => ({ id: doc.id, ...serializeFirestoreData(doc.data()) }));
    return { success: true, data: admins };
  } catch (error) {
    console.error("Error fetching admins:", error);
    return { success: false, message: "Failed to fetch admins." };
  }
}


function normalizeProgressReportRecord(id: string, raw: Record<string, any>) {
  const serialized = serializeFirestoreData(raw);
  const reportType =
    serialized?.reportType === 'weekly' || Boolean(String(serialized?.week || '').trim())
      ? 'weekly'
      : 'monthly';
  const createdYear =
    serialized?.createdAt && !Number.isNaN(new Date(serialized.createdAt).getTime())
      ? new Date(serialized.createdAt).getFullYear()
      : new Date().getFullYear();
  const year =
    typeof serialized?.year === 'number' && !Number.isNaN(serialized.year)
      ? serialized.year
      : createdYear;

  return {
    id,
    ...serialized,
    reportType,
    year,
    week: serialized?.week ? String(serialized.week).trim() : undefined,
  };
}

function sortReportsNewestFirst(reports: any[]) {
  return [...reports].sort((a, b) => {
    const timeA = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
    const timeB = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
    return (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
  });
}

export async function getStudentProgressReports(studentId: string) {
  try {
    const adminCtx = await getServerAdminContext();
    const sessionUser = adminCtx ? null : await getVerifiedSessionUserProfile();
    if (!adminCtx && !sessionUser) {
      return { success: false, message: "Unauthorized: Please sign in.", data: [] };
    }
    if (
      !adminCtx &&
      sessionUser &&
      sessionUser.uid !== studentId &&
      sessionUser.role !== 'teacher'
    ) {
      return { success: false, message: "Forbidden: Access denied.", data: [] };
    }

    const reportsQuery = query(collection(db, "progressReports"), where("studentId", "==", studentId));
    const [querySnapshot, joiningDate] = await Promise.all([
      getDocs(reportsQuery),
      resolveStudentJoiningDateIso(studentId),
    ]);
    const reports = sortReportsNewestFirst(
      querySnapshot.docs.map(d => normalizeProgressReportRecord(d.id, d.data()))
    );
    return { success: true, data: reports, joiningDate };
  } catch (error) {
    console.error("Error fetching progress reports:", error);
    return { success: false, message: "Failed to fetch progress reports." };
  }
}

export async function getProgressReportsForTeacher(teacherId: string, narrowBranchId?: string) {
  try {
    const adminCtx = await getServerAdminContext();
    const sessionUser = adminCtx ? null : await getVerifiedSessionUserProfile();
    if (!adminCtx && (!sessionUser || sessionUser.uid !== teacherId || sessionUser.role !== 'teacher')) {
      return { success: false, message: "Unauthorized: Teacher session required.", data: [] };
    }

    const querySnapshot = await getDocs(collection(db, "progressReports"));
    const allReports = querySnapshot.docs.map(d => normalizeProgressReportRecord(d.id, d.data()));

    const requestedBranch = normalizeBranchId(narrowBranchId);
    const allowedBranches = sessionUser ? extractRecordBranchIds(sessionUser) : ['all'];

    if (
      requestedBranch &&
      requestedBranch !== 'all' &&
      sessionUser &&
      allowedBranches.length > 0 &&
      !allowedBranches.includes('all') &&
      !allowedBranches.includes(requestedBranch)
    ) {
      return { success: false, message: "Forbidden: Branch access denied.", data: [] };
    }

    const scopedReports = allReports.filter((r: any) => {
      const reportBranches = extractRecordBranchIds(r);
      if (requestedBranch && requestedBranch !== 'all') {
        if (reportBranches.length > 0) return recordMatchesBranch(r, requestedBranch);
        return r.teacherId === teacherId;
      }
      if (adminCtx || allowedBranches.includes('all')) {
        return true;
      }
      if (allowedBranches.length > 0) {
        if (reportBranches.length > 0) {
          return allowedBranches.some((branch) => recordMatchesBranch(r, branch));
        }
        return r.teacherId === teacherId;
      }
      return r.teacherId === teacherId;
    });

    return { success: true, data: sortReportsNewestFirst(scopedReports) };
  } catch (error) {
    console.error("Error fetching progress reports:", error);
    return { success: false, message: "Failed to fetch progress reports." };
  }
}

const SELF_EDITABLE_TEXT_FIELDS = [
  'phone',
  'address',
  'dob',
  'bloodGroup',
  'designation',
  'qualification',
  'experience',
  'subjects',
  'teachingClasses',
  'teachingBatches',
  'biography',
] as const;

/**
 * Allows an authenticated user (e.g. student or teacher) to update only their own non-privileged profile fields.
 */
export async function editOwnProfile(formData: FormData) {
  const sessionUser = await getVerifiedSessionUserProfile();
  if (!sessionUser) {
    return { success: false, message: "Unauthorized: Please sign in again." };
  }

  const rawName = formData.get('name');
  const photoFile = formData.get('photo') as File | null;
  const removePhoto = formData.get('removePhoto') === 'true';

  const dataToUpdate: Record<string, string> = {};

  if (typeof rawName === 'string') {
    const trimmedName = rawName.trim();
    if (trimmedName.length < 2) {
      return { success: false, message: "Full name must be at least 2 characters." };
    }
    dataToUpdate.name = trimmedName;
  }

  for (const field of SELF_EDITABLE_TEXT_FIELDS) {
    const value = formData.get(field);
    if (typeof value === 'string') {
      dataToUpdate[field] = value.trim();
    }
  }

  try {
    if (photoFile && typeof photoFile.size === 'number' && photoFile.size > 0) {
      const safeName = (photoFile.name || 'avatar').replace(/[^a-zA-Z0-9._-]/g, '_');
      const destination = `profile_photos/${sessionUser.uid}-${Date.now()}-${safeName}`;
      dataToUpdate.photoURL = await uploadFileToGCS(photoFile, destination);
    } else if (removePhoto) {
      dataToUpdate.photoURL = '';
    }

    const userDocRef = doc(db, "users", sessionUser.uid);
    if (Object.keys(dataToUpdate).length > 0) {
      await updateDoc(userDocRef, dataToUpdate);
    }

    const updatedDoc = await getDoc(userDocRef);
    if (updatedDoc.exists()) {
      const userProfile = {
        uid: sessionUser.uid,
        email: updatedDoc.data().email || sessionUser.email,
        ...serializeFirestoreData(updatedDoc.data()),
      };
      return { success: true, message: "Profile updated successfully.", user: userProfile };
    }

    return { success: true, message: "Profile updated successfully." };
  } catch (error) {
    console.error("Error updating own profile:", error);
    return { success: false, message: "Failed to update profile." };
  }
}

/**
 * Verifies the authenticated user's current password and updates it in Firebase Auth.
 */
export async function changeOwnPassword(params: {
  currentPassword: string;
  newPassword: string;
}) {
  const sessionUser = await getVerifiedSessionUserProfile();
  if (!sessionUser) {
    return { success: false, message: "Unauthorized: Please sign in again." };
  }

  const email = typeof sessionUser.email === 'string' ? sessionUser.email.trim() : '';
  if (!email) {
    return {
      success: false,
      message: "Password updates require an email/password account.",
    };
  }

  const currentPassword = typeof params?.currentPassword === 'string' ? params.currentPassword : '';
  const newPassword = typeof params?.newPassword === 'string' ? params.newPassword : '';

  if (!currentPassword) {
    return { success: false, message: "Please enter your current password." };
  }
  if (newPassword.length < 6) {
    return { success: false, message: "New password must be at least 6 characters." };
  }
  if (currentPassword === newPassword) {
    return { success: false, message: "New password must be different from your current password." };
  }

  const tempApp = initializeApp(
    firebaseConfig,
    `pwd-change-${sessionUser.uid}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  );

  try {
    const tempAuth = getAuth(tempApp);
    const credential = await signInWithEmailAndPassword(tempAuth, email, currentPassword);
    await updatePassword(credential.user, newPassword);
    return { success: true, message: "Password updated successfully." };
  } catch (error: any) {
    const code = error?.code || '';
    if (
      code === 'auth/wrong-password' ||
      code === 'auth/invalid-credential' ||
      code === 'auth/invalid-login-credentials'
    ) {
      return { success: false, message: "Current password is incorrect." };
    }
    if (code === 'auth/weak-password') {
      return { success: false, message: "New password is too weak. Use at least 6 characters." };
    }
    if (code === 'auth/too-many-requests') {
      return { success: false, message: "Too many attempts. Please wait a moment and try again." };
    }
    console.error("Error changing own password:", error);
    return { success: false, message: "Failed to update password. Please try again." };
  } finally {
    await deleteApp(tempApp).catch(() => {});
  }
}

  
