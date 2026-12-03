// src/app/actions/user.ts
'use server';

import { deleteApp, initializeApp } from "firebase/app";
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
      const filtered = activeStudents
        .filter((student: any) => {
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
        })
        .map((student: any) => ({
          ...student,
          isAssignedToTeacher: Array.isArray(student.teacherIds) && student.teacherIds.includes(teacherId),
        }))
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


export async function getStudentProgressReports(studentId: string) {
  try {
    const reportsQuery = query(collection(db, "progressReports"), where("studentId", "==", studentId));
    const querySnapshot = await getDocs(reportsQuery);
    const reports = querySnapshot.docs.map(doc => ({ id: doc.id, ...serializeFirestoreData(doc.data()) }));
    return { success: true, data: reports };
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

    const reportsQuery = query(collection(db, "progressReports"), where("teacherId", "==", teacherId));
    const querySnapshot = await getDocs(reportsQuery);
    const reports = querySnapshot.docs.map(doc => ({ id: doc.id, ...serializeFirestoreData(doc.data()) }));

    const requestedBranch = normalizeBranchId(narrowBranchId);
    if (requestedBranch && requestedBranch !== 'all') {
      if (sessionUser) {
        const allowed = extractRecordBranchIds(sessionUser);
        if (allowed.length > 0 && !allowed.includes('all') && !allowed.includes(requestedBranch)) {
          return { success: false, message: "Forbidden: Branch access denied.", data: [] };
        }
      }
      const filtered = reports.filter((r: any) => {
        const reportBranches = extractRecordBranchIds(r);
        if (reportBranches.length === 0) return true;
        return recordMatchesBranch(r, requestedBranch);
      });
      return { success: true, data: filtered };
    }

    return { success: true, data: reports };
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

  
