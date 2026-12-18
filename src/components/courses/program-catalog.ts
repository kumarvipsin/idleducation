export type ProgramKey = 'jee' | 'neet' | 'cbse';
export type ClassroomProgramPageKey = ProgramKey | 'foundation' | 'pre-foundation';
export type DeliveryMode = 'All' | 'Offline' | 'Online' | 'Hybrid';
export type StreamOption =
  | 'Science'
  | 'Commerce'
  | 'Arts'
  | 'NEET'
  | 'JEE'
  | 'JEE Main'
  | 'JEE Main+Adv.';

export interface ProgramTrack {
  id: string;
  title: string;
  tag: string;
  audience: string;
  duration?: string;
  summary?: string;
  highlights: string[];
  classGroup?: 'Class 6' | 'Class 7' | 'Class 8' | 'Class 9' | 'Class 10' | 'Class 11' | 'Class 12' | 'Class 12 PASS';
  streams?: StreamOption[];
  modes: ('Offline' | 'Online' | 'Hybrid')[];
  ctaHref: string;
  ctaLabel: string;
}

export interface ProgramPageConfig {
  key: ClassroomProgramPageKey;
  badge: string;
  title: string;
  subtitle: string;
  meta: { label: string; value: string }[];
  tracksHeading: string;
  tracks: ProgramTrack[];
  features: { title: string; detail: string }[];
  hideTopBar?: boolean;
  hideHeroMeta?: boolean;
  hideBottomSections?: boolean;
  heroVariant?: 'default' | 'studio';
}

export const STUDIO_CENTERS = [
  { id: 'budh-vihar', name: 'Budh Vihar', address: 'Budh Vihar, Delhi-110086' },
  { id: 'krishan-vihar', name: 'Krishan Vihar', address: 'Krishan Vihar, Delhi-110086' },
  { id: 'mangol-puri', name: 'Mangol Puri', address: 'Mangol Puri, Delhi-110083' },
  { id: 'mukherjee-nagar', name: 'Mukherjee Nagar', address: 'Mukherjee Nagar, Delhi-110009' },
] as const;

export const COURSE_CLASSROOM_HIGHLIGHTS = [
  "Learn in a classroom with India’s top faculties.",
  "Printed study material, DPPs, and test series.",
  "Peer-to-peer interaction and healthy competition.",
] as const;

export const STUDIO_STATES = ['Delhi', 'Bihar'] as const;
export const STUDIO_SESSIONS = ['2026–27', '2027–28'] as const;
export const STUDIO_CLASSES = [
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
  'Class 12 PASS',
] as const;
export const STUDIO_FOUNDATION_CLASSES = ['Class 9', 'Class 10'] as const;
export const STUDIO_PRE_FOUNDATION_CLASSES = ['Class 6', 'Class 7', 'Class 8'] as const;
export const STUDIO_CBSE_CLASSES = ['Class 9', 'Class 10', 'Class 11', 'Class 12'] as const;
export const STUDIO_ENTRANCE_CLASSES = ['Class 11', 'Class 12', 'Class 12 PASS'] as const;
export const STUDIO_ACADEMIC_STREAMS: StreamOption[] = ['Science', 'Commerce', 'Arts'];
export const STUDIO_JEE_STREAMS: StreamOption[] = ['JEE', 'JEE Main', 'JEE Main+Adv.'];
export const STUDIO_NEET_STREAMS: StreamOption[] = ['NEET'];
export const STUDIO_ENTRANCE_STREAMS: StreamOption[] = [
  ...STUDIO_NEET_STREAMS,
  ...STUDIO_JEE_STREAMS,
];
export const STUDIO_STREAMS: StreamOption[] = [
  ...STUDIO_ACADEMIC_STREAMS,
  ...STUDIO_ENTRANCE_STREAMS,
];

export function getClassesForProgram(programKey: ProgramKey): readonly string[] {
  return programKey === 'cbse' ? STUDIO_CBSE_CLASSES : STUDIO_ENTRANCE_CLASSES;
}

export function getStreamGroupsForClass(
  classValue: string,
  programKey: ProgramKey = 'cbse'
): {
  label: string;
  items: StreamOption[];
}[] {
  if (programKey === 'jee') {
    return [{ label: 'JEE', items: STUDIO_JEE_STREAMS }];
  }
  if (programKey === 'neet') {
    return [{ label: 'NEET', items: STUDIO_NEET_STREAMS }];
  }
  if (classValue === 'Class 9' || classValue === 'Class 10') return [];
  return [{ label: 'CBSE BOARD', items: STUDIO_ACADEMIC_STREAMS }];
}

export function getStreamsForClass(
  classValue: string,
  programKey: ProgramKey = 'cbse'
): StreamOption[] {
  return getStreamGroupsForClass(classValue, programKey).flatMap((g) => g.items);
}

export function formatStreamOptionLabel(stream: StreamOption): string {
  if (stream === 'Science') return 'SCIENCE';
  if (stream === 'Commerce') return 'COMMERCE';
  if (stream === 'Arts') return 'HUMANITIES/ARTS';
  return stream;
}

export const FOUNDATION_PAGE_CONFIG: ProgramPageConfig = {
  key: 'foundation',
  badge: 'Foundation Classes 9–10',
  title: 'Foundation Program (Classes 9 & 10)',
  subtitle:
    'Strong CBSE NCERT concept mastery paired with early JEE, NEET, and Olympiad foundation across our Delhi classroom centres.',
  meta: [],
  hideTopBar: true,
  hideHeroMeta: true,
  hideBottomSections: true,
  heroVariant: 'studio',
  tracksHeading: 'Choose Your Class & Batch',
  tracks: [
    {
      id: 'foundation-9',
      title: 'CLASS IX — FOUNDATION',
      tag: 'CLASSROOM',
      audience: 'CLASS VIII TO IX MOVING STUDENTS',
      duration: '(DURATION : 1 YEAR)',
      classGroup: 'Class 9',
      highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
      modes: ['Offline'],
      ctaHref: '/courses/class-9',
      ctaLabel: 'View Batch Details',
    },
    {
      id: 'foundation-10',
      title: 'CLASS X — FOUNDATION',
      tag: 'CLASSROOM',
      audience: 'CLASS IX TO X MOVING STUDENTS',
      duration: '(DURATION : 1 YEAR)',
      classGroup: 'Class 10',
      highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
      modes: ['Offline'],
      ctaHref: '/courses/class-10',
      ctaLabel: 'View Batch Details',
    },
  ],
  features: [],
};

export const PRE_FOUNDATION_PAGE_CONFIG: ProgramPageConfig = {
  key: 'pre-foundation',
  badge: 'Pre-Foundation Classes 6–8',
  title: 'Pre-Foundation Program (Classes 6, 7 & 8)',
  subtitle:
    'Early conceptual clarity in Mathematics, Science & Analytical Reasoning for Classes 6, 7 & 8 at our Delhi classroom centres.',
  meta: [],
  hideTopBar: true,
  hideHeroMeta: true,
  hideBottomSections: true,
  heroVariant: 'studio',
  tracksHeading: 'Choose Your Class & Batch',
  tracks: [
    {
      id: 'prefoundation-6',
      title: 'CLASS VI — PRE-FOUNDATION',
      tag: 'CLASSROOM',
      audience: 'CLASS V TO VI MOVING STUDENTS',
      duration: '(DURATION : 1 YEAR)',
      classGroup: 'Class 6',
      highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
      modes: ['Offline'],
      ctaHref: '/courses/class-6',
      ctaLabel: 'View Batch Details',
    },
    {
      id: 'prefoundation-7',
      title: 'CLASS VII — PRE-FOUNDATION',
      tag: 'CLASSROOM',
      audience: 'CLASS VI TO VII MOVING STUDENTS',
      duration: '(DURATION : 1 YEAR)',
      classGroup: 'Class 7',
      highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
      modes: ['Offline'],
      ctaHref: '/courses/class-7',
      ctaLabel: 'View Batch Details',
    },
    {
      id: 'prefoundation-8',
      title: 'CLASS VIII — PRE-FOUNDATION',
      tag: 'CLASSROOM',
      audience: 'CLASS VII TO VIII MOVING STUDENTS',
      duration: '(DURATION : 1 YEAR)',
      classGroup: 'Class 8',
      highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
      modes: ['Offline'],
      ctaHref: '/courses/class-8',
      ctaLabel: 'View Batch Details',
    },
  ],
  features: [],
};
