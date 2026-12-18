export type OnlineCategoryKey = 'iit-jee' | 'neet' | 'foundation' | 'pre-foundation';

export interface OnlineCourseCategoryMeta {
  key: OnlineCategoryKey;
  title: string;
  subtitle: string;
  headingPrefix: string;
}

export interface OnlineCourseItem {
  id: string;
  categoryKey: OnlineCategoryKey;
  categoryTag: string;
  targetClasses: string[];
  title: string;
  subtitle: string;
  classLabel: string;
  duration: string;
  actualFee: number;
  discountedFee: number;
  discountPercent: number;
  batchCommencement: string;
  language: string;
  highlights: string[];
}

export const ONLINE_COURSE_CATEGORIES: OnlineCourseCategoryMeta[] = [
  {
    key: 'iit-jee',
    title: 'IIT-JEE',
    subtitle: '11th, 12th & 12th-Pass',
    headingPrefix: 'IIT-JEE',
  },
  {
    key: 'neet',
    title: 'NEET',
    subtitle: '11th, 12th & 12th-Pass',
    headingPrefix: 'NEET',
  },
  {
    key: 'foundation',
    title: 'Foundation',
    subtitle: '9th & 10th',
    headingPrefix: 'Foundation',
  },
  {
    key: 'pre-foundation',
    title: 'Pre-Foundation',
    subtitle: '6th, 7th, 8th',
    headingPrefix: 'Pre-Foundation',
  },
];

export const ONLINE_COURSES_CATALOG: OnlineCourseItem[] = [
  // ── IIT-JEE ──
  {
    id: 'jee-main-crash-2027',
    categoryKey: 'iit-jee',
    categoryTag: 'IIT-JEE',
    targetClasses: ['12th', '12th-pass'],
    title: 'Crash Course for JEE Main 2027 (First Attempt)',
    subtitle: '* Batch Commencement from First week of December',
    classLabel: 'Class 12th & 12th-Pass',
    duration: '1.5 months',
    actualFee: 14999,
    discountedFee: 9999,
    discountPercent: 33,
    batchCommencement: 'First week of December',
    language: 'English / Hinglish',
    highlights: [
      'High-yield live revision classes covering Physics, Chemistry & Mathematics',
      'Full-length NTA pattern CBT mock test series with rank analysis',
      'Curated PYQ problem-solving workshops & live doubt resolution',
      'Recorded lecture backup & downloadable PDF class notes',
    ],
  },
  {
    id: 'jee-2yr-prime-live',
    categoryKey: 'iit-jee',
    categoryTag: 'IIT-JEE',
    targetClasses: ['11th'],
    title: '2 Year JEE Prime Interactive Course',
    subtitle: '(Taught & Guided by Senior IIT-JEE Faculty)',
    classLabel: 'Class 11th',
    duration: '2 Year',
    actualFee: 200000,
    discountedFee: 150000,
    discountPercent: 25,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Complete 2-year structured syllabus for Class 11, Class 12 & JEE Main + Adv.',
      'Two-way interactive live online classes with small batch attention',
      'Daily Practice Problems (DPPs), digital study modules & minor/major tests',
      '1-on-1 mentorship & scheduled live doubt clearing sessions',
    ],
  },
  {
    id: 'jee-1yr-prime-live',
    categoryKey: 'iit-jee',
    categoryTag: 'IIT-JEE',
    targetClasses: ['12th'],
    title: '1 Year JEE Prime Interactive Course',
    subtitle: '(Taught & Guided by Senior IIT-JEE Faculty)',
    classLabel: 'Class 12th',
    duration: '1 Year',
    actualFee: 100000,
    discountedFee: 85000,
    discountPercent: 15,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Focused Class 12th + JEE Main & Advanced preparation in 1 academic year',
      'Integrated Class 11th revision sprints & rank booster sessions',
      'Weekly CBT tests, chapter-wise DPPs & detailed performance reports',
      'Dedicated live doubt sessions with recorded lecture archive',
    ],
  },
  {
    id: 'jee-1yr-dropper-live',
    categoryKey: 'iit-jee',
    categoryTag: 'IIT-JEE',
    targetClasses: ['12th-pass'],
    title: '1 Year JEE Dropper Prime Live Course',
    subtitle: '(Dedicated Rank Booster for 12th Passed Students)',
    classLabel: 'Class 12th-Pass',
    duration: '1 Year',
    actualFee: 95000,
    discountedFee: 78000,
    discountPercent: 18,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Complete Class 11 & 12 JEE Main + Advanced syllabus in fast-paced structured track',
      'Daily problem-solving sprints, NTA CBT mock series & percentile analysis',
      '1-on-1 rank improvement mentorship & live faculty doubt counters',
      'Recorded lecture library & curated e-modules included',
    ],
  },

  // ── NEET ──
  {
    id: 'neet-ug-crash-2027',
    categoryKey: 'neet',
    categoryTag: 'NEET',
    targetClasses: ['12th', '12th-pass'],
    title: 'Crash Course for NEET UG 2027',
    subtitle: '* Batch Commencement from First week of December',
    classLabel: 'Class 12th & 12th-Pass',
    duration: '2 Months',
    actualFee: 14999,
    discountedFee: 9999,
    discountPercent: 33,
    batchCommencement: 'First week of December',
    language: 'English / Hinglish',
    highlights: [
      'NCERT line-by-line rapid mastery for Biology, Chemistry & Physics',
      '720-mark full-syllabus OMR pattern online mock tests & speed drills',
      'Assertion-reason, statement-based & PYQ practice sessions',
      'Recorded lectures & concise revision notes for quick recap',
    ],
  },
  {
    id: 'neet-2yr-prime-live',
    categoryKey: 'neet',
    categoryTag: 'NEET',
    targetClasses: ['11th'],
    title: '2 Year NEET Prime Interactive Course',
    subtitle: '(Taught & Guided by Senior Medical Faculty)',
    classLabel: 'Class 11th',
    duration: '2 Year',
    actualFee: 180000,
    discountedFee: 135000,
    discountPercent: 25,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'End-to-end 2-year live NEET UG + Class 11 & 12 CBSE Board preparation',
      'In-depth NCERT Botany, Zoology, Organic/Inorganic Chemistry & Physics',
      'Regular part & full syllabus test series with error tracking',
      'Live doubt counters & structured e-study material',
    ],
  },
  {
    id: 'neet-1yr-prime-live',
    categoryKey: 'neet',
    categoryTag: 'NEET',
    targetClasses: ['12th'],
    title: '1 Year NEET Prime Interactive Course',
    subtitle: '(Taught & Guided by Senior Medical Faculty)',
    classLabel: 'Class 12th',
    duration: '1 Year',
    actualFee: 95000,
    discountedFee: 79999,
    discountPercent: 16,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      '1-year intensive live batch for Class 12th students targeting NEET UG',
      'Simultaneous Class 12 Board readiness with Class 11 revision capsules',
      'Daily NCERT-mapped DPPs & bi-weekly full-pattern mock tests',
      'Recorded lecture backup & personalized faculty doubt support',
    ],
  },
  {
    id: 'neet-1yr-dropper-live',
    categoryKey: 'neet',
    categoryTag: 'NEET',
    targetClasses: ['12th-pass'],
    title: '1 Year NEET Dropper Interactive Course',
    subtitle: '(Focused Rank Booster for 12th Passed Aspirants)',
    classLabel: 'Class 12th-Pass',
    duration: '1 Year',
    actualFee: 90000,
    discountedFee: 72000,
    discountPercent: 20,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Complete 11th + 12th NCERT Biology, Chemistry & Physics intensive coverage',
      'Weekly 720-mark OMR pattern online mock tests & score improvement tracking',
      'Error-log analysis, NCERT assertion-reason banks & live doubt solving',
      'Full recorded class archive & concise digital revision notes',
    ],
  },

  // ── FOUNDATION ──
  {
    id: 'foundation-2yr-9-10',
    categoryKey: 'foundation',
    categoryTag: 'Foundation',
    targetClasses: ['9th', '10th'],
    title: '2 Year Foundation + Olympiad Live Course',
    subtitle: '(Strong CBSE + Early JEE/NEET Readiness)',
    classLabel: 'Class 9th',
    duration: '2 Year',
    actualFee: 55000,
    discountedFee: 39999,
    discountPercent: 27,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Covers Class 9 & Class 10 Mathematics, Science, English & Social Science',
      'Concept building aligned with CBSE boards, NTSE & Science Olympiads',
      'Interactive live sessions, weekly quizzes & monthly board tests',
      'Parent progress updates & recorded revision classes',
    ],
  },
  {
    id: 'foundation-1yr-class-9',
    categoryKey: 'foundation',
    categoryTag: 'Foundation',
    targetClasses: ['9th'],
    title: '1 Year Class 9 CBSE Foundation Live Course',
    subtitle: '(Concept Clarity & Olympiad Foundation)',
    classLabel: 'Class 9th',
    duration: '1 Year',
    actualFee: 32000,
    discountedFee: 24999,
    discountPercent: 22,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Complete Class 9 CBSE NCERT syllabus with foundational problem-solving',
      'Regular DPPs, chapter tests & subjective answer-writing training',
      'Dedicated live doubt sessions with subject experts',
      'Full access to recorded lectures & PDF study notes',
    ],
  },
  {
    id: 'foundation-1yr-class-10',
    categoryKey: 'foundation',
    categoryTag: 'Foundation',
    targetClasses: ['10th'],
    title: '1 Year Class 10 Board + Olympiad Live Course',
    subtitle: '(Complete Board Mastery & Sample Paper Series)',
    classLabel: 'Class 10th',
    duration: '1 Year',
    actualFee: 34000,
    discountedFee: 25999,
    discountPercent: 24,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      '100% CBSE Class 10 Board preparation across Maths, Science & English',
      'Case-study questions, 10-year PYQs & pre-board evaluation tests',
      'Competitive foundation orientation for NTSE & Olympiads',
      'Interactive live doubt resolution & recorded class library',
    ],
  },

  // ── PRE-FOUNDATION ──
  {
    id: 'prefoundation-class-6',
    categoryKey: 'pre-foundation',
    categoryTag: 'Pre-Foundation',
    targetClasses: ['6th'],
    title: 'Class 6 Pre-Foundation Live Interactive Course',
    subtitle: '(Build Early Analytical & School Excellence)',
    classLabel: 'Class 6th',
    duration: '1 Year',
    actualFee: 24000,
    discountedFee: 17999,
    discountPercent: 25,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Concept-first live learning in Mathematics, Science & Mental Ability',
      'Small-group interactive sessions keeping middle-school students engaged',
      'School exam alignment plus Olympiad reasoning practice worksheets',
      'Weekly progress quizzes & recorded class backup',
    ],
  },
  {
    id: 'prefoundation-class-7',
    categoryKey: 'pre-foundation',
    categoryTag: 'Pre-Foundation',
    targetClasses: ['7th'],
    title: 'Class 7 Pre-Foundation Live Interactive Course',
    subtitle: '(Strong Core Concepts for School & Olympiads)',
    classLabel: 'Class 7th',
    duration: '1 Year',
    actualFee: 26000,
    discountedFee: 19499,
    discountPercent: 25,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Structured CBSE Class 7 Science, Maths & Logical Reasoning classes',
      'Application-based exercises to sharpen analytical thinking early',
      'Chapter tests, doubt-clearing classes & downloadable practice sheets',
      'Parent performance summary after monthly assessments',
    ],
  },
  {
    id: 'prefoundation-class-8',
    categoryKey: 'pre-foundation',
    categoryTag: 'Pre-Foundation',
    targetClasses: ['8th'],
    title: 'Class 8 Pre-Foundation + Olympiad Live Course',
    subtitle: '(Smooth Transition to Senior Secondary Foundation)',
    classLabel: 'Class 8th',
    duration: '1 Year',
    actualFee: 28000,
    discountedFee: 20999,
    discountPercent: 25,
    batchCommencement: 'April 2026 Batches Open',
    language: 'English',
    highlights: [
      'Thorough Class 8 Maths, Science & Reasoning bridge for Classes 9–10',
      'Guided preparation for school exams & Junior Science/Maths Olympiads',
      'Interactive live classes with structured weekly tests & DPPs',
      'Recorded lecture revision access throughout the academic year',
    ],
  },
];

export function resolveOnlineCategoryKey(raw?: string | null): OnlineCategoryKey {
  const val = (raw || '').toLowerCase().trim();
  if (val === 'neet') return 'neet';
  if (val === 'foundation') return 'foundation';
  if (val === 'pre-foundation' || val === 'prefoundation') return 'pre-foundation';
  return 'iit-jee';
}
