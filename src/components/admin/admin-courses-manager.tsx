'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Building2,
  Check,
  ExternalLink,
  IndianRupee,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  getAdminCourseOfferingsAction,
  resetCourseOfferingsCatalogAction,
  saveCourseOfferingsCatalogAction,
} from '@/app/actions/course-offerings';
import {
  EMPTY_ABOUT_SECTION_TEMPLATE,
  inferProgramKeyFromSlug,
  type CourseOfferingsCatalog,
  type ManagedCourseBranch,
  type ManagedCourseDetail,
  type ManagedProgramEntry,
  type ManagedProgramTrack,
} from '@/lib/course-offerings-config';
import {
  STUDIO_CLASSES,
  STUDIO_STREAMS,
  formatStreamOptionLabel,
  type ProgramKey,
  type StreamOption,
} from '@/components/courses/program-catalog';
import type { AboutSection } from '@/components/courses/course-detail-catalog';
import { notifyCourseOfferingsUpdated } from '@/hooks/use-course-offerings';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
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

const PROGRAM_KEYS: ProgramKey[] = ['jee', 'neet', 'cbse'];
const PROGRAM_LABELS: Record<ProgramKey, string> = {
  jee: 'JEE',
  neet: 'NEET',
  cbse: 'CBSE',
};

function slugifyId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminCoursesManager() {
  const { toast } = useToast();
  const [catalog, setCatalog] = useState<CourseOfferingsCatalog | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [activeTab, setActiveTab] = useState<'programs' | 'courses' | 'tracks' | 'branches'>('programs');
  const [programFilter, setProgramFilter] = useState<'all' | ProgramKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [resetDialogOpen, setResetDialogOpen] = useState(false);

  // Course Slug Editor Dialog
  const [editingCourse, setEditingCourse] = useState<ManagedCourseDetail | null>(null);
  const [isNewCourse, setIsNewCourse] = useState(false);
  const [newStartDateInput, setNewStartDateInput] = useState('');

  // Track Card Editor Dialog
  const [editingTrack, setEditingTrack] = useState<ManagedProgramTrack | null>(null);
  const [isNewTrack, setIsNewTrack] = useState(false);

  // Branch Editor Dialog
  const [editingBranch, setEditingBranch] = useState<ManagedCourseBranch | null>(null);
  const [isNewBranch, setIsNewBranch] = useState(false);

  const loadCatalog = async () => {
    setLoading(true);
    const res = await getAdminCourseOfferingsAction();
    if (res.success && res.data) {
      setCatalog(res.data);
      setDirty(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Load Failed',
        description: res.message || 'Could not load Courses We Offer catalog.',
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    loadCatalog();
  }, []);

  const mutateCatalog = (updater: (prev: CourseOfferingsCatalog) => CourseOfferingsCatalog) => {
    setCatalog((prev) => {
      if (!prev) return prev;
      setDirty(true);
      return updater(prev);
    });
  };

  const handleSaveCatalog = async (overrideCatalog?: CourseOfferingsCatalog) => {
    const target = overrideCatalog || catalog;
    if (!target) return;
    setSaving(true);
    const res = await saveCourseOfferingsCatalogAction(target);
    setSaving(false);
    if (!res.success) {
      toast({
        variant: 'destructive',
        title: 'Publish Failed',
        description: res.message,
      });
      return;
    }
    if (res.data) {
      setCatalog(res.data);
      notifyCourseOfferingsUpdated(res.data);
    }
    setDirty(false);
    toast({
      title: 'Published Live',
      description: res.message,
    });
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    const res = await resetCourseOfferingsCatalogAction();
    setSaving(false);
    setResetDialogOpen(false);
    if (!res.success) {
      toast({ variant: 'destructive', title: 'Reset Failed', description: res.message });
      return;
    }
    if (res.data) {
      setCatalog(res.data);
      notifyCourseOfferingsUpdated(res.data);
    }
    setDirty(false);
    toast({ title: 'Defaults Restored', description: 'CBSE, JEE & NEET catalog restored to defaults.' });
  };

  const updateProgram = (key: ProgramKey, patch: Partial<ManagedProgramEntry>) => {
    mutateCatalog((prev) => ({
      ...prev,
      programs: {
        ...prev.programs,
        [key]: { ...prev.programs[key], ...patch },
      },
    }));
  };

  const toggleProgramClass = (key: ProgramKey, cls: string) => {
    if (!catalog) return;
    const current = catalog.programs[key].classes || [];
    const exists = current.includes(cls);
    const next = exists ? current.filter((c) => c !== cls) : [...current, cls];
    updateProgram(key, { classes: next });
  };

  const toggleProgramStream = (key: ProgramKey, stream: StreamOption) => {
    if (!catalog) return;
    const current = catalog.programs[key].streams || [];
    const exists = current.includes(stream);
    const next = exists ? current.filter((s) => s !== stream) : [...current, stream];
    updateProgram(key, { streams: next });
  };

  const filteredCourses = useMemo(() => {
    if (!catalog) return [];
    const q = searchQuery.trim().toLowerCase();
    return Object.values(catalog.courses)
      .filter((c) => (programFilter === 'all' ? true : c.programKey === programFilter))
      .filter(
        (c) =>
          !q ||
          c.slug.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.subjects.toLowerCase().includes(q)
      )
      .sort((a, b) => a.programKey.localeCompare(b.programKey) || a.slug.localeCompare(b.slug));
  }, [catalog, programFilter, searchQuery]);

  const filteredTracks = useMemo(() => {
    if (!catalog) return [];
    const q = searchQuery.trim().toLowerCase();
    return [...catalog.tracks]
      .filter((t) => (programFilter === 'all' ? true : t.programKey === programFilter))
      .filter(
        (t) =>
          !q ||
          t.title.toLowerCase().includes(q) ||
          t.id.toLowerCase().includes(q) ||
          (t.classGroup || '').toLowerCase().includes(q)
      )
      .sort((a, b) => a.order - b.order);
  }, [catalog, programFilter, searchQuery]);

  const sortedBranches = useMemo(() => {
    if (!catalog) return [];
    return [...catalog.branches].sort((a, b) => a.order - b.order);
  }, [catalog]);

  const handleOpenNewCourse = () => {
    setIsNewCourse(true);
    setNewStartDateInput('');
    setEditingCourse({
      slug: '',
      programKey: programFilter === 'all' ? 'cbse' : programFilter,
      title: 'Class 11 | New Batch | 2026–27',
      classMeta: 'Course Duration | 1 Year',
      durationLabel: '1 Year',
      subjects: 'Physics, Chemistry, Mathematics',
      aboutSections: [{ ...EMPTY_ABOUT_SECTION_TEMPLATE, points: [...EMPTY_ABOUT_SECTION_TEMPLATE.points] }],
      feeAnnual: 49999,
      feeLumpSum: 49999,
      installment1: 49999,
      installment2: 0,
      feeOnline: 39999,
      feeOffline: 49999,
      feeHybrid: 59999,
      bookingDeposit: catalog?.defaultBookingDeposit ?? 2000,
      startDates: ['06 April, 2026', '12 May, 2026'],
      languages: ['English'],
      enabled: true,
    });
  };

  const handleSaveCourseModal = () => {
    if (!editingCourse || !catalog) return;
    const cleanSlug = slugifyId(editingCourse.slug);
    if (!cleanSlug) {
      toast({ variant: 'destructive', title: 'Slug Required', description: 'Enter a valid URL slug like class-11-jee.' });
      return;
    }
    const updated: ManagedCourseDetail = {
      ...editingCourse,
      slug: cleanSlug,
      feeAnnual: editingCourse.feeOffline,
      feeLumpSum: editingCourse.feeOffline,
      installment1: editingCourse.feeOffline,
    };
    const nextCatalog: CourseOfferingsCatalog = {
      ...catalog,
      courses: {
        ...catalog.courses,
        [cleanSlug]: updated,
      },
    };
    setCatalog(nextCatalog);
    setDirty(true);
    setEditingCourse(null);
    toast({
      title: isNewCourse ? 'Course Added to Draft' : 'Course Updated in Draft',
      description: 'Click "Save & Publish Live" when ready to push changes.',
    });
  };

  const handleDeleteCourse = (slug: string) => {
    mutateCatalog((prev) => {
      const copy = { ...prev.courses };
      delete copy[slug];
      return { ...prev, courses: copy };
    });
  };

  const handleOpenNewTrack = () => {
    if (!catalog) return;
    const progKey: ProgramKey = programFilter === 'all' ? 'cbse' : programFilter;
    setIsNewTrack(true);
    setEditingTrack({
      id: `${progKey}-track-${Date.now().toString().slice(-4)}`,
      programKey: progKey,
      title: 'NEW BATCH TRACK',
      tag: 'CLASSROOM',
      audience: 'CLASS XI TO XII MOVING STUDENTS',
      duration: '(DURATION : 1 YEAR)',
      classGroup: 'Class 11',
      streams: progKey === 'jee' ? ['JEE'] : progKey === 'neet' ? ['NEET'] : ['Science'],
      highlights: [
        "Learn in a classroom with India's top faculties.",
        'Printed study material, DPPs, and test series.',
        'Peer-to-peer interaction and healthy competition.',
      ],
      modes: ['Offline', 'Online', 'Hybrid'],
      ctaHref: '/courses/class-11-science',
      ctaLabel: 'View Batch Details',
      order: catalog.tracks.length + 1,
      enabled: true,
    });
  };

  const handleSaveTrackModal = () => {
    if (!editingTrack || !catalog) return;
    const cleanId = slugifyId(editingTrack.id || editingTrack.title);
    if (!cleanId) {
      toast({ variant: 'destructive', title: 'Track ID Required' });
      return;
    }
    const normalizedTrack = { ...editingTrack, id: cleanId };
    mutateCatalog((prev) => {
      const exists = prev.tracks.some((t) => t.id === cleanId);
      const nextTracks = exists
        ? prev.tracks.map((t) => (t.id === cleanId ? normalizedTrack : t))
        : [...prev.tracks, normalizedTrack];
      return { ...prev, tracks: nextTracks };
    });
    setEditingTrack(null);
  };

  const handleOpenNewBranch = () => {
    if (!catalog) return;
    setIsNewBranch(true);
    setEditingBranch({
      id: '',
      name: '',
      label: '',
      address: '',
      enabled: true,
      order: catalog.branches.length + 1,
    });
  };

  const handleSaveBranchModal = () => {
    if (!editingBranch || !catalog) return;
    const name = editingBranch.name.trim();
    const id = slugifyId(editingBranch.id || name);
    if (!name || !id) {
      toast({ variant: 'destructive', title: 'Branch Name Required' });
      return;
    }
    const nextBranch: ManagedCourseBranch = {
      ...editingBranch,
      id,
      name,
      label: (editingBranch.label || `${name}, Delhi`).trim(),
      address: editingBranch.address.trim(),
    };
    mutateCatalog((prev) => {
      const exists = prev.branches.some((b) => b.id === id);
      const nextBranches = exists
        ? prev.branches.map((b) => (b.id === id ? nextBranch : b))
        : [...prev.branches, nextBranch];
      return { ...prev, branches: nextBranches };
    });
    setEditingBranch(null);
  };

  if (loading || !catalog) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
        <Loader2 className="w-7 h-7 animate-spin text-[#155EEF]" />
        <p className="text-sm font-medium">Loading Courses We Offer backend catalog...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-[1360px] mx-auto pb-12">
      {/* Header & Publish Bar */}
      <Card className="border-slate-200/80 shadow-xs">
        <CardHeader className="pb-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <CardTitle className="text-xl font-bold text-[#0B1F4B] dark:text-white">
                  Courses We Offer Manager
                </CardTitle>
                <Badge variant="outline" className="bg-blue-50 text-[#155EEF] border-blue-200 font-semibold">
                  CBSE • JEE • NEET
                </Badge>
                {dirty && (
                  <Badge className="bg-amber-100 text-amber-800 border border-amber-300 hover:bg-amber-100">
                    Unsaved Draft Changes
                  </Badge>
                )}
              </div>
              <CardDescription className="mt-1">
                Manage home page cards, selection modal options, batch tracks, course details, branches, and mode-wise fees without changing frontend layout.
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setResetDialogOpen(true)}
                disabled={saving}
                className="h-9 text-xs font-semibold cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                Reset Defaults
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={() => handleSaveCatalog()}
                disabled={saving}
                className="h-9 bg-[#0B1F4B] hover:bg-[#143272] text-white text-xs font-bold cursor-pointer px-4"
              >
                {saving ? (
                  <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5 mr-1.5" />
                )}
                {saving ? 'Publishing...' : 'Save & Publish Live'}
              </Button>
            </div>
          </div>

          {/* Global Testing vs Live Fee Banner */}
          <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFD] dark:bg-slate-900/70 p-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#EEF3FB] text-[#155EEF] flex items-center justify-center shrink-0">
                <IndianRupee className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-xs font-bold text-[#0B1F4B] dark:text-white">
                    {catalog.testingFeeZero
                      ? 'Testing Mode Active: All Courses ₹0 (Direct Free Enrollment)'
                      : 'Production Fee Mode Active: Using Configured Course & Deposit Fees'}
                  </p>
                  <Badge
                    variant="outline"
                    className={
                      catalog.testingFeeZero
                        ? 'bg-amber-50 text-amber-800 border-amber-200 text-[10px]'
                        : 'bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px]'
                    }
                  >
                    {catalog.testingFeeZero ? '₹0 TEST' : 'LIVE PRICING'}
                  </Badge>
                </div>
                <p className="text-[11.5px] text-slate-500 mt-0.5">
                  Toggle off Testing Mode anytime to immediately activate each course&apos;s Online / Offline / Hybrid fee and Seat Booking Deposit across the website.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="flex items-center gap-2">
                <Label htmlFor="global-deposit" className="text-xs text-slate-600 whitespace-nowrap">
                  Default Deposit (₹)
                </Label>
                <Input
                  id="global-deposit"
                  type="number"
                  min={0}
                  value={catalog.defaultBookingDeposit}
                  onChange={(e) =>
                    mutateCatalog((prev) => ({
                      ...prev,
                      defaultBookingDeposit: Math.max(0, Number(e.target.value) || 0),
                    }))
                  }
                  className="w-24 h-8 text-xs font-bold"
                />
              </div>

              <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
                <Switch
                  checked={catalog.testingFeeZero}
                  onCheckedChange={(checked) =>
                    mutateCatalog((prev) => ({ ...prev, testingFeeZero: checked }))
                  }
                />
                <span className="text-xs font-semibold text-[#0B1F4B] dark:text-slate-200">
                  ₹0 Test Mode
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Main Management Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)}>
        <TabsList className="bg-white dark:bg-slate-900 border border-slate-200/80 p-1 rounded-xl h-auto flex-wrap">
          <TabsTrigger value="programs" className="text-xs font-semibold gap-1.5 cursor-pointer">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Programs (JEE / NEET / CBSE)</span>
          </TabsTrigger>
          <TabsTrigger value="courses" className="text-xs font-semibold gap-1.5 cursor-pointer">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Courses &amp; Fees ({Object.keys(catalog.courses).length})</span>
          </TabsTrigger>
          <TabsTrigger value="tracks" className="text-xs font-semibold gap-1.5 cursor-pointer">
            <Layers className="w-3.5 h-3.5" />
            <span>Batch Cards ({catalog.tracks.length})</span>
          </TabsTrigger>
          <TabsTrigger value="branches" className="text-xs font-semibold gap-1.5 cursor-pointer">
            <Building2 className="w-3.5 h-3.5" />
            <span>Delhi Centres ({catalog.branches.length})</span>
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PROGRAMS */}
        <TabsContent value="programs" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {PROGRAM_KEYS.map((key) => {
              const prog = catalog.programs[key];
              return (
                <Card key={key} className="border-slate-200/80 flex flex-col">
                  <CardHeader className="pb-3 border-b border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge className="bg-[#0B1F4B] text-white text-xs font-bold">
                          {PROGRAM_LABELS[key]}
                        </Badge>
                        <Link
                          href={`/courses/${key}`}
                          target="_blank"
                          className="text-[11px] font-semibold text-[#155EEF] hover:underline inline-flex items-center gap-1"
                        >
                          <span>View Page</span>
                          <ExternalLink className="w-3 h-3" />
                        </Link>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-500">Show Card</span>
                        <Switch
                          checked={prog.enabled}
                          onCheckedChange={(checked) => updateProgram(key, { enabled: checked })}
                        />
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="pt-4 space-y-3.5 flex-1">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <Label className="text-[11px] font-semibold">Home Card Title</Label>
                        <Input
                          value={prog.cardTitle}
                          onChange={(e) => updateProgram(key, { cardTitle: e.target.value })}
                          className="h-8 text-xs mt-1 font-bold"
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] font-semibold">Home Card Subtitle</Label>
                        <Input
                          value={prog.cardSubtitle}
                          onChange={(e) => updateProgram(key, { cardSubtitle: e.target.value })}
                          className="h-8 text-xs mt-1"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-[11px] font-semibold">Program Page Title</Label>
                      <Input
                        value={prog.heroTitle}
                        onChange={(e) => updateProgram(key, { heroTitle: e.target.value })}
                        className="h-8 text-xs mt-1"
                      />
                    </div>

                    <div>
                      <Label className="text-[11px] font-semibold">Program Subtitle</Label>
                      <Textarea
                        rows={2}
                        value={prog.heroSubtitle}
                        onChange={(e) => updateProgram(key, { heroSubtitle: e.target.value })}
                        className="text-xs mt-1 resize-none"
                      />
                    </div>

                    <div>
                      <Label className="text-[11px] font-semibold block mb-1.5">
                        Classes Offered in Modal &amp; Filters
                      </Label>
                      <div className="flex flex-wrap gap-1.5">
                        {STUDIO_CLASSES.map((cls) => {
                          const active = prog.classes.includes(cls);
                          return (
                            <button
                              key={cls}
                              type="button"
                              onClick={() => toggleProgramClass(key, cls)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#EEF3FC] border-[#155EEF] text-[#0B1F4B]'
                                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                              }`}
                            >
                              {active && <Check className="w-3 h-3 inline mr-1 text-[#155EEF]" />}
                              {cls}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <Label className="text-[11px] font-semibold block mb-1.5">
                        Streams Offered
                      </Label>
                      <div className="flex flex-wrap gap-1.5">
                        {STUDIO_STREAMS.map((st) => {
                          const active = prog.streams.includes(st);
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => toggleProgramStream(key, st)}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#EEF3FC] border-[#155EEF] text-[#0B1F4B]'
                                  : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300'
                              }`}
                            >
                              {active && <Check className="w-3 h-3 inline mr-1 text-[#155EEF]" />}
                              {formatStreamOptionLabel(st)}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* TAB 2: COURSES & FEES */}
        <TabsContent value="courses" className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'cbse', 'jee', 'neet'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProgramFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    programFilter === key
                      ? 'bg-[#0B1F4B] text-white border-[#0B1F4B]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {key === 'all' ? 'All Programs' : PROGRAM_LABELS[key]}
                </button>
              ))}
              <div className="relative w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search slug, title, subject..."
                  className="h-8 pl-8 text-xs"
                />
              </div>
            </div>

            <Button
              type="button"
              size="sm"
              onClick={handleOpenNewCourse}
              className="h-8 bg-[#155EEF] hover:bg-[#1049C4] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Course Page
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredCourses.map((course) => (
              <Card key={course.slug} className="border-slate-200/80 flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 mb-1">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase">
                          {course.programKey}
                        </Badge>
                        <span className="font-mono text-[10.5px] text-slate-400 truncate">
                          /courses/{course.slug}
                        </span>
                      </div>
                      <CardTitle className="text-sm font-bold text-[#0B1F4B] dark:text-white leading-snug">
                        {course.title}
                      </CardTitle>
                    </div>
                    <Switch
                      checked={course.enabled}
                      onCheckedChange={(checked) =>
                        mutateCatalog((prev) => ({
                          ...prev,
                          courses: {
                            ...prev.courses,
                            [course.slug]: { ...course, enabled: checked },
                          },
                        }))
                      }
                    />
                  </div>
                </CardHeader>

                <CardContent className="space-y-3 text-xs pt-0">
                  <p className="text-slate-600 line-clamp-2">{course.subjects}</p>

                  <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 p-2 border border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Online</span>
                      <strong className="text-[#0B1F4B] dark:text-white tabular-nums">
                        ₹{course.feeOnline.toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Classroom</span>
                      <strong className="text-[#0B1F4B] dark:text-white tabular-nums">
                        ₹{course.feeOffline.toLocaleString('en-IN')}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Deposit</span>
                      <strong className="text-[#155EEF] tabular-nums">
                        ₹{course.bookingDeposit.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-1 flex-wrap">
                      {course.startDates.map((d) => (
                        <Badge key={d} variant="outline" className="text-[10px]">
                          {d}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <Link
                        href={`/courses/${course.slug}`}
                        target="_blank"
                        className="p-1.5 rounded-md text-slate-400 hover:text-[#155EEF] hover:bg-blue-50"
                        title="Open live course page"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setIsNewCourse(false);
                          setNewStartDateInput('');
                          setEditingCourse({
                            ...course,
                            aboutSections: course.aboutSections.map((s) => ({
                              ...s,
                              points: [...s.points],
                            })),
                            startDates: [...course.startDates],
                            languages: [...(course.languages || ['English'])],
                          });
                        }}
                        className="h-7 px-2.5 text-[11px] font-semibold cursor-pointer"
                      >
                        <Pencil className="w-3 h-3 mr-1" />
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* TAB 3: BATCH TRACKS */}
        <TabsContent value="tracks" className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {(['all', 'cbse', 'jee', 'neet'] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setProgramFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                    programFilter === key
                      ? 'bg-[#0B1F4B] text-white border-[#0B1F4B]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {key === 'all' ? 'All Programs' : PROGRAM_LABELS[key]}
                </button>
              ))}
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleOpenNewTrack}
              className="h-8 bg-[#155EEF] hover:bg-[#1049C4] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Batch Card
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {filteredTracks.map((track) => (
              <Card key={track.id} className="border-slate-200/80">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <Badge variant="outline" className="text-[10px] font-bold uppercase">
                          {track.programKey}
                        </Badge>
                        {track.classGroup && (
                          <Badge className="bg-blue-50 text-[#155EEF] hover:bg-blue-50 text-[10px] border border-blue-200">
                            {track.classGroup}
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-sm font-bold text-[#0B1F4B] dark:text-white">
                        {track.title}
                      </CardTitle>
                      <p className="text-[11px] text-slate-500 mt-0.5">{track.audience}</p>
                    </div>
                    <Switch
                      checked={track.enabled}
                      onCheckedChange={(checked) =>
                        mutateCatalog((prev) => ({
                          ...prev,
                          tracks: prev.tracks.map((t) =>
                            t.id === track.id ? { ...t, enabled: checked } : t
                          ),
                        }))
                      }
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5 text-xs pt-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Modes: {track.modes.join(', ')}</span>
                    <span>Order #{track.order}</span>
                  </div>
                  <div className="font-mono text-[11px] text-[#155EEF] truncate">{track.ctaHref}</div>
                  <div className="flex items-center justify-end gap-1.5 pt-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        mutateCatalog((prev) => ({
                          ...prev,
                          tracks: prev.tracks.filter((t) => t.id !== track.id),
                        }))
                      }
                      className="h-7 px-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsNewTrack(false);
                        setEditingTrack({
                          ...track,
                          highlights: [...track.highlights],
                          modes: [...track.modes],
                          streams: track.streams ? [...track.streams] : [],
                        });
                      }}
                      className="h-7 px-2.5 text-[11px] font-semibold cursor-pointer"
                    >
                      <Pencil className="w-3 h-3 mr-1" />
                      Edit Card
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* TAB 4: DELHI CENTRES */}
        <TabsContent value="branches" className="mt-4 space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              size="sm"
              onClick={handleOpenNewBranch}
              className="h-8 bg-[#155EEF] hover:bg-[#1049C4] text-white text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Branch Center
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {sortedBranches.map((branch) => (
              <Card key={branch.id} className="border-slate-200/80">
                <CardContent className="p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#0B1F4B] dark:text-white">
                        {branch.name}
                      </span>
                      <Badge variant="outline" className="text-[10px] font-mono">
                        #{branch.order}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-600">{branch.address}</p>
                    <p className="text-[11px] text-slate-400">Label: {branch.label}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Switch
                      checked={branch.enabled}
                      onCheckedChange={(checked) =>
                        mutateCatalog((prev) => ({
                          ...prev,
                          branches: prev.branches.map((b) =>
                            b.id === branch.id ? { ...b, enabled: checked } : b
                          ),
                        }))
                      }
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setIsNewBranch(false);
                        setEditingBranch({ ...branch });
                      }}
                      className="h-7 px-2 text-xs cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* COURSE SLUG EDITOR DIALOG */}
      <Dialog open={Boolean(editingCourse)} onOpenChange={(o) => !o && setEditingCourse(null)}>
        <DialogContent className="sm:max-w-3xl max-h-[88vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {isNewCourse ? 'Add Course Page' : `Edit Course: ${editingCourse?.title}`}
            </DialogTitle>
            <DialogDescription>
              Updates /courses/[slug] details, mode-wise pricing, start dates, languages, and highlights.
            </DialogDescription>
          </DialogHeader>

          {editingCourse && (
            <div className="space-y-4 py-2 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Course URL Slug *</Label>
                  <Input
                    value={editingCourse.slug}
                    disabled={!isNewCourse}
                    onChange={(e) =>
                      setEditingCourse((prev) =>
                        prev
                          ? {
                              ...prev,
                              slug: e.target.value,
                              programKey: inferProgramKeyFromSlug(e.target.value),
                            }
                          : prev
                      )
                    }
                    placeholder="e.g. class-11-jee"
                    className="h-9 text-xs font-mono mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Program Category</Label>
                  <Select
                    value={editingCourse.programKey}
                    onValueChange={(v) =>
                      setEditingCourse((prev) => (prev ? { ...prev, programKey: v as ProgramKey } : prev))
                    }
                  >
                    <SelectTrigger className="h-9 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cbse">CBSE</SelectItem>
                      <SelectItem value="jee">JEE</SelectItem>
                      <SelectItem value="neet">NEET</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Duration Label</Label>
                  <Input
                    value={editingCourse.durationLabel}
                    onChange={(e) =>
                      setEditingCourse((prev) => (prev ? { ...prev, durationLabel: e.target.value } : prev))
                    }
                    className="h-9 text-xs mt-1"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Course Title *</Label>
                <Input
                  value={editingCourse.title}
                  onChange={(e) =>
                    setEditingCourse((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                  }
                  className="h-9 text-xs font-bold mt-1"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold">Subjects Covered</Label>
                <Input
                  value={editingCourse.subjects}
                  onChange={(e) =>
                    setEditingCourse((prev) => (prev ? { ...prev, subjects: e.target.value } : prev))
                  }
                  className="h-9 text-xs mt-1"
                />
              </div>

              {/* Fees */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl bg-slate-50 p-3 border border-slate-200/80">
                <div>
                  <Label className="text-[11px] font-semibold">Online Fee (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editingCourse.feeOnline}
                    onChange={(e) =>
                      setEditingCourse((prev) =>
                        prev ? { ...prev, feeOnline: Math.max(0, Number(e.target.value) || 0) } : prev
                      )
                    }
                    className="h-8 text-xs font-bold mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-semibold">Classroom Fee (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editingCourse.feeOffline}
                    onChange={(e) =>
                      setEditingCourse((prev) =>
                        prev ? { ...prev, feeOffline: Math.max(0, Number(e.target.value) || 0) } : prev
                      )
                    }
                    className="h-8 text-xs font-bold mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-semibold">Hybrid Fee (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editingCourse.feeHybrid}
                    onChange={(e) =>
                      setEditingCourse((prev) =>
                        prev ? { ...prev, feeHybrid: Math.max(0, Number(e.target.value) || 0) } : prev
                      )
                    }
                    className="h-8 text-xs font-bold mt-1"
                  />
                </div>
                <div>
                  <Label className="text-[11px] font-semibold">Seat Deposit (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={editingCourse.bookingDeposit}
                    onChange={(e) =>
                      setEditingCourse((prev) =>
                        prev ? { ...prev, bookingDeposit: Math.max(0, Number(e.target.value) || 0) } : prev
                      )
                    }
                    className="h-8 text-xs font-bold mt-1"
                  />
                </div>
              </div>

              {/* Start Dates & Languages */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Batch Start Dates</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {editingCourse.startDates.map((d) => (
                      <Badge key={d} variant="outline" className="gap-1.5 pr-1">
                        <span>{d}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setEditingCourse((prev) =>
                              prev
                                ? { ...prev, startDates: prev.startDates.filter((x) => x !== d) }
                                : prev
                            )
                          }
                          className="text-rose-500 hover:text-rose-700 cursor-pointer"
                        >
                          ×
                        </button>
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <Input
                      value={newStartDateInput}
                      onChange={(e) => setNewStartDateInput(e.target.value)}
                      placeholder="e.g. 15 June, 2026"
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const clean = newStartDateInput.trim();
                        if (!clean) return;
                        setEditingCourse((prev) =>
                          prev && !prev.startDates.includes(clean)
                            ? { ...prev, startDates: [...prev.startDates, clean] }
                            : prev
                        );
                        setNewStartDateInput('');
                      }}
                      className="h-8 text-xs cursor-pointer"
                    >
                      Add
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-semibold">Allowed Languages</Label>
                  <div className="flex items-center gap-2 pt-1">
                    {['English', 'Hindi'].map((lang) => {
                      const active = editingCourse.languages.includes(lang);
                      return (
                        <button
                          key={lang}
                          type="button"
                          onClick={() =>
                            setEditingCourse((prev) => {
                              if (!prev) return prev;
                              const next = active
                                ? prev.languages.filter((l) => l !== lang)
                                : [...prev.languages, lang];
                              return { ...prev, languages: next.length ? next : ['English'] };
                            })
                          }
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                            active
                              ? 'bg-[#EEF3FC] border-[#155EEF] text-[#0B1F4B]'
                              : 'bg-white border-slate-200 text-slate-500'
                          }`}
                        >
                          {lang}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* About Sections */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold">About the Course Sections</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setEditingCourse((prev) =>
                        prev
                          ? {
                              ...prev,
                              aboutSections: [
                                ...prev.aboutSections,
                                {
                                  ...EMPTY_ABOUT_SECTION_TEMPLATE,
                                  id: `sec-${Date.now()}`,
                                  points: [...EMPTY_ABOUT_SECTION_TEMPLATE.points],
                                },
                              ],
                            }
                          : prev
                      )
                    }
                    className="h-7 text-[11px] cursor-pointer"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Add Section
                  </Button>
                </div>

                {editingCourse.aboutSections.map((sec: AboutSection, idx: number) => (
                  <div key={`${sec.id}-${idx}`} className="rounded-lg border border-slate-200 p-3 space-y-2">
                    <div className="flex items-center gap-2">
                      <Input
                        value={sec.title}
                        onChange={(e) =>
                          setEditingCourse((prev) => {
                            if (!prev) return prev;
                            const next = prev.aboutSections.map((s, sIdx) =>
                              sIdx === idx ? { ...s, title: e.target.value } : s
                            );
                            return { ...prev, aboutSections: next };
                          })
                        }
                        placeholder="Section heading"
                        className="h-8 text-xs font-semibold flex-1"
                      />
                      <Select
                        value={sec.illustrationType}
                        onValueChange={(v) =>
                          setEditingCourse((prev) => {
                            if (!prev) return prev;
                            const next = prev.aboutSections.map((s, sIdx) =>
                              sIdx === idx ? { ...s, illustrationType: v as AboutSection['illustrationType'] } : s
                            );
                            return { ...prev, aboutSections: next };
                          })
                        }
                      >
                        <SelectTrigger className="w-36 h-8 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="concept">Concept Graphic</SelectItem>
                          <SelectItem value="material">Material Graphic</SelectItem>
                          <SelectItem value="test">Test Graphic</SelectItem>
                          <SelectItem value="doubt">Doubt Graphic</SelectItem>
                        </SelectContent>
                      </Select>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setEditingCourse((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  aboutSections: prev.aboutSections.filter((_, sIdx) => sIdx !== idx),
                                }
                              : prev
                          )
                        }
                        className="h-8 px-2 text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <Textarea
                      rows={3}
                      value={sec.points.join('\n')}
                      onChange={(e) =>
                        setEditingCourse((prev) => {
                          if (!prev) return prev;
                          const lines = e.target.value.split('\n');
                          const next = prev.aboutSections.map((s, sIdx) =>
                            sIdx === idx ? { ...s, points: lines } : s
                          );
                          return { ...prev, aboutSections: next };
                        })
                      }
                      placeholder="One bullet point per line"
                      className="text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          <DialogFooter className="gap-2">
            {!isNewCourse && editingCourse && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  handleDeleteCourse(editingCourse.slug);
                  setEditingCourse(null);
                }}
                className="mr-auto text-rose-600 border-rose-200 hover:bg-rose-50 text-xs cursor-pointer"
              >
                Delete Course
              </Button>
            )}
            <Button type="button" variant="outline" onClick={() => setEditingCourse(null)} className="text-xs">
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveCourseModal} className="bg-[#0B1F4B] text-white text-xs cursor-pointer">
              Apply to Draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* TRACK CARD EDITOR DIALOG */}
      <Dialog open={Boolean(editingTrack)} onOpenChange={(o) => !o && setEditingTrack(null)}>
        <DialogContent className="sm:max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isNewTrack ? 'Add Batch Track Card' : `Edit ${editingTrack?.title}`}</DialogTitle>
            <DialogDescription>Shown on /courses/cbse, /courses/jee, and /courses/neet.</DialogDescription>
          </DialogHeader>

          {editingTrack && (
            <div className="space-y-3 text-xs py-1">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Program</Label>
                  <Select
                    value={editingTrack.programKey}
                    onValueChange={(v) =>
                      setEditingTrack((prev) => (prev ? { ...prev, programKey: v as ProgramKey } : prev))
                    }
                  >
                    <SelectTrigger className="h-9 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cbse">CBSE</SelectItem>
                      <SelectItem value="jee">JEE</SelectItem>
                      <SelectItem value="neet">NEET</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Display Order</Label>
                  <Input
                    type="number"
                    min={1}
                    value={editingTrack.order}
                    onChange={(e) =>
                      setEditingTrack((prev) => (prev ? { ...prev, order: Number(e.target.value) || 1 } : prev))
                    }
                    className="h-9 text-xs mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Card Title *</Label>
                  <Input
                    value={editingTrack.title}
                    onChange={(e) =>
                      setEditingTrack((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                    }
                    className="h-9 text-xs font-bold mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Tag Badge</Label>
                  <Input
                    value={editingTrack.tag}
                    onChange={(e) =>
                      setEditingTrack((prev) => (prev ? { ...prev, tag: e.target.value } : prev))
                    }
                    className="h-9 text-xs mt-1"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Target Audience</Label>
                  <Input
                    value={editingTrack.audience}
                    onChange={(e) =>
                      setEditingTrack((prev) => (prev ? { ...prev, audience: e.target.value } : prev))
                    }
                    className="h-9 text-xs mt-1"
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Class Filter Value</Label>
                  <Select
                    value={editingTrack.classGroup || 'Class 11'}
                    onValueChange={(v) =>
                      setEditingTrack((prev) => (prev ? { ...prev, classGroup: v as any } : prev))
                    }
                  >
                    <SelectTrigger className="h-9 text-xs mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STUDIO_CLASSES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Linked Course Detail URL</Label>
                <Input
                  value={editingTrack.ctaHref}
                  onChange={(e) =>
                    setEditingTrack((prev) => (prev ? { ...prev, ctaHref: e.target.value } : prev))
                  }
                  placeholder="/courses/class-11-jee"
                  className="h-9 text-xs font-mono mt-1"
                />
              </div>

              <div>
                <Label className="text-xs font-semibold block mb-1">Streams Tagged on Card</Label>
                <div className="flex flex-wrap gap-1.5">
                  {STUDIO_STREAMS.map((st) => {
                    const active = editingTrack.streams?.includes(st);
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setEditingTrack((prev) => {
                            if (!prev) return prev;
                            const curr = prev.streams || [];
                            const next = active ? curr.filter((x) => x !== st) : [...curr, st];
                            return { ...prev, streams: next };
                          })
                        }
                        className={`px-2 py-1 rounded text-[11px] font-semibold border cursor-pointer ${
                          active
                            ? 'bg-[#EEF3FC] border-[#155EEF] text-[#0B1F4B]'
                            : 'bg-white border-slate-200 text-slate-500'
                        }`}
                      >
                        {formatStreamOptionLabel(st)}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold">Bullet Highlights (1 per line)</Label>
                <Textarea
                  rows={3}
                  value={editingTrack.highlights.join('\n')}
                  onChange={(e) =>
                    setEditingTrack((prev) =>
                      prev ? { ...prev, highlights: e.target.value.split('\n').filter(Boolean) } : prev
                    )
                  }
                  className="text-xs mt-1"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditingTrack(null)} className="text-xs">
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveTrackModal} className="bg-[#0B1F4B] text-white text-xs cursor-pointer">
              Apply to Draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* BRANCH EDITOR DIALOG */}
      <Dialog open={Boolean(editingBranch)} onOpenChange={(o) => !o && setEditingBranch(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{isNewBranch ? 'Add Delhi Branch' : `Edit ${editingBranch?.name}`}</DialogTitle>
          </DialogHeader>
          {editingBranch && (
            <div className="space-y-3 text-xs py-1">
              <div>
                <Label className="text-xs font-semibold">Branch Display Name *</Label>
                <Input
                  value={editingBranch.name}
                  onChange={(e) =>
                    setEditingBranch((prev) =>
                      prev
                        ? {
                            ...prev,
                            name: e.target.value,
                            id: isNewBranch ? slugifyId(e.target.value) : prev.id,
                          }
                        : prev
                    )
                  }
                  placeholder="e.g. Rohini"
                  className="h-9 text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">City Label</Label>
                <Input
                  value={editingBranch.label}
                  onChange={(e) =>
                    setEditingBranch((prev) => (prev ? { ...prev, label: e.target.value } : prev))
                  }
                  placeholder="e.g. Rohini, Delhi"
                  className="h-9 text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Full Address</Label>
                <Textarea
                  rows={2}
                  value={editingBranch.address}
                  onChange={(e) =>
                    setEditingBranch((prev) => (prev ? { ...prev, address: e.target.value } : prev))
                  }
                  className="text-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs font-semibold">Sort Order</Label>
                <Input
                  type="number"
                  min={1}
                  value={editingBranch.order}
                  onChange={(e) =>
                    setEditingBranch((prev) => (prev ? { ...prev, order: Number(e.target.value) || 1 } : prev))
                  }
                  className="h-9 text-xs mt-1"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setEditingBranch(null)} className="text-xs">
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveBranchModal} className="bg-[#0B1F4B] text-white text-xs cursor-pointer">
              Apply to Draft
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* RESET CONFIRM */}
      <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset Courses We Offer to Defaults?</AlertDialogTitle>
            <AlertDialogDescription>
              This restores the default JEE, NEET, and CBSE programs, batch cards, course details, branches, and ₹0 test mode setting.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleResetDefaults} className="bg-rose-600 hover:bg-rose-700 text-white">
              Yes, Restore Defaults
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
