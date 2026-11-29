import { serializeFirestoreData } from '@/app/actions/utils';
import { parseYouTubeUrl } from '@/lib/youtube';
import type {
  TFreeLibraryChapter,
  TFreeLibraryClass,
  TFreeLibraryPart,
  TFreeLibrarySubject,
  TFreeLibraryTopic,
} from '@/app/actions/types';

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
  };
}

export function normalizeLibraryClassDoc(id: string, data: any): TFreeLibraryClass {
  const serialized = serializeFirestoreData(data);
  const rawSubjects = Array.isArray(serialized.subjects) ? serialized.subjects : [];

  const subjects: TFreeLibrarySubject[] = rawSubjects.map((s: any, sIdx: number): TFreeLibrarySubject => {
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
  });

  return {
    id,
    name: normalizeLibraryText(String(serialized.name || id)),
    order:
      typeof serialized.order === 'number'
        ? serialized.order
        : extractOrderNumber(String(serialized.name || id)),
    subjects: sortByOrder(subjects),
    createdAt: serialized.createdAt || '',
    updatedAt: serialized.updatedAt || '',
  };
}

export function getSubjectChapterList(
  cls: TFreeLibraryClass,
  subjectId: string,
  partId?: string | null
): { container: { chapters: TFreeLibraryChapter[] } | null; label: string; error?: string } {
  const subj = cls.subjects.find((s) => s.id === subjectId);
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
  nextChapters: TFreeLibraryChapter[]
): string | null {
  const subj = cls.subjects.find((s) => s.id === subjectId);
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

export function filterLibraryClassSubjects(
  classDoc: TFreeLibraryClass | null,
  query: string
): SubjectLibraryGroup[] {
  if (!classDoc) return [];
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
        chapters.push({ name: chap.name, videos });
      }
    });
    return chapters;
  };

  classDoc.subjects.forEach((subj) => {
    const subjMatches = !q || subj.name.toLowerCase().includes(q);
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
