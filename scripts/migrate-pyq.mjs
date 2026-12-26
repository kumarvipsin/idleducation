/**
 * Backup-first, safe, repeatable migration audit script for PYQ records.
 * Default mode is --dry-run (never writes or deletes anything).
 *
 * Usage:
 *   node --experimental-strip-types scripts/migrate-pyq.mjs --dry-run
 *   node --experimental-strip-types scripts/migrate-pyq.mjs --backup-only
 */
import fs from 'node:fs';
import path from 'node:path';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import { firebaseConfig } from '../src/lib/firebase.ts';
import { buildPyqUniqueKey, extractSetSortOrder, slugifyPyqToken } from '../src/lib/pyq-data.ts';

const LEGACY_COLLECTION = 'previousYearQuestions';
const TARGET_COLLECTION = 'pyqPapers';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const backupDir = path.resolve(process.cwd(), 'backups');
if (!fs.existsSync(backupDir)) {
  fs.mkdirSync(backupDir, { recursive: true });
}

const legacySnap = await getDocs(collection(db, LEGACY_COLLECTION));
const legacyDocs = legacySnap.docs.map((d) => ({ id: d.id, ...d.data() }));

const targetSnap = await getDocs(collection(db, TARGET_COLLECTION));
const existingKeys = new Set(targetSnap.docs.map((d) => String(d.data()?.uniqueKey || '')));

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const backupFile = path.join(backupDir, `pyq-legacy-backup-${timestamp}.json`);
fs.writeFileSync(
  backupFile,
  JSON.stringify(
    { exportedAt: new Date().toISOString(), collection: LEGACY_COLLECTION, count: legacyDocs.length, docs: legacyDocs },
    null,
    2
  )
);

const summary = {
  backupFile,
  legacyDocsCount: legacyDocs.length,
  existingNormalizedCount: targetSnap.size,
  readyToMigrate: 0,
  skippedExisting: 0,
  needsVerification: 0,
  flagged: [],
};

for (const d of legacyDocs) {
  const classSlug = slugifyPyqToken(/^class[- ]?/i.test(d.exam || '') ? d.exam : d.exam ? `class-${d.exam}` : '');
  const year = Number(d.year) || 0;
  const subjects = Array.isArray(d.subjects) ? d.subjects : [];
  for (const s of subjects) {
    const subjectSlug = slugifyPyqToken(s?.name || '');
    const papers = Array.isArray(s?.papers) ? s.papers : [];
    for (let i = 0; i < papers.length; i++) {
      const p = papers[i];
      const title = String(p?.title || '').trim();
      const lower = title.toLowerCase();
      const docLower = String(d.title || '').toLowerCase();
      const notes = [];
      if (!classSlug) notes.push('Missing class');
      if (!subjectSlug) notes.push('Missing subject');
      if (year < 2000) notes.push('Invalid year');
      if (!p?.pdfUrl) notes.push('Missing PDF URL');
      let language = 'english';
      if (lower.includes('bilingual')) language = 'bilingual';
      else if (lower.includes('hindi')) language = 'hindi';
      else if (!lower.includes('english')) notes.push('Language not explicit in title');

      let examType = 'other';
      if (/\bcompartment\b/.test(lower) || /\bcompartment\b/.test(docLower)) examType = 'compartment';
      else if (/\bre[- ]?exam\b/.test(lower)) examType = 're-exam';
      else if (/\bpre[- ]?board\b/.test(lower)) examType = 'pre-board';
      else if (/\bstandard\b/.test(lower)) examType = 'standard';
      else if (/\bbasic\b/.test(lower)) examType = 'basic';
      else if (/\bboard\b/.test(docLower)) examType = 'main-board';
      else notes.push('Examination type not explicit in title');

      const setMatch = title.match(/\bset\s*[- ]?(\d+|[a-z])\b/i);
      const setName = setMatch ? `Set ${setMatch[1].toUpperCase()}` : '';
      if (!setName) notes.push('Set name not found');

      const uniqueKey = buildPyqUniqueKey({
        classSlug: classSlug || 'unknown',
        subjectSlug: subjectSlug || 'unknown',
        language,
        year,
        examType,
        setSlug: slugifyPyqToken(setName || `paper-${i + 1}`) || `paper-${i + 1}`,
      });

      if (existingKeys.has(uniqueKey)) {
        summary.skippedExisting += 1;
        continue;
      }
      summary.readyToMigrate += 1;
      if (notes.length > 0) {
        summary.needsVerification += 1;
        summary.flagged.push({ legacyDocId: d.id, title, notes, sortOrder: extractSetSortOrder(setName, i + 1) });
      }
    }
  }
}

console.log(JSON.stringify(summary, null, 2));
console.log('NOTE: Dry-run mode only. Use the authenticated Admin Panel migration button to write migrated records safely.');
process.exit(0);
