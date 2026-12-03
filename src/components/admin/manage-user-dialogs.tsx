'use client';

import React, { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import {
  Briefcase,
  Building2,
  Calendar as CalendarIcon,
  Check,
  Droplets,
  GraduationCap,
  Home,
  Image as ImageIcon,
  Instagram,
  Facebook,
  Twitter,
  Mail,
  Phone,
  Shield,
  Trash2,
  Upload,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { GcsImage } from '@/components/gcs-image';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  addAdmin,
  addStudent,
  editAdminProfile,
  editStudentProfile,
  editTeacher,
  signUpUser,
} from '@/app/actions';
import { IDL_BRANCHES } from '@/types/fee-management';
import {
  extractRecordBranchIds,
  formatBranchSummary,
  getBranchDisplayName,
  normalizeBranchId,
} from '@/lib/branch-utils';

export interface ManagedUserRecord {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  status: 'pending' | 'approved' | 'inactive';
  photoURL?: string;
  phone?: string;
  address?: string;
  dob?: string;
  bloodGroup?: string;
  branchId?: string;
  branchIds?: string[];
  branchName?: string;
  studentClass?: string;
  selectedCourse?: string;
  selectedStream?: string;
  teacherIds?: string[];
  designation?: string;
  experience?: string;
  biography?: string;
  createdAt?: string;
  socialLinks?: {
    instagram?: string;
    facebook?: string;
    twitter?: string;
  };
}

const STUDENT_CLASS_OPTIONS = [
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
  'Class 12 PASS',
  'IIT-JEE',
  'NEET',
  'CUET (UG)',
  'CBSE Board',
  'Olympiad',
  'GATE',
  'CLAT',
  'SSC',
  'Delhi Police',
  'NIOS',
];

const studentSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  email: z.string().email('Please enter a valid email.').optional().or(z.literal('')),
  password: z.string().min(6, 'Password must be at least 6 characters.').optional().or(z.literal('')),
  branchId: z.string().optional(),
  studentClass: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  dob: z.string().optional(),
  bloodGroup: z.string().optional(),
  biography: z.string().optional(),
  instagram: z.string().url().optional().or(z.literal('')),
  facebook: z.string().url().optional().or(z.literal('')),
  twitter: z.string().url().optional().or(z.literal('')),
});

const teacherSchema = z.object({
  name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }).optional().or(z.literal('')),
  branchIds: z.array(z.string()).min(1, { message: 'Please select at least one branch.' }),
  designation: z.string().min(2, { message: 'Designation is required.' }),
  experience: z.string().min(2, { message: 'Experience is required.' }),
  biography: z.string().optional(),
  instagram: z.string().url().optional().or(z.literal('')),
  facebook: z.string().url().optional().or(z.literal('')),
  twitter: z.string().url().optional().or(z.literal('')),
});

const adminSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  email: z.string().email('Please enter a valid email.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').optional().or(z.literal('')),
  phone: z.string().optional(),
  address: z.string().optional(),
  dob: z.date().optional(),
  bloodGroup: z.string().optional(),
  branchId: z.string().optional(),
});

type StudentFormValues = z.infer<typeof studentSchema>;
type TeacherFormValues = z.infer<typeof teacherSchema>;
type AdminFormValues = z.infer<typeof adminSchema>;

function usePhotoUploadState() {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRemovePhoto(false);
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setPhotoPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setRemovePhoto(true);
    setPhotoPreview(null);
    setPhotoFile(null);
  };

  return { photoFile, photoPreview, removePhoto, handleFileChange, handleRemovePhoto };
}

function PhotoUploadRow({
  inputId,
  existingPhotoUrl,
  name,
  photoPreview,
  removePhoto,
  onFileChange,
  onRemove,
}: {
  inputId: string;
  existingPhotoUrl?: string;
  name?: string;
  photoPreview: string | null;
  removePhoto: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}) {
  const hasPhoto = Boolean(photoPreview || existingPhotoUrl) && !removePhoto;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-3 py-2.5">
      <Avatar className="h-12 w-12 shrink-0 border border-slate-200 dark:border-slate-700">
        {photoPreview && !removePhoto ? (
          <AvatarImage src={photoPreview} />
        ) : existingPhotoUrl && !removePhoto ? (
          <GcsImage filePath={existingPhotoUrl} alt={name || ''} width={48} height={48} className="rounded-full object-cover" />
        ) : (
          <AvatarFallback><ImageIcon className="h-4 w-4 text-muted-foreground" /></AvatarFallback>
        )}
      </Avatar>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          onClick={() => document.getElementById(inputId)?.click()}
          variant="outline"
          size="sm"
          className="h-7 px-2.5 text-xs font-medium"
        >
          <Upload className="w-3.5 h-3.5 mr-1.5" />
          {hasPhoto ? 'Change Photo' : 'Upload Photo'}
        </Button>
        <Input id={inputId} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
        {hasPhoto && (
          <Button
            type="button"
            onClick={onRemove}
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            Remove
          </Button>
        )}
      </div>
    </div>
  );
}

export function StudentFormDialogContent({
  student,
  defaultBranchId,
  isBranchAdmin,
  onSuccess,
}: {
  student: ManagedUserRecord | null;
  defaultBranchId?: string;
  isBranchAdmin: boolean;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const photo = usePhotoUploadState();

  const existingBranch = normalizeBranchId(student?.branchId || student?.branchName);
  const resolvedDefaultBranch =
    existingBranch && existingBranch !== 'all'
      ? existingBranch
      : defaultBranchId && defaultBranchId !== 'all'
        ? defaultBranchId
        : '';

  const currentCourseValue = student?.selectedCourse || student?.studentClass || '';
  const classOptions =
    currentCourseValue && !STUDENT_CLASS_OPTIONS.includes(currentCourseValue)
      ? [currentCourseValue, ...STUDENT_CLASS_OPTIONS]
      : STUDENT_CLASS_OPTIONS;

  const form = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: student?.name || '',
      email: student?.email || '',
      password: '',
      branchId: resolvedDefaultBranch,
      studentClass: currentCourseValue,
      phone: student?.phone || '',
      address: student?.address || '',
      dob: student?.dob ? student.dob.split('T')[0] : '',
      bloodGroup: student?.bloodGroup || '',
      biography: student?.biography || '',
      instagram: student?.socialLinks?.instagram || '',
      facebook: student?.socialLinks?.facebook || '',
      twitter: student?.socialLinks?.twitter || '',
    },
  });

  const onSubmit: SubmitHandler<StudentFormValues> = async (data) => {
    if (!student) {
      if (!data.email || !z.string().email().safeParse(data.email).success) {
        form.setError('email', { message: 'Please enter a valid email.' });
        return;
      }
      if (!data.password || data.password.length < 6) {
        form.setError('password', { message: 'Password must be at least 6 characters.' });
        return;
      }
    }

    setIsSubmitting(true);
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (student && (key === 'email' || key === 'password')) return;
      if (value !== undefined && value !== null) {
        if (key === 'studentClass' || key === 'branchId') {
          formData.append(key, String(value));
        } else if (value) {
          formData.append(key, String(value));
        }
      }
    });
    if (photo.photoFile) formData.append('photo', photo.photoFile);
    if (student && photo.removePhoto) formData.append('removePhoto', 'true');

    const result = student
      ? await editStudentProfile(student.id, formData)
      : await addStudent(formData);

    if (result.success) {
      toast({
        title: student ? 'Student Updated' : 'Student Added',
        description: result.message,
      });
      onSuccess();
    } else {
      toast({ variant: 'destructive', title: 'Error', description: result.message });
    }
    setIsSubmitting(false);
  };

  return (
    <DialogContent className="sm:max-w-[440px] p-5 gap-3">
      <DialogHeader className="space-y-0.5">
        <DialogTitle className="text-base font-bold">
          {student ? 'Edit Student' : 'Add Student'}
        </DialogTitle>
        <DialogDescription className="text-xs">
          {student
            ? `Update profile and enrollment details for ${student.name}.`
            : 'Create a new student account and assign course or branch.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <ScrollArea className="max-h-[60vh] w-full pr-3">
            <div className="space-y-3 py-0.5">
              <PhotoUploadRow
                inputId="student-photo-upload"
                existingPhotoUrl={student?.photoURL}
                name={student?.name}
                photoPreview={photo.photoPreview}
                removePhoto={photo.removePhoto}
                onFileChange={photo.handleFileChange}
                onRemove={photo.handleRemovePhoto}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Full Name</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="Full name" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Email Address</FormLabel>
                    <FormControl><Input className="h-8 text-xs" type="email" placeholder="student@example.com" {...field} disabled={Boolean(student)} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              </div>

              {!student && (
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Password</FormLabel>
                    <FormControl><Input className="h-8 text-xs" type="password" placeholder="Min 6 characters" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="studentClass" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Course / Class</FormLabel>
                    <FormControl>
                      <select
                        {...field}
                        className="w-full h-8 text-xs border rounded-md px-2.5 bg-background font-medium"
                      >
                        <option value="">No course assigned</option>
                        {classOptions.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />

                {!isBranchAdmin && (
                  <FormField control={form.control} name="branchId" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="text-xs font-medium text-slate-600">Branch</FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="w-full h-8 text-xs border rounded-md px-2.5 bg-background font-medium"
                        >
                          <option value="">Online / Unassigned</option>
                          {IDL_BRANCHES.filter((b) => b.id !== 'all').map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )} />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="phone" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Phone</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="Phone number" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="dob" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Date of Birth</FormLabel>
                    <FormControl><Input className="h-8 text-xs" type="date" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="bloodGroup" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Blood Group</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="e.g., O+" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Address</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="City / Address" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="biography" render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-slate-600">Biography</FormLabel>
                  <FormControl><Textarea rows={2} className="min-h-[56px] text-xs resize-none" placeholder="Short note (optional)..." {...field} /></FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )} />

              <div className="pt-1 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Social Links (Optional)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <FormField control={form.control} name="instagram" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="flex items-center gap-1 text-[11px] text-slate-500"><Instagram className="h-3 w-3" /> Instagram</FormLabel>
                      <FormControl><Input className="h-8 text-xs px-2.5" placeholder="URL" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="facebook" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="flex items-center gap-1 text-[11px] text-slate-500"><Facebook className="h-3 w-3" /> Facebook</FormLabel>
                      <FormControl><Input className="h-8 text-xs px-2.5" placeholder="URL" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="twitter" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="flex items-center gap-1 text-[11px] text-slate-500"><Twitter className="h-3 w-3" /> Twitter</FormLabel>
                      <FormControl><Input className="h-8 text-xs px-2.5" placeholder="URL" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter className="pt-2 border-t border-slate-100">
            <Button type="submit" size="sm" className="h-8 px-4 text-xs font-semibold" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : student ? 'Save Changes' : 'Add Student'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}

export function TeacherFormDialogContent({
  teacher,
  defaultBranchId,
  isBranchAdmin,
  onSuccess,
}: {
  teacher: ManagedUserRecord | null;
  defaultBranchId?: string;
  isBranchAdmin: boolean;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const photo = usePhotoUploadState();
  const selectableBranches = IDL_BRANCHES.filter((b) => b.id !== 'all');
  const allBranchIds = selectableBranches.map((b) => b.id);

  const rawExisting = teacher ? extractRecordBranchIds(teacher) : [];
  const existingBranchIds = rawExisting.includes('all')
    ? allBranchIds
    : rawExisting.filter((id) => id !== 'all');

  const fallbackBranch =
    defaultBranchId && defaultBranchId !== 'all' ? defaultBranchId : 'budh-vihar';
  const resolvedDefaultBranches =
    existingBranchIds.length > 0 ? existingBranchIds : [fallbackBranch];

  const form = useForm<TeacherFormValues>({
    resolver: zodResolver(teacherSchema),
    defaultValues: {
      name: teacher?.name || '',
      email: teacher?.email || '',
      password: '',
      branchIds: resolvedDefaultBranches,
      designation: teacher?.designation || '',
      experience: teacher?.experience || '',
      biography: teacher?.biography || '',
      instagram: teacher?.socialLinks?.instagram || '',
      facebook: teacher?.socialLinks?.facebook || '',
      twitter: teacher?.socialLinks?.twitter || '',
    },
  });

  const selectedBranches = form.watch('branchIds') || [];
  const allSelected = allBranchIds.every((id) => selectedBranches.includes(id));

  const toggleBranch = (branchId: string) => {
    const current = form.getValues('branchIds') || [];
    const next = current.includes(branchId)
      ? current.filter((id) => id !== branchId)
      : [...current, branchId];
    form.setValue('branchIds', next, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit: SubmitHandler<TeacherFormValues> = async (data) => {
    const chosenBranches = extractRecordBranchIds({ branchIds: data.branchIds }).filter(
      (id) => id !== 'all'
    );
    const primaryBranch = chosenBranches[0] || fallbackBranch;
    const branchLabel =
      chosenBranches.length === 1
        ? getBranchDisplayName(chosenBranches[0], true)
        : formatBranchSummary(chosenBranches);

    let result;
    if (teacher) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'email' && key !== 'password' && key !== 'branchIds' && typeof value === 'string' && value) {
          formData.append(key, value);
        }
      });
      if (!isBranchAdmin) {
        formData.append('branchIds', JSON.stringify(chosenBranches));
      }
      if (photo.photoFile) formData.append('photo', photo.photoFile);
      if (photo.removePhoto) formData.append('removePhoto', 'true');
      result = await editTeacher(teacher.id, formData);
    } else {
      if (!data.password || data.password.length < 6) {
        form.setError('password', { message: 'Password must be at least 6 characters.' });
        return;
      }
      const { instagram, facebook, twitter, branchIds: _ignored, ...restOfData } = data;
      const teacherData = {
        ...restOfData,
        role: 'teacher' as const,
        branchIds: chosenBranches,
        branchId: primaryBranch,
        branchName: branchLabel,
        socialLinks: {
          instagram: instagram || '',
          facebook: facebook || '',
          twitter: twitter || '',
        },
      };
      result = await signUpUser(teacherData as any, photo.photoFile);
    }

    if (result.success) {
      toast({
        title: teacher ? 'Teacher Updated' : 'Teacher Added',
        description: result.message,
      });
      onSuccess();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.message,
      });
    }
  };

  return (
    <DialogContent className="sm:max-w-[440px] p-5 gap-3">
      <DialogHeader className="space-y-0.5">
        <DialogTitle className="text-base font-bold">
          {teacher ? 'Edit Teacher' : 'Add Teacher'}
        </DialogTitle>
        <DialogDescription className="text-xs">
          {teacher
            ? `Update profile details and assigned branches for ${teacher.name}.`
            : 'Create a new teacher account and assign one or more branches.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <ScrollArea className="max-h-[60vh] w-full pr-3">
            <div className="space-y-3 py-0.5">
              <PhotoUploadRow
                inputId="teacher-photo-upload"
                existingPhotoUrl={teacher?.photoURL}
                name={teacher?.name}
                photoPreview={photo.photoPreview}
                removePhoto={photo.removePhoto}
                onFileChange={photo.handleFileChange}
                onRemove={photo.handleRemovePhoto}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="name" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Full Name</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="Full name" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="email" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Email Address</FormLabel>
                    <FormControl><Input className="h-8 text-xs" type="email" placeholder="teacher@example.com" {...field} disabled={Boolean(teacher)} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              </div>

              {!teacher && (
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Password</FormLabel>
                    <FormControl><Input className="h-8 text-xs" type="password" placeholder="Min 6 chars" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              )}

              {!isBranchAdmin && (
                <FormField control={form.control} name="branchIds" render={() => (
                  <FormItem className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <FormLabel className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                        <Building2 className="w-3.5 h-3.5 text-[#2864E8]" />
                        <span>Assigned Branches ({selectedBranches.length})</span>
                      </FormLabel>
                      <button
                        type="button"
                        onClick={() =>
                          form.setValue(
                            'branchIds',
                            allSelected ? [fallbackBranch] : allBranchIds,
                            { shouldValidate: true, shouldDirty: true }
                          )
                        }
                        className="text-[11px] font-semibold text-[#2864E8] hover:underline cursor-pointer"
                      >
                        {allSelected ? 'Reset to 1' : 'Select All Branches'}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {selectableBranches.map((b) => {
                        const checked = selectedBranches.includes(b.id);
                        return (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => toggleBranch(b.id)}
                            className={`h-8 px-2.5 rounded-lg border text-xs font-medium flex items-center justify-between gap-1.5 transition-colors cursor-pointer ${
                              checked
                                ? 'bg-blue-50/90 border-[#2864E8] text-[#1D4ED8] font-semibold dark:bg-blue-950/40 dark:text-blue-300'
                                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300'
                            }`}
                          >
                            <span className="truncate">{b.name}</span>
                            {checked && <Check className="w-3.5 h-3.5 shrink-0 text-[#2864E8]" />}
                          </button>
                        );
                      })}
                    </div>
                    <p className="text-[10.5px] text-slate-400">
                      {selectedBranches.length > 1
                        ? 'Multi-branch access: teacher can switch branches inside Teacher Dashboard.'
                        : 'Select multiple branches if this teacher teaches at more than one center.'}
                    </p>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="designation" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Designation</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="e.g., Maths Faculty" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
                <FormField control={form.control} name="experience" render={({ field }) => (
                  <FormItem className="space-y-1">
                    <FormLabel className="text-xs font-medium text-slate-600">Experience</FormLabel>
                    <FormControl><Input className="h-8 text-xs" placeholder="e.g., 5+ Years" {...field} /></FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="biography" render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-xs font-medium text-slate-600">Biography</FormLabel>
                  <FormControl><Textarea rows={2} className="min-h-[56px] text-xs resize-none" placeholder="Short bio (optional)..." {...field} /></FormControl>
                  <FormMessage className="text-[11px]" />
                </FormItem>
              )} />

              <div className="pt-1 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Social Links (Optional)</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <FormField control={form.control} name="instagram" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="flex items-center gap-1 text-[11px] text-slate-500"><Instagram className="h-3 w-3" /> Instagram</FormLabel>
                      <FormControl><Input className="h-8 text-xs px-2.5" placeholder="URL" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="facebook" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="flex items-center gap-1 text-[11px] text-slate-500"><Facebook className="h-3 w-3" /> Facebook</FormLabel>
                      <FormControl><Input className="h-8 text-xs px-2.5" placeholder="URL" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="twitter" render={({ field }) => (
                    <FormItem className="space-y-1">
                      <FormLabel className="flex items-center gap-1 text-[11px] text-slate-500"><Twitter className="h-3 w-3" /> Twitter</FormLabel>
                      <FormControl><Input className="h-8 text-xs px-2.5" placeholder="URL" {...field} /></FormControl>
                      <FormMessage className="text-[10px]" />
                    </FormItem>
                  )} />
                </div>
              </div>
            </div>
          </ScrollArea>
          <DialogFooter className="pt-2 border-t border-slate-100">
            <Button type="submit" size="sm" className="h-8 px-4 text-xs font-semibold" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Saving...' : teacher ? 'Save Changes' : 'Add Teacher'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}

export function AdminFormDialogContent({
  admin,
  defaultBranchId,
  onSuccess,
}: {
  admin: ManagedUserRecord | null;
  defaultBranchId?: string;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const photo = usePhotoUploadState();

  const initialBranch =
    admin?.branchId ||
    (defaultBranchId && defaultBranchId !== 'all' ? defaultBranchId : 'all');

  const form = useForm<AdminFormValues>({
    resolver: zodResolver(adminSchema),
    defaultValues: {
      name: admin?.name || '',
      email: admin?.email || '',
      password: '',
      phone: admin?.phone || '',
      address: admin?.address || '',
      dob: admin?.dob ? new Date(admin.dob) : undefined,
      bloodGroup: admin?.bloodGroup || '',
      branchId: initialBranch,
    },
  });

  const onSubmit: SubmitHandler<AdminFormValues> = async (data) => {
    setIsSubmitting(true);
    const assignedBranchId = data.branchId || 'all';
    const assignedBranchName =
      assignedBranchId === 'all'
        ? 'All Branches (Super Admin)'
        : getBranchDisplayName(assignedBranchId, true);

    let result;
    if (admin) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (key !== 'password' && key !== 'email' && value) {
          formData.append(key, value instanceof Date ? value.toISOString() : String(value));
        }
      });
      if (photo.photoFile) formData.append('photo', photo.photoFile);
      if (photo.removePhoto) formData.append('removePhoto', 'true');
      formData.append('branchId', assignedBranchId);
      formData.append('branchName', assignedBranchName);
      result = await editAdminProfile(admin.id, formData);
    } else {
      if (!data.password || data.password.length < 6) {
        form.setError('password', { message: 'Password must be at least 6 characters.' });
        setIsSubmitting(false);
        return;
      }
      result = await addAdmin({
        name: data.name,
        email: data.email,
        password: data.password,
        branchId: assignedBranchId,
        branchName: assignedBranchName,
      });
    }

    if (result.success) {
      toast({
        title: admin ? 'Admin Updated' : 'Admin Added',
        description: result.message,
      });
      onSuccess();
    } else {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: result.message,
      });
    }
    setIsSubmitting(false);
  };

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader>
        <DialogTitle>{admin ? 'Edit Admin' : 'Add New Admin'}</DialogTitle>
        <DialogDescription>
          {admin ? `Update administrator details and branch scope for ${admin.name}.` : 'Create a new branch or super administrator account.'}
        </DialogDescription>
      </DialogHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <ScrollArea className="max-h-[60vh] w-full pr-3">
            <div className="space-y-3.5 py-0.5">
              <PhotoUploadRow
                inputId="admin-photo-upload"
                existingPhotoUrl={admin?.photoURL}
                name={admin?.name}
                photoPreview={photo.photoPreview}
                removePhoto={photo.removePhoto}
                onFileChange={photo.handleFileChange}
                onRemove={photo.handleRemovePhoto}
              />
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Full name" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem><FormLabel>Email Address</FormLabel><FormControl><Input type="email" placeholder="admin@example.com" {...field} disabled={Boolean(admin)} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="branchId" render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><Shield className="h-4 w-4 text-[#2864E8]" /> Branch Scope / Access</FormLabel>
                  <FormControl>
                    <select
                      {...field}
                      className="w-full text-xs border rounded-md px-3 py-2 bg-background font-medium"
                    >
                      <option value="all">All Branches (Super Admin)</option>
                      {IDL_BRANCHES.filter((b) => b.id !== 'all').map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name} Branch
                        </option>
                      ))}
                    </select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              {!admin && (
                <FormField control={form.control} name="password" render={({ field }) => (
                  <FormItem><FormLabel>Password</FormLabel><FormControl><Input type="password" placeholder="Min 6 characters" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              )}
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem><FormLabel className="flex items-center gap-2"><Phone className="h-4 w-4" /> Phone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="dob" render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel className="flex items-center gap-2"><CalendarIcon className="h-4 w-4" /> Date of Birth</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button variant="outline" className={cn('pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                          {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date() || date < new Date('1900-01-01')}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField control={form.control} name="bloodGroup" render={({ field }) => (
                  <FormItem><FormLabel className="flex items-center gap-1.5"><Droplets className="h-4 w-4" /> Blood Group</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="address" render={({ field }) => (
                  <FormItem><FormLabel className="flex items-center gap-1.5"><Home className="h-4 w-4" /> Address</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
            </div>
          </ScrollArea>
          <DialogFooter>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : admin ? 'Save Changes' : 'Add Admin'}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </DialogContent>
  );
}

function DetailRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  return (
    <div className="flex items-start gap-2.5 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 px-3 py-2">
      <div className="text-slate-400 mt-0.5 shrink-0">{icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-[10.5px] font-semibold uppercase tracking-wide text-slate-400">{label}</p>
        <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 break-words mt-0.5">{value || 'Not provided'}</p>
      </div>
    </div>
  );
}

export function ViewUserDialogContent({
  userRecord,
  onClose,
}: {
  userRecord: ManagedUserRecord;
  onClose: () => void;
}) {
  const isSuperAdmin = userRecord.role === 'admin' && (!userRecord.branchId || userRecord.branchId === 'all');
  const resolvedBranchIds = extractRecordBranchIds(userRecord);
  const branchText = isSuperAdmin
    ? 'All Branches (Super Admin)'
    : resolvedBranchIds.length > 1
      ? formatBranchSummary(resolvedBranchIds)
      : userRecord.branchName || (userRecord.branchId ? getBranchDisplayName(userRecord.branchId, true) : 'Unassigned');

  let joinedLabel = 'Not available';
  if (userRecord.createdAt) {
    const parsed = new Date(userRecord.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      joinedLabel = format(parsed, 'dd MMM yyyy');
    }
  }

  return (
    <DialogContent className="sm:max-w-md">
      <DialogHeader className="items-center text-center pt-2">
        <Avatar className="h-20 w-20 border-4 border-blue-100 shadow-sm">
          {userRecord.photoURL ? (
            <GcsImage filePath={userRecord.photoURL} alt={userRecord.name} fill className="rounded-full object-cover" />
          ) : (
            <AvatarFallback className="text-2xl font-bold bg-[#EFF6FF] text-[#2864E8]">
              {userRecord.name ? userRecord.name.charAt(0).toUpperCase() : 'U'}
            </AvatarFallback>
          )}
        </Avatar>
        <DialogTitle className="text-lg font-bold mt-2">{userRecord.name}</DialogTitle>
        <div className="flex items-center justify-center gap-2 mt-1">
          <Badge variant="outline" className="uppercase text-[10px] tracking-wider">
            {isSuperAdmin ? 'Super Admin' : userRecord.role}
          </Badge>
          <Badge variant={userRecord.status === 'approved' ? 'default' : userRecord.status === 'pending' ? 'secondary' : 'destructive'} className="capitalize text-[10px]">
            {userRecord.status}
          </Badge>
        </div>
      </DialogHeader>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
        <DetailRow icon={<Mail className="h-3.5 w-3.5" />} label="Email" value={userRecord.email} />
        <DetailRow icon={<Phone className="h-3.5 w-3.5" />} label="Phone" value={userRecord.phone} />
        <DetailRow icon={<Building2 className="h-3.5 w-3.5" />} label="Branch" value={branchText} />
        <DetailRow icon={<CalendarIcon className="h-3.5 w-3.5" />} label="Joined" value={joinedLabel} />
        {userRecord.role === 'student' && (
          <DetailRow
            icon={<GraduationCap className="h-3.5 w-3.5" />}
            label="Course / Class"
            value={userRecord.selectedCourse || userRecord.studentClass}
          />
        )}
        {userRecord.role === 'teacher' && (
          <>
            <DetailRow icon={<Briefcase className="h-3.5 w-3.5" />} label="Designation" value={userRecord.designation} />
            <DetailRow icon={<UserIcon className="h-3.5 w-3.5" />} label="Experience" value={userRecord.experience} />
          </>
        )}
        {userRecord.address && (
          <DetailRow icon={<Home className="h-3.5 w-3.5" />} label="Address" value={userRecord.address} />
        )}
      </div>

      <DialogFooter>
        <Button variant="outline" size="sm" onClick={onClose}>
          Close
        </Button>
      </DialogFooter>
    </DialogContent>
  );
}
