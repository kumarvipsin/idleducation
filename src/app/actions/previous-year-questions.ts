// src/app/actions/previous-year-questions.ts
'use server';

import { db } from '@/lib/firebase';
import {
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { z } from 'zod';
import { deleteFileFromGCS, extractGcsObjectPath, uploadFileToGCS } from '@/lib/gcs';
import { getServerAdminContext } from '@/lib/server-admin-auth';
import { serializeFirestoreData } from './utils';
import type {
  PyqIndexClassGroup,
  PyqPaperLanguage,
  PyqPublishStatus,
  TPreviousYearQuestion,
  TPyqPaperRecord,
} from './types';
import {
  buildPyqUniqueKey,
  extractSetSortOrder,
  normalizePyqDocuments,
  resolveExamTypeLabel,
  slugifyPyqToken,
} from '@/lib/pyq-data';

const PYQ_COLLECTION = 'pyqPapers';
const LEGACY_COLLECTION = 'previousYearQuestions';
const MAX_PDF_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const INDEX_CACHE_TTL_MS = 60 * 1000;

interface CachedPyqIndex {
  expiresAt: number;
  data: {
    source: 'pyqPapers' | 'legacy' | 'empty';
    classGroups: PyqIndexClassGroup[];
    totalPublished: number;
  };
}

let pyqIndexCache: CachedPyqIndex | null = null;

function invalidatePyqCache() {
  pyqIndexCache = null;
}

const generateSlug = (name: string) => {
  return slugifyPyqToken(name) || 'item';
};

const safeFileName = (name: string) => {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '') || 'paper.pdf';
};

async function validatePdfFile(file: File): Promise<{ ok: true } | { ok: false; message: string }> {
  if (!file || file.size === 0) {
    return { ok: false, message: 'PDF file is empty.' };
  }
  if (file.size > MAX_PDF_SIZE_BYTES) {
    return { ok: false, message: 'PDF file size must not exceed 25 MB.' };
  }
  const lowerName = (file.name || '').toLowerCase();
  const mime = (file.type || '').toLowerCase();
  if (!lowerName.endsWith('.pdf') && mime !== 'application/pdf') {
    return { ok: false, message: 'Only valid PDF files (.pdf) are allowed.' };
  }
  const headerSlice = await file.slice(0, 5).arrayBuffer();
  const header = Buffer.from(headerSlice).toString('ascii');
  if (header !== '%PDF-') {
    return { ok: false, message: 'Uploaded file does not appear to be a valid PDF document.' };
  }
  return { ok: true };
}

const pyqMetadataSchema = z.object({
  className: z.string().trim().min(1, 'Class is required.'),
  subjectName: z.string().trim().min(1, 'Subject is required.'),
  language: z.enum(['english', 'hindi', 'bilingual']),
  year: z.coerce.number().int().min(2000, 'Year must be 2000 or later.').max(2100, 'Enter a valid year.'),
  examType: z.string().trim().min(1, 'Examination type is required.'),
  examTypeLabel: z.string().trim().optional(),
  setName: z.string().trim().optional().default(''),
  displayTitle: z.string().trim().optional().default(''),
  status: z.enum(['draft', 'published']).default('draft'),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  pdfUrl: z.string().trim().optional().default(''),
});

const SUBJECT_SORT_ORDER = [
  'maths',
  'mathematics',
  'science',
  'physics',
  'chemistry',
  'biology',
  'accountancy',
  'economics',
  'business-studies',
  'political-science',
  'history',
  'geography',
  'social-studies',
  'english',
];

function getSubjectRank(slug: string): number {
  const idx = SUBJECT_SORT_ORDER.indexOf(slug);
  return idx === -1 ? 999 : idx;
}

function mapDocToPyqRecord(id: string, raw: Record<string, any>): TPyqPaperRecord {
  const data = serializeFirestoreData(raw) as Record<string, any>;
  return {
    id,
    uniqueKey: String(data.uniqueKey || ''),
    className: String(data.className || ''),
    classSlug: String(data.classSlug || ''),
    subjectName: String(data.subjectName || ''),
    subjectSlug: String(data.subjectSlug || ''),
    language:
      data.language === 'hindi' || data.language === 'bilingual'
        ? data.language
        : 'english',
    year: Number(data.year) || 0,
    examType: String(data.examType || 'other'),
    examTypeLabel: String(data.examTypeLabel || resolveExamTypeLabel(String(data.examType || ''))),
    setName: String(data.setName || ''),
    setSlug: String(data.setSlug || 'default'),
    displayTitle: String(data.displayTitle || data.setName || data.examTypeLabel || 'Question Paper'),
    pdfUrl: String(data.pdfUrl || ''),
    storagePath: data.storagePath ? String(data.storagePath) : null,
    fileMetadata: data.fileMetadata || null,
    status: data.status === 'published' ? 'published' : 'draft',
    sortOrder: typeof data.sortOrder === 'number' ? data.sortOrder : 100,
    legacyDocId: data.legacyDocId ? String(data.legacyDocId) : null,
    needsVerification: Boolean(data.needsVerification),
    verificationNotes: Array.isArray(data.verificationNotes)
      ? data.verificationNotes.map(String)
      : [],
    createdAt: String(data.createdAt || ''),
    updatedAt: String(data.updatedAt || data.createdAt || ''),
    createdBy: data.createdBy ? String(data.createdBy) : null,
  };
}

function buildIndexFromRecords(records: TPyqPaperRecord[]): PyqIndexClassGroup[] {
  const classMap = new Map<
    string,
    {
      exam: string;
      subjects: Map<
        string,
        { subjectName: string; count: number; years: Set<number>; languages: Set<PyqPaperLanguage> }
      >;
    }
  >();

  for (const r of records) {
    if (!r.classSlug || !r.subjectSlug) continue;
    if (!classMap.has(r.classSlug)) {
      classMap.set(r.classSlug, { exam: r.className, subjects: new Map() });
    }
    const cls = classMap.get(r.classSlug)!;
    if (!cls.subjects.has(r.subjectSlug)) {
      cls.subjects.set(r.subjectSlug, {
        subjectName: r.subjectName,
        count: 0,
        years: new Set(),
        languages: new Set(),
      });
    }
    const subj = cls.subjects.get(r.subjectSlug)!;
    subj.count += 1;
    if (r.year > 0) subj.years.add(r.year);
    subj.languages.add(r.language);
  }

  return Array.from(classMap.entries())
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([classSlug, entry]) => ({
      exam: entry.exam,
      classSlug,
      heading: `${entry.exam} Previous Year Papers`,
      subjects: Array.from(entry.subjects.entries())
        .sort(([a], [b]) => getSubjectRank(a) - getSubjectRank(b))
        .map(([subjectSlug, s]) => ({
          subjectName: s.subjectName,
          subjectSlug,
          paperCount: s.count,
          years: Array.from(s.years).sort((x, y) => y - x),
          languages: Array.from(s.languages),
        })),
    }));
}

async function isGcsFileReferencedElsewhere(
  targetStoragePath: string | null,
  targetPdfUrl: string,
  excludePaperId?: string
): Promise<boolean> {
  const normalizedTargetPath =
    targetStoragePath || extractGcsObjectPath(targetPdfUrl) || null;
  if (!normalizedTargetPath && !targetPdfUrl) return false;

  const snap = await getDocs(collection(db, PYQ_COLLECTION));
  for (const d of snap.docs) {
    if (excludePaperId && d.id === excludePaperId) continue;
    const data = d.data() || {};
    const path = data.storagePath || extractGcsObjectPath(String(data.pdfUrl || '')) || null;
    if (
      (normalizedTargetPath && path && path === normalizedTargetPath) ||
      (targetPdfUrl && data.pdfUrl && String(data.pdfUrl) === targetPdfUrl)
    ) {
      return true;
    }
  }

  const legacySnap = await getDocs(collection(db, LEGACY_COLLECTION));
  for (const d of legacySnap.docs) {
    const data = d.data() || {};
    const subjects = Array.isArray(data.subjects) ? data.subjects : [];
    for (const s of subjects) {
      const papers = Array.isArray(s?.papers) ? s.papers : [];
      for (const p of papers) {
        const url = String(p?.pdfUrl || '');
        const path = extractGcsObjectPath(url);
        if (
          (normalizedTargetPath && path && path === normalizedTargetPath) ||
          (targetPdfUrl && url && url === targetPdfUrl)
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

// ── PUBLIC READ QUERIES (Published Only, Cached & Filtered) ──

/**
 * Lightweight published-only PYQ directory index.
 * Falls back cleanly to legacy `previousYearQuestions` read-only if `pyqPapers` is empty.
 */
export async function getPublishedPyqIndex(): Promise<{
  success: boolean;
  source: 'pyqPapers' | 'legacy' | 'empty';
  classGroups: PyqIndexClassGroup[];
  totalPublished: number;
  message?: string;
}> {
  const now = Date.now();
  if (pyqIndexCache && pyqIndexCache.expiresAt > now) {
    return { success: true, ...pyqIndexCache.data };
  }

  try {
    const pubQuery = query(
      collection(db, PYQ_COLLECTION),
      where('status', '==', 'published')
    );
    const snap = await getDocs(pubQuery);

    if (!snap.empty) {
      const records = snap.docs.map((d) => mapDocToPyqRecord(d.id, d.data()));
      const classGroups = buildIndexFromRecords(records);
      const data = {
        source: 'pyqPapers' as const,
        classGroups,
        totalPublished: records.length,
      };
      pyqIndexCache = { expiresAt: now + INDEX_CACHE_TTL_MS, data };
      return { success: true, ...data };
    }

    // Backward-compatibility read-only fallback if legacy docs exist before migration completes
    const legacySnap = await getDocs(collection(db, LEGACY_COLLECTION));
    if (!legacySnap.empty) {
      const legacyDocs = legacySnap.docs.map((d) => ({
        id: d.id,
        ...(serializeFirestoreData(d.data()) as Omit<TPreviousYearQuestion, 'id'>),
      })) as TPreviousYearQuestion[];
      const normalized = normalizePyqDocuments(legacyDocs);
      const syntheticRecords: TPyqPaperRecord[] = normalized.map((p) => ({
        id: p.id,
        uniqueKey: p.id,
        className: p.exam,
        classSlug: p.classSlug,
        subjectName: p.subjectName,
        subjectSlug: p.subjectSlug,
        language: p.language,
        year: p.year,
        examType: p.categoryKey,
        examTypeLabel: p.categoryLabel,
        setName: p.setLabel || '',
        setSlug: slugifyPyqToken(p.setLabel || 'default') || 'default',
        displayTitle: p.displayTitle,
        pdfUrl: p.pdfUrl,
        storagePath: null,
        status: 'published',
        sortOrder: 100,
        createdAt: '',
        updatedAt: '',
      }));
      const data = {
        source: 'legacy' as const,
        classGroups: buildIndexFromRecords(syntheticRecords),
        totalPublished: syntheticRecords.length,
      };
      pyqIndexCache = { expiresAt: now + INDEX_CACHE_TTL_MS, data };
      return { success: true, ...data };
    }

    const emptyData = { source: 'empty' as const, classGroups: [], totalPublished: 0 };
    pyqIndexCache = { expiresAt: now + INDEX_CACHE_TTL_MS, data: emptyData };
    return { success: true, ...emptyData };
  } catch (error) {
    console.error('Error fetching published PYQ index:', error);
    return {
      success: false,
      source: 'empty',
      classGroups: [],
      totalPublished: 0,
      message: 'Failed to load PYQ index.',
    };
  }
}

/**
 * Fetches only published PYQ papers matching the selected class, subject, optional language, and optional year.
 * Avoids downloading unrelated records. Gracefully degrades if composite indexes are not yet deployed.
 */
export async function getPublishedPyqPapers(filters: {
  classSlug: string;
  subjectSlug: string;
  language?: PyqPaperLanguage;
  year?: number | null;
}): Promise<{
  success: boolean;
  source: 'pyqPapers' | 'legacy' | 'empty';
  data: TPyqPaperRecord[];
  message?: string;
}> {
  const cleanClass = slugifyPyqToken(filters.classSlug || '');
  const cleanSubj = slugifyPyqToken(filters.subjectSlug || '');
  if (!cleanClass || !cleanSubj) {
    return { success: true, source: 'empty', data: [] };
  }

  try {
    let records: TPyqPaperRecord[] = [];
    const constraints = [
      where('status', '==', 'published'),
      where('classSlug', '==', cleanClass),
      where('subjectSlug', '==', cleanSubj),
    ];

    if (filters.language && filters.language !== 'bilingual') {
      constraints.push(where('language', 'in', [filters.language, 'bilingual']));
    }
    if (filters.year && Number.isFinite(filters.year) && filters.year > 0) {
      constraints.push(where('year', '==', Number(filters.year)));
    }

    try {
      const q = query(
        collection(db, PYQ_COLLECTION),
        ...constraints,
        orderBy('year', 'desc')
      );
      const snap = await getDocs(q);
      records = snap.docs.map((d) => mapDocToPyqRecord(d.id, d.data()));
    } catch (indexErr: any) {
      // Fallback if composite index has not been created yet in Firebase Console
      const fallbackQ = query(
        collection(db, PYQ_COLLECTION),
        where('status', '==', 'published'),
        where('classSlug', '==', cleanClass),
        where('subjectSlug', '==', cleanSubj)
      );
      const snap = await getDocs(fallbackQ);
      records = snap.docs
        .map((d) => mapDocToPyqRecord(d.id, d.data()))
        .filter((r) => {
          if (filters.language && filters.language !== 'bilingual') {
            if (r.language !== filters.language && r.language !== 'bilingual') return false;
          }
          if (filters.year && r.year !== Number(filters.year)) return false;
          return true;
        });
      if (indexErr?.code !== 'failed-precondition') {
        console.warn('PYQ indexed query fallback used:', indexErr?.message || indexErr);
      }
    }

    if (records.length > 0) {
      records.sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        if (a.sortOrder !== b.sortOrder) return a.sortOrder - b.sortOrder;
        return a.displayTitle.localeCompare(b.displayTitle, undefined, { numeric: true });
      });
      return { success: true, source: 'pyqPapers', data: records };
    }

    // Check if `pyqPapers` simply has no published items for this filter vs empty collection
    const anyPub = await getDocs(
      query(collection(db, PYQ_COLLECTION), where('status', '==', 'published'))
    );
    if (!anyPub.empty) {
      return { success: true, source: 'pyqPapers', data: [] };
    }

    // Read-only fallback to legacy `previousYearQuestions` if not migrated yet
    const legacySnap = await getDocs(collection(db, LEGACY_COLLECTION));
    if (legacySnap.empty) {
      return { success: true, source: 'empty', data: [] };
    }
    const legacyDocs = legacySnap.docs.map((d) => ({
      id: d.id,
      ...(serializeFirestoreData(d.data()) as Omit<TPreviousYearQuestion, 'id'>),
    })) as TPreviousYearQuestion[];
    const normalized = normalizePyqDocuments(legacyDocs).filter((p) => {
      if (p.classSlug !== cleanClass || p.subjectSlug !== cleanSubj) return false;
      if (filters.language && filters.language !== 'bilingual') {
        if (p.language !== filters.language && p.language !== 'bilingual') return false;
      }
      if (filters.year && p.year !== Number(filters.year)) return false;
      return true;
    });

    const mapped: TPyqPaperRecord[] = normalized.map((p) => ({
      id: p.id,
      uniqueKey: p.id,
      className: p.exam,
      classSlug: p.classSlug,
      subjectName: p.subjectName,
      subjectSlug: p.subjectSlug,
      language: p.language,
      year: p.year,
      examType: p.categoryKey,
      examTypeLabel: p.categoryLabel,
      setName: p.setLabel || '',
      setSlug: slugifyPyqToken(p.setLabel || 'default') || 'default',
      displayTitle: p.displayTitle,
      pdfUrl: p.pdfUrl,
      storagePath: null,
      status: 'published',
      sortOrder: extractSetSortOrder(p.setLabel || ''),
      legacyDocId: p.docId,
      createdAt: '',
      updatedAt: '',
    }));

    return { success: true, source: 'legacy', data: mapped };
  } catch (error) {
    console.error('Error fetching filtered PYQ papers:', error);
    return {
      success: false,
      source: 'empty',
      data: [],
      message: 'Failed to load question papers.',
    };
  }
}

export async function getPublishedPyqPaperById(id: string): Promise<{
  success: boolean;
  data: TPyqPaperRecord | null;
  message?: string;
}> {
  if (!id || !id.trim()) {
    return { success: false, data: null, message: 'Invalid paper ID.' };
  }
  try {
    const snap = await getDoc(doc(db, PYQ_COLLECTION, id.trim()));
    if (!snap.exists()) {
      return { success: true, data: null };
    }
    const record = mapDocToPyqRecord(snap.id, snap.data());
    if (record.status !== 'published') {
      return { success: true, data: null };
    }
    return { success: true, data: record };
  } catch (error) {
    console.error('Error fetching PYQ paper by ID:', error);
    return { success: false, data: null, message: 'Failed to fetch question paper.' };
  }
}

// ── ADMIN ACTIONS (Strictly Authorized via Signed Session Cookie) ──

export async function getAdminPyqPapers(): Promise<{
  success: boolean;
  data: TPyqPaperRecord[];
  message?: string;
}> {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, data: [], message: 'Unauthorized: admin access required.' };
  }

  try {
    const snap = await getDocs(collection(db, PYQ_COLLECTION));
    const records = snap.docs
      .map((d) => mapDocToPyqRecord(d.id, d.data()))
      .sort((a, b) => {
        if (b.year !== a.year) return b.year - a.year;
        if (a.classSlug !== b.classSlug) return a.classSlug.localeCompare(b.classSlug, undefined, { numeric: true });
        const subjDiff = getSubjectRank(a.subjectSlug) - getSubjectRank(b.subjectSlug);
        if (subjDiff !== 0) return subjDiff;
        if (a.examType !== b.examType) return a.examType.localeCompare(b.examType);
        return a.sortOrder - b.sortOrder;
      });
    return { success: true, data: records };
  } catch (error) {
    console.error('Error fetching admin PYQ papers:', error);
    return { success: false, data: [], message: 'Failed to fetch PYQ records.' };
  }
}

export async function createPyqPaper(formData: FormData): Promise<{
  success: boolean;
  id?: string;
  message: string;
}> {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }

  const parsed = pyqMetadataSchema.safeParse({
    className: formData.get('className'),
    subjectName: formData.get('subjectName'),
    language: formData.get('language'),
    year: formData.get('year'),
    examType: formData.get('examType'),
    examTypeLabel: formData.get('examTypeLabel') || undefined,
    setName: formData.get('setName') || '',
    displayTitle: formData.get('displayTitle') || '',
    status: formData.get('status') || 'draft',
    sortOrder: formData.get('sortOrder') ? formData.get('sortOrder') : undefined,
    pdfUrl: formData.get('pdfUrl') || '',
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || 'Invalid PYQ paper fields.',
    };
  }

  const v = parsed.data;
  const classSlug = slugifyPyqToken(
    /^class[- ]?/i.test(v.className) ? v.className : `class-${v.className}`
  );
  const subjectSlug = slugifyPyqToken(v.subjectName);
  const examType = slugifyPyqToken(v.examType) || 'other';
  const examTypeLabel = resolveExamTypeLabel(examType, v.examTypeLabel);
  const setName = (v.setName || '').trim();
  const setSlug = slugifyPyqToken(setName || 'default') || 'default';
  const displayTitle =
    (v.displayTitle || '').trim() ||
    (setName ? `${examTypeLabel.split('–')[0].trim()} ${setName}`.trim() : examTypeLabel);
  const sortOrder =
    typeof v.sortOrder === 'number' ? v.sortOrder : extractSetSortOrder(setName, 100);
  const uniqueKey = buildPyqUniqueKey({
    classSlug,
    subjectSlug,
    language: v.language,
    year: v.year,
    examType,
    setSlug,
  });

  const duplicateSnap = await getDocs(
    query(collection(db, PYQ_COLLECTION), where('uniqueKey', '==', uniqueKey))
  );
  if (!duplicateSnap.empty) {
    return {
      success: false,
      message:
        'A PYQ record already exists for this Class, Subject, Language, Year, Examination Type, and Set. Edit the existing record instead.',
    };
  }

  const pdfFile = formData.get('pdf') as File | null;
  let pdfUrl = v.pdfUrl || '';
  let storagePath: string | null = null;
  let fileMetadata: TPyqPaperRecord['fileMetadata'] = null;
  let uploadedNewObject = false;

  try {
    if (pdfFile && typeof pdfFile !== 'string' && pdfFile.size > 0) {
      const check = await validatePdfFile(pdfFile);
      if (!check.ok) {
        return { success: false, message: check.message };
      }
      const destination = `pyq/${classSlug}/${v.year}/${subjectSlug}/${v.language}/${examType}/${setSlug}-${Date.now()}-${safeFileName(pdfFile.name)}`;
      pdfUrl = await uploadFileToGCS(pdfFile, destination);
      storagePath = destination;
      fileMetadata = {
        fileName: pdfFile.name,
        mimeType: pdfFile.type || 'application/pdf',
        sizeBytes: pdfFile.size,
      };
      uploadedNewObject = true;
    }

    if (!pdfUrl) {
      return { success: false, message: 'Please upload a PDF file or provide a valid PDF URL.' };
    }

    const docRef = await addDoc(collection(db, PYQ_COLLECTION), {
      uniqueKey,
      className: v.className.trim(),
      classSlug,
      subjectName: v.subjectName.trim(),
      subjectSlug,
      language: v.language,
      year: v.year,
      examType,
      examTypeLabel,
      setName,
      setSlug,
      displayTitle,
      pdfUrl,
      storagePath,
      fileMetadata,
      status: v.status,
      sortOrder,
      legacyDocId: null,
      needsVerification: false,
      verificationNotes: [],
      createdBy: adminCtx.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    invalidatePyqCache();
    return {
      success: true,
      id: docRef.id,
      message:
        v.status === 'published'
          ? 'PYQ paper published successfully.'
          : 'PYQ paper saved as draft.',
    };
  } catch (error) {
    // Roll back uploaded GCS file if Firestore save failed so no orphaned object remains
    if (uploadedNewObject && storagePath) {
      try {
        await deleteFileFromGCS(storagePath);
      } catch (cleanupErr) {
        console.error('Failed to roll back uploaded PYQ PDF:', cleanupErr);
      }
    }
    console.error('Error creating PYQ paper:', error);
    return { success: false, message: 'Failed to create PYQ paper.' };
  }
}

export async function updatePyqPaper(
  id: string,
  formData: FormData
): Promise<{ success: boolean; message: string }> {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }
  if (!id || !id.trim()) {
    return { success: false, message: 'Invalid paper ID.' };
  }

  const docRef = doc(db, PYQ_COLLECTION, id.trim());
  const existingSnap = await getDoc(docRef);
  if (!existingSnap.exists()) {
    return { success: false, message: 'PYQ record not found.' };
  }
  const existing = mapDocToPyqRecord(existingSnap.id, existingSnap.data());

  const parsed = pyqMetadataSchema.safeParse({
    className: formData.get('className'),
    subjectName: formData.get('subjectName'),
    language: formData.get('language'),
    year: formData.get('year'),
    examType: formData.get('examType'),
    examTypeLabel: formData.get('examTypeLabel') || undefined,
    setName: formData.get('setName') || '',
    displayTitle: formData.get('displayTitle') || '',
    status: formData.get('status') || existing.status,
    sortOrder: formData.get('sortOrder') ? formData.get('sortOrder') : undefined,
    pdfUrl: formData.get('pdfUrl') || existing.pdfUrl,
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message || 'Invalid PYQ paper fields.',
    };
  }

  const v = parsed.data;
  const classSlug = slugifyPyqToken(
    /^class[- ]?/i.test(v.className) ? v.className : `class-${v.className}`
  );
  const subjectSlug = slugifyPyqToken(v.subjectName);
  const examType = slugifyPyqToken(v.examType) || 'other';
  const examTypeLabel = resolveExamTypeLabel(examType, v.examTypeLabel);
  const setName = (v.setName || '').trim();
  const setSlug = slugifyPyqToken(setName || 'default') || 'default';
  const displayTitle =
    (v.displayTitle || '').trim() ||
    (setName ? `${examTypeLabel.split('–')[0].trim()} ${setName}`.trim() : examTypeLabel);
  const sortOrder =
    typeof v.sortOrder === 'number' ? v.sortOrder : extractSetSortOrder(setName, existing.sortOrder);
  const uniqueKey = buildPyqUniqueKey({
    classSlug,
    subjectSlug,
    language: v.language,
    year: v.year,
    examType,
    setSlug,
  });

  const duplicateSnap = await getDocs(
    query(collection(db, PYQ_COLLECTION), where('uniqueKey', '==', uniqueKey))
  );
  const hasConflict = duplicateSnap.docs.some((d) => d.id !== id.trim());
  if (hasConflict) {
    return {
      success: false,
      message:
        'Another PYQ record already exists for this Class, Subject, Language, Year, Examination Type, and Set.',
    };
  }

  const pdfFile = formData.get('pdf') as File | null;
  let pdfUrl = v.pdfUrl || existing.pdfUrl;
  let storagePath: string | null = existing.storagePath;
  let fileMetadata = existing.fileMetadata || null;
  let uploadedNewPath: string | null = null;

  try {
    if (pdfFile && typeof pdfFile !== 'string' && pdfFile.size > 0) {
      const check = await validatePdfFile(pdfFile);
      if (!check.ok) {
        return { success: false, message: check.message };
      }
      const destination = `pyq/${classSlug}/${v.year}/${subjectSlug}/${v.language}/${examType}/${setSlug}-${Date.now()}-${safeFileName(pdfFile.name)}`;
      pdfUrl = await uploadFileToGCS(pdfFile, destination);
      storagePath = destination;
      uploadedNewPath = destination;
      fileMetadata = {
        fileName: pdfFile.name,
        mimeType: pdfFile.type || 'application/pdf',
        sizeBytes: pdfFile.size,
      };
    }

    if (!pdfUrl) {
      return { success: false, message: 'PDF URL or file is required.' };
    }

    await updateDoc(docRef, {
      uniqueKey,
      className: v.className.trim(),
      classSlug,
      subjectName: v.subjectName.trim(),
      subjectSlug,
      language: v.language,
      year: v.year,
      examType,
      examTypeLabel,
      setName,
      setSlug,
      displayTitle,
      pdfUrl,
      storagePath,
      fileMetadata,
      status: v.status,
      sortOrder,
      needsVerification: false,
      verificationNotes: [],
      updatedAt: serverTimestamp(),
    });

    // Safely delete old replaced GCS object only when nothing else references it
    if (uploadedNewPath && (existing.storagePath || existing.pdfUrl)) {
      const oldPath = existing.storagePath || extractGcsObjectPath(existing.pdfUrl);
      if (oldPath && oldPath !== uploadedNewPath) {
        const stillUsed = await isGcsFileReferencedElsewhere(
          oldPath,
          existing.pdfUrl,
          id.trim()
        );
        if (!stillUsed) {
          try {
            await deleteFileFromGCS(oldPath);
          } catch (cleanupErr) {
            console.warn('Could not clean up replaced PYQ PDF:', cleanupErr);
          }
        }
      }
    }

    invalidatePyqCache();
    return { success: true, message: 'PYQ paper updated successfully.' };
  } catch (error) {
    if (uploadedNewPath) {
      try {
        await deleteFileFromGCS(uploadedNewPath);
      } catch (cleanupErr) {
        console.error('Failed to roll back replacement PYQ PDF:', cleanupErr);
      }
    }
    console.error('Error updating PYQ paper:', error);
    return { success: false, message: 'Failed to update PYQ paper.' };
  }
}

export async function togglePyqPaperStatus(
  id: string,
  nextStatus: PyqPublishStatus
): Promise<{ success: boolean; message: string }> {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }
  if (!id || (nextStatus !== 'draft' && nextStatus !== 'published')) {
    return { success: false, message: 'Invalid status update request.' };
  }

  try {
    const docRef = doc(db, PYQ_COLLECTION, id.trim());
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return { success: false, message: 'PYQ record not found.' };
    }
    await updateDoc(docRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    invalidatePyqCache();
    return {
      success: true,
      message:
        nextStatus === 'published'
          ? 'PYQ paper published.'
          : 'PYQ paper moved to draft.',
    };
  } catch (error) {
    console.error('Error toggling PYQ status:', error);
    return { success: false, message: 'Failed to update publication status.' };
  }
}

export async function deletePyqPaper(id: string): Promise<{
  success: boolean;
  deletedStorageFile?: boolean;
  message: string;
}> {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }
  if (!id || !id.trim()) {
    return { success: false, message: 'Invalid paper ID.' };
  }

  try {
    const docRef = doc(db, PYQ_COLLECTION, id.trim());
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      return { success: false, message: 'PYQ record not found.' };
    }
    const existing = mapDocToPyqRecord(snap.id, snap.data());

    const isShared = await isGcsFileReferencedElsewhere(
      existing.storagePath,
      existing.pdfUrl,
      id.trim()
    );

    await deleteDoc(docRef);
    invalidatePyqCache();

    let deletedStorageFile = false;
    if (!isShared && (existing.storagePath || existing.pdfUrl)) {
      try {
        deletedStorageFile = await deleteFileFromGCS(
          existing.storagePath || existing.pdfUrl
        );
      } catch (cleanupErr) {
        console.warn('Deleted Firestore record, but GCS cleanup failed:', cleanupErr);
      }
    }

    return {
      success: true,
      deletedStorageFile,
      message: isShared
        ? 'PYQ record deleted (shared PDF file retained).'
        : 'PYQ record deleted successfully.',
    };
  } catch (error) {
    console.error('Error deleting PYQ paper:', error);
    return { success: false, message: 'Failed to delete PYQ paper.' };
  }
}

// ── SAFE, NON-DESTRUCTIVE LEGACY MIGRATION ──

function inspectLegacyMigrationPlan(legacyDocs: TPreviousYearQuestion[]) {
  const mapped: Array<{
    payload: Omit<TPyqPaperRecord, 'id' | 'createdAt' | 'updatedAt'>;
    legacyTitle: string;
  }> = [];

  for (const d of legacyDocs) {
    const className = (d.exam || '').trim();
    const classSlug = slugifyPyqToken(
      /^class[- ]?/i.test(className) ? className : className ? `class-${className}` : ''
    );
    const year = Number(d.year) || 0;
    const subjects = Array.isArray(d.subjects) ? d.subjects : [];

    for (const s of subjects) {
      const subjectName = (s?.name || '').trim();
      const subjectSlug = slugifyPyqToken(subjectName);
      const papers = Array.isArray(s?.papers) ? s.papers : [];

      for (let idx = 0; idx < papers.length; idx++) {
        const p = papers[idx];
        const rawTitle = (p?.title || '').trim();
        const lower = rawTitle.toLowerCase();
        const docLower = (d.title || '').toLowerCase();
        const notes: string[] = [];

        if (!classSlug) notes.push('Missing class/exam name.');
        if (!subjectSlug) notes.push('Missing subject name.');
        if (year < 2000) notes.push('Missing or invalid year.');
        if (!p?.pdfUrl) notes.push('Missing PDF URL.');

        // Detect language without guessing silently
        let language: PyqPaperLanguage = 'english';
        if (lower.includes('bilingual')) {
          language = 'bilingual';
        } else if (lower.includes('hindi')) {
          language = 'hindi';
        } else if (lower.includes('english')) {
          language = 'english';
        } else {
          notes.push('Language not explicit in title; defaulted to english for manual review.');
        }

        // Detect examType without guessing silently
        let examType = 'other';
        let examTypeLabel = 'Question Papers';
        if (/\bcompartment\b/.test(lower)) {
          examType = 'compartment';
          examTypeLabel = 'Compartment Examination';
        } else if (/\bre[- ]?exam\b/.test(lower)) {
          examType = 're-exam';
          examTypeLabel = 'Re-Examination';
        } else if (/\bpre[- ]?board\b/.test(lower)) {
          examType = 'pre-board';
          examTypeLabel = 'Pre-Board Examination';
        } else if (/\bsample\b/.test(lower)) {
          examType = 'sample';
          examTypeLabel = 'Sample Question Paper';
        } else if (/\bstandard\b/.test(lower)) {
          examType = 'standard';
          examTypeLabel = 'Standard – Board Examination';
        } else if (/\bbasic\b/.test(lower)) {
          examType = 'basic';
          examTypeLabel = 'Basic – Board Examination';
        } else if (/\bcompartment\b/.test(docLower)) {
          examType = 'compartment';
          examTypeLabel = 'Compartment Examination';
        } else if (/\bboard\b/.test(docLower)) {
          examType = 'main-board';
          examTypeLabel = 'Main Board Examination';
        } else {
          notes.push('Examination type not explicit in title; requires manual verification.');
        }

        const setMatch = rawTitle.match(/\bset\s*[- ]?(\d+|[a-z])\b/i);
        const setName = setMatch ? `Set ${setMatch[1].toUpperCase()}` : '';
        if (!setName) {
          notes.push('Set number not found in title; verify if single-set or assign set name.');
        }
        const setSlug = slugifyPyqToken(setName || `paper-${idx + 1}`) || `paper-${idx + 1}`;
        const uniqueKey = buildPyqUniqueKey({
          classSlug: classSlug || 'unknown',
          subjectSlug: subjectSlug || 'unknown',
          language,
          year,
          examType,
          setSlug,
        });

        const needsVerification = notes.length > 0;
        mapped.push({
          legacyTitle: `${d.title} / ${subjectName} / ${rawTitle}`,
          payload: {
            uniqueKey,
            className: className || 'Unknown',
            classSlug: classSlug || 'unknown',
            subjectName: subjectName || 'Unknown',
            subjectSlug: subjectSlug || 'unknown',
            language,
            year,
            examType,
            examTypeLabel,
            setName,
            setSlug,
            displayTitle: rawTitle || setName || examTypeLabel,
            pdfUrl: String(p?.pdfUrl || ''),
            storagePath: extractGcsObjectPath(String(p?.pdfUrl || '')),
            fileMetadata: null,
            // Flagged records stay draft so unverified data is never shown to students
            status: needsVerification ? 'draft' : 'published',
            sortOrder: extractSetSortOrder(setName, idx + 1),
            legacyDocId: d.id,
            needsVerification,
            verificationNotes: notes,
            createdBy: null,
          },
        });
      }
    }
  }

  return mapped;
}

export async function previewLegacyPyqMigration() {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }
  try {
    const legacySnap = await getDocs(collection(db, LEGACY_COLLECTION));
    const legacyDocs = legacySnap.docs.map((d) => ({
      id: d.id,
      ...(serializeFirestoreData(d.data()) as Omit<TPreviousYearQuestion, 'id'>),
    })) as TPreviousYearQuestion[];
    const plan = inspectLegacyMigrationPlan(legacyDocs);
    const existingSnap = await getDocs(collection(db, PYQ_COLLECTION));
    const existingKeys = new Set(
      existingSnap.docs.map((d) => String(d.data()?.uniqueKey || ''))
    );

    const newItems = plan.filter((p) => !existingKeys.has(p.payload.uniqueKey));
    const flaggedItems = newItems.filter((p) => p.payload.needsVerification);

    return {
      success: true,
      backupJson: JSON.stringify(
        { exportedAt: new Date().toISOString(), collection: LEGACY_COLLECTION, count: legacyDocs.length, docs: legacyDocs },
        null,
        2
      ),
      legacyDocsCount: legacyDocs.length,
      totalLegacyPapers: plan.length,
      readyToMigrateCount: newItems.length,
      skippedExistingCount: plan.length - newItems.length,
      needsVerificationCount: flaggedItems.length,
      flaggedPreview: flaggedItems.map((i) => ({
        title: i.legacyTitle,
        notes: i.payload.verificationNotes,
      })),
    };
  } catch (error) {
    console.error('Error previewing legacy PYQ migration:', error);
    return { success: false, message: 'Failed to preview legacy PYQ migration.' };
  }
}

export async function migrateLegacyPyqPapers() {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }
  try {
    const legacySnap = await getDocs(collection(db, LEGACY_COLLECTION));
    const legacyDocs = legacySnap.docs.map((d) => ({
      id: d.id,
      ...(serializeFirestoreData(d.data()) as Omit<TPreviousYearQuestion, 'id'>),
    })) as TPreviousYearQuestion[];
    const plan = inspectLegacyMigrationPlan(legacyDocs);
    const existingSnap = await getDocs(collection(db, PYQ_COLLECTION));
    const existingKeys = new Set(
      existingSnap.docs.map((d) => String(d.data()?.uniqueKey || ''))
    );

    let migratedCount = 0;
    let skippedExistingCount = 0;
    let needsVerificationCount = 0;

    for (const item of plan) {
      if (existingKeys.has(item.payload.uniqueKey)) {
        skippedExistingCount += 1;
        continue;
      }
      await addDoc(collection(db, PYQ_COLLECTION), {
        ...item.payload,
        createdBy: adminCtx.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      existingKeys.add(item.payload.uniqueKey);
      migratedCount += 1;
      if (item.payload.needsVerification) needsVerificationCount += 1;
    }

    invalidatePyqCache();
    return {
      success: true,
      backupJson: JSON.stringify(
        { exportedAt: new Date().toISOString(), collection: LEGACY_COLLECTION, count: legacyDocs.length, docs: legacyDocs },
        null,
        2
      ),
      legacyDocsCount: legacyDocs.length,
      migratedCount,
      skippedExistingCount,
      needsVerificationCount,
      message:
        legacyDocs.length === 0
          ? 'No legacy records found in previousYearQuestions.'
          : `Migrated ${migratedCount} record(s) (${needsVerificationCount} flagged for manual review, ${skippedExistingCount} already existed). Legacy documents were preserved.`,
    };
  } catch (error) {
    console.error('Error migrating legacy PYQ papers:', error);
    return { success: false, message: 'Failed to migrate legacy PYQ papers.' };
  }
}

// ── LEGACY ACTIONS (Retained for Backward Compatibility, Now Admin-Protected) ──

export async function addPreviousYearQuestion(formData: FormData) {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }

  const rawData = Object.fromEntries(formData.entries());
  const questionData: any = {
    title: rawData.title as string,
    exam: rawData.exam as string,
    year: parseInt(rawData.year as string, 10),
    subjects: [],
    createdAt: serverTimestamp(),
  };

  const subjectEntries: { [key: number]: { name?: string; papers: { [key: number]: { title?: string; pdf?: File } } } } = {};

  for (const [key, value] of formData.entries()) {
    const subjectMatch = key.match(/^subjects\[(\d+)\]\[name\]$/);
    if (subjectMatch) {
      const index = parseInt(subjectMatch[1], 10);
      if (!subjectEntries[index]) subjectEntries[index] = { papers: {} };
      subjectEntries[index].name = value as string;
    }
    const paperMatch = key.match(/^subjects\[(\d+)\]\[papers\]\[(\d+)\]\[(title|pdf)\]$/);
    if (paperMatch) {
      const subjectIndex = parseInt(paperMatch[1], 10);
      const paperIndex = parseInt(paperMatch[2], 10);
      const field = paperMatch[3];
      if (!subjectEntries[subjectIndex]) subjectEntries[subjectIndex] = { papers: {} };
      if (!subjectEntries[subjectIndex].papers[paperIndex]) subjectEntries[subjectIndex].papers[paperIndex] = {};
      subjectEntries[subjectIndex].papers[paperIndex][field as 'title' | 'pdf'] = value as any;
    }
  }

  try {
    for (const subjectIndex in subjectEntries) {
      const subjectEntry = subjectEntries[subjectIndex];
      const subjectName = subjectEntry.name;
      if (!subjectName) continue;

      const papers = [];
      for (const paperIndex in subjectEntry.papers) {
        const paperEntry = subjectEntry.papers[paperIndex];
        let pdfUrl = '';
        if (paperEntry.pdf && paperEntry.pdf.size > 0 && paperEntry.title) {
          const check = await validatePdfFile(paperEntry.pdf);
          if (!check.ok) return { success: false, message: check.message };
          const destination = `previous-year-questions/${generateSlug(questionData.exam)}/${questionData.year}/${generateSlug(subjectName)}/${generateSlug(paperEntry.title)}-${safeFileName(paperEntry.pdf.name)}`;
          pdfUrl = await uploadFileToGCS(paperEntry.pdf, destination);
        }
        if (paperEntry.title) {
          papers.push({ title: paperEntry.title, pdfUrl });
        }
      }
      questionData.subjects.push({ name: subjectName, papers });
    }

    await addDoc(collection(db, LEGACY_COLLECTION), questionData);
    invalidatePyqCache();
    return { success: true, message: 'Question paper added successfully.' };
  } catch (error) {
    console.error('Error adding question paper:', error);
    return { success: false, message: 'Failed to add question paper.' };
  }
}

export async function editPreviousYearQuestion(id: string, formData: FormData) {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }

  const rawData = Object.fromEntries(formData.entries());
  const questionData: any = {
    title: rawData.title as string,
    exam: rawData.exam as string,
    year: parseInt(rawData.year as string, 10),
    subjects: [],
  };

  const subjectEntries: { [key: number]: { name?: string; papers: { [key: number]: { title?: string; pdf?: File; pdfUrl?: string } } } } = {};

  for (const [key, value] of formData.entries()) {
    const subjectMatch = key.match(/^subjects\[(\d+)\]\[name\]$/);
    if (subjectMatch) {
      const index = parseInt(subjectMatch[1], 10);
      if (!subjectEntries[index]) subjectEntries[index] = { papers: {} };
      subjectEntries[index].name = value as string;
    }
    const paperMatch = key.match(/^subjects\[(\d+)\]\[papers\]\[(\d+)\]\[(title|pdf|pdfUrl)\]$/);
    if (paperMatch) {
      const subjectIndex = parseInt(paperMatch[1], 10);
      const paperIndex = parseInt(paperMatch[2], 10);
      const field = paperMatch[3];
      if (!subjectEntries[subjectIndex]) subjectEntries[subjectIndex] = { papers: {} };
      if (!subjectEntries[subjectIndex].papers[paperIndex]) subjectEntries[subjectIndex].papers[paperIndex] = {};
      subjectEntries[subjectIndex].papers[paperIndex][field as 'title' | 'pdf' | 'pdfUrl'] = value as any;
    }
  }

  try {
    for (const subjectIndex in subjectEntries) {
      const subjectEntry = subjectEntries[subjectIndex];
      const subjectName = subjectEntry.name;
      if (!subjectName) continue;

      const papers = [];
      for (const paperIndex in subjectEntry.papers) {
        const paperEntry = subjectEntry.papers[paperIndex];
        let pdfUrl = paperEntry.pdfUrl || '';
        if (paperEntry.pdf && paperEntry.pdf.size > 0 && paperEntry.title) {
          const check = await validatePdfFile(paperEntry.pdf);
          if (!check.ok) return { success: false, message: check.message };
          const destination = `previous-year-questions/${generateSlug(questionData.exam)}/${questionData.year}/${generateSlug(subjectName)}/${generateSlug(paperEntry.title)}-${safeFileName(paperEntry.pdf.name)}`;
          pdfUrl = await uploadFileToGCS(paperEntry.pdf, destination);
        }
        if (paperEntry.title) {
          papers.push({ title: paperEntry.title, pdfUrl });
        }
      }
      questionData.subjects.push({ name: subjectName, papers });
    }

    await updateDoc(doc(db, LEGACY_COLLECTION, id), questionData);
    invalidatePyqCache();
    return { success: true, message: 'Question paper updated successfully.' };
  } catch (error) {
    console.error('Error updating question paper:', error);
    return { success: false, message: 'Failed to update question paper.' };
  }
}

export async function deletePreviousYearQuestion(id: string) {
  const adminCtx = await getServerAdminContext();
  if (!adminCtx) {
    return { success: false, message: 'Unauthorized: admin access required.' };
  }

  try {
    await deleteDoc(doc(db, LEGACY_COLLECTION, id));
    invalidatePyqCache();
    return { success: true, message: 'Question paper deleted successfully.' };
  } catch (error) {
    console.error('Error deleting question paper:', error);
    return { success: false, message: 'Failed to delete question paper.' };
  }
}
