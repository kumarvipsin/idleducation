import type { TPreviousYearQuestion } from '@/app/actions/types';

export type PyqLanguage = 'english' | 'hindi' | 'bilingual';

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
  language: PyqLanguage;
  languageLabel: string;
  pdfUrl: string;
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
