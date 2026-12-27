import {
  COURSE_BRANCHES,
  COURSES_CATALOG,
  type AboutSection,
  type CourseDetailData,
} from '@/components/courses/course-detail-catalog';
import {
  COURSE_CLASSROOM_HIGHLIGHTS,
  STUDIO_ACADEMIC_STREAMS,
  STUDIO_CBSE_CLASSES,
  STUDIO_CENTERS,
  STUDIO_ENTRANCE_CLASSES,
  STUDIO_JEE_STREAMS,
  STUDIO_NEET_STREAMS,
  type ProgramKey,
  type ProgramPageConfig,
  type ProgramTrack,
  type StreamOption,
} from '@/components/courses/program-catalog';

export interface ManagedCourseBranch {
  id: string;
  name: string;
  label: string;
  address: string;
  enabled: boolean;
  order: number;
}

export interface ManagedProgramEntry {
  key: ProgramKey;
  cardTitle: string;
  cardSubtitle: string;
  badge: string;
  heroTitle: string;
  heroSubtitle: string;
  tracksHeading: string;
  classes: string[];
  streams: StreamOption[];
  enabled: boolean;
  openModal: boolean;
  order: number;
}

export interface ManagedProgramTrack extends ProgramTrack {
  programKey: ProgramKey;
  order: number;
  enabled: boolean;
}

export interface ManagedCourseDetail extends CourseDetailData {
  programKey: ProgramKey;
  feeOnline: number;
  feeOffline: number;
  feeHybrid: number;
  bookingDeposit: number;
  languages: string[];
  enabled: boolean;
}

export interface CourseOfferingsCatalog {
  version: number;
  /** When true, overrides checkout & detail fees with ₹0 for end-to-end admission testing. */
  testingFeeZero: boolean;
  defaultBookingDeposit: number;
  branches: ManagedCourseBranch[];
  programs: Record<ProgramKey, ManagedProgramEntry>;
  tracks: ManagedProgramTrack[];
  courses: Record<string, ManagedCourseDetail>;
  updatedAt?: string;
}

const DEFAULT_CBSE_TRACKS: Omit<ManagedProgramTrack, 'programKey' | 'order' | 'enabled'>[] = [
  {
    id: 'cbse-9',
    title: 'CLASS IX',
    tag: 'CLASSROOM',
    audience: 'CLASS VIII TO IX MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 9',
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-9',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-10',
    title: 'CLASS X',
    tag: 'CLASSROOM',
    audience: 'CLASS IX TO X MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 10',
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-10',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-11-science',
    title: 'CLASS XI — SCIENCE',
    tag: 'CLASSROOM',
    audience: 'CLASS X TO XI MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 11',
    streams: ['Science'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-11-science',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-11-commerce',
    title: 'CLASS XI — COMMERCE',
    tag: 'CLASSROOM',
    audience: 'CLASS X TO XI MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 11',
    streams: ['Commerce'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-11-commerce',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-11-arts',
    title: 'CLASS XI — HUMANITIES/ARTS',
    tag: 'CLASSROOM',
    audience: 'CLASS X TO XI MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 11',
    streams: ['Arts'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-11-arts',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-12-science',
    title: 'CLASS XII — SCIENCE',
    tag: 'CLASSROOM',
    audience: 'CLASS XI TO XII MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 12',
    streams: ['Science'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-12-science',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-12-commerce',
    title: 'CLASS XII — COMMERCE',
    tag: 'CLASSROOM',
    audience: 'CLASS XI TO XII MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 12',
    streams: ['Commerce'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-12-commerce',
    ctaLabel: 'View Batch Details',
  },
  {
    id: 'cbse-12-arts',
    title: 'CLASS XII — HUMANITIES/ARTS',
    tag: 'CLASSROOM',
    audience: 'CLASS XI TO XII MOVING STUDENTS',
    duration: '(DURATION : 1 YEAR)',
    classGroup: 'Class 12',
    streams: ['Arts'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: '/courses/class-12-arts',
    ctaLabel: 'View Batch Details',
  },
];

function buildDefaultJeeTracks(): ManagedProgramTrack[] {
  const jeeClasses = [
    {
      classGroup: 'Class 11' as const,
      romanPrefix: 'Class 11th',
      slugPrefix: 'class-11',
      audience: 'Moving to Class 11th',
    },
    {
      classGroup: 'Class 12' as const,
      romanPrefix: 'Class 12th',
      slugPrefix: 'class-12',
      audience: 'Moving to Class 12th',
    },
    {
      classGroup: 'Class 12 PASS' as const,
      romanPrefix: 'Class 12th PASS',
      slugPrefix: 'class-12-pass',
      audience: 'Moving to Class 13th',
    },
  ];
  const jeeStreams: { stream: StreamOption; slugSuffix: string; label: string }[] = [
    { stream: 'JEE Main', slugSuffix: 'jee-main', label: 'JEE MAIN' },
    { stream: 'JEE', slugSuffix: 'jee', label: 'JEE' },
    { stream: 'JEE Main+Adv.', slugSuffix: 'jee-main-adv', label: 'JEE MAIN+ADV.' },
  ];

  const tracks: ManagedProgramTrack[] = [];
  let order = 1;
  for (const cls of jeeClasses) {
    for (const st of jeeStreams) {
      tracks.push({
        id: `${cls.slugPrefix}-${st.slugSuffix}`,
        programKey: 'jee',
        title: cls.romanPrefix,
        tag: 'CLASSROOM',
        audience: cls.audience,
        duration: cls.classGroup === 'Class 11' ? 'Duration : 2 Years' : 'Duration : 1 Year',
        classGroup: cls.classGroup,
        streams: [st.stream],
        highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
        modes: ['Offline', 'Online', 'Hybrid'],
        ctaHref: `/courses/${cls.slugPrefix}-${st.slugSuffix}`,
        ctaLabel: 'View Batch Details',
        order: order++,
        enabled: true,
      });
    }
  }
  return tracks;
}

function buildDefaultNeetTracks(): ManagedProgramTrack[] {
  const items = [
    {
      classGroup: 'Class 11' as const,
      title: 'CLASS XI — NEET',
      audience: 'CLASS X TO XI MOVING STUDENTS',
      slug: 'class-11-neet',
    },
    {
      classGroup: 'Class 12' as const,
      title: 'CLASS XII — NEET',
      audience: 'CLASS XI TO XII MOVING STUDENTS',
      slug: 'class-12-neet',
    },
    {
      classGroup: 'Class 12 PASS' as const,
      title: 'CLASS XII PASS — NEET',
      audience: 'CLASS XII PASSED STUDENTS',
      slug: 'class-12-pass-neet',
    },
  ];
  return items.map((item, idx) => ({
    id: item.slug,
    programKey: 'neet',
    title: item.title,
    tag: 'CLASSROOM',
    audience: item.audience,
    duration: '(DURATION : 1 YEAR)',
    classGroup: item.classGroup,
    streams: ['NEET'],
    highlights: [...COURSE_CLASSROOM_HIGHLIGHTS],
    modes: ['Offline', 'Online', 'Hybrid'],
    ctaHref: `/courses/${item.slug}`,
    ctaLabel: 'View Batch Details',
    order: idx + 1,
    enabled: true,
  }));
}

export function inferProgramKeyFromSlug(slug: string): ProgramKey {
  const lower = (slug || '').toLowerCase();
  if (lower.includes('neet')) return 'neet';
  if (lower.includes('jee')) return 'jee';
  return 'cbse';
}

function inferProductionFeesForSlug(slug: string): {
  feeOnline: number;
  feeOffline: number;
  feeHybrid: number;
  bookingDeposit: number;
} {
  const lower = (slug || '').toLowerCase();
  const isFoundation =
    lower.includes('class-6') ||
    lower.includes('class-7') ||
    lower.includes('class-8') ||
    lower.includes('class-9') ||
    lower.includes('class-10');
  return isFoundation
    ? { feeOnline: 29999, feeOffline: 39999, feeHybrid: 49999, bookingDeposit: 2000 }
    : { feeOnline: 39999, feeOffline: 49999, feeHybrid: 59999, bookingDeposit: 2000 };
}

export function buildDefaultCourseOfferingsCatalog(): CourseOfferingsCatalog {
  const branches: ManagedCourseBranch[] = COURSE_BRANCHES.map((branch, idx) => ({
    id: branch.id,
    name: branch.name,
    label: branch.label,
    address: branch.address,
    enabled: true,
    order: idx + 1,
  }));

  const programs: Record<ProgramKey, ManagedProgramEntry> = {
    jee: {
      key: 'jee',
      cardTitle: 'JEE',
      cardSubtitle: 'Class 11th 12th 12th PASS',
      badge: 'JEE Main & Advanced',
      heroTitle: 'JEE Main & Advanced',
      heroSubtitle:
        'IDL ensures to provide quality education for the optimum results and success of students, so far, we have acquired remarkable selection ratios in competitive exams.',
      tracksHeading: 'Best Classroom Program For JEE Preparation',
      classes: [...STUDIO_ENTRANCE_CLASSES],
      streams: [...STUDIO_JEE_STREAMS],
      enabled: true,
      openModal: false,
      order: 1,
    },
    neet: {
      key: 'neet',
      cardTitle: 'NEET',
      cardSubtitle: 'Class 11th 12th 12th PASS',
      badge: 'NEET UG Medical',
      heroTitle: 'NEET UG Medical Entrance 2027-2028',
      heroSubtitle:
        'NCERT line-by-line mastery across Biology, Chemistry, and Physics with regular OMR mock practice for Class 11, Class 12, and Class 12 PASS students.',
      tracksHeading: 'Choose Your Class & Stream',
      classes: [...STUDIO_ENTRANCE_CLASSES],
      streams: [...STUDIO_NEET_STREAMS],
      enabled: true,
      openModal: false,
      order: 2,
    },
    cbse: {
      key: 'cbse',
      cardTitle: 'CBSE',
      cardSubtitle: 'Class 9th - 12th',
      badge: 'CBSE Classes 9–12',
      heroTitle: 'CBSE Board & Foundation (Classes 9–12)',
      heroSubtitle:
        'Clear concepts, NCERT mastery, and board-focused test practice across Class 9, Class 10, and Class 11–12 Science, Commerce & Humanities/Arts streams.',
      tracksHeading: 'Choose Your Class & Stream',
      classes: [...STUDIO_CBSE_CLASSES],
      streams: [...STUDIO_ACADEMIC_STREAMS],
      enabled: true,
      openModal: false,
      order: 3,
    },
  };

  const tracks: ManagedProgramTrack[] = [
    ...DEFAULT_CBSE_TRACKS.map((t, idx) => ({
      ...t,
      programKey: 'cbse' as const,
      order: idx + 1,
      enabled: true,
    })),
    ...buildDefaultJeeTracks(),
    ...buildDefaultNeetTracks(),
  ];

  const courses: Record<string, ManagedCourseDetail> = {};
  for (const [slug, item] of Object.entries(COURSES_CATALOG)) {
    const prodFees = inferProductionFeesForSlug(slug);
    courses[slug] = {
      ...item,
      aboutSections: item.aboutSections.map((sec) => ({
        ...sec,
        points: [...sec.points],
      })),
      startDates: [...item.startDates],
      programKey: inferProgramKeyFromSlug(slug),
      feeOnline: prodFees.feeOnline,
      feeOffline: prodFees.feeOffline,
      feeHybrid: prodFees.feeHybrid,
      bookingDeposit: prodFees.bookingDeposit,
      languages: ['English'],
      enabled: true,
    };
  }

  return {
    version: 1,
    testingFeeZero: true,
    defaultBookingDeposit: 2000,
    branches,
    programs,
    tracks,
    courses,
  };
}

export function mergeCourseOfferingsWithDefaults(
  raw?: Partial<CourseOfferingsCatalog> | null
): CourseOfferingsCatalog {
  const defaults = buildDefaultCourseOfferingsCatalog();
  if (!raw || typeof raw !== 'object') return defaults;

  const mergedPrograms: Record<ProgramKey, ManagedProgramEntry> = {
    jee: { ...defaults.programs.jee, ...(raw.programs?.jee || {}) },
    neet: { ...defaults.programs.neet, ...(raw.programs?.neet || {}) },
    cbse: { ...defaults.programs.cbse, ...(raw.programs?.cbse || {}) },
  };

  const mergedCourses: Record<string, ManagedCourseDetail> = { ...defaults.courses };
  if (raw.courses && typeof raw.courses === 'object') {
    for (const [slug, entry] of Object.entries(raw.courses)) {
      if (!entry || typeof entry !== 'object') continue;
      const base = mergedCourses[slug];
      mergedCourses[slug] = base
        ? {
            ...base,
            ...entry,
            aboutSections: Array.isArray(entry.aboutSections)
              ? entry.aboutSections
              : base.aboutSections,
            startDates: Array.isArray(entry.startDates)
              ? entry.startDates
              : base.startDates,
            languages:
              Array.isArray(entry.languages) && entry.languages.length > 0
                ? entry.languages
                : base.languages,
          }
        : ({
            slug,
            programKey: entry.programKey || inferProgramKeyFromSlug(slug),
            title: entry.title || slug,
            classMeta: entry.classMeta || 'Course Duration | 1 Year',
            durationLabel: entry.durationLabel || '1 Year',
            subjects: entry.subjects || '',
            aboutSections: Array.isArray(entry.aboutSections) ? entry.aboutSections : [],
            feeAnnual: Number(entry.feeOffline ?? entry.feeAnnual ?? 0),
            feeLumpSum: Number(entry.feeOffline ?? entry.feeLumpSum ?? 0),
            installment1: Number(entry.feeOffline ?? entry.installment1 ?? 0),
            installment2: Number(entry.installment2 ?? 0),
            startDates: Array.isArray(entry.startDates) ? entry.startDates : ['06 April, 2026'],
            feeOnline: Number(entry.feeOnline ?? 0),
            feeOffline: Number(entry.feeOffline ?? 0),
            feeHybrid: Number(entry.feeHybrid ?? 0),
            bookingDeposit: Number(entry.bookingDeposit ?? defaults.defaultBookingDeposit),
            languages:
              Array.isArray(entry.languages) && entry.languages.length > 0
                ? entry.languages
                : ['English'],
            enabled: entry.enabled !== false,
          } as ManagedCourseDetail);
    }
  }

  return {
    version: Number(raw.version || 1),
    testingFeeZero: raw.testingFeeZero !== undefined ? Boolean(raw.testingFeeZero) : defaults.testingFeeZero,
    defaultBookingDeposit:
      typeof raw.defaultBookingDeposit === 'number'
        ? Math.max(0, raw.defaultBookingDeposit)
        : defaults.defaultBookingDeposit,
    branches:
      Array.isArray(raw.branches) && raw.branches.length > 0
        ? raw.branches.map((b, idx) => ({
            ...b,
            enabled: b.enabled !== false,
            order: typeof b.order === 'number' ? b.order : idx + 1,
          }))
        : defaults.branches,
    programs: mergedPrograms,
    tracks:
      Array.isArray(raw.tracks) && raw.tracks.length > 0
        ? raw.tracks.map((t, idx) => ({
            ...t,
            enabled: t.enabled !== false,
            order: typeof t.order === 'number' ? t.order : idx + 1,
          }))
        : defaults.tracks,
    courses: mergedCourses,
    updatedAt: raw.updatedAt,
  };
}

export function getActiveCatalogBranches(catalog: CourseOfferingsCatalog): ManagedCourseBranch[] {
  const active = catalog.branches
    .filter((b) => b.enabled !== false)
    .sort((a, b) => a.order - b.order);
  return active.length > 0 ? active : buildDefaultCourseOfferingsCatalog().branches;
}

export function resolveCatalogBranch(
  catalog: CourseOfferingsCatalog,
  centerParam?: string | null
): ManagedCourseBranch {
  const branches = getActiveCatalogBranches(catalog);
  const raw = (centerParam || '').trim().toLowerCase();
  if (!raw) return branches[0];
  return (
    branches.find(
      (b) =>
        b.label.toLowerCase().includes(raw) ||
        b.name.toLowerCase().includes(raw) ||
        b.id === raw
    ) || branches[0]
  );
}

export function resolveCatalogClassesForProgram(
  catalog: CourseOfferingsCatalog,
  programKey: ProgramKey
): readonly string[] {
  const prog = catalog.programs[programKey];
  if (prog?.classes && prog.classes.length > 0) {
    return prog.classes;
  }
  return programKey === 'cbse' ? STUDIO_CBSE_CLASSES : STUDIO_ENTRANCE_CLASSES;
}

export function resolveCatalogStreamGroupsForClass(
  catalog: CourseOfferingsCatalog,
  classValue: string,
  programKey: ProgramKey
): { label: string; items: StreamOption[] }[] {
  const prog = catalog.programs[programKey];
  const configuredStreams =
    prog?.streams && prog.streams.length > 0
      ? prog.streams
      : programKey === 'jee'
        ? STUDIO_JEE_STREAMS
        : programKey === 'neet'
          ? STUDIO_NEET_STREAMS
          : STUDIO_ACADEMIC_STREAMS;

  if (programKey === 'jee') {
    return [{ label: 'JEE', items: configuredStreams }];
  }
  if (programKey === 'neet') {
    return [{ label: 'NEET', items: configuredStreams }];
  }
  if (classValue === 'Class 9' || classValue === 'Class 10') return [];
  return [{ label: 'CBSE BOARD', items: configuredStreams }];
}

export function resolveCatalogProgramConfig(
  catalog: CourseOfferingsCatalog,
  programKey: ProgramKey
): ProgramPageConfig {
  const prog = catalog.programs[programKey];
  const programTracks = catalog.tracks
    .filter((t) => t.programKey === programKey && t.enabled !== false)
    .sort((a, b) => a.order - b.order);

  return {
    key: programKey,
    badge: prog.badge,
    title: prog.heroTitle,
    subtitle: prog.heroSubtitle,
    meta: [],
    hideTopBar: true,
    hideHeroMeta: true,
    hideBottomSections: true,
    heroVariant: 'studio',
    tracksHeading: prog.tracksHeading || 'Choose Your Class & Stream',
    tracks: programTracks,
    features: [],
  };
}

export function resolveCatalogCourseBySlug(
  catalog: CourseOfferingsCatalog,
  slug: string
): ManagedCourseDetail {
  const normalized = (slug || 'class-9').toLowerCase();
  if (catalog.courses[normalized]) return catalog.courses[normalized];
  const firstFallback = Object.values(catalog.courses)[0];
  return (
    firstFallback || {
      ...COURSES_CATALOG['class-9'],
      programKey: 'cbse',
      feeOnline: 29999,
      feeOffline: 39999,
      feeHybrid: 49999,
      bookingDeposit: 2000,
      languages: ['English'],
      enabled: true,
    }
  );
}

export function calculateCatalogCourseFee(
  catalog: CourseOfferingsCatalog,
  slugOrClass: string,
  mode: string = 'Offline Mode'
): number {
  if (catalog.testingFeeZero) return 0;
  const course = catalog.courses[(slugOrClass || '').toLowerCase()];
  const lowerMode = (mode || '').toLowerCase();
  if (course) {
    if (lowerMode.includes('online')) return Math.max(0, Number(course.feeOnline || 0));
    if (lowerMode.includes('hybrid')) return Math.max(0, Number(course.feeHybrid || 0));
    return Math.max(0, Number(course.feeOffline || course.feeAnnual || 0));
  }
  const prod = inferProductionFeesForSlug(slugOrClass);
  if (lowerMode.includes('online')) return prod.feeOnline;
  if (lowerMode.includes('hybrid')) return prod.feeHybrid;
  return prod.feeOffline;
}

export function getCatalogBookingDeposit(
  catalog: CourseOfferingsCatalog,
  slug?: string
): number {
  if (catalog.testingFeeZero) return 0;
  if (slug && catalog.courses[slug.toLowerCase()]) {
    return Math.max(0, Number(catalog.courses[slug.toLowerCase()].bookingDeposit ?? catalog.defaultBookingDeposit));
  }
  return Math.max(0, Number(catalog.defaultBookingDeposit ?? 2000));
}

export const EMPTY_ABOUT_SECTION_TEMPLATE: AboutSection = {
  id: 'custom-section',
  title: 'Program Highlights',
  illustrationType: 'concept',
  points: ['Detailed lecture plan and weekly test evaluation.'],
};

export const FALLBACK_CENTERS_NAMES = STUDIO_CENTERS.map((c) => c.name);
