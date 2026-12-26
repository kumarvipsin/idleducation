'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  createPyqPaper,
  deletePyqPaper,
  getAdminPyqPapers,
  migrateLegacyPyqPapers,
  previewLegacyPyqMigration,
  togglePyqPaperStatus,
  updatePyqPaper,
} from '@/app/actions';
import type {
  PyqPaperLanguage,
  PyqPublishStatus,
  TPyqPaperRecord,
} from '@/app/actions/types';
import { PYQ_EXAM_TYPE_PRESETS } from '@/lib/pyq-data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  AlertTriangle,
  DatabaseBackup,
  Edit,
  ExternalLink,
  PlusCircle,
  Trash2,
} from 'lucide-react';

const MAX_PDF_BYTES = 25 * 1024 * 1024;
const CLASS_SUGGESTIONS = ['Class 10', 'Class 12', 'Class 9', 'Class 11'];
const SUBJECT_SUGGESTIONS = [
  'Maths',
  'Science',
  'English',
  'Social Studies',
  'Physics',
  'Chemistry',
  'Biology',
  'Accountancy',
  'Economics',
  'Business Studies',
  'Political Science',
  'History',
  'Geography',
];

function downloadJsonBackup(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function getExamTypeBadgeClass(examType: string) {
  if (examType === 'compartment' || examType === 're-exam') {
    return 'bg-amber-50 text-amber-800 border-amber-200';
  }
  if (examType === 'basic') {
    return 'bg-violet-50 text-violet-800 border-violet-200';
  }
  return 'bg-blue-50 text-blue-800 border-blue-200';
}

function PyqPaperForm({
  paper,
  onSuccess,
}: {
  paper?: TPyqPaperRecord | null;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const isPresetType = paper
    ? PYQ_EXAM_TYPE_PRESETS.some((p) => p.key === paper.examType)
    : true;

  const [className, setClassName] = useState(paper?.className || 'Class 10');
  const [subjectName, setSubjectName] = useState(paper?.subjectName || '');
  const [language, setLanguage] = useState<PyqPaperLanguage>(paper?.language || 'english');
  const [year, setYear] = useState<string>(
    String(paper?.year || new Date().getFullYear())
  );
  const [examTypeSelect, setExamTypeSelect] = useState(
    isPresetType ? paper?.examType || 'main-board' : '__custom__'
  );
  const [customExamType, setCustomExamType] = useState(
    isPresetType ? '' : paper?.examTypeLabel || paper?.examType || ''
  );
  const [setName, setSetName] = useState(paper?.setName || '');
  const [displayTitle, setDisplayTitle] = useState(paper?.displayTitle || '');
  const [status, setStatus] = useState<PyqPublishStatus>(paper?.status || 'draft');
  const [existingPdfUrl, setExistingPdfUrl] = useState(paper?.pdfUrl || '');
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (!file) {
      setPdfFile(null);
      return;
    }
    if (file.size > MAX_PDF_BYTES) {
      toast({
        variant: 'destructive',
        title: 'File too large',
        description: 'Maximum allowed PDF size is 25 MB.',
      });
      e.target.value = '';
      return;
    }
    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      toast({
        variant: 'destructive',
        title: 'Invalid file type',
        description: 'Please select a valid .pdf file.',
      });
      e.target.value = '';
      return;
    }
    setPdfFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!className.trim() || !subjectName.trim()) {
      toast({
        variant: 'destructive',
        title: 'Missing fields',
        description: 'Class and Subject are required.',
      });
      return;
    }
    const chosenExamType =
      examTypeSelect === '__custom__' ? customExamType.trim() : examTypeSelect;
    if (!chosenExamType) {
      toast({
        variant: 'destructive',
        title: 'Missing examination type',
        description: 'Select an examination type or enter a custom category.',
      });
      return;
    }
    if (!paper && !pdfFile && !existingPdfUrl.trim()) {
      toast({
        variant: 'destructive',
        title: 'PDF required',
        description: 'Upload a PDF file or provide an existing PDF URL.',
      });
      return;
    }

    setIsSubmitting(true);
    const formData = new FormData();
    formData.append('className', className.trim());
    formData.append('subjectName', subjectName.trim());
    formData.append('language', language);
    formData.append('year', year);
    formData.append('examType', chosenExamType);
    if (examTypeSelect === '__custom__') {
      formData.append('examTypeLabel', customExamType.trim());
    }
    formData.append('setName', setName.trim());
    formData.append('displayTitle', displayTitle.trim());
    formData.append('status', status);
    if (existingPdfUrl.trim()) {
      formData.append('pdfUrl', existingPdfUrl.trim());
    }
    if (pdfFile) {
      formData.append('pdf', pdfFile);
    }

    const result = paper
      ? await updatePyqPaper(paper.id, formData)
      : await createPyqPaper(formData);

    setIsSubmitting(false);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
      onSuccess();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <ScrollArea className="max-h-[65vh] pr-3">
        <div className="grid gap-4 py-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="pyq-class">Class *</Label>
              <Input
                id="pyq-class"
                list="pyq-class-options"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="e.g., Class 10"
                required
              />
              <datalist id="pyq-class-options">
                {CLASS_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pyq-subject">Subject *</Label>
              <Input
                id="pyq-subject"
                list="pyq-subject-options"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="e.g., Maths"
                required
              />
              <datalist id="pyq-subject-options">
                {SUBJECT_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1.5">
              <Label>Language *</Label>
              <Select
                value={language}
                onValueChange={(v) => setLanguage(v as PyqPaperLanguage)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="hindi">Hindi</SelectItem>
                  <SelectItem value="bilingual">Bilingual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pyq-year">Year *</Label>
              <Input
                id="pyq-year"
                type="number"
                min={2000}
                max={2100}
                value={year}
                onChange={(e) => setYear(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Status *</Label>
              <Select
                value={status}
                onValueChange={(v) => setStatus(v as PyqPublishStatus)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draft (Hidden)</SelectItem>
                  <SelectItem value="published">Published (Live)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Examination Type *</Label>
              <Select value={examTypeSelect} onValueChange={setExamTypeSelect}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PYQ_EXAM_TYPE_PRESETS.map((preset) => (
                    <SelectItem key={preset.key} value={preset.key}>
                      {preset.label}
                    </SelectItem>
                  ))}
                  <SelectItem value="__custom__">Custom Category...</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="pyq-set">Set Name / Number</Label>
              <Input
                id="pyq-set"
                value={setName}
                onChange={(e) => setSetName(e.target.value)}
                placeholder="e.g., Set 1 (optional)"
              />
            </div>
          </div>

          {examTypeSelect === '__custom__' && (
            <div className="space-y-1.5">
              <Label htmlFor="pyq-custom-type">Custom Examination Category *</Label>
              <Input
                id="pyq-custom-type"
                value={customExamType}
                onChange={(e) => setCustomExamType(e.target.value)}
                placeholder="e.g., Improvement Examination"
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="pyq-display-title">Display Title (optional)</Label>
            <Input
              id="pyq-display-title"
              value={displayTitle}
              onChange={(e) => setDisplayTitle(e.target.value)}
              placeholder="Auto-generated from Exam Type + Set if left blank"
            />
          </div>

          <div className="space-y-2 rounded-lg border p-3 bg-muted/30">
            <Label htmlFor="pyq-pdf-file">
              Upload PDF {paper ? '(leave empty to keep current file)' : '*'}
            </Label>
            <Input
              id="pyq-pdf-file"
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
            />
            <p className="text-xs text-muted-foreground">
              Only valid PDF documents (.pdf), up to 25 MB. Stored securely in Google Cloud Storage (`idlcloud`).
            </p>
            {existingPdfUrl && (
              <div className="pt-1 flex items-center justify-between gap-2 text-xs">
                <span className="text-muted-foreground truncate">
                  Current: {paper?.fileMetadata?.fileName || existingPdfUrl}
                </span>
                <Link
                  href={existingPdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline inline-flex items-center gap-1 shrink-0"
                >
                  View <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="pyq-pdf-url">Or Existing PDF URL (optional)</Label>
            <Input
              id="pyq-pdf-url"
              type="url"
              value={existingPdfUrl}
              onChange={(e) => setExistingPdfUrl(e.target.value)}
              placeholder="https://storage.googleapis.com/idlcloud/..."
            />
          </div>
        </div>
      </ScrollArea>

      <DialogFooter>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting
            ? 'Saving...'
            : paper
              ? 'Update Paper'
              : status === 'published'
                ? 'Publish Paper'
                : 'Save as Draft'}
        </Button>
      </DialogFooter>
    </form>
  );
}

export default function AdminPreviousYearQuestionsPage() {
  const [papers, setPapers] = useState<TPyqPaperRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPaper, setEditingPaper] = useState<TPyqPaperRecord | null>(null);
  const [deletingPaper, setDeletingPaper] = useState<TPyqPaperRecord | null>(null);
  const [migrating, setMigrating] = useState(false);

  // Filters
  const [filterClass, setFilterClass] = useState('all');
  const [filterLang, setFilterLang] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterYear, setFilterYear] = useState('all');

  const { toast } = useToast();

  const fetchPapers = useCallback(async () => {
    setLoading(true);
    setAuthError(null);
    const result = await getAdminPyqPapers();
    if (result.success) {
      setPapers(result.data);
    } else {
      setPapers([]);
      setAuthError(result.message || 'Unable to load PYQ papers.');
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchPapers();
  }, [fetchPapers]);

  const classOptions = useMemo(
    () => Array.from(new Set(papers.map((p) => p.className))).sort(),
    [papers]
  );
  const yearOptions = useMemo(
    () => Array.from(new Set(papers.map((p) => String(p.year)))).sort((a, b) => Number(b) - Number(a)),
    [papers]
  );

  const filteredPapers = useMemo(
    () =>
      papers.filter((p) => {
        if (filterClass !== 'all' && p.className !== filterClass) return false;
        if (filterLang !== 'all' && p.language !== filterLang) return false;
        if (filterStatus !== 'all' && p.status !== filterStatus) return false;
        if (filterYear !== 'all' && String(p.year) !== filterYear) return false;
        return true;
      }),
    [papers, filterClass, filterLang, filterStatus, filterYear]
  );

  const stats = useMemo(
    () => ({
      total: papers.length,
      published: papers.filter((p) => p.status === 'published').length,
      draft: papers.filter((p) => p.status === 'draft').length,
      flagged: papers.filter((p) => p.needsVerification).length,
    }),
    [papers]
  );

  const handleToggleStatus = async (paper: TPyqPaperRecord) => {
    const nextStatus: PyqPublishStatus =
      paper.status === 'published' ? 'draft' : 'published';
    const result = await togglePyqPaperStatus(paper.id, nextStatus);
    if (result.success) {
      toast({ title: 'Updated', description: result.message });
      fetchPapers();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
  };

  const handleDelete = async () => {
    if (!deletingPaper) return;
    const result = await deletePyqPaper(deletingPaper.id);
    if (result.success) {
      toast({ title: 'Deleted', description: result.message });
      fetchPapers();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
    setDeletingPaper(null);
  };

  const handleLegacyMigration = async () => {
    setMigrating(true);
    try {
      const preview = await previewLegacyPyqMigration();
      if (!preview.success) {
        toast({ variant: 'destructive', title: 'Migration check failed', description: preview.message });
        return;
      }
      if (preview.backupJson) {
        downloadJsonBackup(
          `pyq-legacy-backup-${new Date().toISOString().slice(0, 10)}.json`,
          preview.backupJson
        );
      }
      if (preview.legacyDocsCount === 0) {
        toast({
          title: 'Nothing to migrate',
          description: 'No legacy records found in previousYearQuestions. Empty backup downloaded.',
        });
        return;
      }
      const run = await migrateLegacyPyqPapers();
      if (run.success) {
        toast({ title: 'Migration Complete', description: run.message });
        fetchPapers();
      } else {
        toast({ variant: 'destructive', title: 'Migration Error', description: run.message });
      }
    } finally {
      setMigrating(false);
    }
  };

  return (
    <Dialog
      open={isDialogOpen}
      onOpenChange={(open) => {
        if (!open) setEditingPaper(null);
        setIsDialogOpen(open);
      }}
    >
      <AlertDialog
        open={!!deletingPaper}
        onOpenChange={(open) => !open && setDeletingPaper(null)}
      >
        <Card>
          <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle>Manage Previous Year Question Papers (PYQ)</CardTitle>
              <CardDescription>
                One record per paper/set — organized by Class, Subject, Language, Year, Examination Type, and Set.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleLegacyMigration}
                disabled={migrating}
              >
                <DatabaseBackup className="mr-2 h-4 w-4" />
                {migrating ? 'Checking...' : 'Backup & Migrate Legacy'}
              </Button>
              <Button
                onClick={() => {
                  setEditingPaper(null);
                  setIsDialogOpen(true);
                }}
              >
                <PlusCircle className="mr-2 h-4 w-4" /> Add PYQ Paper
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Compact Status Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
              <div className="rounded-lg border px-3 py-2 bg-muted/20">
                <div className="text-xs text-muted-foreground">Total Records</div>
                <div className="text-lg font-bold tabular-nums">{stats.total}</div>
              </div>
              <div className="rounded-lg border px-3 py-2 bg-emerald-50/60 border-emerald-200/70">
                <div className="text-xs text-emerald-700">Published</div>
                <div className="text-lg font-bold text-emerald-800 tabular-nums">{stats.published}</div>
              </div>
              <div className="rounded-lg border px-3 py-2 bg-slate-50 border-slate-200">
                <div className="text-xs text-slate-600">Draft</div>
                <div className="text-lg font-bold text-slate-800 tabular-nums">{stats.draft}</div>
              </div>
              <div className="rounded-lg border px-3 py-2 bg-amber-50/70 border-amber-200/80">
                <div className="text-xs text-amber-800">Needs Review</div>
                <div className="text-lg font-bold text-amber-900 tabular-nums">{stats.flagged}</div>
              </div>
            </div>

            {/* Filters */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <Select value={filterClass} onValueChange={setFilterClass}>
                <SelectTrigger><SelectValue placeholder="Class" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Classes</SelectItem>
                  {classOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterLang} onValueChange={setFilterLang}>
                <SelectTrigger><SelectValue placeholder="Language" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Languages</SelectItem>
                  <SelectItem value="english">English</SelectItem>
                  <SelectItem value="hindi">Hindi</SelectItem>
                  <SelectItem value="bilingual">Bilingual</SelectItem>
                </SelectContent>
              </Select>
              <Select value={filterYear} onValueChange={setFilterYear}>
                <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  {yearOptions.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {authError && (
              <div className="rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                {authError}
              </div>
            )}

            <ScrollArea className="h-[calc(100vh-380px)] min-h-[280px]">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Paper / Set</TableHead>
                    <TableHead>Class</TableHead>
                    <TableHead>Subject</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Year</TableHead>
                    <TableHead>Exam Type</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    [...Array(5)].map((_, i) => (
                      <TableRow key={i}>
                        <TableCell colSpan={8}><Skeleton className="h-8 w-full" /></TableCell>
                      </TableRow>
                    ))
                  ) : filteredPapers.length > 0 ? (
                    filteredPapers.map((paper) => (
                      <TableRow key={paper.id}>
                        <TableCell className="font-medium">
                          <div className="flex flex-col gap-0.5">
                            <span>{paper.setName || paper.displayTitle}</span>
                            {paper.needsVerification && (
                              <span className="inline-flex items-center gap-1 text-[11px] text-amber-700 font-medium">
                                <AlertTriangle className="h-3 w-3" /> Needs manual review
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{paper.className}</TableCell>
                        <TableCell>{paper.subjectName}</TableCell>
                        <TableCell className="capitalize">{paper.language}</TableCell>
                        <TableCell className="tabular-nums">{paper.year}</TableCell>
                        <TableCell>
                          <Badge
                            variant="outline"
                            className={getExamTypeBadgeClass(paper.examType)}
                          >
                            {paper.examTypeLabel}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(paper)}
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border cursor-pointer transition-colors ${
                              paper.status === 'published'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                            }`}
                          >
                            {paper.status === 'published' ? 'Published' : 'Draft'}
                          </button>
                        </TableCell>
                        <TableCell className="text-right whitespace-nowrap space-x-1.5">
                          {paper.pdfUrl && (
                            <Button variant="ghost" size="icon" asChild title="View PDF">
                              <Link href={paper.pdfUrl} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4" />
                              </Link>
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => {
                              setEditingPaper(paper);
                              setIsDialogOpen(true);
                            }}
                            title="Edit Paper"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => setDeletingPaper(paper)}
                            title="Delete Paper"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center h-24 text-muted-foreground">
                        No PYQ paper records found. Click &ldquo;Add PYQ Paper&rdquo; to upload one.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </ScrollArea>
          </CardContent>
        </Card>

        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{editingPaper ? 'Edit' : 'Add'} PYQ Paper</DialogTitle>
            <DialogDescription>
              Each record represents one downloadable question paper / set. Draft papers remain hidden from students.
            </DialogDescription>
          </DialogHeader>
          <PyqPaperForm
            paper={editingPaper}
            onSuccess={() => {
              setIsDialogOpen(false);
              setEditingPaper(null);
              fetchPapers();
            }}
          />
        </DialogContent>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this PYQ paper?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove{' '}
              <span className="font-semibold">
                {deletingPaper?.className} {deletingPaper?.subjectName} ({deletingPaper?.year}) –{' '}
                {deletingPaper?.setName || deletingPaper?.displayTitle}
              </span>
              . Its GCS PDF file will only be deleted if no other record references it.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
}
