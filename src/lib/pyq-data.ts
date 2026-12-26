import type { TPreviousYearQuestion, TPyqPaperRecord } from '@/app/actions/types';

export type PyqLanguage = 'english' | 'hindi' | 'bilingual';

export type PyqCategoryKey =
  | 'main-board'
  | 'standard'
  | 'basic'
  | 'compartment'
  | 're-exam'
  | 'pre-board'
  | 'sample'
  | 'other'
  | (string & {});

export const PYQ_EXAM_TYPE_PRESETS: readonly {
  key: string;
  label: string;
}[] = [
  { key: 'main-board', label: 'Main Board Examination' },
  { key: 'standard', label: 'Standard – Board Examination' },
  { key: 'basic', label: 'Basic – Board Examination' },
  { key: 'compartment', label: 'Compartment Examination' },
  { key: 're-exam', label: 'Re-Examination' },
  { key: 'pre-board', label: 'Pre-Board Examination' },
  { key: 'sample', label: 'Sample Question Paper' },
];

export function resolveExamTypeLabel(examType: string, customLabel?: string): string {
  const cleanCustom = (customLabel || '').trim();
  if (cleanCustom) return cleanCustom;
  const normalizedKey = slugifyPyqToken(examType || '');
  const preset = PYQ_EXAM_TYPE_PRESETS.find((item) => item.key === normalizedKey);
  if (preset) return preset.label;
  if (!examType.trim()) return 'Question Papers';
  return examType
    .trim()
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export function extractSetSortOrder(setName: string, fallback = 100): number {
  const match = (setName || '').match(/\bset\s*[- ]?(\d+)\b/i) || (setName || '').match(/\b(\d+)\b/);
  if (match) {
    const n = parseInt(match[1], 10);
    if (Number.isFinite(n) && n > 0) return n;
  }
  const letterMatch = (setName || '').match(/\bset\s*[- ]?([a-z])\b/i);
  if (letterMatch) {
    return letterMatch[1].toUpperCase().charCodeAt(0) - 64;
  }
  return fallback;
}

export function buildPyqUniqueKey({
  classSlug,
  subjectSlug,
  language,
  year,
  examType,
  setSlug,
}: {
  classSlug: string;
  subjectSlug: string;
  language: PyqLanguage;
  year: number;
  examType: string;
  setSlug: string;
}): string {
  const typeSlug = slugifyPyqToken(examType || 'other') || 'other';
  const normalizedSet = slugifyPyqToken(setSlug || 'default') || 'default';
  return `${classSlug}__${subjectSlug}__${language}__${year}__${typeSlug}__${normalizedSet}`;
}

export interface NormalizedPyqPaper {
  id: string;
  docId: string;
  exam: string;
  classSlug: string;
  subjectName: string;
  subjectSlug: string;
  year: number;
  rawTitle: string;
  displayTitle: string;
  setLabel: string | null;
  categoryKey: PyqCategoryKey;
  categoryLabel: string;
  language: PyqLanguage;
  languageLabel: string;
  pdfUrl: string;
  storagePath?: string | null;
  sortOrder?: number;
}

export interface PyqCategoryGroup {
  categoryKey: PyqCategoryKey;
  categoryLabel: string;
  papers: NormalizedPyqPaper[];
}

export interface PyqClassSubjectLink {
  subjectName: string;
  subjectSlug: string;
  paperCount: number;
  years: number[];
}

export interface PyqClassDirectoryGroup {
  exam: string;
  classSlug: string;
  heading: string;
  subjects: PyqClassSubjectLink[];
}

export function slugifyPyqToken(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const SUBJECT_SORT_ORDER = [
  'maths',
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

function getSubjectOrderScore(slug: string): number {
  const idx = SUBJECT_SORT_ORDER.indexOf(slug);
  return idx === -1 ? 999 : idx;
}

function detectLanguage(title: string): PyqLanguage {
  const lower = title.toLowerCase();
  if (lower.includes('bilingual')) return 'bilingual';
  if (lower.includes('hindi')) return 'hindi';
  return 'english';
}

function formatLanguageLabel(language: PyqLanguage): string {
  if (language === 'hindi') return 'Hindi';
  if (language === 'bilingual') return 'Bilingual';
  return 'English';
}

function extractSetLabel(title: string): string | null {
  const match = title.match(/\bset\s*[- ]?(\d+|[a-z])\b/i);
  return match ? `Set ${match[1].toUpperCase()}` : null;
}

const CATEGORY_SORT_ORDER: PyqCategoryKey[] = [
  'main-board',
  'standard',
  'basic',
  'compartment',
  're-exam',
  'pre-board',
  'sample',
  'other',
];

/**
 * Infers examination category strictly from existing paper/document titles
 * without mutating backend records or inventing missing categories.
 */
function detectPaperCategory(
  rawTitle: string,
  docTitle: string
): { categoryKey: PyqCategoryKey; categoryLabel: string } {
  const lowerPaper = rawTitle.toLowerCase();
  const lowerDoc = (docTitle || '').toLowerCase();

  if (/\bcompartment\b/.test(lowerPaper)) {
    return { categoryKey: 'compartment', categoryLabel: 'Compartment Examination' };
  }
  if (/\bre[- ]?exam\b/.test(lowerPaper)) {
    return { categoryKey: 're-exam', categoryLabel: 'Re-Examination' };
  }
  if (/\bpre[- ]?board\b/.test(lowerPaper)) {
    return { categoryKey: 'pre-board', categoryLabel: 'Pre-Board Examination' };
  }
  if (/\bstandard\b/.test(lowerPaper)) {
    return { categoryKey: 'standard', categoryLabel: 'Standard – Board Examination' };
  }
  if (/\bbasic\b/.test(lowerPaper)) {
    return { categoryKey: 'basic', categoryLabel: 'Basic – Board Examination' };
  }
  if (/\bcompartment\b/.test(lowerDoc)) {
    return { categoryKey: 'compartment', categoryLabel: 'Compartment Examination' };
  }
  if (/\bboard\b/.test(lowerDoc)) {
    return { categoryKey: 'main-board', categoryLabel: 'Main Board Examination' };
  }
  return { categoryKey: 'other', categoryLabel: 'Question Papers' };
}

function cleanDisplayTitle(title: string): string {
  const stripped = title
    .replace(/\((?:english|hindi|bilingual)(?:\s+medium)?\)/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped || title.trim();
}

/**
 * Normalizes existing Firestore/sample TPreviousYearQuestion records into flat,
 * filterable paper entries. Keeps compatibility with current `{ title, pdfUrl }`
 * backend shape while preparing clean fields for the upcoming admin/DB upgrade.
 */
export function normalizePyqDocuments(
  docs: TPreviousYearQuestion[]
): NormalizedPyqPaper[] {
  const items: NormalizedPyqPaper[] = [];

  docs.forEach((doc) => {
    const classSlug = slugifyPyqToken(doc.exam || '');
    if (!classSlug || !Array.isArray(doc.subjects)) return;

    doc.subjects.forEach((subj) => {
      const subjectName = (subj.name || '').trim();
      const subjectSlug = slugifyPyqToken(subjectName);
      if (!subjectSlug || !Array.isArray(subj.papers)) return;

      subj.papers.forEach((paper, idx) => {
        const rawTitle = (paper.title || `Paper ${idx + 1}`).trim();
        const language = detectLanguage(rawTitle);
        const setLabel = extractSetLabel(rawTitle);
        const { categoryKey, categoryLabel } = detectPaperCategory(
          rawTitle,
          doc.title || ''
        );
        const paperSlug = slugifyPyqToken(
          `${doc.year}-${subjectSlug}-${rawTitle}-${idx + 1}`
        );

        items.push({
          id: paperSlug,
          docId: doc.id,
          exam: doc.exam.trim(),
          classSlug,
          subjectName,
          subjectSlug,
          year: Number(doc.year) || 0,
          rawTitle,
          displayTitle: cleanDisplayTitle(rawTitle),
          setLabel,
          categoryKey,
          categoryLabel,
          language,
          languageLabel: formatLanguageLabel(language),
          pdfUrl: paper.pdfUrl || '',
        });
      });
    });
  });

  return items.sort((a, b) => {
    if (b.year !== a.year) return b.year - a.year;
    if (a.classSlug !== b.classSlug) return a.classSlug.localeCompare(b.classSlug);
    const subjDiff =
      getSubjectOrderScore(a.subjectSlug) - getSubjectOrderScore(b.subjectSlug);
    if (subjDiff !== 0) return subjDiff;
    return a.rawTitle.localeCompare(b.rawTitle);
  });
}

export function normalizePyqPaperRecord(record: TPyqPaperRecord): NormalizedPyqPaper {
  const language: PyqLanguage =
    record.language === 'hindi' || record.language === 'bilingual'
      ? record.language
      : 'english';
  const setLabel = record.setName?.trim() || null;
  return {
    id: record.id,
    docId: record.id,
    exam: record.className,
    classSlug: record.classSlug,
    subjectName: record.subjectName,
    subjectSlug: record.subjectSlug,
    year: Number(record.year) || 0,
    rawTitle: record.displayTitle || setLabel || record.examTypeLabel,
    displayTitle: record.displayTitle || setLabel || record.examTypeLabel,
    setLabel,
    categoryKey: record.examType || 'other',
    categoryLabel: record.examTypeLabel || resolveExamTypeLabel(record.examType),
    language,
    languageLabel: formatLanguageLabel(language),
    pdfUrl: record.pdfUrl || '',
    storagePath: record.storagePath || null,
    sortOrder: typeof record.sortOrder === 'number' ? record.sortOrder : 100,
  };
}

export function normalizePyqPaperRecords(records: TPyqPaperRecord[]): NormalizedPyqPaper[] {
  return records
    .map(normalizePyqPaperRecord)
    .sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      if (a.classSlug !== b.classSlug) return a.classSlug.localeCompare(b.classSlug);
      const subjDiff =
        getSubjectOrderScore(a.subjectSlug) - getSubjectOrderScore(b.subjectSlug);
      if (subjDiff !== 0) return subjDiff;
      const orderDiff = (a.sortOrder ?? 100) - (b.sortOrder ?? 100);
      if (orderDiff !== 0) return orderDiff;
      return a.rawTitle.localeCompare(b.rawTitle, undefined, { numeric: true });
    });
}

export function groupPapersByCategory(
  papers: NormalizedPyqPaper[]
): PyqCategoryGroup[] {
  const map = new Map<PyqCategoryKey, PyqCategoryGroup>();

  papers.forEach((paper) => {
    const existing = map.get(paper.categoryKey);
    if (existing) {
      existing.papers.push(paper);
    } else {
      map.set(paper.categoryKey, {
        categoryKey: paper.categoryKey,
        categoryLabel: paper.categoryLabel,
        papers: [paper],
      });
    }
  });

  const getCategoryRank = (key: string) => {
    const idx = CATEGORY_SORT_ORDER.indexOf(key);
    return idx === -1 ? 999 : idx;
  };

  return Array.from(map.values())
    .sort((a, b) => {
      const rankDiff = getCategoryRank(a.categoryKey) - getCategoryRank(b.categoryKey);
      if (rankDiff !== 0) return rankDiff;
      return a.categoryLabel.localeCompare(b.categoryLabel);
    })
    .map((group) => ({
      ...group,
      papers: [...group.papers].sort((a, b) => {
        const orderDiff = (a.sortOrder ?? 100) - (b.sortOrder ?? 100);
        if (orderDiff !== 0 && (a.sortOrder !== undefined || b.sortOrder !== undefined)) {
          return orderDiff;
        }
        if (a.setLabel && b.setLabel) {
          return a.setLabel.localeCompare(b.setLabel, undefined, { numeric: true });
        }
        return a.rawTitle.localeCompare(b.rawTitle, undefined, { numeric: true });
      }),
    }));
}

export function buildPyqClassGroups(
  papers: NormalizedPyqPaper[]
): PyqClassDirectoryGroup[] {
  const classMap = new Map<
    string,
    { exam: string; subjects: Map<string, { subjectName: string; count: number; years: Set<number> }> }
  >();

  papers.forEach((paper) => {
    if (!classMap.has(paper.classSlug)) {
      classMap.set(paper.classSlug, { exam: paper.exam, subjects: new Map() });
    }
    const cls = classMap.get(paper.classSlug)!;
    if (!cls.subjects.has(paper.subjectSlug)) {
      cls.subjects.set(paper.subjectSlug, {
        subjectName: paper.subjectName,
        count: 0,
        years: new Set(),
      });
    }
    const subj = cls.subjects.get(paper.subjectSlug)!;
    subj.count += 1;
    if (paper.year > 0) subj.years.add(paper.year);
  });

  return Array.from(classMap.entries())
    .sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true }))
    .map(([classSlug, entry]) => ({
      exam: entry.exam,
      classSlug,
      heading: `${entry.exam} Previous Year Papers`,
      subjects: Array.from(entry.subjects.entries())
        .sort(([a], [b]) => getSubjectOrderScore(a) - getSubjectOrderScore(b))
        .map(([subjectSlug, s]) => ({
          subjectName: s.subjectName,
          subjectSlug,
          paperCount: s.count,
          years: Array.from(s.years).sort((x, y) => y - x),
        })),
    }));
}
