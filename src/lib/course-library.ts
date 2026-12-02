import { serializeFirestoreData } from '@/app/actions/utils';
import { parseYouTubeUrl } from '@/lib/youtube';
import type {
  TFreeLibraryChapter,
  TFreeLibraryClass,
  TFreeLibraryCourse,
  TFreeLibraryPart,
  TFreeLibrarySubject,
  TFreeLibraryTopic,
} from '@/app/actions/types';

export const DEFAULT_COURSE_ID = 'crs_default';
export const DEFAULT_COURSE_NAME = 'Complete Syllabus';
export const DEFAULT_ACADEMIC_YEAR = '2026–27';
export const COURSE_MEDIUM_OPTIONS = ['English', 'Hindi'] as const;
export type TCourseMedium = (typeof COURSE_MEDIUM_OPTIONS)[number];
export const DEFAULT_COURSE_MEDIUM: TCourseMedium = 'English';
export const SENIOR_STREAM_OPTIONS = ['Science', 'Commerce', 'Arts'] as const;
export const JUNIOR_STREAM_OPTIONS = ['Foundation', 'Secondary Board'] as const;
export const ALL_COURSE_STREAM_OPTIONS = [
  'Foundation',
  'Secondary Board',
  'Science',
  'Commerce',
  'Arts',
] as const;

export function getStreamPresetsForClass(className?: string | null): readonly string[] {
  const num = extractOrderNumber(className || '', 0);
  if (num >= 11) return SENIOR_STREAM_OPTIONS;
  if (num > 0 && num <= 10) return JUNIOR_STREAM_OPTIONS;
  return ALL_COURSE_STREAM_OPTIONS;
}

export function normalizeCourseMedium(raw?: string | null): TCourseMedium {
  const val = String(raw || '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (val.includes('hindi') && !val.includes('english')) {
    return 'Hindi';
  }
  return 'English';
}

export interface PlayableLibraryVideo {
  id: string;
  title: string;
  description?: string;
  youtubeUrl: string;
  isPlaylist: boolean;
  thumbnailUrl?: string;
  medium?: string;
  subject: string;
  partName: string;
  chapterName: string;
  order: number;
  isFreePreview?: boolean;
  isLocked?: boolean;
}

export interface ChapterLibraryGroup {
  name: string;
  videos: PlayableLibraryVideo[];
  notesPdfUrl?: string;
  notesPdfTitle?: string;
}

export interface PartLibraryGroup {
  name: string;
  chapters: ChapterLibraryGroup[];
}

export interface SubjectLibraryGroup {
  id: string;
  name: string;
  hasParts: boolean;
  parts: PartLibraryGroup[];
  totalVideos: number;
  freePreviewCount: number;
  price: number;
  originalPrice: number;
  validity?: string;
  batchName?: string;
  medium?: string;
  description?: string;
  isPurchased: boolean;
}

export interface CourseLibraryGroup {
  id: string;
  name: string;
  academicYear: string;
  medium: string;
  stream?: string;
  badgeLabel?: string;
  description?: string;
  thumbnailUrl?: string;
  introVideoUrl?: string;
  introVideoTitle?: string;
  validity?: string;
  price: number;
  originalPrice: number;
  isFreeAccess?: boolean;
  isPurchased?: boolean;
  subjects: SubjectLibraryGroup[];
  totalVideos: number;
}

export interface CourseSampleVideo {
  id: string;
  title: string;
  youtubeUrl: string;
  isPlaylist: boolean;
  thumbnailUrl?: string;
  badgeLabel: string;
  contextLabel: string;
  isIntro: boolean;
}

export function makeNodeId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export function makePremiumPurchaseKey(classId: string, subjectId: string): string {
  return `prem::${classId}::${subjectId}`;
}

export function slugifyLibraryNode(text: string): string {
  return (
    text
      .toString()
      .toLowerCase()
      .trim()
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '') || 'course'
  );
}

export function normalizeLibraryText(value: string = ''): string {
  return value.trim().replace(/\s+/g, ' ');
}

export function normalizeClassKey(name: string = ''): string {
  return normalizeLibraryText(name).toLowerCase();
}

export function extractOrderNumber(text: string, fallback = 99): number {
  const m = normalizeLibraryText(text).match(/\d+/);
  return m ? Number(m[0]) : fallback;
}

export function compareNatural(a: string, b: string): number {
  return normalizeLibraryText(a).localeCompare(normalizeLibraryText(b), 'en', {
    numeric: true,
    sensitivity: 'base',
  });
}

export function sortByOrder<T extends { order?: number; name?: string }>(items: T[]): T[] {
  return [...items]
    .sort((a, b) => {
      const orderA = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
      const orderB = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
      const diff = orderA - orderB;
      if (diff !== 0) return diff;
      return compareNatural(a.name || '', b.name || '');
    })
    .map((item, idx) => ({
      ...item,
      order: typeof item.order === 'number' ? item.order : idx + 1,
    }));
}

export function cleanThumbnailUrl(url?: string): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed || trimmed.includes('dQw4w9WgXcQ')) return undefined;
  return trimmed;
}

export function normalizeTopicNode(raw: any, fallbackIdx: number): TFreeLibraryTopic {
  const rawUrl = String(raw?.youtubeUrl || '').trim();
  const parsed = rawUrl ? parseYouTubeUrl(rawUrl) : null;
  const node: TFreeLibraryTopic = {
    id: String(raw?.id || makeNodeId('tp')),
    name: normalizeLibraryText(String(raw?.name || 'Untitled Topic')),
    youtubeUrl: rawUrl,
    youtubeType: raw?.youtubeType === 'playlist' || parsed?.type === 'playlist' ? 'playlist' : 'video',
    youtubeVideoId: raw?.youtubeVideoId || parsed?.videoId || '',
    youtubePlaylistId: raw?.youtubePlaylistId || parsed?.playlistId || '',
    thumbnailUrl: cleanThumbnailUrl(raw?.thumbnailUrl || parsed?.thumbnailUrl) || '',
    description: normalizeLibraryText(String(raw?.description || '')),
    medium: normalizeLibraryText(String(raw?.medium || 'Hindi / English')),
    order: typeof raw?.order === 'number' ? raw.order : fallbackIdx,
    status: raw?.status === 'hide' ? 'hide' : 'show',
  };
  if (typeof raw?.isFreePreview === 'boolean') {
    node.isFreePreview = raw.isFreePreview;
  }
  if (typeof raw?.isLocked === 'boolean') {
    node.isLocked = raw.isLocked;
  }
  return node;
}

/** Extracts optional PDF notes metadata from a chapter record when present. */
function extractChapterNotesFields(
  ch?: { notesPdfUrl?: unknown; notesPdfTitle?: unknown } | null
): { notesPdfUrl?: string; notesPdfTitle?: string } {
  const notesPdfUrl = typeof ch?.notesPdfUrl === 'string' ? ch.notesPdfUrl.trim() : '';
  const notesPdfTitle =
    typeof ch?.notesPdfTitle === 'string' ? normalizeLibraryText(ch.notesPdfTitle) : '';
  return {
    ...(notesPdfUrl ? { notesPdfUrl } : {}),
    ...(notesPdfTitle ? { notesPdfTitle } : {}),
  };
}

export function normalizeChapterNode(ch: any, cIdx: number): TFreeLibraryChapter {
  const rawTopics = Array.isArray(ch?.topics) ? ch.topics : [];
  const mappedTopics: TFreeLibraryTopic[] = rawTopics.map((tp: any, tIdx: number) =>
    normalizeTopicNode(tp, tIdx)
  );
  return {
    id: String(ch?.id || makeNodeId('ch')),
    name: normalizeLibraryText(String(ch?.name || `Chapter ${cIdx + 1}`)),
    order: typeof ch?.order === 'number' ? ch.order : cIdx,
    status: ch?.status === 'hide' ? 'hide' : 'show',
    topics: sortByOrder(mappedTopics),
    ...extractChapterNotesFields(ch),
  };
}

export function normalizeSubjectNode(s: any, sIdx: number): TFreeLibrarySubject {
  const rawParts = Array.isArray(s?.parts) ? s.parts : [];
  const parts: TFreeLibraryPart[] = rawParts.map((p: any, pIdx: number): TFreeLibraryPart => {
    const rawChapters = Array.isArray(p?.chapters) ? p.chapters : [];
    const chapters: TFreeLibraryChapter[] = rawChapters.map((ch: any, cIdx: number) =>
      normalizeChapterNode(ch, cIdx)
    );
    return {
      id: String(p?.id || makeNodeId('pt')),
      name: normalizeLibraryText(String(p?.name || `Part ${pIdx + 1}`)),
      order: typeof p?.order === 'number' ? p.order : pIdx,
      chapters: sortByOrder(chapters),
    };
  });

  const rawDirectChapters = Array.isArray(s?.chapters) ? s.chapters : [];
  const directChapters: TFreeLibraryChapter[] = rawDirectChapters.map((ch: any, cIdx: number) =>
    normalizeChapterNode(ch, cIdx)
  );

  const subj: TFreeLibrarySubject = {
    id: String(s?.id || makeNodeId('sub')),
    name: normalizeLibraryText(String(s?.name || 'Subject')),
    order: typeof s?.order === 'number' ? s.order : sIdx,
    parts: sortByOrder(parts),
    chapters: sortByOrder(directChapters),
  };
  if (typeof s?.price === 'number') subj.price = s.price;
  if (typeof s?.originalPrice === 'number') subj.originalPrice = s.originalPrice;
  if (typeof s?.validity === 'string' && s.validity) subj.validity = normalizeLibraryText(s.validity);
  if (typeof s?.batchName === 'string' && s.batchName) subj.batchName = normalizeLibraryText(s.batchName);
  if (typeof s?.medium === 'string' && s.medium) subj.medium = normalizeLibraryText(s.medium);
  if (typeof s?.description === 'string' && s.description) subj.description = normalizeLibraryText(s.description);
  if (typeof s?.isPurchased === 'boolean') subj.isPurchased = s.isPurchased;
  return subj;
}

export function normalizeCourseNode(c: any, cIdx: number): TFreeLibraryCourse {
  const rawSubjects = Array.isArray(c?.subjects) ? c.subjects : [];
  const badge = normalizeLibraryText(String(c?.badgeLabel || ''));
  const stream = normalizeLibraryText(String(c?.stream || ''));
  const description = normalizeLibraryText(String(c?.description || ''));
  const medium = normalizeCourseMedium(c?.medium);
  const thumbnailUrl = cleanThumbnailUrl(
    typeof c?.thumbnailUrl === 'string' ? c.thumbnailUrl : undefined
  );
  const introVideoUrl = typeof c?.introVideoUrl === 'string' ? c.introVideoUrl.trim() : '';
  const introVideoTitle = normalizeLibraryText(String(c?.introVideoTitle || ''));
  const validity = normalizeLibraryText(String(c?.validity || ''));
  const parsedPrice =
    typeof c?.price === 'number' && Number.isFinite(c.price) && c.price >= 0 ? c.price : 0;
  const parsedOriginalPrice =
    typeof c?.originalPrice === 'number' &&
    Number.isFinite(c.originalPrice) &&
    c.originalPrice >= 0
      ? c.originalPrice
      : 0;
  const node: TFreeLibraryCourse = {
    id: String(c?.id || makeNodeId('crs')),
    name: normalizeLibraryText(String(c?.name || DEFAULT_COURSE_NAME)),
    academicYear: normalizeLibraryText(String(c?.academicYear || DEFAULT_ACADEMIC_YEAR)),
    medium,
    order: typeof c?.order === 'number' ? c.order : cIdx,
    status: c?.status === 'hide' ? 'hide' : 'show',
    subjects: sortByOrder(rawSubjects.map((s: any, sIdx: number) => normalizeSubjectNode(s, sIdx))),
  };
  if (stream) node.stream = stream;
  if (badge) node.badgeLabel = badge;
  if (description) node.description = description;
  if (thumbnailUrl) node.thumbnailUrl = thumbnailUrl;
  if (introVideoUrl) node.introVideoUrl = introVideoUrl;
  if (introVideoTitle) node.introVideoTitle = introVideoTitle;
  if (validity) node.validity = validity;
  if (parsedPrice > 0 || typeof c?.price === 'number') node.price = parsedPrice;
  if (parsedOriginalPrice > 0 || typeof c?.originalPrice === 'number') {
    node.originalPrice = parsedOriginalPrice;
  }
  if (typeof c?.isFreeAccess === 'boolean') node.isFreeAccess = c.isFreeAccess;
  if (typeof c?.isPurchased === 'boolean') node.isPurchased = c.isPurchased;
  return node;
}

export function normalizeLibraryClassDoc(id: string, data: any): TFreeLibraryClass {
  const serialized = serializeFirestoreData(data);
  const rawCourses = Array.isArray(serialized.courses) ? serialized.courses : [];
  const rawSubjects = Array.isArray(serialized.subjects) ? serialized.subjects : [];

  const courses: TFreeLibraryCourse[] | undefined =
    rawCourses.length > 0
      ? sortByOrder(rawCourses.map((c: any, cIdx: number) => normalizeCourseNode(c, cIdx)))
      : undefined;

  const fallbackSubjects: TFreeLibrarySubject[] = sortByOrder(
    rawSubjects.map((s: any, sIdx: number) => normalizeSubjectNode(s, sIdx))
  );
  const syncedSubjects =
    courses && courses.length > 0
      ? (courses.find((c) => c.status !== 'hide') || courses[0]).subjects
      : fallbackSubjects;

  const docObj: TFreeLibraryClass = {
    id,
    name: normalizeLibraryText(String(serialized.name || id)),
    order:
      typeof serialized.order === 'number'
        ? serialized.order
        : extractOrderNumber(String(serialized.name || id)),
    subjects: syncedSubjects,
    createdAt: serialized.createdAt || '',
    updatedAt: serialized.updatedAt || '',
  };
  if (courses) docObj.courses = courses;
  return docObj;
}

export function getClassCourseList(cls: TFreeLibraryClass): TFreeLibraryCourse[] {
  if (Array.isArray(cls.courses)) {
    return cls.courses;
  }
  if (Array.isArray(cls.subjects) && cls.subjects.length > 0) {
    const pricedSubj = cls.subjects.find((s) => typeof s.price === 'number' && s.price > 0) || cls.subjects[0];
    const derivedPrice = typeof pricedSubj?.price === 'number' ? pricedSubj.price : 0;
    const derivedOrig = typeof pricedSubj?.originalPrice === 'number' ? pricedSubj.originalPrice : 0;
    const allUnlocked = cls.subjects.every((s) => Boolean(s.isPurchased) || (s.price ?? 0) <= 0);
    return [
      {
        id: DEFAULT_COURSE_ID,
        name: pricedSubj?.batchName || DEFAULT_COURSE_NAME,
        academicYear: DEFAULT_ACADEMIC_YEAR,
        medium: normalizeCourseMedium(pricedSubj?.medium),
        badgeLabel: 'Full Syllabus',
        validity: pricedSubj?.validity,
        price: derivedPrice,
        originalPrice: derivedOrig,
        isPurchased: cls.subjects.some((s) => Boolean(s.isPurchased)) && allUnlocked,
        order: 0,
        status: 'show',
        subjects: cls.subjects,
      },
    ];
  }
  return [];
}

export function ensureClassCoursesArray(cls: TFreeLibraryClass): TFreeLibraryCourse[] {
  if (Array.isArray(cls.courses)) {
    return cls.courses;
  }
  if (Array.isArray(cls.subjects) && cls.subjects.length > 0) {
    cls.courses = [
      {
        id: DEFAULT_COURSE_ID,
        name: DEFAULT_COURSE_NAME,
        academicYear: DEFAULT_ACADEMIC_YEAR,
        medium: DEFAULT_COURSE_MEDIUM,
        badgeLabel: 'Full Syllabus',
        order: 0,
        status: 'show',
        subjects: cls.subjects,
      },
    ];
  } else {
    cls.courses = [];
  }
  return cls.courses;
}

export function syncClassPrimarySubjects(cls: TFreeLibraryClass) {
  if (Array.isArray(cls.courses)) {
    if (cls.courses.length > 0) {
      const primary = cls.courses.find((c) => c.status !== 'hide') || cls.courses[0];
      cls.subjects = primary.subjects;
    } else {
      cls.subjects = [];
    }
  }
}

export function getTargetSubjectsArray(
  cls: TFreeLibraryClass,
  courseId?: string | null
): { subjects: TFreeLibrarySubject[] | null; course?: TFreeLibraryCourse; error?: string } {
  if (Array.isArray(cls.courses) && cls.courses.length > 0) {
    const target = courseId ? cls.courses.find((c) => c.id === courseId) : cls.courses[0];
    if (!target) return { subjects: null, error: 'Course not found.' };
    return { subjects: target.subjects, course: target };
  }
  if (courseId && courseId !== DEFAULT_COURSE_ID) {
    return { subjects: null, error: 'Course not found.' };
  }
  return { subjects: cls.subjects };
}

export function getSubjectChapterList(
  cls: TFreeLibraryClass,
  subjectId: string,
  partId?: string | null,
  courseId?: string | null
): { container: { chapters: TFreeLibraryChapter[] } | null; label: string; error?: string } {
  const { subjects, error } = getTargetSubjectsArray(cls, courseId);
  if (error || !subjects) return { container: null, label: '', error: error || 'Course not found.' };
  const subj = subjects.find((s) => s.id === subjectId);
  if (!subj) return { container: null, label: '', error: 'Subject not found.' };
  if (partId) {
    const part = subj.parts.find((p) => p.id === partId);
    if (!part) return { container: null, label: '', error: 'Part not found.' };
    return { container: part, label: part.name };
  }
  if (!subj.chapters) subj.chapters = [];
  return { container: { chapters: subj.chapters }, label: subj.name };
}

export function setSubjectChapterList(
  cls: TFreeLibraryClass,
  subjectId: string,
  partId: string | null | undefined,
  nextChapters: TFreeLibraryChapter[],
  courseId?: string | null
): string | null {
  const { subjects, error } = getTargetSubjectsArray(cls, courseId);
  if (error || !subjects) return error || 'Course not found.';
  const subj = subjects.find((s) => s.id === subjectId);
  if (!subj) return 'Subject not found.';
  if (partId) {
    const part = subj.parts.find((p) => p.id === partId);
    if (!part) return 'Part not found.';
    part.chapters = nextChapters;
  } else {
    subj.chapters = nextChapters;
  }
  return null;
}

export function getHeroHighlightLabel(classTabs: string[]): string {
  if (classTabs.length === 0) return 'Video Library';
  const nums = classTabs
    .map((c) => {
      const m = c.match(/^class\s*(\d+)$/i);
      return m ? Number(m[1]) : null;
    })
    .filter((n): n is number => n !== null);
  if (nums.length === classTabs.length) {
    if (nums.length === 1) return `Class ${nums[0]}`;
    const min = Math.min(...nums);
    const max = Math.max(...nums);
    if (max - min + 1 === nums.length) return `Classes ${min}–${max}`;
  }
  return classTabs.length === 1 ? classTabs[0] : 'All Classes';
}

export function splitChapterLabel(chapterName: string): { prefix: string | null; title: string } {
  const clean = normalizeLibraryText(chapterName);
  const chapRe = new RegExp('^(Chapter\\s*\\d+)\\s*[\\x3a|–—-]?\\s*(.+)$', 'i');
  const match = clean.match(chapRe);
  if (match) {
    return {
      prefix: match[1].replace(/^chapter/i, 'Chapter').replace(/\s+/g, ' '),
      title: normalizeLibraryText(match[2]),
    };
  }
  return { prefix: null, title: clean };
}

export function getYouTubeEmbedUrl(url: string, autoplay: boolean): string {
  if (!url) return '';
  const parsed = parseYouTubeUrl(url);
  const autoFlag = autoplay ? '1' : '0';

  if (parsed.playlistId && (!parsed.videoId || parsed.type === 'playlist')) {
    return `https://www.youtube.com/embed/videoseries?list=${parsed.playlistId}&autoplay=${autoFlag}&rel=0&playsinline=1&modestbranding=1`;
  }
  if (parsed.videoId) {
    return `https://www.youtube.com/embed/${parsed.videoId}?autoplay=${autoFlag}&rel=0&playsinline=1&modestbranding=1${parsed.playlistId ? `&list=${parsed.playlistId}` : ''}`;
  }
  const match = url.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=${autoFlag}&rel=0&playsinline=1&modestbranding=1`;
  }
  return url;
}

export function filterSubjectsList(
  rawSubjects: TFreeLibrarySubject[],
  query: string,
  parentMatched = false
): SubjectLibraryGroup[] {
  const q = query.toLowerCase().trim();
  const groups: SubjectLibraryGroup[] = [];

  const mapChapters = (
    rawChapters: TFreeLibraryChapter[],
    subjName: string,
    partLabel: string,
    parentMatches: boolean
  ): ChapterLibraryGroup[] => {
    const chapters: ChapterLibraryGroup[] = [];
    rawChapters.forEach((chap) => {
      if (chap.status === 'hide') return;
      const chapMatches = parentMatches || chap.name.toLowerCase().includes(q);
      const videos: PlayableLibraryVideo[] = [];

      chap.topics.forEach((tp) => {
        if (tp.status === 'hide') return;
        if (!tp.isLocked && !tp.youtubeUrl) return;
        const topicMatches =
          chapMatches ||
          tp.name.toLowerCase().includes(q) ||
          Boolean(tp.description?.toLowerCase().includes(q));
        if (!topicMatches) return;

        const parsed = tp.youtubeUrl ? parseYouTubeUrl(tp.youtubeUrl) : null;
        videos.push({
          id: tp.id,
          title: tp.name,
          description: tp.description,
          youtubeUrl: tp.youtubeUrl || '',
          isPlaylist: tp.youtubeType === 'playlist' || parsed?.type === 'playlist',
          thumbnailUrl: tp.isLocked
            ? undefined
            : cleanThumbnailUrl(tp.thumbnailUrl || parsed?.thumbnailUrl),
          medium: tp.medium,
          subject: subjName,
          partName: partLabel,
          chapterName: chap.name,
          order: tp.order,
          isFreePreview: Boolean(tp.isFreePreview),
          isLocked: Boolean(tp.isLocked),
        });
      });

      if (videos.length > 0 || !q || chapMatches) {
        chapters.push({
          name: chap.name,
          videos,
          ...extractChapterNotesFields(chap),
        });
      }
    });
    return chapters;
  };

  rawSubjects.forEach((subj) => {
    const subjMatches = parentMatched || !q || subj.name.toLowerCase().includes(q);
    const hasParts = subj.parts.length > 0;
    const parts: PartLibraryGroup[] = [];

    if (hasParts) {
      const directChapters = mapChapters(subj.chapters || [], subj.name, 'General', subjMatches);
      if (directChapters.length > 0) {
        parts.push({ name: 'General', chapters: directChapters });
      }

      subj.parts.forEach((part) => {
        const partMatches = subjMatches || part.name.toLowerCase().includes(q);
        const chapters = mapChapters(part.chapters, subj.name, part.name, partMatches);
        if (chapters.length > 0 || !q) {
          parts.push({ name: part.name, chapters });
        }
      });
    } else {
      const chapters = mapChapters(subj.chapters || [], subj.name, '', subjMatches);
      if (chapters.length > 0 || !q) {
        parts.push({ name: '__DIRECT__', chapters });
      }
    }

    let totalVideos = 0;
    let freePreviewCount = 0;
    parts.forEach((p) => {
      p.chapters.forEach((ch) => {
        ch.videos.forEach((v) => {
          totalVideos += 1;
          if (!v.isLocked) freePreviewCount += 1;
        });
      });
    });

    if (!q || subjMatches || parts.some((p) => p.chapters.length > 0)) {
      groups.push({
        id: subj.id,
        name: subj.name,
        hasParts,
        parts,
        totalVideos,
        freePreviewCount,
        price: typeof subj.price === 'number' ? subj.price : 0,
        originalPrice: typeof subj.originalPrice === 'number' ? subj.originalPrice : 0,
        validity: subj.validity,
        batchName: subj.batchName,
        medium: subj.medium,
        description: subj.description,
        isPurchased: Boolean(subj.isPurchased),
      });
    }
  });

  return groups;
}

export function filterLibraryClassSubjects(
  classDoc: TFreeLibraryClass | null,
  query: string
): SubjectLibraryGroup[] {
  if (!classDoc) return [];
  return filterSubjectsList(classDoc.subjects, query);
}

export function getCourseCoverThumbnail(
  course: Pick<CourseLibraryGroup, 'thumbnailUrl' | 'subjects'>
): string | undefined {
  const direct = cleanThumbnailUrl(course.thumbnailUrl);
  if (direct) return direct;
  for (const subj of course.subjects) {
    for (const part of subj.parts) {
      for (const chap of part.chapters) {
        for (const video of chap.videos) {
          const vidThumb = cleanThumbnailUrl(video.thumbnailUrl);
          if (vidThumb) return vidThumb;
        }
      }
    }
  }
  return undefined;
}

export function filterLibraryClassCourses(
  classDoc: TFreeLibraryClass | null,
  query: string
): CourseLibraryGroup[] {
  if (!classDoc) return [];
  const q = query.toLowerCase().trim();
  const visibleCourses = getClassCourseList(classDoc).filter((c) => c.status !== 'hide');
  const results: CourseLibraryGroup[] = [];

  visibleCourses.forEach((course) => {
    const courseMedium = normalizeCourseMedium(course.medium);
    const courseStream = normalizeLibraryText(course.stream || '');
    const courseDescription = normalizeLibraryText(course.description || '');
    const courseValidity = normalizeLibraryText(course.validity || '');
    const coursePrice =
      typeof course.price === 'number' && Number.isFinite(course.price) && course.price >= 0
        ? course.price
        : 0;
    const courseOriginalPrice =
      typeof course.originalPrice === 'number' &&
      Number.isFinite(course.originalPrice) &&
      course.originalPrice >= 0
        ? course.originalPrice
        : 0;
    const courseMatches =
      !q ||
      course.name.toLowerCase().includes(q) ||
      course.academicYear.toLowerCase().includes(q) ||
      courseMedium.toLowerCase().includes(q) ||
      courseStream.toLowerCase().includes(q) ||
      courseValidity.toLowerCase().includes(q) ||
      courseDescription.toLowerCase().includes(q) ||
      Boolean(course.badgeLabel?.toLowerCase().includes(q));
    const subjects = filterSubjectsList(course.subjects, query, courseMatches);
    const totalVideos = subjects.reduce((sum, s) => sum + s.totalVideos, 0);
    if (!q || courseMatches || subjects.length > 0) {
      results.push({
        id: course.id,
        name: course.name,
        academicYear: course.academicYear,
        medium: courseMedium,
        stream: courseStream || undefined,
        badgeLabel: course.badgeLabel,
        description: courseDescription || undefined,
        thumbnailUrl: cleanThumbnailUrl(course.thumbnailUrl),
        introVideoUrl: course.introVideoUrl?.trim() || undefined,
        introVideoTitle: course.introVideoTitle?.trim() || undefined,
        validity: courseValidity || undefined,
        price: coursePrice,
        originalPrice: courseOriginalPrice,
        ...(typeof course.isFreeAccess === 'boolean' ? { isFreeAccess: course.isFreeAccess } : {}),
        ...(typeof course.isPurchased === 'boolean' ? { isPurchased: course.isPurchased } : {}),
        subjects,
        totalVideos,
      });
    }
  });

  return results;
}

/** Collects playable Course Intro and Free Sample preview videos without exposing locked lessons. */
export function getCourseSampleVideos(
  course?: Pick<
    CourseLibraryGroup,
    'id' | 'name' | 'introVideoUrl' | 'introVideoTitle' | 'thumbnailUrl' | 'subjects'
  > | null
): CourseSampleVideo[] {
  if (!course) return [];
  const items: CourseSampleVideo[] = [];
  const seenKeys = new Set<string>();

  const registerKey = (url: string) => {
    const parsed = parseYouTubeUrl(url);
    const key = parsed.videoId
      ? `v:${parsed.videoId}`
      : parsed.playlistId
        ? `p:${parsed.playlistId}`
        : `u:${url.trim().toLowerCase()}`;
    if (seenKeys.has(key)) return false;
    seenKeys.add(key);
    return true;
  };

  const rawIntroUrl = course.introVideoUrl?.trim();
  if (rawIntroUrl) {
    const parsed = parseYouTubeUrl(rawIntroUrl);
    if (parsed.isValid && registerKey(rawIntroUrl)) {
      items.push({
        id: `${course.id}::intro`,
        title: course.introVideoTitle?.trim() || `${course.name} — Course Intro`,
        youtubeUrl: parsed.normalizedUrl || rawIntroUrl,
        isPlaylist: parsed.type === 'playlist',
        thumbnailUrl: cleanThumbnailUrl(parsed.thumbnailUrl || course.thumbnailUrl),
        badgeLabel: 'Course Intro',
        contextLabel: course.name,
        isIntro: true,
      });
    }
  }

  for (const subj of course.subjects || []) {
    for (const part of subj.parts || []) {
      for (const chap of part.chapters || []) {
        for (const vid of chap.videos || []) {
          if (!vid.isFreePreview || vid.isLocked || !vid.youtubeUrl?.trim()) continue;
          if (!registerKey(vid.youtubeUrl)) continue;
          items.push({
            id: vid.id,
            title: vid.title,
            youtubeUrl: vid.youtubeUrl.trim(),
            isPlaylist: vid.isPlaylist,
            thumbnailUrl: cleanThumbnailUrl(vid.thumbnailUrl),
            badgeLabel: 'Free Sample',
            contextLabel: `${subj.name} · ${chap.name}`,
            isIntro: false,
          });
        }
      }
    }
  }

  return items;
}

/** Resolves a single course detail record across structured library classes cleanly. */
export function resolveCourseInLibrary(
  classes: TFreeLibraryClass[],
  rawCourseId?: string,
  rawClass?: string
): { classId: string; className: string; course: CourseLibraryGroup } | null {
  const safeDecode = (val?: string): string => {
    if (!val) return '';
    try {
      return decodeURIComponent(val).trim();
    } catch {
      return val.trim();
    }
  };
  const courseId = safeDecode(rawCourseId);
  if (!courseId || !Array.isArray(classes) || classes.length === 0) return null;

  const preferredClass = safeDecode(rawClass).toLowerCase();
  const searchClasses = preferredClass
    ? [
        ...classes.filter((c) => c.name.toLowerCase().trim() === preferredClass),
        ...classes.filter((c) => c.name.toLowerCase().trim() !== preferredClass),
      ]
    : classes;

  const targetLower = courseId.toLowerCase();
  for (const cls of searchClasses) {
    const courses = filterLibraryClassCourses(cls, '');
    const matched = courses.find(
      (c) =>
        c.id === courseId ||
        c.id.toLowerCase() === targetLower ||
        slugifyLibraryNode(c.name) === targetLower
    );
    if (matched) {
      return { classId: cls.id, className: cls.name, course: matched };
    }
  }

  return null;
}
