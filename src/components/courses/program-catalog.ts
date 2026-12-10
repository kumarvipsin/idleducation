export type ProgramKey = 'jee' | 'neet' | 'cbse';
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
  classGroup?: 'Class 9' | 'Class 10' | 'Class 11' | 'Class 12' | 'Class 12 PASS';
  streams?: StreamOption[];
  modes: ('Offline' | 'Online' | 'Hybrid')[];
  ctaHref: string;
  ctaLabel: string;
}

export interface ProgramPageConfig {
  key: ProgramKey;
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
