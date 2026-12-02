'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  Plus,
  Edit,
  Trash2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  ChevronDown,
  FolderPlus,
  Layers,
  BookOpen,
  Play,
  ListVideo,
  Video,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Loader2,
  ExternalLink,
  Crown,
  Lock,
  Unlock,
  Calendar,
  Upload,
  Image as ImageIcon,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { parseYouTubeUrl } from '@/lib/youtube';
import {
  COURSE_MEDIUM_OPTIONS,
  DEFAULT_ACADEMIC_YEAR,
  DEFAULT_COURSE_MEDIUM,
  getClassCourseList,
  normalizeCourseMedium,
} from '@/lib/course-library';
import { cn } from '@/lib/utils';
import type {
  TFreeLibraryChapter,
  TFreeLibraryClass,
  TFreeLibraryCourse,
  TFreeLibrarySubject,
  TFreeLibraryTopic,
} from '@/app/actions/types';
import {
  createLibraryClass,
  renameLibraryClass,
  deleteLibraryClass,
  createLibraryCourse,
  updateLibraryCourse,
  uploadLibraryCourseCoverImage,
  toggleLibraryCourseStatus,
  deleteLibraryCourse,
  createLibrarySubject,
  renameLibrarySubject,
  deleteLibrarySubject,
  createLibraryPart,
  renameLibraryPart,
  deleteLibraryPart,
  createLibraryChapter,
  renameLibraryChapter,
  toggleLibraryChapterStatus,
  deleteLibraryChapter,
  upsertLibraryTopic,
  deleteLibraryTopic,
  reorderLibraryNode,
  lookupYouTubeTitle,
} from '@/app/actions/free-courses';
import {
  createPremiumLibraryClass,
  renamePremiumLibraryClass,
  deletePremiumLibraryClass,
  uploadPremiumLibraryCourseCoverImage,
  createPremiumLibraryCourse,
  updatePremiumLibraryCourse,
  togglePremiumLibraryCourseStatus,
  togglePremiumLibraryCourseAccess,
  deletePremiumLibraryCourse,
  createPremiumLibrarySubject,
  updatePremiumLibrarySubject,
  deletePremiumLibrarySubject,
  createPremiumLibraryPart,
  renamePremiumLibraryPart,
  deletePremiumLibraryPart,
  createPremiumLibraryChapter,
  renamePremiumLibraryChapter,
  togglePremiumLibraryChapterStatus,
  deletePremiumLibraryChapter,
  upsertPremiumLibraryTopic,
  togglePremiumTopicFreePreview,
  deletePremiumLibraryTopic,
  reorderPremiumLibraryNode,
} from '@/app/actions/premium-courses';

const QUICK_SUGGESTIONS: Record<'class' | 'course' | 'subject' | 'part' | 'chapter', string[]> = {
  class: ['Class 9', 'Class 10', 'Class 11', 'Class 12'],
  course: ['Complete Syllabus', 'Exam Crash Course', 'Rapid Revision', 'One-Shot Series'],
  subject: ['Mathematics', 'Science', 'English', 'Social Studies'],
  part: ['Part 1', 'Part 2', 'Part 3'],
  chapter: ['Chapter 1', 'Chapter 2', 'Chapter 3'],
};

const MEDIUM_OPTIONS = ['Hindi / English', 'Hinglish', 'English Medium', 'Hindi Medium'];

type NameModalState = {
  kind: 'class' | 'course' | 'subject' | 'part' | 'chapter';
  mode: 'add' | 'rename';
  title: string;
  placeholder: string;
  initialValue: string;
  initialOrder?: number;
  initialAcademicYear?: string;
  initialMedium?: string;
  initialStream?: string;
  initialBadgeLabel?: string;
  initialDescription?: string;
  initialThumbnailUrl?: string;
  initialIntroVideoUrl?: string;
  initialIntroVideoTitle?: string;
  initialPrice?: number;
  initialOriginalPrice?: number;
  initialIsFreeAccess?: boolean;
  initialValidity?: string;
  initialBatchName?: string;
  classId?: string;
  courseId?: string;
  subjectId?: string;
  partId?: string | null;
  chapterId?: string;
} | null;

type TopicModalState = {
  mode: 'add' | 'edit';
  breadcrumb: string;
  classId: string;
  courseId?: string;
  subjectId: string;
  partId: string | null;
  chapterId: string;
  topic?: TFreeLibraryTopic;
} | null;

type ConfirmDeleteState = {
  kind: 'class' | 'course' | 'subject' | 'part' | 'chapter' | 'topic';
  label: string;
  classId: string;
  courseId?: string;
  subjectId?: string;
  partId?: string | null;
  chapterId?: string;
  topicId?: string;
} | null;

interface LibraryBuilderProps {
  library: TFreeLibraryClass[];
  loading: boolean;
  onRefresh: () => Promise<void>;
  mode?: 'free' | 'premium';
}

function getSubjectStats(subj: TFreeLibrarySubject) {
  const directChapters = subj.chapters || [];
  const partChaptersCount = subj.parts.reduce((acc, p) => acc + p.chapters.length, 0);
  const directTopics = directChapters.flatMap((ch) => ch.topics);
  const partTopics = subj.parts.flatMap((p) => p.chapters.flatMap((ch) => ch.topics));
  const allTopics = [...directTopics, ...partTopics];
  const freePreviewCount = allTopics.filter((t) => Boolean(t.isFreePreview)).length;
  return {
    partsCount: subj.parts.length,
    chaptersCount: directChapters.length + partChaptersCount,
    topicsCount: allTopics.length,
    freePreviewCount,
    lockedCount: allTopics.length - freePreviewCount,
  };
}

export function LibraryBuilder({
  library,
  loading,
  onRefresh,
  mode = 'free',
}: LibraryBuilderProps) {
  const { toast } = useToast();
  const isPremiumMode = mode === 'premium';

  const ops = useMemo(() => {
    if (isPremiumMode) {
      return {
        uploadCourseCover: uploadPremiumLibraryCourseCoverImage,
        createClass: createPremiumLibraryClass,
        renameClass: renamePremiumLibraryClass,
        deleteClass: deletePremiumLibraryClass,
        createCourse: createPremiumLibraryCourse,
        updateCourse: updatePremiumLibraryCourse,
        toggleCourseStatus: togglePremiumLibraryCourseStatus,
        toggleCourseAccess: togglePremiumLibraryCourseAccess,
        deleteCourse: deletePremiumLibraryCourse,
        createSubject: (
          classId: string,
          name: string,
          order?: number,
          meta?: Parameters<typeof createPremiumLibrarySubject>[3],
          courseId?: string | null
        ) => createPremiumLibrarySubject(classId, name, order, meta, courseId),
        renameSubject: (
          classId: string,
          subjectId: string,
          name: string,
          order?: number,
          meta?: Parameters<typeof updatePremiumLibrarySubject>[4],
          courseId?: string | null
        ) => updatePremiumLibrarySubject(classId, subjectId, name, order, meta, courseId),
        deleteSubject: deletePremiumLibrarySubject,
        createPart: createPremiumLibraryPart,
        renamePart: renamePremiumLibraryPart,
        deletePart: deletePremiumLibraryPart,
        createChapter: createPremiumLibraryChapter,
        renameChapter: renamePremiumLibraryChapter,
        toggleChapterStatus: togglePremiumLibraryChapterStatus,
        deleteChapter: deletePremiumLibraryChapter,
        upsertTopic: upsertPremiumLibraryTopic,
        toggleFreePreview: togglePremiumTopicFreePreview,
        deleteTopic: deletePremiumLibraryTopic,
        reorderNode: reorderPremiumLibraryNode,
      };
    }
    return {
      uploadCourseCover: uploadLibraryCourseCoverImage,
      createClass: createLibraryClass,
      renameClass: renameLibraryClass,
      deleteClass: deleteLibraryClass,
      createCourse: createLibraryCourse,
      updateCourse: updateLibraryCourse,
      toggleCourseStatus: toggleLibraryCourseStatus,
      toggleCourseAccess: null,
      deleteCourse: deleteLibraryCourse,
      createSubject: (
        classId: string,
        name: string,
        order?: number,
        _meta?: unknown,
        courseId?: string | null
      ) => createLibrarySubject(classId, name, order, courseId),
      renameSubject: (
        classId: string,
        subjectId: string,
        name: string,
        order?: number,
        _meta?: unknown,
        courseId?: string | null
      ) => renameLibrarySubject(classId, subjectId, name, order, courseId),
      deleteSubject: deleteLibrarySubject,
      createPart: createLibraryPart,
      renamePart: renameLibraryPart,
      deletePart: deleteLibraryPart,
      createChapter: createLibraryChapter,
      renameChapter: renameLibraryChapter,
      toggleChapterStatus: toggleLibraryChapterStatus,
      deleteChapter: deleteLibraryChapter,
      upsertTopic: upsertLibraryTopic,
      toggleFreePreview: null,
      deleteTopic: deleteLibraryTopic,
      reorderNode: reorderLibraryNode,
    };
  }, [isPremiumMode]);

  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [adminYearFilter, setAdminYearFilter] = useState<string>('ALL');
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
  const [expandedPartId, setExpandedPartId] = useState<string | null>(null);
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  const [nameModal, setNameModal] = useState<NameModalState>(null);
  const [nameInput, setNameInput] = useState('');
  const [orderInput, setOrderInput] = useState('1');
  const [academicYearInput, setAcademicYearInput] = useState(DEFAULT_ACADEMIC_YEAR);
  const [courseClassIdInput, setCourseClassIdInput] = useState('');
  const [courseStreamInput, setCourseStreamInput] = useState('');
  const [courseMediumInput, setCourseMediumInput] = useState('English');
  const [badgeLabelInput, setBadgeLabelInput] = useState('');
  const [courseDescriptionInput, setCourseDescriptionInput] = useState('');
  const [courseThumbnailInput, setCourseThumbnailInput] = useState('');
  const [courseIntroVideoUrlInput, setCourseIntroVideoUrlInput] = useState('');
  const [courseIntroVideoTitleInput, setCourseIntroVideoTitleInput] = useState('');
  const [uploadingCourseThumb, setUploadingCourseThumb] = useState(false);
  const [courseFreeAccessInput, setCourseFreeAccessInput] = useState(false);
  const [togglingCourseAccess, setTogglingCourseAccess] = useState(false);
  const [priceInput, setPriceInput] = useState('1999');
  const [originalPriceInput, setOriginalPriceInput] = useState('3999');
  const [validityInput, setValidityInput] = useState('1 Year Full Access');
  const [batchNameInput, setBatchNameInput] = useState('Academic Session 2026–27');
  const [savingName, setSavingName] = useState(false);

  const [topicModal, setTopicModal] = useState<TopicModalState>(null);
  const [topicName, setTopicName] = useState('');
  const [topicUrl, setTopicUrl] = useState('');
  const [topicMedium, setTopicMedium] = useState('Hindi / English');
  const [topicDesc, setTopicDesc] = useState('');
  const [topicIsFreePreview, setTopicIsFreePreview] = useState(false);
  const [fetchingYtTitle, setFetchingYtTitle] = useState(false);
  const [savingTopic, setSavingTopic] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState<ConfirmDeleteState>(null);

  const activeClass = useMemo(() => {
    if (library.length === 0) return null;
    return library.find((c) => c.id === selectedClassId) || library[0];
  }, [library, selectedClassId]);

  const classCourses: TFreeLibraryCourse[] = useMemo(() => {
    if (!activeClass) return [];
    return getClassCourseList(activeClass);
  }, [activeClass]);

  const availableAdminYears = useMemo(() => {
    if (classCourses.length === 0) return [];
    return Array.from(new Set(classCourses.map((c) => c.academicYear))).filter(Boolean);
  }, [classCourses]);

  const filteredClassCourses = useMemo(() => {
    if (adminYearFilter === 'ALL' || !availableAdminYears.includes(adminYearFilter)) {
      return classCourses;
    }
    return classCourses.filter((c) => c.academicYear === adminYearFilter);
  }, [classCourses, adminYearFilter, availableAdminYears]);

  const activeCourse: TFreeLibraryCourse | null = useMemo(() => {
    if (classCourses.length === 0) return null;
    const pool = filteredClassCourses.length > 0 ? filteredClassCourses : classCourses;
    return pool.find((c) => c.id === selectedCourseId) || pool[0] || null;
  }, [classCourses, filteredClassCourses, selectedCourseId]);

  const activeCourseId = activeCourse?.id;
  const displayedSubjects: TFreeLibrarySubject[] = useMemo(() => {
    if (!activeClass) return [];
    return activeCourse?.subjects || activeClass.subjects;
  }, [activeClass, activeCourse]);

  const activeClassIndex = useMemo(
    () => (activeClass ? library.findIndex((c) => c.id === activeClass.id) : -1),
    [library, activeClass]
  );

  // Sync active class tab without auto-opening any subject, part, or chapter
  useEffect(() => {
    if (activeClass && activeClass.id !== selectedClassId) {
      setSelectedClassId(activeClass.id);
      setSelectedCourseId('');
      setAdminYearFilter('ALL');
      setExpandedSubjectId(null);
      setExpandedPartId(null);
      setExpandedChapterId(null);
    }
  }, [activeClass, selectedClassId]);

  const handleSelectClass = (classId: string) => {
    setSelectedClassId(classId);
    setSelectedCourseId('');
    setAdminYearFilter('ALL');
    setExpandedSubjectId(null);
    setExpandedPartId(null);
    setExpandedChapterId(null);
  };

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
    setExpandedSubjectId(null);
    setExpandedPartId(null);
    setExpandedChapterId(null);
  };

  const handleToggleSubject = (subjectId: string) => {
    setExpandedSubjectId((prev) => (prev === subjectId ? null : subjectId));
    setExpandedPartId(null);
    setExpandedChapterId(null);
  };

  const handleTogglePart = (partId: string) => {
    setExpandedPartId((prev) => (prev === partId ? null : partId));
    setExpandedChapterId(null);
  };

  const handleToggleChapter = (chapterId: string) => {
    setExpandedChapterId((prev) => (prev === chapterId ? null : chapterId));
  };

  const ytPreview = useMemo(() => {
    if (!topicUrl || topicUrl.trim().length < 6) return null;
    return parseYouTubeUrl(topicUrl.trim());
  }, [topicUrl]);

  const courseIntroYtPreview = useMemo(() => {
    if (!courseIntroVideoUrlInput || courseIntroVideoUrlInput.trim().length < 6) return null;
    return parseYouTubeUrl(courseIntroVideoUrlInput.trim());
  }, [courseIntroVideoUrlInput]);

  const openNameModal = (cfg: NonNullable<NameModalState>) => {
    setNameInput(cfg.initialValue);
    setOrderInput(cfg.initialOrder !== undefined ? String(cfg.initialOrder) : '1');
    setCourseClassIdInput(cfg.classId || activeClass?.id || '');
    setCourseStreamInput(cfg.initialStream || '');
    setAcademicYearInput(cfg.initialAcademicYear || DEFAULT_ACADEMIC_YEAR);
    setCourseMediumInput(normalizeCourseMedium(cfg.initialMedium));
    setBadgeLabelInput(cfg.initialBadgeLabel || '');
    setCourseDescriptionInput(cfg.initialDescription || '');
    setCourseThumbnailInput(cfg.initialThumbnailUrl || '');
    setCourseIntroVideoUrlInput(cfg.initialIntroVideoUrl || '');
    setCourseIntroVideoTitleInput(cfg.initialIntroVideoTitle || '');
    const defaultPrice = cfg.kind === 'course' && isPremiumMode ? '1999' : '0';
    const defaultOrig = cfg.kind === 'course' && isPremiumMode ? '3999' : '0';
    const defaultValidity = cfg.kind === 'course' && isPremiumMode ? '1 Year Full Access' : '';
    setPriceInput(cfg.initialPrice !== undefined ? String(cfg.initialPrice) : defaultPrice);
    setOriginalPriceInput(
      cfg.initialOriginalPrice !== undefined ? String(cfg.initialOriginalPrice) : defaultOrig
    );
    setCourseFreeAccessInput(Boolean(cfg.initialIsFreeAccess));
    setValidityInput(cfg.initialValidity || defaultValidity);
    setBatchNameInput(cfg.initialBatchName || 'Academic Session 2026–27');
    setNameModal(cfg);
  };

  const openEditCourseModal = (clsId: string, course: TFreeLibraryCourse, title?: string) => {
    openNameModal({
      kind: 'course',
      mode: 'rename',
      title: title || 'Edit Course Details & Card Info',
      placeholder: 'Enter course name',
      initialValue: course.name,
      initialAcademicYear: course.academicYear,
      initialMedium: normalizeCourseMedium(course.medium),
      initialStream: course.stream || '',
      initialBadgeLabel: course.badgeLabel || '',
      initialDescription: course.description || '',
      initialThumbnailUrl: course.thumbnailUrl || '',
      initialIntroVideoUrl: course.introVideoUrl || '',
      initialIntroVideoTitle: course.introVideoTitle || '',
      initialValidity: course.validity || '',
      initialPrice: course.price ?? 0,
      initialOriginalPrice: course.originalPrice ?? 0,
      initialIsFreeAccess: Boolean(course.isFreeAccess),
      initialOrder: course.order,
      classId: clsId,
      courseId: course.id,
    });
  };

  const openCreateCourseModal = (clsId: string, nextOrder = 1) => {
    openNameModal({
      kind: 'course',
      mode: 'add',
      title: 'Create New Course',
      placeholder: 'Enter course name',
      initialValue: '',
      initialAcademicYear:
        adminYearFilter !== 'ALL' ? adminYearFilter : DEFAULT_ACADEMIC_YEAR,
      initialMedium: 'English',
      initialStream: '',
      initialBadgeLabel: '',
      initialDescription: '',
      initialThumbnailUrl: '',
      initialIntroVideoUrl: '',
      initialIntroVideoTitle: '',
      initialValidity: isPremiumMode ? '1 Year Full Access' : '',
      initialPrice: isPremiumMode ? 1999 : 0,
      initialOriginalPrice: isPremiumMode ? 3999 : 0,
      initialIsFreeAccess: false,
      initialOrder: nextOrder,
      classId: clsId,
    });
  };

  const handleCourseIntroUrlChange = async (val: string) => {
    setCourseIntroVideoUrlInput(val);
    const parsed = parseYouTubeUrl(val);
    if (parsed.isValid && !courseIntroVideoTitleInput.trim()) {
      const res = await lookupYouTubeTitle(val);
      if (res.success && res.title) {
        setCourseIntroVideoTitleInput((prev) => (prev.trim() ? prev : res.title!));
      }
    }
  };

  const handleCourseCoverUpload = async (file?: File | null) => {
    if (!file) return;
    setUploadingCourseThumb(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await ops.uploadCourseCover(fd);
      if (res.success && (res.previewUrl || res.url)) {
        setCourseThumbnailInput(res.previewUrl || res.url || '');
        toast({ title: 'Uploaded', description: 'Course cover image ready.' });
      } else {
        toast({
          variant: 'destructive',
          title: 'Upload Failed',
          description: res.message || 'Could not upload cover image.',
        });
      }
    } finally {
      setUploadingCourseThumb(false);
    }
  };

  const openTopicModal = (cfg: NonNullable<TopicModalState>) => {
    setTopicModal(cfg);
    setTopicName(cfg.topic?.name || '');
    setTopicUrl(cfg.topic?.youtubeUrl || '');
    setTopicMedium(cfg.topic?.medium || 'Hindi / English');
    setTopicDesc(cfg.topic?.description || '');
    setTopicIsFreePreview(Boolean(cfg.topic?.isFreePreview));
  };

  const handleTopicUrlChange = async (val: string) => {
    setTopicUrl(val);
    const parsed = parseYouTubeUrl(val);
    if (parsed.isValid && !topicName.trim()) {
      setFetchingYtTitle(true);
      const res = await lookupYouTubeTitle(val);
      if (res.success && res.title) {
        setTopicName((prev) => (prev.trim() ? prev : res.title!));
      }
      setFetchingYtTitle(false);
    }
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameModal) return;
    setSavingName(true);
    let res: { success: boolean; message: string; id?: string } = {
      success: false,
      message: 'Invalid action',
    };
    const scopedCourseId = nameModal.courseId ?? activeCourseId;

    if (nameModal.kind === 'class') {
      res =
        nameModal.mode === 'add'
          ? await ops.createClass(nameInput)
          : await ops.renameClass(nameModal.classId!, nameInput);
      if (res.success && res.id) handleSelectClass(res.id);
    } else if (nameModal.kind === 'course' && nameModal.classId) {
      const targetClassId = courseClassIdInput || nameModal.classId;
      const parsedOrder = Number(orderInput);
      const validOrder =
        orderInput.trim() !== '' && Number.isFinite(parsedOrder) ? parsedOrder : undefined;
      const parsedPrice = Math.max(0, Number(priceInput) || 0);
      const parsedOriginalPrice = Math.max(0, Number(originalPriceInput) || 0);
      res =
        nameModal.mode === 'add'
          ? await ops.createCourse(targetClassId, {
              name: nameInput,
              academicYear: academicYearInput,
              medium: courseMediumInput,
              stream: courseStreamInput,
              badgeLabel: badgeLabelInput,
              description: courseDescriptionInput,
              thumbnailUrl: courseThumbnailInput,
              introVideoUrl: courseIntroVideoUrlInput,
              introVideoTitle: courseIntroVideoTitleInput,
              validity: validityInput,
              price: parsedPrice,
              originalPrice: parsedOriginalPrice,
              ...(isPremiumMode ? { isFreeAccess: courseFreeAccessInput } : {}),
              order: validOrder,
            })
          : await ops.updateCourse(nameModal.classId, nameModal.courseId!, {
              name: nameInput,
              academicYear: academicYearInput,
              medium: courseMediumInput,
              stream: courseStreamInput,
              badgeLabel: badgeLabelInput,
              description: courseDescriptionInput,
              thumbnailUrl: courseThumbnailInput,
              introVideoUrl: courseIntroVideoUrlInput,
              introVideoTitle: courseIntroVideoTitleInput,
              validity: validityInput,
              price: parsedPrice,
              originalPrice: parsedOriginalPrice,
              ...(isPremiumMode ? { isFreeAccess: courseFreeAccessInput } : {}),
              order: validOrder,
              targetClassId: targetClassId !== nameModal.classId ? targetClassId : undefined,
            });
      if (res.success) {
        if (targetClassId !== selectedClassId) {
          setSelectedClassId(targetClassId);
        }
        setAdminYearFilter('ALL');
        if (res.id) handleSelectCourse(res.id);
      }
    } else if (nameModal.kind === 'subject' && nameModal.classId) {
      const parsedOrder = Number(orderInput);
      const validOrder =
        orderInput.trim() !== '' && Number.isFinite(parsedOrder) ? parsedOrder : undefined;
      const premiumMeta = isPremiumMode
        ? {
            price: Math.max(0, Number(priceInput) || 0),
            originalPrice: Math.max(0, Number(originalPriceInput) || 0),
            validity: validityInput,
            batchName: batchNameInput,
          }
        : undefined;
      res =
        nameModal.mode === 'add'
          ? await ops.createSubject(
              nameModal.classId,
              nameInput,
              validOrder,
              premiumMeta,
              scopedCourseId
            )
          : await ops.renameSubject(
              nameModal.classId,
              nameModal.subjectId!,
              nameInput,
              validOrder,
              premiumMeta,
              scopedCourseId
            );
      if (res.success && res.id) {
        setExpandedSubjectId(res.id);
        setExpandedPartId(null);
        setExpandedChapterId(null);
      }
    } else if (nameModal.kind === 'part' && nameModal.classId && nameModal.subjectId) {
      res =
        nameModal.mode === 'add'
          ? await ops.createPart(nameModal.classId, nameModal.subjectId, nameInput, scopedCourseId)
          : await ops.renamePart(
              nameModal.classId,
              nameModal.subjectId,
              nameModal.partId!,
              nameInput,
              scopedCourseId
            );
      if (res.success) {
        setExpandedSubjectId(nameModal.subjectId);
        if (res.id) setExpandedPartId(res.id);
        setExpandedChapterId(null);
      }
    } else if (nameModal.kind === 'chapter' && nameModal.classId && nameModal.subjectId) {
      const targetPartId = nameModal.partId ?? null;
      res =
        nameModal.mode === 'add'
          ? await ops.createChapter(
              nameModal.classId,
              nameModal.subjectId,
              targetPartId,
              nameInput,
              scopedCourseId
            )
          : await ops.renameChapter(
              nameModal.classId,
              nameModal.subjectId,
              targetPartId,
              nameModal.chapterId!,
              nameInput,
              scopedCourseId
            );
      if (res.success) {
        setExpandedSubjectId(nameModal.subjectId);
        setExpandedPartId(targetPartId);
        if (res.id) setExpandedChapterId(res.id);
      }
    }

    setSavingName(false);
    if (res.success) {
      toast({ title: 'Saved', description: res.message });
      setNameModal(null);
      await onRefresh();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: res.message });
    }
  };

  const handleSaveTopic = async (addAnother = false) => {
    if (!topicModal) return;
    setSavingTopic(true);
    const res = await ops.upsertTopic(
      {
        classId: topicModal.classId,
        courseId: topicModal.courseId ?? activeCourseId,
        subjectId: topicModal.subjectId,
        partId: topicModal.partId,
        chapterId: topicModal.chapterId,
        topicId: topicModal.topic?.id,
      },
      {
        name: topicName,
        youtubeUrl: topicUrl,
        medium: topicMedium,
        description: topicDesc,
        ...(isPremiumMode ? { isFreePreview: topicIsFreePreview } : {}),
      }
    );
    setSavingTopic(false);

    if (res.success) {
      toast({ title: 'Saved', description: 'Topic saved to chapter.' });
      setExpandedSubjectId(topicModal.subjectId);
      setExpandedPartId(topicModal.partId);
      setExpandedChapterId(topicModal.chapterId);
      await onRefresh();
      if (addAnother) {
        setTopicName('');
        setTopicUrl('');
        setTopicDesc('');
        setTopicIsFreePreview(false);
      } else {
        setTopicModal(null);
      }
    } else {
      toast({ variant: 'destructive', title: 'Invalid Input', description: res.message });
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    let res = { success: false, message: 'Failed' };
    const scopedCourseId = confirmDelete.courseId ?? activeCourseId;

    if (confirmDelete.kind === 'class') {
      res = await ops.deleteClass(confirmDelete.classId);
    } else if (confirmDelete.kind === 'course' && confirmDelete.courseId) {
      res = await ops.deleteCourse(confirmDelete.classId, confirmDelete.courseId);
      if (res.success) handleSelectCourse('');
    } else if (confirmDelete.kind === 'subject' && confirmDelete.subjectId) {
      res = await ops.deleteSubject(confirmDelete.classId, confirmDelete.subjectId, scopedCourseId);
    } else if (confirmDelete.kind === 'part' && confirmDelete.subjectId && confirmDelete.partId) {
      res = await ops.deletePart(
        confirmDelete.classId,
        confirmDelete.subjectId,
        confirmDelete.partId,
        scopedCourseId
      );
    } else if (confirmDelete.kind === 'chapter' && confirmDelete.subjectId && confirmDelete.chapterId) {
      res = await ops.deleteChapter(
        confirmDelete.classId,
        confirmDelete.subjectId,
        confirmDelete.partId ?? null,
        confirmDelete.chapterId,
        scopedCourseId
      );
    } else if (
      confirmDelete.kind === 'topic' &&
      confirmDelete.subjectId &&
      confirmDelete.chapterId &&
      confirmDelete.topicId
    ) {
      res = await ops.deleteTopic(
        confirmDelete.classId,
        confirmDelete.subjectId,
        confirmDelete.partId ?? null,
        confirmDelete.chapterId,
        confirmDelete.topicId,
        scopedCourseId
      );
    }

    setConfirmDelete(null);
    if (res.success) {
      toast({ title: 'Deleted', description: res.message });
      await onRefresh();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: res.message });
    }
  };

  const handleReorder = async (
    kind: 'class' | 'course' | 'subject' | 'part' | 'chapter' | 'topic',
    path: { classId: string; courseId?: string; subjectId?: string; partId?: string | null; chapterId?: string },
    itemId: string,
    direction: 'up' | 'down'
  ) => {
    const res = await ops.reorderNode(
      kind,
      { ...path, courseId: path.courseId ?? activeCourseId },
      itemId,
      direction
    );
    if (res.success) {
      await onRefresh();
    } else {
      toast({ variant: 'destructive', title: 'Cannot reorder', description: res.message });
    }
  };

  const renderChapterCard = (
    cls: TFreeLibraryClass,
    subj: TFreeLibrarySubject,
    part: { id: string; name: string } | null,
    chapter: TFreeLibraryChapter,
    chIdx: number,
    siblingsCount: number
  ) => {
    const isChapOpen = expandedChapterId === chapter.id;
    const isHidden = chapter.status === 'hide';
    const partId = part?.id ?? null;
    const breadcrumb = part
      ? `${cls.name} › ${activeCourse ? `${activeCourse.name} › ` : ''}${subj.name} › ${part.name} › ${chapter.name}`
      : `${cls.name} › ${activeCourse ? `${activeCourse.name} › ` : ''}${subj.name} › ${chapter.name}`;

    return (
      <div
        key={chapter.id}
        data-admin-chapter={chapter.name}
        className="border border-slate-200/80 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900"
      >
        <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => handleToggleChapter(chapter.id)}
            className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
          >
            {isChapOpen ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            )}
            <span className="text-[13px] font-bold text-[#0B1F4B] dark:text-white truncate">
              {chapter.name}
            </span>
            <Badge variant="secondary" className="text-[10px] font-bold">
              {chapter.topics.length} {chapter.topics.length === 1 ? 'Topic' : 'Topics'}
            </Badge>
            {isHidden && (
              <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300">
                Hidden
              </Badge>
            )}
          </button>

          <div className="flex items-center gap-1 flex-wrap">
            <Button
              size="sm"
              onClick={() =>
                openTopicModal({
                  mode: 'add',
                  breadcrumb,
                  classId: cls.id,
                  courseId: activeCourseId,
                  subjectId: subj.id,
                  partId,
                  chapterId: chapter.id,
                })
              }
              className="h-7 px-2.5 text-[11px] font-bold bg-[#155EEF] hover:bg-[#1049C4] text-white"
            >
              <Plus className="w-3 h-3 mr-1" /> Topic / YouTube Link
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              title={isHidden ? 'Show on website' : 'Hide from website'}
              onClick={async () => {
                const r = await ops.toggleChapterStatus(
                  cls.id,
                  subj.id,
                  partId,
                  chapter.id,
                  activeCourseId
                );
                if (r.success) await onRefresh();
              }}
            >
              {isHidden ? (
                <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              ) : (
                <Eye className="w-3.5 h-3.5 text-emerald-600" />
              )}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              disabled={chIdx === 0}
              onClick={() =>
                handleReorder('chapter', { classId: cls.id, subjectId: subj.id, partId }, chapter.id, 'up')
              }
              title="Move Up"
            >
              <ArrowUp className="w-3 h-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              disabled={chIdx === siblingsCount - 1}
              onClick={() =>
                handleReorder('chapter', { classId: cls.id, subjectId: subj.id, partId }, chapter.id, 'down')
              }
              title="Move Down"
            >
              <ArrowDown className="w-3 h-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() =>
                openNameModal({
                  kind: 'chapter',
                  mode: 'rename',
                  title: 'Rename Chapter',
                  placeholder: 'Chapter name',
                  initialValue: chapter.name,
                  classId: cls.id,
                  courseId: activeCourseId,
                  subjectId: subj.id,
                  partId,
                  chapterId: chapter.id,
                })
              }
              title="Rename Chapter"
            >
              <Edit className="w-3 h-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-destructive"
              onClick={() =>
                setConfirmDelete({
                  kind: 'chapter',
                  label: chapter.name,
                  classId: cls.id,
                  courseId: activeCourseId,
                  subjectId: subj.id,
                  partId,
                  chapterId: chapter.id,
                })
              }
              title="Delete Chapter"
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {isChapOpen && (
          <div className="bg-slate-50/50 dark:bg-slate-950/30 border-t border-slate-100 dark:border-slate-800 p-2.5 space-y-2">
            {chapter.topics.length === 0 ? (
              <p className="text-[11.5px] text-center py-3 text-muted-foreground">
                No topics added yet. Click <strong>+ Topic / YouTube Link</strong> to paste a YouTube URL.
              </p>
            ) : (
              chapter.topics.map((topic, tIdx) => (
                <div
                  key={topic.id}
                  data-admin-topic={topic.name}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-20 aspect-video rounded-md overflow-hidden bg-slate-900 shrink-0 border border-slate-200">
                      {topic.thumbnailUrl ? (
                        <Image
                          src={topic.thumbnailUrl}
                          alt={topic.name}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-4 h-4 text-white/70" />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[11px] font-bold text-[#155EEF] tabular-nums">
                          {tIdx + 1}.
                        </span>
                        <span className="text-[12.5px] font-bold text-[#0B1F4B] dark:text-white truncate">
                          {topic.name}
                        </span>
                        <Badge variant="outline" className="text-[9.5px] uppercase px-1.5 py-0">
                          {topic.youtubeType === 'playlist' ? (
                            <span className="inline-flex items-center gap-0.5">
                              <ListVideo className="w-2.5 h-2.5" /> Playlist
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-0.5">
                              <Video className="w-2.5 h-2.5" /> Video
                            </span>
                          )}
                        </Badge>
                        {isPremiumMode && (
                          <button
                            type="button"
                            data-admin-toggle-preview="true"
                            onClick={async () => {
                              if (!ops.toggleFreePreview) return;
                              const r = await ops.toggleFreePreview(
                                cls.id,
                                subj.id,
                                partId,
                                chapter.id,
                                topic.id,
                                activeCourseId
                              );
                              if (r.success) {
                                toast({
                                  title: topic.isFreePreview ? 'Locked for Buyers' : 'Marked as Free Sample',
                                  description: topic.isFreePreview
                                    ? `${topic.name} now requires course purchase.`
                                    : `${topic.name} is now unlocked as a free demo video.`,
                                });
                                await onRefresh();
                              }
                            }}
                            title="Click to switch between Free Sample Demo and Paid Locked video"
                            className={cn(
                              'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border transition-colors cursor-pointer',
                              topic.isFreePreview
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50/90 text-amber-700 border-amber-200 hover:bg-amber-100'
                            )}
                          >
                            {topic.isFreePreview ? (
                              <>
                                <Unlock className="w-2.5 h-2.5" /> Free Sample
                              </>
                            ) : (
                              <>
                                <Lock className="w-2.5 h-2.5" /> Locked
                              </>
                            )}
                          </button>
                        )}
                      </div>
                      <a
                        href={topic.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-slate-500 hover:text-[#155EEF] truncate flex items-center gap-1 max-w-md"
                      >
                        <span className="truncate">{topic.youtubeUrl}</span>
                        <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 justify-end shrink-0">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      disabled={tIdx === 0}
                      onClick={() =>
                        handleReorder(
                          'topic',
                          { classId: cls.id, subjectId: subj.id, partId, chapterId: chapter.id },
                          topic.id,
                          'up'
                        )
                      }
                    >
                      <ArrowUp className="w-3 h-3" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7"
                      disabled={tIdx === chapter.topics.length - 1}
                      onClick={() =>
                        handleReorder(
                          'topic',
                          { classId: cls.id, subjectId: subj.id, partId, chapterId: chapter.id },
                          topic.id,
                          'down'
                        )
                      }
                    >
                      <ArrowDown className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 px-2 text-[11px] font-bold"
                      onClick={() =>
                        openTopicModal({
                          mode: 'edit',
                          breadcrumb,
                          classId: cls.id,
                          courseId: activeCourseId,
                          subjectId: subj.id,
                          partId,
                          chapterId: chapter.id,
                          topic,
                        })
                      }
                    >
                      <Edit className="w-3 h-3 mr-1" /> Edit Link
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-7 w-7 text-destructive"
                      onClick={() =>
                        setConfirmDelete({
                          kind: 'topic',
                          label: topic.name,
                          classId: cls.id,
                          courseId: activeCourseId,
                          subjectId: subj.id,
                          partId,
                          chapterId: chapter.id,
                          topicId: topic.id,
                        })
                      }
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Class Tabs Switcher Bar + Add Class */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        {loading ? (
          <div className="h-9 w-56 rounded-lg bg-slate-100 dark:bg-slate-800 animate-pulse" />
        ) : library.length > 0 ? (
          <div
            role="tablist"
            aria-label="Classes"
            className="flex flex-wrap items-center gap-1.5"
          >
            {library.map((cls) => {
              const isSelected = activeClass?.id === cls.id;
              return (
                <button
                  key={cls.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  data-admin-class-tab={cls.name}
                  onClick={() => handleSelectClass(cls.id)}
                  className={cn(
                    'h-9 px-3.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5 border',
                    isSelected
                      ? 'bg-[#155EEF] text-white border-[#155EEF] shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-[#0B1F4B] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                  )}
                >
                  <span>{cls.name}</span>
                  <span
                    className={cn(
                      'text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums',
                      isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    )}
                  >
                    {getClassCourseList(cls).length}
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <span className="text-xs font-semibold text-muted-foreground px-1">
            No classes created yet
          </span>
        )}

        <Button
          type="button"
          size="sm"
          onClick={() =>
            openNameModal({
              kind: 'class',
              mode: 'add',
              title: 'Create New Class',
              placeholder: 'e.g. Class 9',
              initialValue: '',
            })
          }
          className="h-9 text-xs font-bold bg-[#155EEF] hover:bg-[#1049C4] text-white shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Add Class
        </Button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-24 rounded-xl bg-slate-100 dark:bg-slate-900 animate-pulse" />
          ))}
        </div>
      ) : !activeClass ? (
        <Card className="border-dashed">
          <CardContent className="py-12 text-center space-y-3">
            <Layers className="w-10 h-10 mx-auto text-slate-300" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                No classes created yet
              </h3>
              <p className="text-xs text-muted-foreground mt-1 max-w-md mx-auto">
                Click &ldquo;Add Class&rdquo; to create your first class. Only classes you create here will show on the{' '}
                {isPremiumMode ? 'Premium Courses' : 'Free Courses'} page.
              </p>
            </div>
            <Button
              size="sm"
              onClick={() =>
                openNameModal({
                  kind: 'class',
                  mode: 'add',
                  title: 'Create New Class',
                  placeholder: 'e.g. Class 9',
                  initialValue: 'Class 9',
                })
              }
              className="bg-[#155EEF] text-white text-xs font-bold h-9"
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" /> Create First Class
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div
          data-admin-class={activeClass.name}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-2xs"
        >
          {/* Active Class Workspace Header */}
          <div className="px-4 py-3 bg-slate-50/90 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <h2 className="text-base font-extrabold text-[#0B1F4B] dark:text-white truncate">
                {activeClass.name}
              </h2>
              <Badge variant="secondary" className="text-[11px] font-bold">
                {classCourses.length} {classCourses.length === 1 ? 'Course' : 'Courses'}
              </Badge>
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <Button
                size="sm"
                data-admin-add-course="true"
                onClick={() =>
                  openCreateCourseModal(
                    activeClass.id,
                    classCourses.reduce(
                      (max, c) => Math.max(max, typeof c.order === 'number' ? c.order : 0),
                      0
                    ) + 1
                  )
                }
                className="h-8 px-3 text-xs font-bold bg-[#155EEF] hover:bg-[#1049C4] text-white mr-1"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Launch Course
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                disabled={activeClassIndex <= 0}
                onClick={() => handleReorder('class', { classId: activeClass.id }, activeClass.id, 'up')}
                title="Move Class Left"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                disabled={activeClassIndex === library.length - 1}
                onClick={() => handleReorder('class', { classId: activeClass.id }, activeClass.id, 'down')}
                title="Move Class Right"
              >
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8"
                onClick={() =>
                  openNameModal({
                    kind: 'class',
                    mode: 'rename',
                    title: 'Rename Class',
                    placeholder: 'Class name',
                    initialValue: activeClass.name,
                    classId: activeClass.id,
                  })
                }
                title="Rename Class"
              >
                <Edit className="w-3.5 h-3.5" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive hover:text-destructive"
                onClick={() =>
                  setConfirmDelete({
                    kind: 'class',
                    label: activeClass.name,
                    classId: activeClass.id,
                  })
                }
                title="Delete Class"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Courses & Academic Year Strip (Multi-Batch Organizer) */}
          {activeCourse && (
            <div
              data-admin-courses-panel="true"
              className="px-4 py-3 bg-blue-50/25 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800 space-y-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#64748B]">
                    <Calendar className="w-3.5 h-3.5 text-[#155EEF]" />
                    <span>Courses &amp; Sessions</span>
                  </span>
                  {availableAdminYears.length > 1 && (
                    <div className="flex items-center gap-1 ml-1">
                      {(['ALL', ...availableAdminYears] as string[]).map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={() => setAdminYearFilter(yr)}
                          className={cn(
                            'h-6 px-2 rounded-md text-[10.5px] font-bold border transition-colors cursor-pointer',
                            adminYearFilter === yr
                              ? 'bg-[#0B1F4B] text-white border-[#0B1F4B]'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'
                          )}
                        >
                          {yr === 'ALL' ? 'All Years' : yr}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <Button
                  size="sm"
                  data-admin-add-subject="true"
                  onClick={() =>
                    openNameModal({
                      kind: 'subject',
                      mode: 'add',
                      title: `Add Subject to ${activeCourse.name}`,
                      placeholder: 'e.g. Mathematics',
                      initialValue: '',
                      initialOrder:
                        displayedSubjects.reduce(
                          (max, s) => Math.max(max, typeof s.order === 'number' ? s.order : 0),
                          0
                        ) + 1,
                      classId: activeClass.id,
                      courseId: activeCourse.id,
                    })
                  }
                  className="h-7.5 px-2.5 text-[11px] font-bold bg-[#0B1F4B] hover:bg-[#143072] text-white"
                >
                  <Plus className="w-3 h-3 mr-1" /> Add Subject to {activeCourse.name}
                </Button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {filteredClassCourses.map((course) => {
                  const isActiveCourseTab = course.id === activeCourse.id;
                  const isHiddenCourse = course.status === 'hide';
                  return (
                    <button
                      key={course.id}
                      type="button"
                      data-admin-course-tab={course.name}
                      onClick={() => handleSelectCourse(course.id)}
                      className={cn(
                        'h-8 px-3 rounded-lg border text-xs font-bold transition-colors cursor-pointer inline-flex items-center gap-2',
                        isActiveCourseTab
                          ? 'bg-[#0B1F4B] text-white border-[#0B1F4B] shadow-2xs'
                          : 'bg-white dark:bg-slate-800 text-[#0B1F4B] dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-blue-300'
                      )}
                    >
                      <span>{course.name}</span>
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded font-bold tabular-nums',
                          isActiveCourseTab
                            ? 'bg-white/15 text-blue-100'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        )}
                      >
                        {course.academicYear}
                      </span>
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded font-semibold',
                          isActiveCourseTab
                            ? 'bg-emerald-400/20 text-emerald-100'
                            : 'bg-emerald-50 text-emerald-700'
                        )}
                      >
                        {normalizeCourseMedium(course.medium)}
                      </span>
                      {course.stream && (
                        <span
                          className={cn(
                            'text-[9.5px] uppercase tracking-wide px-1.5 py-0.5 rounded font-bold',
                            isActiveCourseTab
                              ? 'bg-sky-400/20 text-sky-100'
                              : 'bg-indigo-50 text-indigo-700'
                          )}
                        >
                          {course.stream}
                        </span>
                      )}
                      {course.badgeLabel && (
                        <span
                          className={cn(
                            'text-[9.5px] uppercase tracking-wide px-1.5 py-0.5 rounded font-bold',
                            isActiveCourseTab
                              ? 'bg-amber-400/20 text-amber-200'
                              : 'bg-blue-50 text-[#155EEF]'
                          )}
                        >
                          {course.badgeLabel}
                        </span>
                      )}
                      {isPremiumMode && (
                        <span
                          className={cn(
                            'text-[10px] px-1.5 py-0.5 rounded font-bold tabular-nums inline-flex items-center gap-1',
                            course.isFreeAccess
                              ? isActiveCourseTab
                                ? 'bg-emerald-400/25 text-emerald-100'
                                : 'bg-emerald-50 text-emerald-700'
                              : isActiveCourseTab
                                ? 'bg-amber-400/20 text-amber-200'
                                : 'bg-amber-50 text-amber-800'
                          )}
                        >
                          {course.isFreeAccess ? (
                            <>
                              <Unlock className="w-2.5 h-2.5 shrink-0" />
                              <span>Unlocked</span>
                            </>
                          ) : (course.price ?? 0) > 0 ? (
                            `₹${Number(course.price).toLocaleString('en-IN')}`
                          ) : (
                            'Free'
                          )}
                        </span>
                      )}
                      <span
                        className={cn(
                          'text-[10px] px-1.5 py-0.5 rounded-full font-bold tabular-nums',
                          isActiveCourseTab
                            ? 'bg-white/20 text-white'
                            : 'bg-slate-100 dark:bg-slate-700 text-slate-500'
                        )}
                      >
                        {course.subjects.length}
                      </span>
                      {isHiddenCourse && <EyeOff className="w-3 h-3 opacity-75" />}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11.5px] text-slate-600 dark:text-slate-400">
                <div className="flex items-center gap-2 min-w-0 flex-wrap">
                  <span className="font-bold text-[#0B1F4B] dark:text-white truncate">
                    Editing: {activeCourse.name}
                  </span>
                  {isPremiumMode && (
                    <>
                      <span className="text-slate-400">·</span>
                      <span className="font-bold text-amber-700 dark:text-amber-300 tabular-nums">
                        {activeCourse.isFreeAccess
                          ? 'Unlocked Free'
                          : (activeCourse.price ?? 0) > 0
                            ? `₹${Number(activeCourse.price).toLocaleString('en-IN')}`
                            : 'Free'}
                      </span>
                    </>
                  )}
                  {activeCourse.stream && (
                    <>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-[#155EEF]">{activeCourse.stream}</span>
                    </>
                  )}
                  <span className="text-slate-400">·</span>
                  <span className="font-semibold text-slate-500">{activeCourse.academicYear}</span>
                  <span className="text-slate-400">·</span>
                  <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                    {normalizeCourseMedium(activeCourse.medium)}
                  </span>
                  {isPremiumMode && (
                    <Badge
                      variant="outline"
                      className={cn(
                        'text-[10px] font-bold',
                        activeCourse.isFreeAccess
                          ? 'text-emerald-700 border-emerald-200 bg-emerald-50/80'
                          : 'text-amber-700 border-amber-200 bg-amber-50/70'
                      )}
                    >
                      {activeCourse.isFreeAccess ? 'Free Unlocked' : 'Locked (Paid)'}
                    </Badge>
                  )}
                  {activeCourse.thumbnailUrl && (
                    <Badge variant="outline" className="text-[10px] text-blue-700 border-blue-200 bg-blue-50/70">
                      Cover Set
                    </Badge>
                  )}
                  {activeCourse.introVideoUrl && (
                    <Badge variant="outline" className="text-[10px] text-emerald-700 border-emerald-200 bg-emerald-50/70">
                      Intro Video
                    </Badge>
                  )}
                  {activeCourse.status === 'hide' && (
                    <Badge variant="outline" className="text-[10px] text-amber-600 border-amber-300">
                      Hidden on Website
                    </Badge>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  {isPremiumMode && ops.toggleCourseAccess && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={togglingCourseAccess}
                      data-admin-course-access-toggle="true"
                      className={cn(
                        'h-7 px-2.5 text-[10.5px] font-bold mr-1 transition-colors',
                        activeCourse.isFreeAccess
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          : 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                      )}
                      title={
                        activeCourse.isFreeAccess
                          ? 'Batch is UNLOCKED (Students watch all videos free without buying). Click to LOCK.'
                          : 'Batch is LOCKED (Purchase required). Click to UNLOCK for free student access.'
                      }
                      onClick={async () => {
                        if (!ops.toggleCourseAccess) return;
                        setTogglingCourseAccess(true);
                        const wasUnlocked = Boolean(activeCourse.isFreeAccess);
                        const r = await ops.toggleCourseAccess(activeClass.id, activeCourse.id);
                        setTogglingCourseAccess(false);
                        if (r.success) {
                          await onRefresh();
                          toast({
                            title: wasUnlocked
                              ? 'Batch Locked (Paid Access)'
                              : 'Batch Unlocked (Free Access)',
                            description: wasUnlocked
                              ? `${activeCourse.name} now requires course purchase to watch videos.`
                              : `${activeCourse.name} is now unlocked — students can watch all videos free without buying.`,
                          });
                        } else {
                          toast({ variant: 'destructive', title: 'Error', description: r.message });
                        }
                      }}
                    >
                      {togglingCourseAccess ? (
                        <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                      ) : activeCourse.isFreeAccess ? (
                        <Unlock className="w-3 h-3 mr-1" />
                      ) : (
                        <Lock className="w-3 h-3 mr-1" />
                      )}
                      <span>{activeCourse.isFreeAccess ? 'Unlocked (Free)' : 'Locked (Paid)'}</span>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 px-2 text-[10.5px] font-bold mr-1"
                    onClick={() =>
                      openEditCourseModal(
                        activeClass.id,
                        activeCourse,
                        'Edit Course Details, Cover Photo & Description'
                      )
                    }
                    title="Upload or change course cover image"
                  >
                    <ImageIcon className="w-3 h-3 mr-1 text-[#155EEF]" />
                    {activeCourse.thumbnailUrl ? 'Change Photo' : 'Add Photo'}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    title={activeCourse.status === 'hide' ? 'Show course on website' : 'Hide course from website'}
                    onClick={async () => {
                      const r = await ops.toggleCourseStatus(activeClass.id, activeCourse.id);
                      if (r.success) await onRefresh();
                    }}
                  >
                    {activeCourse.status === 'hide' ? (
                      <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                    ) : (
                      <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    )}
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    disabled={classCourses.findIndex((c) => c.id === activeCourse.id) <= 0}
                    onClick={() => handleReorder('course', { classId: activeClass.id }, activeCourse.id, 'up')}
                    title="Move Course Left"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    disabled={
                      classCourses.findIndex((c) => c.id === activeCourse.id) >=
                      classCourses.length - 1
                    }
                    onClick={() => handleReorder('course', { classId: activeClass.id }, activeCourse.id, 'down')}
                    title="Move Course Right"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    onClick={() => openEditCourseModal(activeClass.id, activeCourse)}
                    title="Edit Course & Year"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive"
                    onClick={() =>
                      setConfirmDelete({
                        kind: 'course',
                        label: `${activeClass.name} › ${activeCourse.name} (${activeCourse.academicYear})`,
                        classId: activeClass.id,
                        courseId: activeCourse.id,
                      })
                    }
                    title="Delete Course"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Subjects Grouped Under Selected Class / Course */}
          <div className="p-3.5 sm:p-4 space-y-3">
            {!activeCourse ? (
              <div
                data-admin-empty-class-courses="true"
                className="text-center py-8 px-4 text-xs text-muted-foreground border border-dashed rounded-xl space-y-3"
              >
                <p>
                  No courses created in <strong>{activeClass.name}</strong> yet. Frontend stays clean until you add your first course.
                </p>
                <Button
                  size="sm"
                  data-admin-empty-add-course="true"
                  onClick={() => openCreateCourseModal(activeClass.id, 1)}
                  className="h-8 px-3 text-xs font-bold bg-[#155EEF] hover:bg-[#1049C4] text-white"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Create Course in {activeClass.name}
                </Button>
              </div>
            ) : displayedSubjects.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground border border-dashed rounded-xl">
                No subjects in <strong>{activeCourse ? activeCourse.name : activeClass.name}</strong> yet. Click <strong>+ Add Subject</strong> above to create Mathematics, Science, etc.
              </div>
            ) : (
              displayedSubjects.map((subj, sIdx) => {
                const isSubjOpen = expandedSubjectId === subj.id;
                const directChapters = subj.chapters || [];
                const stats = getSubjectStats(subj);

                return (
                  <div
                    key={subj.id}
                    data-admin-subject={subj.name}
                    className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden"
                  >
                    {/* Subject Header */}
                    <div className="px-3.5 py-2.5 bg-blue-50/45 dark:bg-slate-800/40 flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        aria-expanded={isSubjOpen}
                        onClick={() => handleToggleSubject(subj.id)}
                        className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
                      >
                        {isSubjOpen ? (
                          <ChevronDown className="w-4 h-4 text-[#155EEF] shrink-0" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-[#155EEF] shrink-0" />
                        )}
                        <Badge
                          variant="outline"
                          data-subject-order={subj.order}
                          className="text-[10.5px] font-extrabold bg-white text-[#155EEF] border-blue-200 px-1.5 py-0 shrink-0 tabular-nums"
                        >
                          #{typeof subj.order === 'number' ? subj.order : sIdx + 1}
                        </Badge>
                        <BookOpen className="w-4 h-4 text-[#155EEF] shrink-0" />
                        <span className="text-sm font-bold text-[#0B1F4B] dark:text-white truncate">
                          {subj.name}
                        </span>
                        {isPremiumMode && (subj.price ?? 0) > 0 && (
                          <Badge
                            variant="outline"
                            className="text-[10.5px] font-extrabold bg-amber-50 text-amber-800 border-amber-200 px-2 py-0 shrink-0 tabular-nums"
                          >
                            ₹{Number(subj.price).toLocaleString('en-IN')}
                          </Badge>
                        )}
                        <span className="text-[11px] font-semibold text-slate-500">
                          {stats.partsCount > 0
                            ? `(${stats.partsCount} ${stats.partsCount === 1 ? 'Part' : 'Parts'} · ${stats.chaptersCount} ${stats.chaptersCount === 1 ? 'Chapter' : 'Chapters'})`
                            : `(${stats.chaptersCount} ${stats.chaptersCount === 1 ? 'Chapter' : 'Chapters'})`}
                        </span>
                        {isPremiumMode && stats.topicsCount > 0 && (
                          <span className="text-[10.5px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-1.5 py-0.5 rounded-md">
                            {stats.freePreviewCount} Free · {stats.lockedCount} Locked
                          </span>
                        )}
                      </button>

                      <div className="flex items-center gap-1 flex-wrap">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            openNameModal({
                              kind: 'part',
                              mode: 'add',
                              title: `Add Part to ${subj.name}`,
                              placeholder: `e.g. Part ${subj.parts.length + 1}`,
                              initialValue: `Part ${subj.parts.length + 1}`,
                              classId: activeClass.id,
                              courseId: activeCourseId,
                              subjectId: subj.id,
                            })
                          }
                          className="h-7 px-2 text-[11px] font-bold"
                        >
                          <Plus className="w-3 h-3 mr-1" /> Part
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            openNameModal({
                              kind: 'chapter',
                              mode: 'add',
                              title: `Add Chapter to ${subj.name}`,
                              placeholder: `e.g. Chapter ${directChapters.length + 1}`,
                              initialValue: '',
                              classId: activeClass.id,
                              courseId: activeCourseId,
                              subjectId: subj.id,
                              partId: null,
                            })
                          }
                          className="h-7 px-2 text-[11px] font-bold"
                        >
                          <FolderPlus className="w-3 h-3 mr-1" /> Chapter
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          disabled={sIdx === 0}
                          onClick={() =>
                            handleReorder('subject', { classId: activeClass.id }, subj.id, 'up')
                          }
                        >
                          <ArrowUp className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          disabled={sIdx === displayedSubjects.length - 1}
                          onClick={() =>
                            handleReorder('subject', { classId: activeClass.id }, subj.id, 'down')
                          }
                        >
                          <ArrowDown className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7"
                          title={isPremiumMode ? 'Edit Subject, Price & Order' : 'Edit Subject & Order'}
                          onClick={() =>
                            openNameModal({
                              kind: 'subject',
                              mode: 'rename',
                              title: isPremiumMode ? 'Edit Subject & Pricing' : 'Edit Subject',
                              placeholder: 'Subject name',
                              initialValue: subj.name,
                              initialOrder: typeof subj.order === 'number' ? subj.order : sIdx + 1,
                              initialPrice: typeof subj.price === 'number' ? subj.price : 0,
                              initialOriginalPrice:
                                typeof subj.originalPrice === 'number' ? subj.originalPrice : 0,
                              initialValidity: subj.validity || activeCourse?.validity || '1 Year Full Access',
                              initialBatchName: subj.batchName || activeCourse?.name || 'Academic Session 2026–27',
                              classId: activeClass.id,
                              courseId: activeCourseId,
                              subjectId: subj.id,
                            })
                          }
                        >
                          <Edit className="w-3 h-3" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-destructive"
                          onClick={() =>
                            setConfirmDelete({
                              kind: 'subject',
                              label: `${activeClass.name} › ${subj.name}`,
                              classId: activeClass.id,
                              courseId: activeCourseId,
                              subjectId: subj.id,
                            })
                          }
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>

                    {/* Subject Body: Parts (optional) + Direct Chapters (optional) */}
                    {isSubjOpen && (
                      <div className="p-3 space-y-2.5 bg-white dark:bg-slate-900">
                        {subj.parts.length === 0 && directChapters.length === 0 && (
                          <div className="text-[11.5px] text-center py-5 text-muted-foreground border border-dashed rounded-lg">
                            Empty subject. Click <strong>+ Part</strong> (if divided into parts) or{' '}
                            <strong>+ Chapter</strong> to add chapters directly.
                          </div>
                        )}

                        {directChapters.length > 0 && (
                          <div className="space-y-2">
                            {directChapters.map((chapter, chIdx) =>
                              renderChapterCard(
                                activeClass,
                                subj,
                                null,
                                chapter,
                                chIdx,
                                directChapters.length
                              )
                            )}
                          </div>
                        )}

                        {subj.parts.map((part, pIdx) => {
                          const isPartOpen = expandedPartId === part.id;
                          return (
                            <div
                              key={part.id}
                              data-admin-part={part.name}
                              className="border border-slate-200/80 dark:border-slate-800 rounded-lg overflow-hidden"
                            >
                              <div className="px-3 py-2 bg-slate-50/70 dark:bg-slate-800/30 flex flex-wrap items-center justify-between gap-2">
                                <button
                                  type="button"
                                  aria-expanded={isPartOpen}
                                  onClick={() => handleTogglePart(part.id)}
                                  className="flex items-center gap-2 text-left cursor-pointer"
                                >
                                  {isPartOpen ? (
                                    <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5 text-slate-500" />
                                  )}
                                  <Badge variant="outline" className="text-[11px] font-bold bg-white">
                                    {part.name}
                                  </Badge>
                                  <span className="text-[11px] text-slate-500">
                                    {part.chapters.length}{' '}
                                    {part.chapters.length === 1 ? 'Chapter' : 'Chapters'}
                                  </span>
                                </button>

                                <div className="flex items-center gap-1 flex-wrap">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      openNameModal({
                                        kind: 'chapter',
                                        mode: 'add',
                                        title: `Add Chapter to ${part.name}`,
                                        placeholder: `e.g. Chapter ${part.chapters.length + 1}`,
                                        initialValue: '',
                                        classId: activeClass.id,
                                        courseId: activeCourseId,
                                        subjectId: subj.id,
                                        partId: part.id,
                                      })
                                    }
                                    className="h-7 px-2 text-[11px] font-bold"
                                  >
                                    <FolderPlus className="w-3 h-3 mr-1" /> Chapter
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7"
                                    disabled={pIdx === 0}
                                    onClick={() =>
                                      handleReorder(
                                        'part',
                                        { classId: activeClass.id, subjectId: subj.id },
                                        part.id,
                                        'up'
                                      )
                                    }
                                  >
                                    <ArrowUp className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7"
                                    disabled={pIdx === subj.parts.length - 1}
                                    onClick={() =>
                                      handleReorder(
                                        'part',
                                        { classId: activeClass.id, subjectId: subj.id },
                                        part.id,
                                        'down'
                                      )
                                    }
                                  >
                                    <ArrowDown className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7"
                                    onClick={() =>
                                      openNameModal({
                                        kind: 'part',
                                        mode: 'rename',
                                        title: 'Rename Part',
                                        placeholder: 'Part name',
                                        initialValue: part.name,
                                        classId: activeClass.id,
                                        courseId: activeCourseId,
                                        subjectId: subj.id,
                                        partId: part.id,
                                      })
                                    }
                                  >
                                    <Edit className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-7 w-7 text-destructive"
                                    onClick={() =>
                                      setConfirmDelete({
                                        kind: 'part',
                                        label: `${subj.name} › ${part.name}`,
                                        classId: activeClass.id,
                                        courseId: activeCourseId,
                                        subjectId: subj.id,
                                        partId: part.id,
                                      })
                                    }
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>

                              {isPartOpen && (
                                <div className="p-2.5 space-y-2">
                                  {part.chapters.length === 0 ? (
                                    <p className="text-[11.5px] text-center py-4 text-muted-foreground border border-dashed rounded-md">
                                      No chapters in {part.name}. Click <strong>+ Chapter</strong> to add one.
                                    </p>
                                  ) : (
                                    part.chapters.map((chapter, chIdx) =>
                                      renderChapterCard(
                                        activeClass,
                                        subj,
                                        part,
                                        chapter,
                                        chIdx,
                                        part.chapters.length
                                      )
                                    )
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Add / Rename Folder Modal */}
      <Dialog open={!!nameModal} onOpenChange={(o) => !o && setNameModal(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-black">{nameModal?.title}</DialogTitle>
            <DialogDescription className="text-xs">
              {nameModal?.kind === 'course'
                ? 'Enter course details below.'
                : 'Enter a clear name or pick a quick preset below.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveName} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="node-name-input" className="text-xs font-bold uppercase tracking-wider">
                {nameModal?.kind === 'course' ? 'Course Name *' : 'Name *'}
              </Label>
              <Input
                id="node-name-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={nameModal?.placeholder}
                autoFocus
                required
              />
            </div>

            {nameModal?.kind === 'course' && (
              <div className="space-y-3 rounded-lg border border-blue-200/80 bg-blue-50/35 p-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-end">
                  <div className="space-y-1">
                    <Label htmlFor="course-class-select" className="text-[11px] font-bold uppercase tracking-wider">
                      Select Class *
                    </Label>
                    <Select
                      value={courseClassIdInput}
                      onValueChange={(val) => setCourseClassIdInput(val)}
                    >
                      <SelectTrigger
                        id="course-class-select"
                        data-admin-course-class-select="true"
                        className="h-9 bg-white text-xs font-semibold"
                      >
                        <SelectValue placeholder="Choose class" />
                      </SelectTrigger>
                      <SelectContent>
                        {library.map((cls) => (
                          <SelectItem key={cls.id} value={cls.id}>
                            {cls.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <Label htmlFor="course-stream-input" className="text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                        Course Stream (Optional)
                      </Label>
                      {courseStreamInput && (
                        <button
                          type="button"
                          onClick={() => setCourseStreamInput('')}
                          className="text-[10px] font-semibold text-slate-500 hover:text-destructive cursor-pointer shrink-0"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <Input
                      id="course-stream-input"
                      data-admin-course-stream-input="true"
                      value={courseStreamInput}
                      onChange={(e) => setCourseStreamInput(e.target.value)}
                      placeholder="Optional"
                      className="h-9 bg-white text-xs font-semibold"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="course-description-input" className="text-[11px] font-bold uppercase tracking-wider">
                    Course Description (Shown in Course Details)
                  </Label>
                  <Textarea
                    id="course-description-input"
                    data-admin-course-description-input="true"
                    rows={3}
                    value={courseDescriptionInput}
                    onChange={(e) => setCourseDescriptionInput(e.target.value)}
                    placeholder="Describe batch coverage, subjects included, exam preparation focus, and features..."
                    className="bg-white text-xs min-h-[70px] resize-y"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="course-cover-input" className="text-[11px] font-bold uppercase tracking-wider">
                    Course Cover Photo (Upload now or anytime via Edit)
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      id="course-cover-input"
                      data-admin-course-cover-input="true"
                      value={courseThumbnailInput}
                      onChange={(e) => setCourseThumbnailInput(e.target.value)}
                      placeholder="Paste image URL or upload photo (optional)"
                      className="h-9 bg-white text-xs flex-1"
                    />
                    <input
                      id="course-cover-file-input"
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.currentTarget.value = '';
                        handleCourseCoverUpload(file);
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={uploadingCourseThumb}
                      onClick={() => document.getElementById('course-cover-file-input')?.click()}
                      className="h-9 px-2.5 text-xs font-bold bg-white shrink-0"
                    >
                      {uploadingCourseThumb ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                      ) : (
                        <Upload className="w-3.5 h-3.5 mr-1" />
                      )}
                      Upload
                    </Button>
                    {courseThumbnailInput && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0 text-slate-500 hover:text-destructive"
                        onClick={() => setCourseThumbnailInput('')}
                        title="Remove cover image"
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                  {courseThumbnailInput && (
                    <div className="relative w-36 aspect-video rounded-md overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={courseThumbnailInput}
                        alt="Course cover preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-2 rounded-lg border border-emerald-200/80 bg-emerald-50/45 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <Label htmlFor="course-intro-video-input" className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Course Intro / Free Sample Video (Optional)</span>
                    </Label>
                    {courseIntroVideoUrlInput && (
                      <button
                        type="button"
                        onClick={() => {
                          setCourseIntroVideoUrlInput('');
                          setCourseIntroVideoTitleInput('');
                        }}
                        className="text-[10px] font-semibold text-slate-500 hover:text-destructive cursor-pointer shrink-0"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <Input
                    id="course-intro-video-input"
                    data-admin-course-intro-url-input="true"
                    value={courseIntroVideoUrlInput}
                    onChange={(e) => handleCourseIntroUrlChange(e.target.value)}
                    placeholder="Paste YouTube Intro / Demo Video URL (students can watch before buying)"
                    className="h-9 bg-white text-xs font-mono"
                  />
                  {courseIntroVideoUrlInput.trim() && (
                    <Input
                      id="course-intro-title-input"
                      data-admin-course-intro-title-input="true"
                      value={courseIntroVideoTitleInput}
                      onChange={(e) => setCourseIntroVideoTitleInput(e.target.value)}
                      placeholder="Sample / Intro video title (auto-filled or custom)"
                      className="h-8.5 bg-white text-xs font-semibold"
                    />
                  )}
                  {courseIntroYtPreview && (
                    <div className="rounded-md border border-slate-200 bg-white p-2 flex items-center gap-2.5">
                      {courseIntroYtPreview.isValid ? (
                        <>
                          {courseIntroYtPreview.thumbnailUrl ? (
                            <div className="relative w-20 aspect-video rounded overflow-hidden bg-slate-900 shrink-0">
                              <Image
                                src={courseIntroYtPreview.thumbnailUrl}
                                alt="Intro video thumbnail"
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-20 aspect-video rounded bg-slate-900 flex items-center justify-center shrink-0">
                              <ListVideo className="w-4 h-4 text-white" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="text-[11px] font-bold text-emerald-700 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Valid YouTube Demo Link</span>
                            </p>
                            <p className="text-[10.5px] text-slate-500 truncate">
                              Plays in popup Demo Modal without opening full locked workspace.
                            </p>
                          </div>
                        </>
                      ) : (
                        <p className="text-[11px] font-semibold text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>{courseIntroYtPreview.error || 'Please enter a valid YouTube link.'}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-[11px] font-bold uppercase tracking-wider">
                    Course Language *
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    {COURSE_MEDIUM_OPTIONS.map((med) => {
                      const active = courseMediumInput === med;
                      return (
                        <button
                          key={med}
                          type="button"
                          data-admin-course-medium-btn={med}
                          onClick={() => setCourseMediumInput(med)}
                          className={cn(
                            'h-9 px-3 rounded-lg border text-xs font-bold cursor-pointer transition-colors flex items-center justify-center',
                            active
                              ? 'bg-[#0B1F4B] text-white border-[#0B1F4B] shadow-2xs'
                              : 'bg-white text-slate-700 border-slate-200 hover:border-[#155EEF]'
                          )}
                        >
                          {med}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="course-validity-input" className="text-[11px] font-bold uppercase tracking-wider">
                    Course Validity
                  </Label>
                  <Input
                    id="course-validity-input"
                    data-admin-course-validity-input="true"
                    value={validityInput}
                    onChange={(e) => setValidityInput(e.target.value)}
                    placeholder="Enter validity (optional)"
                    className="h-9 bg-white text-xs font-medium"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <Label htmlFor="course-mrp-input" className="text-[11px] font-bold uppercase tracking-wider">
                      Course Price / MRP (₹)
                    </Label>
                    <Input
                      id="course-mrp-input"
                      data-admin-course-mrp-input="true"
                      type="number"
                      min={0}
                      step="0.01"
                      value={originalPriceInput}
                      onChange={(e) => setOriginalPriceInput(e.target.value)}
                      placeholder="0.00"
                      className="h-9 bg-white text-xs font-semibold tabular-nums"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="course-price-input" className="text-[11px] font-bold uppercase tracking-wider">
                      Selling Price (₹)
                    </Label>
                    <Input
                      id="course-price-input"
                      data-admin-course-price-input="true"
                      type="number"
                      min={0}
                      step="0.01"
                      value={priceInput}
                      onChange={(e) => setPriceInput(e.target.value)}
                      placeholder="0.00"
                      className="h-9 bg-white text-xs font-semibold tabular-nums"
                    />
                  </div>
                </div>

                {isPremiumMode && (
                  <div className="space-y-1.5 rounded-lg border border-amber-200/80 bg-amber-50/45 p-2.5">
                    <Label className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-600" />
                      <span>Batch Student Access</span>
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        data-admin-course-lock-opt="locked"
                        onClick={() => setCourseFreeAccessInput(false)}
                        className={cn(
                          'h-9 px-2.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors',
                          !courseFreeAccessInput
                            ? 'bg-[#0B1F4B] text-white border-[#0B1F4B] shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-amber-400'
                        )}
                      >
                        <Lock className="w-3.5 h-3.5 shrink-0" />
                        <span>Locked (Buy Required)</span>
                      </button>
                      <button
                        type="button"
                        data-admin-course-lock-opt="unlocked"
                        onClick={() => setCourseFreeAccessInput(true)}
                        className={cn(
                          'h-9 px-2.5 rounded-lg border text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors',
                          courseFreeAccessInput
                            ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-400'
                        )}
                      >
                        <Unlock className="w-3.5 h-3.5 shrink-0" />
                        <span>Unlocked (Free Access)</span>
                      </button>
                    </div>
                    <p className="text-[10.5px] text-slate-600">
                      {courseFreeAccessInput
                        ? 'Students can watch all videos and open PDFs in this batch free without buying.'
                        : 'Students must buy this batch to watch paid lessons (demo videos still stay free).'}
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <Label htmlFor="course-year-input" className="text-[11px] font-bold uppercase tracking-wider">
                      Academic Year *
                    </Label>
                    <Input
                      id="course-year-input"
                      value={academicYearInput}
                      onChange={(e) => setAcademicYearInput(e.target.value)}
                      placeholder="2026–27"
                      className="h-9 bg-white text-xs font-semibold"
                      required
                    />
                  </div>
                  <div className="space-y-1">
                    <Label htmlFor="course-order-input" className="text-[11px] font-bold uppercase tracking-wider">
                      Order Number
                    </Label>
                    <Input
                      id="course-order-input"
                      type="number"
                      min={0}
                      value={orderInput}
                      onChange={(e) => setOrderInput(e.target.value)}
                      placeholder="1"
                      className="h-9 bg-white text-xs font-semibold"
                    />
                  </div>
                </div>
              </div>
            )}

            {nameModal?.kind === 'subject' && (
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="node-order-input" className="text-xs font-bold uppercase tracking-wider">
                    Order Number
                  </Label>
                  <Input
                    id="node-order-input"
                    type="number"
                    min={0}
                    value={orderInput}
                    onChange={(e) => setOrderInput(e.target.value)}
                    placeholder="e.g. 1"
                  />
                  <p className="text-[11px] text-muted-foreground">
                    Lower number shows first (e.g. 1, 2, 3...).
                  </p>
                </div>

                {isPremiumMode && (
                  <div className="rounded-lg border border-amber-200/80 bg-amber-50/45 p-3 space-y-3">
                    <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-800">
                      <Crown className="w-3.5 h-3.5 text-amber-600" />
                      <span>Subject Pricing Override (0 = Course Price)</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <Label htmlFor="subj-price-input" className="text-[11px] font-bold">
                          Selling Price (₹)
                        </Label>
                        <Input
                          id="subj-price-input"
                          type="number"
                          min={0}
                          value={priceInput}
                          onChange={(e) => setPriceInput(e.target.value)}
                          placeholder="0 (Use Course Price)"
                          className="h-9 bg-white text-xs font-semibold"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="subj-mrp-input" className="text-[11px] font-bold">
                          Original MRP (₹)
                        </Label>
                        <Input
                          id="subj-mrp-input"
                          type="number"
                          min={0}
                          value={originalPriceInput}
                          onChange={(e) => setOriginalPriceInput(e.target.value)}
                          placeholder="0"
                          className="h-9 bg-white text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="space-y-1">
                        <Label htmlFor="subj-validity-input" className="text-[11px] font-bold">
                          Validity
                        </Label>
                        <Input
                          id="subj-validity-input"
                          value={validityInput}
                          onChange={(e) => setValidityInput(e.target.value)}
                          placeholder="1 Year Full Access"
                          className="h-9 bg-white text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label htmlFor="subj-batch-input" className="text-[11px] font-bold">
                          Batch Label
                        </Label>
                        <Input
                          id="subj-batch-input"
                          value={batchNameInput}
                          onChange={(e) => setBatchNameInput(e.target.value)}
                          placeholder="Academic Session 2026–27"
                          className="h-9 bg-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {nameModal?.mode === 'add' && nameModal.kind !== 'course' && (
              <div className="flex flex-wrap gap-1.5">
                {QUICK_SUGGESTIONS[nameModal.kind].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setNameInput(chip)}
                    className="px-2.5 py-1 rounded-md border border-slate-200 hover:border-[#155EEF] bg-slate-50 hover:bg-blue-50 text-[11px] font-bold text-[#0B1F4B] cursor-pointer transition-colors"
                  >
                    + {chip}
                  </button>
                ))}
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setNameModal(null)} className="text-xs font-bold">
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={savingName || !nameInput.trim()}
                className="bg-[#155EEF] text-white text-xs font-bold"
              >
                {savingName && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
                Save
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Paste YouTube Link & Topic Modal */}
      <Dialog open={!!topicModal} onOpenChange={(o) => !o && setTopicModal(null)}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-black">
              {topicModal?.mode === 'edit' ? 'Edit Topic & YouTube Link' : 'Add Topic & Paste YouTube Link'}
            </DialogTitle>
            <DialogDescription className="text-xs font-medium text-[#155EEF]">
              {topicModal?.breadcrumb}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="topic-yt-url" className="text-xs font-bold uppercase tracking-wider">
                YouTube Video or Playlist Link *
              </Label>
              <Input
                id="topic-yt-url"
                value={topicUrl}
                onChange={(e) => handleTopicUrlChange(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                className="font-mono text-xs h-10"
                autoFocus
              />

              {ytPreview && (
                <div className="rounded-lg border border-slate-200 p-2.5 bg-slate-50/80 flex items-center gap-3">
                  {ytPreview.isValid ? (
                    <>
                      {ytPreview.thumbnailUrl ? (
                        <div className="relative w-24 aspect-video rounded overflow-hidden bg-slate-900 shrink-0">
                          <Image src={ytPreview.thumbnailUrl} alt="YouTube preview" fill unoptimized className="object-cover" />
                        </div>
                      ) : (
                        <div className="w-24 aspect-video rounded bg-slate-900 flex items-center justify-center shrink-0">
                          <ListVideo className="w-5 h-5 text-white" />
                        </div>
                      )}
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>Valid YouTube {ytPreview.type === 'playlist' ? 'Playlist' : 'Video'} Detected</span>
                        </div>
                        {fetchingYtTitle && (
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Sparkles className="w-3 h-3 animate-pulse text-[#155EEF]" /> Fetching video title...
                          </p>
                        )}
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center gap-2 text-destructive text-xs font-semibold">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{ytPreview.error || 'Enter a valid YouTube link.'}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="topic-title-input" className="text-xs font-bold uppercase tracking-wider">
                Topic Title *
              </Label>
              <Input
                id="topic-title-input"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="e.g. Introduction to Number Systems"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold uppercase tracking-wider">Medium</Label>
                <Select value={topicMedium} onValueChange={setTopicMedium}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {MEDIUM_OPTIONS.map((m) => (
                      <SelectItem key={m} value={m} className="text-xs">
                        {m}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="topic-desc-input" className="text-xs font-bold uppercase tracking-wider">
                  Short Note (Optional)
                </Label>
                <Input
                  id="topic-desc-input"
                  value={topicDesc}
                  onChange={(e) => setTopicDesc(e.target.value)}
                  placeholder="Optional topic summary"
                  className="h-9 text-xs"
                />
              </div>
            </div>

            {isPremiumMode && (
              <label
                htmlFor="topic-free-preview-toggle"
                className="flex items-start gap-2.5 p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer"
              >
                <input
                  id="topic-free-preview-toggle"
                  type="checkbox"
                  checked={topicIsFreePreview}
                  onChange={(e) => setTopicIsFreePreview(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#155EEF] focus:ring-[#155EEF]"
                />
                <div className="space-y-0.5">
                  <span className="block text-xs font-bold text-[#0B1F4B] dark:text-white">
                    Unlock as Free Sample Video
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Students can watch this video for free before buying the course; unchecked videos stay locked behind checkout.
                  </span>
                </div>
              </label>
            )}
          </div>

          <DialogFooter className="gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setTopicModal(null)} className="text-xs font-bold">
              Cancel
            </Button>
            {topicModal?.mode === 'add' && (
              <Button
                type="button"
                variant="outline"
                disabled={savingTopic || !topicName.trim() || !ytPreview?.isValid}
                onClick={() => handleSaveTopic(true)}
                className="text-xs font-bold"
              >
                Save & Add Another
              </Button>
            )}
            <Button
              type="button"
              disabled={savingTopic || !topicName.trim() || !ytPreview?.isValid}
              onClick={() => handleSaveTopic(false)}
              className="bg-[#155EEF] text-white text-xs font-bold"
            >
              {savingTopic && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}
              {topicModal?.mode === 'edit' ? 'Save Link' : 'Publish Topic'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!confirmDelete} onOpenChange={(o) => !o && setConfirmDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-base font-black">
              Delete {confirmDelete?.kind}?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs">
              Are you sure you want to delete <span className="font-bold text-foreground">{confirmDelete?.label}</span>?
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="text-xs font-bold">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive hover:bg-destructive/90 text-xs font-bold"
            >
              Confirm Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
