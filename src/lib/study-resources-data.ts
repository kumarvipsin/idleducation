export type ClassId =
  | 'class-9'
  | 'class-10'
  | 'class-11'
  | 'class-12';

export interface ClassItem {
  id: ClassId;
  name: string;
  classNumber: string;
  badge: string;
  description: string;
}

export const CLASSES: ClassItem[] = [
  {
    id: 'class-9',
    name: 'Class 9',
    classNumber: '9',
    badge: 'CBSE Curriculum',
    description: 'Foundational CBSE curriculum notes covering core concepts, textbook summaries, and revision guides.',
  },
  {
    id: 'class-10',
    name: 'Class 10',
    classNumber: '10',
    badge: 'Board Exam Prep',
    description: 'Comprehensive board exam preparation notes, key formulas, and structured conceptual summaries.',
  },
  {
    id: 'class-11',
    name: 'Class 11',
    classNumber: '11',
    badge: 'Senior Secondary',
    description: 'Foundational senior secondary curriculum notes across Science, Commerce, and Humanities.',
  },
  {
    id: 'class-12',
    name: 'Class 12',
    classNumber: '12',
    badge: 'Board Exam Prep',
    description: 'Advanced senior secondary board revision notes across Science, Commerce, and Humanities.',
  },
];

export type SubjectStream = 'science' | 'commerce' | 'humanities';

export interface SubjectItem {
  id: string;
  name: string;
  description?: string;
  accentBarClass?: string;
  accentColor?: string;
  image?: string;
  glowBg?: string;
  badgeNumber?: string;
  chapterCount?: number;
  tags?: string[];
  gradientBg?: string;
  cardBgLight?: string;
  borderHover?: string;
  pillColor?: string;
  hasNotes?: boolean;
  stream?: SubjectStream;
}

export const CLASS_9_SUBJECTS: SubjectItem[] = [
  {
    id: 'maths',
    name: 'Maths',
    description: 'Master theorems, formulas and step-by-step problem solving with clean visual revision notes.',
    accentBarClass: 'bg-[#155EEF]',
    accentColor: '#155EEF',
    image: '/images/books/class-9/maths.png',
    glowBg: 'radial-gradient(circle, rgba(21,94,239,0.16) 0%, rgba(21,94,239,0.02) 65%, transparent 75%)',
    badgeNumber: '09',
    chapterCount: 14,
    hasNotes: true,
    tags: ['Formula Sheet', 'Step Solutions', 'Cheat Sheet'],
    gradientBg: 'from-[#EFF6FF] via-[#F8FAFC] to-[#EFF6FF]',
    cardBgLight: '#F0F6FE',
    borderHover: 'hover:border-[#155EEF]/50',
    pillColor: 'bg-blue-50 text-[#155EEF] border-blue-200/80 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900',
  },
  {
    id: 'science',
    name: 'Science',
    description: 'Clear concept breakdowns, chemical reactions, diagrams and laws of physics made simple.',
    accentBarClass: 'bg-[#16A34A]',
    accentColor: '#16A34A',
    image: '/images/books/class-9/science.png',
    glowBg: 'radial-gradient(circle, rgba(22,163,74,0.16) 0%, rgba(22,163,74,0.02) 65%, transparent 75%)',
    badgeNumber: '09',
    chapterCount: 13,
    hasNotes: false,
    tags: ['Concept Diagrams', 'Lab Principles', 'Short Notes'],
    gradientBg: 'from-[#F0FDF4] via-[#F8FAFC] to-[#F0FDF4]',
    cardBgLight: '#F0FDF4',
    borderHover: 'hover:border-[#16A34A]/50',
    pillColor: 'bg-emerald-50 text-[#16A34A] border-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-900',
  },
  {
    id: 'english',
    name: 'English',
    description: 'Chapter-wise Beehive summaries, poetic devices, character sketches and grammar essentials.',
    accentBarClass: 'bg-[#D97706]',
    accentColor: '#D97706',
    image: '/images/books/class-9/english.png',
    glowBg: 'radial-gradient(circle, rgba(217,119,6,0.16) 0%, rgba(217,119,6,0.02) 65%, transparent 75%)',
    badgeNumber: '09',
    chapterCount: 0,
    hasNotes: false,
    tags: ['Beehive Summaries', 'Characters', 'Key Quotes'],
    gradientBg: 'from-[#FFFBEB] via-[#F8FAFC] to-[#FFFBEB]',
    cardBgLight: '#FFFBEB',
    borderHover: 'hover:border-[#D97706]/50',
    pillColor: 'bg-amber-50 text-[#D97706] border-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-900',
  },
  {
    id: 'social-science',
    name: 'Social Studies',
    description: 'History timelines, Geography maps, Civics & Economics concepts simplified for quick exam recall.',
    accentBarClass: 'bg-[#7C3AED]',
    accentColor: '#7C3AED',
    image: '/images/books/class-9/social-science.png',
    glowBg: 'radial-gradient(circle, rgba(124,58,237,0.16) 0%, rgba(124,58,237,0.02) 65%, transparent 75%)',
    badgeNumber: '09',
    chapterCount: 0,
    hasNotes: false,
    tags: ['Timeline Charts', 'Map Guides', 'Concept Notes'],
    gradientBg: 'from-[#FAF5FF] via-[#F8FAFC] to-[#FAF5FF]',
    cardBgLight: '#FAF5FF',
    borderHover: 'hover:border-[#7C3AED]/50',
    pillColor: 'bg-purple-50 text-[#7C3AED] border-purple-200/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900',
  },
];

export const CLASS_9_10_SUBJECTS: SubjectItem[] = CLASS_9_SUBJECTS;

export const CLASS_12_SUBJECTS: SubjectItem[] = [
  {
    id: 'political-science',
    name: 'Political Science',
    description: 'Contemporary world politics, power structures, global events and analytical revision notes.',
    accentBarClass: 'bg-[#7C3AED]',
    accentColor: '#7C3AED',
    image: '/images/books/class-12/political-science.png',
    glowBg: 'radial-gradient(circle, rgba(124,58,237,0.16) 0%, rgba(124,58,237,0.02) 65%, transparent 75%)',
    badgeNumber: '12',
    chapterCount: 3,
    tags: ['World Politics', 'Key Events', 'Analytical Notes'],
    gradientBg: 'from-[#FAF5FF] via-[#F8FAFC] to-[#FAF5FF]',
    cardBgLight: '#FAF5FF',
    borderHover: 'hover:border-[#7C3AED]/50',
    pillColor: 'bg-purple-50 text-[#7C3AED] border-purple-200/80 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-900',
    hasNotes: true,
  },
];

interface CatalogSubjectSpec {
  id: string;
  name: string;
  stream?: SubjectStream;
}

function buildCatalogSubjects(
  entries: CatalogSubjectSpec[],
  overrides: Record<string, SubjectItem> = {}
): SubjectItem[] {
  return entries.map((entry) => {
    const override = overrides[entry.id];
    if (override) {
      return entry.stream && !override.stream
        ? { ...override, stream: entry.stream }
        : override;
    }
    return {
      id: entry.id,
      name: entry.name,
      hasNotes: false,
      ...(entry.stream ? { stream: entry.stream } : {}),
    };
  });
}

const SENIOR_SECONDARY_SUBJECT_ORDER: CatalogSubjectSpec[] = [
  { id: 'maths', name: 'Maths', stream: 'science' },
  { id: 'physics', name: 'Physics', stream: 'science' },
  { id: 'chemistry', name: 'Chemistry', stream: 'science' },
  { id: 'biology', name: 'Biology', stream: 'science' },
  { id: 'accountancy', name: 'Accountancy', stream: 'commerce' },
  { id: 'economics', name: 'Economics', stream: 'commerce' },
  { id: 'business-studies', name: 'Business Studies', stream: 'commerce' },
  { id: 'political-science', name: 'Political Science', stream: 'humanities' },
  { id: 'history', name: 'History', stream: 'humanities' },
  { id: 'geography', name: 'Geography', stream: 'humanities' },
  { id: 'english', name: 'English', stream: 'humanities' },
];

export const CLASS_10_SUBJECTS: SubjectItem[] = buildCatalogSubjects(
  CLASS_9_SUBJECTS.map(({ id, name }) => ({ id, name }))
);

export const CLASS_11_SUBJECTS: SubjectItem[] = buildCatalogSubjects(
  SENIOR_SECONDARY_SUBJECT_ORDER
);

export const CLASS_12_CATALOG_SUBJECTS: SubjectItem[] = buildCatalogSubjects(
  SENIOR_SECONDARY_SUBJECT_ORDER,
  { 'political-science': CLASS_12_SUBJECTS[0] }
);

export function getSubjectsForClass(classId: ClassId): SubjectItem[] {
  if (classId === 'class-12') {
    return CLASS_12_SUBJECTS.filter(
      (subj) =>
        subj.hasNotes !== false &&
        getChaptersForSubject('class-12', subj.id).length > 0
    );
  }
  if (classId === 'class-9') {
    return CLASS_9_SUBJECTS.filter(
      (subj) =>
        subj.hasNotes !== false &&
        getChaptersForSubject('class-9', subj.id).length > 0
    );
  }
  return [];
}

export function getCatalogSubjectsForClass(classId: ClassId): SubjectItem[] {
  if (classId === 'class-9') return CLASS_9_SUBJECTS;
  if (classId === 'class-10') return CLASS_10_SUBJECTS;
  if (classId === 'class-11') return CLASS_11_SUBJECTS;
  if (classId === 'class-12') return CLASS_12_CATALOG_SUBJECTS;
  return [];
}

export interface StreamItem {
  id: string;
  name: string;
  description: string;
}

export const STREAMS: StreamItem[] = [
  {
    id: 'science',
    name: 'Science',
    description: 'Comprehensive study material for Physics, Chemistry, Mathematics, and Biology.',
  },
  {
    id: 'commerce',
    name: 'Commerce',
    description: 'Structured revision notes for Accountancy, Business Studies, Economics, and Applied Mathematics.',
  },
  {
    id: 'arts-humanities',
    name: 'Arts / Humanities',
    description: 'Detailed conceptual guides for History, Political Science, Geography, Sociology, and Psychology.',
  },
];

export interface ChapterItem {
  id: string;
  number: string;
  name: string;
  slug: string;
  supportingText: string;
  hasNotes?: boolean;
}

export const CLASS_9_SCIENCE_CHAPTERS: ChapterItem[] = [
  { id: '1', number: '01', name: 'Exploration: Entering the World of Secondary Science', slug: 'exploration-entering-the-world-of-secondary-science', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '2', number: '02', name: 'Cell: The Building Block of Life', slug: 'cell-the-building-block-of-life', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '3', number: '03', name: 'Tissues in Action', slug: 'tissues-in-action', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '4', number: '04', name: 'Describing Motion Around Us', slug: 'describing-motion-around-us', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '5', number: '05', name: 'Exploring Mixtures and Their Separation', slug: 'exploring-mixtures-and-their-separation', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '6', number: '06', name: 'How Forces Affect Motion', slug: 'how-forces-affect-motion', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '7', number: '07', name: 'Work, Energy, and Simple Machines', slug: 'work-energy-and-simple-machines', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '8', number: '08', name: 'Journey Inside the Atom', slug: 'journey-inside-the-atom', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '9', number: '09', name: 'Atomic Foundations of Matter', slug: 'atomic-foundations-of-matter', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '10', number: '10', name: 'Sound Waves: Characteristics and Applications', slug: 'sound-waves-characteristics-and-applications', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '11', number: '11', name: 'Reproduction: How Life Continues', slug: 'reproduction-how-life-continues', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '12', number: '12', name: 'Patterns in Life: Diversity and Classification', slug: 'patterns-in-life-diversity-and-classification', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '13', number: '13', name: 'Earth as a System: Energy, Matter, and Life', slug: 'earth-as-a-system-energy-matter-and-life', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
];

export const CLASS_9_MATHS_CHAPTERS: ChapterItem[] = [
  { id: '1', number: '01', name: 'Orienting Yourself: The Use of Coordinates', slug: 'orienting-yourself-the-use-of-coordinates', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '2', number: '02', name: 'Introduction to Linear Polynomials', slug: 'introduction-to-linear-polynomials', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '3', number: '03', name: 'The World of Numbers', slug: 'the-world-of-numbers', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '4', number: '04', name: 'Exploring Algebraic Identities', slug: 'exploring-algebraic-identities', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '5', number: '05', name: 'I’m Up and Down, and Round and Round', slug: 'im-up-and-down-and-round-and-round', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '6', number: '06', name: 'Measuring Space: Perimeter and Area', slug: 'measuring-space-perimeter-and-area', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '7', number: '07', name: 'The Mathematics of Maybe: Introduction to Probability', slug: 'the-mathematics-of-maybe-introduction-to-probability', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '8', number: '08', name: 'Predicting What Comes Next: Exploring Sequences and Progressions', slug: 'predicting-what-comes-next-exploring-sequences-and-progressions', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '9', number: '09', name: 'Propositions and their Converses', slug: 'propositions-and-their-converses', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '10', number: '10', name: 'How Quantities Combine: Understanding Data', slug: 'how-quantities-combine-understanding-data', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '11', number: '11', name: 'The World of Algorithms', slug: 'the-world-of-algorithms', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '12', number: '12', name: 'Quadrilaterals', slug: 'quadrilaterals', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '13', number: '13', name: 'Two Variables, One Line', slug: 'two-variables-one-line', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
  { id: '14', number: '14', name: 'Math of Space: Surface Area and Volume', slug: 'math-of-space-surface-area-and-volume', supportingText: 'Chapter Notes • Coming Soon', hasNotes: false },
];

export const CLASS_9_ENGLISH_CHAPTERS: ChapterItem[] = [];

export const CLASS_9_SOCIAL_SCIENCE_CHAPTERS: ChapterItem[] = [];

export const CLASS_12_POLITICAL_SCIENCE_CHAPTERS: ChapterItem[] = [
  { id: '1', number: '01', name: 'The End of Bipolarity', slug: 'the-end-of-bipolarity', supportingText: 'Chapter Notes • English / Hindi' },
  { id: '2', number: '02', name: 'Contemporary Centres of Power', slug: 'contemporary-centres-of-power', supportingText: 'Chapter Notes • English / Hindi' },
  { id: '3', number: '03', name: 'Contemporary South Asia', slug: 'contemporary-south-asia', supportingText: 'Chapter Notes • English / Hindi' },
];

export function getChaptersForSubject(classId: string, subjectId: string): ChapterItem[] {
  const cId = normalizeClassId(classId);
  if (cId === 'class-9') {
    if (subjectId === 'science') return CLASS_9_SCIENCE_CHAPTERS;
    if (subjectId === 'maths') return CLASS_9_MATHS_CHAPTERS;
    if (subjectId === 'english') return CLASS_9_ENGLISH_CHAPTERS;
    if (subjectId === 'social-science') return CLASS_9_SOCIAL_SCIENCE_CHAPTERS;
  }
  if (cId === 'class-12') {
    if (subjectId === 'political-science') return CLASS_12_POLITICAL_SCIENCE_CHAPTERS;
  }
  return [];
}

export function normalizeClassId(raw: string | null): ClassId | null {
  if (!raw) return null;
  const clean = raw.toLowerCase().trim();
  if (clean === 'class-9' || clean === '9' || clean === 'class 9') return 'class-9';
  if (clean === 'class-10' || clean === '10' || clean === 'class 10') return 'class-10';
  if (clean === 'class-11' || clean === '11' || clean === 'class 11') return 'class-11';
  if (clean === 'class-12' || clean === '12' || clean === 'class 12') return 'class-12';
  return null;
}
