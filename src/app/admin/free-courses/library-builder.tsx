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
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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
import { cn } from '@/lib/utils';
import type {
  TFreeLibraryChapter,
  TFreeLibraryClass,
  TFreeLibrarySubject,
  TFreeLibraryTopic,
} from '@/app/actions/types';
import {
  createLibraryClass,
  renameLibraryClass,
  deleteLibraryClass,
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

const QUICK_SUGGESTIONS: Record<'class' | 'subject' | 'part' | 'chapter', string[]> = {
  class: ['Class 9', 'Class 10', 'Class 11', 'Class 12'],
  subject: ['Mathematics', 'Science', 'English', 'Social Studies'],
  part: ['Part 1', 'Part 2', 'Part 3'],
  chapter: ['Chapter 1', 'Chapter 2', 'Chapter 3'],
};

const MEDIUM_OPTIONS = ['Hindi / English', 'Hinglish', 'English Medium', 'Hindi Medium'];

type NameModalState = {
  kind: 'class' | 'subject' | 'part' | 'chapter';
  mode: 'add' | 'rename';
  title: string;
  placeholder: string;
  initialValue: string;
  initialOrder?: number;
  initialPrice?: number;
  initialOriginalPrice?: number;
  initialValidity?: string;
  initialBatchName?: string;
  classId?: string;
  subjectId?: string;
  partId?: string | null;
  chapterId?: string;
} | null;

type TopicModalState = {
  mode: 'add' | 'edit';
  breadcrumb: string;
  classId: string;
  subjectId: string;
  partId: string | null;
  chapterId: string;
  topic?: TFreeLibraryTopic;
} | null;

type ConfirmDeleteState = {
  kind: 'class' | 'subject' | 'part' | 'chapter' | 'topic';
  label: string;
  classId: string;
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
        createClass: createPremiumLibraryClass,
        renameClass: renamePremiumLibraryClass,
        deleteClass: deletePremiumLibraryClass,
        createSubject: createPremiumLibrarySubject,
        renameSubject: updatePremiumLibrarySubject,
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
      createClass: createLibraryClass,
      renameClass: renameLibraryClass,
      deleteClass: deleteLibraryClass,
      createSubject: createLibrarySubject,
      renameSubject: renameLibrarySubject,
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
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
  const [expandedPartId, setExpandedPartId] = useState<string | null>(null);
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);

  const [nameModal, setNameModal] = useState<NameModalState>(null);
  const [nameInput, setNameInput] = useState('');
  const [orderInput, setOrderInput] = useState('1');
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

  const activeClassIndex = useMemo(
    () => (activeClass ? library.findIndex((c) => c.id === activeClass.id) : -1),
    [library, activeClass]
  );

  // Sync active class tab without auto-opening any subject, part, or chapter
  useEffect(() => {
    if (activeClass && activeClass.id !== selectedClassId) {
      setSelectedClassId(activeClass.id);
      setExpandedSubjectId(null);
      setExpandedPartId(null);
      setExpandedChapterId(null);
    }
  }, [activeClass, selectedClassId]);

  const handleSelectClass = (classId: string) => {
    setSelectedClassId(classId);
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

  const openNameModal = (cfg: NonNullable<NameModalState>) => {
    setNameInput(cfg.initialValue);
    setOrderInput(cfg.initialOrder !== undefined ? String(cfg.initialOrder) : '1');
    setPriceInput(cfg.initialPrice !== undefined ? String(cfg.initialPrice) : '1999');
    setOriginalPriceInput(
      cfg.initialOriginalPrice !== undefined ? String(cfg.initialOriginalPrice) : '3999'
    );
    setValidityInput(cfg.initialValidity || '1 Year Full Access');
    setBatchNameInput(cfg.initialBatchName || 'Academic Session 2026–27');
    setNameModal(cfg);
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

    if (nameModal.kind === 'class') {
      res =
        nameModal.mode === 'add'
          ? await ops.createClass(nameInput)
          : await ops.renameClass(nameModal.classId!, nameInput);
      if (res.success && res.id) handleSelectClass(res.id);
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
          ? await ops.createSubject(nameModal.classId, nameInput, validOrder, premiumMeta)
          : await ops.renameSubject(
              nameModal.classId,
              nameModal.subjectId!,
              nameInput,
              validOrder,
              premiumMeta
            );
      if (res.success && res.id) {
        setExpandedSubjectId(res.id);
        setExpandedPartId(null);
        setExpandedChapterId(null);
      }
    } else if (nameModal.kind === 'part' && nameModal.classId && nameModal.subjectId) {
      res =
        nameModal.mode === 'add'
          ? await ops.createPart(nameModal.classId, nameModal.subjectId, nameInput)
          : await ops.renamePart(nameModal.classId, nameModal.subjectId, nameModal.partId!, nameInput);
      if (res.success) {
        setExpandedSubjectId(nameModal.subjectId);
        if (res.id) setExpandedPartId(res.id);
        setExpandedChapterId(null);
      }
    } else if (nameModal.kind === 'chapter' && nameModal.classId && nameModal.subjectId) {
      const targetPartId = nameModal.partId ?? null;
      res =
        nameModal.mode === 'add'
          ? await ops.createChapter(nameModal.classId, nameModal.subjectId, targetPartId, nameInput)
          : await ops.renameChapter(
              nameModal.classId,
              nameModal.subjectId,
              targetPartId,
              nameModal.chapterId!,
              nameInput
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
    if (confirmDelete.kind === 'class') {
      res = await ops.deleteClass(confirmDelete.classId);
    } else if (confirmDelete.kind === 'subject' && confirmDelete.subjectId) {
      res = await ops.deleteSubject(confirmDelete.classId, confirmDelete.subjectId);
    } else if (confirmDelete.kind === 'part' && confirmDelete.subjectId && confirmDelete.partId) {
      res = await ops.deletePart(confirmDelete.classId, confirmDelete.subjectId, confirmDelete.partId);
    } else if (confirmDelete.kind === 'chapter' && confirmDelete.subjectId && confirmDelete.chapterId) {
      res = await ops.deleteChapter(
        confirmDelete.classId,
        confirmDelete.subjectId,
        confirmDelete.partId ?? null,
        confirmDelete.chapterId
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
        confirmDelete.topicId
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
    kind: 'class' | 'subject' | 'part' | 'chapter' | 'topic',
    path: { classId: string; subjectId?: string; partId?: string | null; chapterId?: string },
    itemId: string,
    direction: 'up' | 'down'
  ) => {
    const res = await ops.reorderNode(kind, path, itemId, direction);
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
      ? `${cls.name} › ${subj.name} › ${part.name} › ${chapter.name}`
      : `${cls.name} › ${subj.name} › ${chapter.name}`;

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
                const r = await ops.toggleChapterStatus(cls.id, subj.id, partId, chapter.id);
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
                                topic.id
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
                    {cls.subjects.length}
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
                {activeClass.subjects.length} {activeClass.subjects.length === 1 ? 'Subject' : 'Subjects'}
              </Badge>
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <Button
                size="sm"
                onClick={() =>
                  openNameModal({
                    kind: 'subject',
                    mode: 'add',
                    title: `Add Subject to ${activeClass.name}`,
                    placeholder: 'e.g. Mathematics',
                    initialValue: '',
                    initialOrder:
                      activeClass.subjects.reduce(
                        (max, s) => Math.max(max, typeof s.order === 'number' ? s.order : 0),
                        0
                      ) + 1,
                    classId: activeClass.id,
                  })
                }
                className="h-8 px-3 text-xs font-bold bg-[#155EEF] hover:bg-[#1049C4] text-white mr-1"
              >
                <Plus className="w-3.5 h-3.5 mr-1" /> Add Subject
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

          {/* Subjects Grouped Under Selected Class */}
          <div className="p-3.5 sm:p-4 space-y-3">
            {activeClass.subjects.length === 0 ? (
              <div className="text-center py-8 text-xs text-muted-foreground border border-dashed rounded-xl">
                No subjects in <strong>{activeClass.name}</strong> yet. Click <strong>+ Add Subject</strong> above to create Mathematics, Science, etc.
              </div>
            ) : (
              activeClass.subjects.map((subj, sIdx) => {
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
                        {isPremiumMode && (
                          <Badge
                            variant="outline"
                            className="text-[10.5px] font-extrabold bg-amber-50 text-amber-800 border-amber-200 px-2 py-0 shrink-0 tabular-nums"
                          >
                            {(subj.price ?? 0) > 0 ? `₹${Number(subj.price).toLocaleString('en-IN')}` : 'Free'}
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
                          disabled={sIdx === activeClass.subjects.length - 1}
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
                              initialPrice: typeof subj.price === 'number' ? subj.price : 1999,
                              initialOriginalPrice:
                                typeof subj.originalPrice === 'number' ? subj.originalPrice : 3999,
                              initialValidity: subj.validity || '1 Year Full Access',
                              initialBatchName: subj.batchName || 'Academic Session 2026–27',
                              classId: activeClass.id,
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
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-black">{nameModal?.title}</DialogTitle>
            <DialogDescription className="text-xs">
              Enter a clear name or pick a quick preset below.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveName} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="node-name-input" className="text-xs font-bold uppercase tracking-wider">
                Name *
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
                      <span>Subject Pricing & Batch Access</span>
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
                          placeholder="1999"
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
                          placeholder="3999"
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

            {nameModal?.mode === 'add' && (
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
