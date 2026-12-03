'use client';

import React, { useEffect, useId, useState } from 'react';
import { format } from 'date-fns';
import {
  Camera,
  ChevronRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth, type UserProfile } from '@/context/auth-context';
import { changeOwnPassword, editAdminProfile } from '@/app/actions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { GcsImage } from '@/components/gcs-image';
import type { ProfileSaveResult } from '@/components/profile/profile-edit-form';
import {
  SelectCourseDialog,
  formatStudentCourseLabel,
} from '@/components/student/select-course-flow';
import { getBranchDisplayName, normalizeBranchId } from '@/lib/branch-utils';
import { useToast } from '@/hooks/use-toast';
import { auth } from '@/lib/firebase';
import { cn } from '@/lib/utils';

interface DetailEntry {
  label: string;
  value: string;
  tone?: 'default' | 'positive' | 'warning' | 'neutral';
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return parts[0]?.charAt(0).toUpperCase() || 'U';
}

function formatLastActiveTimestamp(rawValue: string | null | undefined): string | null {
  if (!rawValue || typeof rawValue !== 'string') return null;
  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) return null;
  return format(parsed, 'MMM d, yyyy, h:mm a');
}

function resolveAccountStatus(status: string | null | undefined): { label: string; isActive: boolean } | null {
  if (!status || typeof status !== 'string') return null;
  const normalized = status.trim().toLowerCase();
  if (!normalized) return null;
  if (normalized === 'inactive' || normalized === 'denied') {
    return { label: 'Inactive', isActive: false };
  }
  if (normalized === 'pending') {
    return { label: 'Pending', isActive: false };
  }
  if (normalized === 'approved' || normalized === 'active') {
    return { label: 'Active', isActive: true };
  }
  return null;
}

function ValueText({ entry }: { entry: DetailEntry }) {
  return (
    <p
      className={cn(
        'text-sm font-medium break-words',
        entry.tone === 'positive'
          ? 'text-emerald-700'
          : entry.tone === 'warning'
            ? 'text-amber-700'
            : entry.tone === 'neutral'
              ? 'text-[#475569]'
              : 'text-[#0B1B43]'
      )}
    >
      {entry.value}
    </p>
  );
}

function ReadOnlyTwoColumnRows({
  entries,
  emptyMessage,
}: {
  entries: DetailEntry[];
  emptyMessage?: string;
}) {
  const rows: DetailEntry[][] = [];
  for (let i = 0; i < entries.length; i += 2) {
    rows.push(entries.slice(i, i + 2));
  }

  if (rows.length === 0) {
    return <p className="text-sm text-[#64748B]">{emptyMessage || 'No details available.'}</p>;
  }

  return (
    <div className="divide-y divide-[#E8EDF3]">
      {rows.map((pair, rowIndex) => (
        <div
          key={rowIndex}
          className={cn(
            'grid grid-cols-1 md:grid-cols-2',
            rowIndex > 0 && 'pt-5',
            rowIndex < rows.length - 1 && 'pb-5'
          )}
        >
          <div className="min-w-0 md:pr-8">
            <p className="text-xs font-medium text-[#64748B] mb-1.5">{pair[0].label}</p>
            <ValueText entry={pair[0]} />
          </div>
          {pair[1] && (
            <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
              <p className="text-xs font-medium text-[#64748B] mb-1.5">{pair[1].label}</p>
              <ValueText entry={pair[1]} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export interface AccountProfileViewProps {
  defaultDisplayName?: string;
  editDialogDescription?: string;
  saveSuccessDescription?: string;
  showPasswordChange?: boolean;
  onSaveProfile?: (user: UserProfile, formData: FormData) => Promise<ProfileSaveResult>;
}

function ProfileEditableCell({
  label,
  value,
  emptyText = 'Not provided',
  isEditing,
  onChange,
  placeholder,
  inputType = 'text',
  inputClassName,
  error,
}: {
  label: string;
  value: string;
  emptyText?: string;
  isEditing: boolean;
  onChange: (next: string) => void;
  placeholder: string;
  inputType?: string;
  inputClassName: string;
  error?: string | null;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-[#64748B] mb-1.5">{label}</p>
      {isEditing ? (
        <div>
          <Input
            type={inputType}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className={inputClassName}
          />
          {error && (
            <p role="alert" className="text-xs font-medium text-rose-500 mt-1">
              {error}
            </p>
          )}
        </div>
      ) : (
        <p className="text-sm font-medium text-[#0B1B43] break-words">
          {value.trim() || emptyText}
        </p>
      )}
    </div>
  );
}

function PasswordInputField({
  label,
  value,
  onChange,
  placeholder,
  visible,
  onToggleVisible,
  inputClassName,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  visible: boolean;
  onToggleVisible: () => void;
  inputClassName: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#64748B] mb-1.5">{label}</label>
      <div className="relative">
        <Input
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(inputClassName, 'pr-9')}
          autoComplete="off"
        />
        <button
          type="button"
          onClick={onToggleVisible}
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0B1B43] cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}

/**
 * Unified single-sheet profile view with icon-triggered inline editing across Admin, Teacher, and Student portals.
 */
export function AccountProfileView({
  defaultDisplayName = 'User',
  saveSuccessDescription = 'Your profile has been saved.',
  showPasswordChange = false,
  onSaveProfile,
}: AccountProfileViewProps) {
  const { user, loading, login } = useAuth();
  const { toast } = useToast();
  const photoInputId = useId();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCoursePickerOpen, setIsCoursePickerOpen] = useState(false);

  const [nameValue, setNameValue] = useState('');
  const [phoneValue, setPhoneValue] = useState('');
  const [addressValue, setAddressValue] = useState('');
  const [designationValue, setDesignationValue] = useState('');
  const [qualificationValue, setQualificationValue] = useState('');
  const [experienceValue, setExperienceValue] = useState('');
  const [subjectsValue, setSubjectsValue] = useState('');
  const [teachingClassesValue, setTeachingClassesValue] = useState('');
  const [teachingBatchesValue, setTeachingBatchesValue] = useState('');
  const [biographyValue, setBiographyValue] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);

  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const resetDraftFromUser = (target: UserProfile | null) => {
    setNameValue(target?.name || '');
    setPhoneValue(target?.phone || '');
    setAddressValue(target?.address || '');
    setDesignationValue(target?.designation || '');
    setQualificationValue(target?.qualification || '');
    setExperienceValue(target?.experience || '');
    setSubjectsValue(target?.subjects || '');
    setTeachingClassesValue(target?.teachingClasses || target?.studentClass || '');
    setTeachingBatchesValue(target?.teachingBatches || '');
    setBiographyValue(target?.biography || '');
    setNameError(null);
    setPhotoPreview(null);
    setPhotoFile(null);
    setRemovePhoto(false);
  };

  const resetPasswordForm = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setPasswordError(null);
  };

  useEffect(() => {
    if (!isEditing) {
      resetDraftFromUser(user);
    }
  }, [user, isEditing]);

  const handleToggleEdit = () => {
    if (isEditing) {
      resetDraftFromUser(user);
      setIsEditing(false);
      return;
    }
    resetDraftFromUser(user);
    setIsEditing(true);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setRemovePhoto(false);
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemovePhoto = () => {
    setRemovePhoto(true);
    setPhotoPreview(null);
    setPhotoFile(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || isSaving) return;

    const trimmedName = nameValue.trim();
    if (trimmedName.length < 2) {
      setNameError('Full name must be at least 2 characters.');
      return;
    }

    setNameError(null);
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', trimmedName);
      formData.append('phone', phoneValue.trim());
      formData.append('address', addressValue.trim());
      if (user.role === 'teacher') {
        formData.append('designation', designationValue.trim());
        formData.append('qualification', qualificationValue.trim());
        formData.append('experience', experienceValue.trim());
        formData.append('subjects', subjectsValue.trim());
        formData.append('teachingClasses', teachingClassesValue.trim());
        formData.append('teachingBatches', teachingBatchesValue.trim());
        formData.append('biography', biographyValue.trim());
      }
      if (photoFile) formData.append('photo', photoFile);
      if (removePhoto) formData.append('removePhoto', 'true');

      const result = onSaveProfile
        ? await onSaveProfile(user, formData)
        : await editAdminProfile(user.uid, formData);

      if (result.success && result.user) {
        login({
          ...user,
          ...result.user,
          emailVerified: result.user.emailVerified ?? user.emailVerified,
          twoFactorEnabled: result.user.twoFactorEnabled ?? user.twoFactorEnabled,
          lastSignInTime: result.user.lastSignInTime ?? user.lastSignInTime,
        });
        toast({ title: 'Profile updated', description: saveSuccessDescription });
        setIsEditing(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Update failed',
          description: result.message || 'Unable to update profile.',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (isUpdatingPassword) return;
    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    if (currentPassword === newPassword) {
      setPasswordError('New password must be different from your current password.');
      return;
    }

    setPasswordError(null);
    setIsUpdatingPassword(true);
    try {
      const result = await changeOwnPassword({ currentPassword, newPassword });
      if (result.success) {
        toast({ title: 'Password updated', description: result.message });
        resetPasswordForm();
        setIsChangingPassword(false);
      } else {
        setPasswordError(result.message || 'Unable to update password.');
      }
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto bg-white border border-[#E8EDF3] rounded-lg divide-y divide-[#E8EDF3]">
        <div className="px-6 py-6 sm:px-8 sm:py-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 rounded-full shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
          <Skeleton className="h-9 w-9 rounded-lg" />
        </div>
        <div className="px-6 py-6 sm:px-8 sm:py-7 space-y-4">
          <Skeleton className="h-5 w-40" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
        <div className="px-6 py-6 sm:px-8 sm:py-7 space-y-4">
          <Skeleton className="h-5 w-40" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-11 w-full" />
            <Skeleton className="h-11 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="w-full max-w-5xl mx-auto bg-white border border-[#E8EDF3] rounded-lg px-6 py-12 text-center">
        <p className="text-sm font-medium text-[#64748B]">
          Your session has expired. Please sign in again to view this profile.
        </p>
      </div>
    );
  }

  const displayName = (user.name || user.email?.split('@')[0] || defaultDisplayName).trim();
  const initials = getInitials(displayName);
  const normalizedBranchId = normalizeBranchId(user.branchId);
  const isBranchAdmin =
    user.role === 'admin' && Boolean(normalizedBranchId && normalizedBranchId !== 'all');
  const branchDisplayName =
    normalizedBranchId && normalizedBranchId !== 'all'
      ? user.branchName || getBranchDisplayName(normalizedBranchId, true)
      : user.branchName || '';
  const accountRole =
    user.role === 'admin'
      ? isBranchAdmin
        ? 'Branch Admin'
        : 'Super Admin'
      : user.role
        ? `${user.role.charAt(0).toUpperCase()}${user.role.slice(1)}`
        : defaultDisplayName;
  const accountRoleDetail = branchDisplayName
    ? `${accountRole} (${branchDisplayName})`
    : accountRole;

  const accountStatus = resolveAccountStatus(user.status);
  const selectedCourseLabel = formatStudentCourseLabel(user);

  const firebaseUser = auth.currentUser?.uid === user.uid ? auth.currentUser : null;
  const emailVerified =
    typeof firebaseUser?.emailVerified === 'boolean'
      ? firebaseUser.emailVerified
      : typeof user.emailVerified === 'boolean'
        ? user.emailVerified
        : undefined;
  const twoFactorEnabled =
    typeof user.twoFactorEnabled === 'boolean' ? user.twoFactorEnabled : undefined;
  const lastActiveFormatted = formatLastActiveTimestamp(
    firebaseUser?.metadata?.lastSignInTime || user.lastSignInTime
  );

  const accountSecurityEntries: DetailEntry[] = [
    { label: 'Email Address', value: user.email || 'Not provided' },
    { label: 'Account Role', value: accountRoleDetail },
    ...(typeof emailVerified === 'boolean'
      ? [
          {
            label: 'Email Verification Status',
            value: emailVerified ? 'Verified' : 'Not Verified',
            tone: (emailVerified ? 'positive' : 'warning') as DetailEntry['tone'],
          },
        ]
      : []),
    ...(typeof twoFactorEnabled === 'boolean'
      ? [
          {
            label: 'Two-Factor Authentication Status',
            value: twoFactorEnabled ? 'Enabled' : 'Not Enabled',
            tone: (twoFactorEnabled ? 'positive' : 'neutral') as DetailEntry['tone'],
          },
        ]
      : []),
    ...(lastActiveFormatted
      ? [{ label: 'Last Active', value: lastActiveFormatted, tone: 'default' as const }]
      : []),
    ...(accountStatus
      ? [
          {
            label: 'Account Status',
            value: accountStatus.label,
            tone: (accountStatus.isActive ? 'positive' : 'neutral') as DetailEntry['tone'],
          },
        ]
      : []),
  ];

  const hasVisibleAvatarPhoto = Boolean(photoPreview) || (Boolean(user.photoURL) && !removePhoto);
  const inputClassName =
    'h-9 rounded-lg border-[#CBD5E1] bg-[#F8FAFC]/60 focus:bg-white focus-visible:border-[#1D4ED8] focus-visible:ring-[#1D4ED8]/15 text-sm font-medium text-[#0B1B43]';

  const primaryAddressField = (
    <>
      <p className="text-xs font-medium text-[#64748B] mb-1.5">Primary Address</p>
      {isEditing ? (
        <Input
          type="text"
          value={addressValue}
          onChange={(e) => setAddressValue(e.target.value)}
          placeholder="Enter primary address"
          className={inputClassName}
        />
      ) : (
        <p className="text-sm font-medium text-[#0B1B43] break-words">
          {user.address?.trim() || 'Not provided'}
        </p>
      )}
    </>
  );

  return (
    <form onSubmit={handleSave} className="w-full max-w-5xl mx-auto antialiased">
      <div className="border border-[#E8EDF3] rounded-lg bg-white divide-y divide-[#E8EDF3]">
        {/* 1. Profile Header with Top-Right Icon-Only Edit Button */}
        <section className="px-6 py-6 sm:px-8 sm:py-7">
          <div className="flex items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4 sm:gap-5 min-w-0">
              <div className="relative shrink-0">
                <Avatar className="h-16 w-16 sm:h-[72px] sm:w-[72px] rounded-full border border-[#E8EDF3] overflow-hidden">
                  {photoPreview ? (
                    <AvatarImage src={photoPreview} alt={displayName} className="object-cover" />
                  ) : user.photoURL && !removePhoto ? (
                    <GcsImage
                      filePath={user.photoURL}
                      alt={displayName}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <AvatarFallback className="bg-[#0B1B43] text-white text-lg sm:text-xl font-semibold">
                      {initials}
                    </AvatarFallback>
                  )}
                </Avatar>

                {isEditing && (
                  <>
                    <label
                      htmlFor={photoInputId}
                      title="Change photo"
                      aria-label="Change profile photo"
                      className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#102A68] hover:bg-[#1D4ED8] text-white border-2 border-white flex items-center justify-center shadow-sm cursor-pointer transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                    </label>
                    <input
                      id={photoInputId}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-[#0B1B43] truncate">
                  {displayName}
                </h1>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <span className="text-sm font-medium text-[#64748B]">{accountRole}</span>
                  {accountStatus && (
                    <>
                      <span className="text-[#CBD5E1]" aria-hidden="true">
                        •
                      </span>
                      <span
                        data-testid="profile-account-status"
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E8EDF3] bg-[#F8FAFC] px-2 py-0.5 text-xs font-medium text-[#0B1B43]"
                      >
                        <span
                          className={cn(
                            'h-1.5 w-1.5 rounded-full',
                            accountStatus.isActive ? 'bg-emerald-600' : 'bg-slate-400'
                          )}
                        />
                        {accountStatus.label}
                      </span>
                    </>
                  )}
                  {isEditing && hasVisibleAvatarPhoto && (
                    <button
                      type="button"
                      onClick={handleRemovePhoto}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline cursor-pointer ml-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      Remove photo
                    </button>
                  )}
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={handleToggleEdit}
              aria-label={isEditing ? 'Cancel editing' : 'Edit profile'}
              title={isEditing ? 'Cancel editing' : 'Edit profile'}
              className={cn(
                'h-9 w-9 rounded-lg shadow-none transition-colors cursor-pointer shrink-0',
                isEditing
                  ? 'border-[#E8EDF3] bg-[#F8FAFC] hover:bg-slate-100 text-[#64748B] hover:text-[#0B1B43]'
                  : 'border-[#CBD5E1] bg-white hover:bg-[#EFF6FF] hover:border-[#93C5FD] text-[#2563EB]'
              )}
            >
              {isEditing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
            </Button>
          </div>
        </section>

        {/* 2. Personal Details Section (Plain Heading Only, In-Place Editable) */}
        <section className="px-6 py-6 sm:px-8 sm:py-7">
          <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B43] mb-5">
            Personal Details
          </h2>

          <div className="divide-y divide-[#E8EDF3]">
            {/* Row 1: Full Name | Phone Number */}
            <div className="grid grid-cols-1 md:grid-cols-2 pb-5">
              <div className="min-w-0 md:pr-8">
                <p className="text-xs font-medium text-[#64748B] mb-1.5">Full Name</p>
                {isEditing ? (
                  <div>
                    <Input
                      type="text"
                      value={nameValue}
                      onChange={(e) => {
                        setNameValue(e.target.value);
                        if (nameError) setNameError(null);
                      }}
                      placeholder="Enter full name"
                      className={inputClassName}
                    />
                    {nameError && (
                      <p role="alert" className="text-xs font-medium text-rose-500 mt-1">
                        {nameError}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="text-sm font-medium text-[#0B1B43] break-words">{displayName}</p>
                )}
              </div>

              <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
                <p className="text-xs font-medium text-[#64748B] mb-1.5">Phone Number</p>
                {isEditing ? (
                  <Input
                    type="tel"
                    value={phoneValue}
                    onChange={(e) => setPhoneValue(e.target.value)}
                    placeholder="Enter phone number"
                    className={inputClassName}
                  />
                ) : (
                  <p className="text-sm font-medium text-[#0B1B43] break-words">
                    {user.phone?.trim() || 'Not provided'}
                  </p>
                )}
              </div>
            </div>

            {/* Row 2: Role-specific Personal Fields + Primary Address */}
            {user.role === 'student' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 pt-5">
                <div className="min-w-0 md:pr-8">
                  <p className="text-xs font-medium text-[#64748B] mb-1.5">
                    Selected Class / Course
                  </p>
                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => setIsCoursePickerOpen(true)}
                      className="w-full h-9 px-3 rounded-lg border border-[#CBD5E1] bg-[#F8FAFC]/60 hover:bg-[#EFF6FF] hover:border-[#93C5FD] text-sm font-medium text-[#0B1B43] inline-flex items-center justify-between gap-3 transition-colors cursor-pointer"
                    >
                      <span className="truncate">
                        {selectedCourseLabel || 'Select Class / Course'}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#2563EB] shrink-0" />
                    </button>
                  ) : (
                    <p className="text-sm font-medium text-[#0B1B43] break-words">
                      {selectedCourseLabel || 'Not selected'}
                    </p>
                  )}
                </div>

                <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
                  {primaryAddressField}
                </div>
              </div>
            ) : user.role === 'teacher' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 pt-5">
                <div className="min-w-0 md:pr-8">
                  <ProfileEditableCell
                    label="Designation"
                    value={designationValue}
                    isEditing={isEditing}
                    onChange={setDesignationValue}
                    placeholder="e.g. Senior Faculty"
                    inputClassName={inputClassName}
                  />
                </div>
                <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
                  {primaryAddressField}
                </div>
              </div>
            ) : (
              <div className="pt-5">{primaryAddressField}</div>
            )}
          </div>
        </section>

        {/* Teaching & Batch Details Section (Teachers) */}
        {user.role === 'teacher' && (
          <section className="px-6 py-6 sm:px-8 sm:py-7">
            <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B43] mb-5">
              Teaching &amp; Batch Details
            </h2>

            <div className="divide-y divide-[#E8EDF3]">
              <div className="grid grid-cols-1 md:grid-cols-2 pb-5">
                <div className="min-w-0 md:pr-8">
                  <ProfileEditableCell
                    label="Assigned Classes"
                    value={teachingClassesValue}
                    isEditing={isEditing}
                    onChange={setTeachingClassesValue}
                    placeholder="e.g. Class 10, Class 12, IIT-JEE"
                    inputClassName={inputClassName}
                  />
                </div>
                <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
                  <ProfileEditableCell
                    label="Assigned Batches"
                    value={teachingBatchesValue}
                    isEditing={isEditing}
                    onChange={setTeachingBatchesValue}
                    placeholder="e.g. UPSC GS Foundation (Batch A)"
                    inputClassName={inputClassName}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 py-5">
                <div className="min-w-0 md:pr-8">
                  <ProfileEditableCell
                    label="Subjects"
                    value={subjectsValue}
                    isEditing={isEditing}
                    onChange={setSubjectsValue}
                    placeholder="e.g. Physics, Mathematics"
                    inputClassName={inputClassName}
                  />
                </div>
                <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
                  <ProfileEditableCell
                    label="Qualification"
                    value={qualificationValue}
                    isEditing={isEditing}
                    onChange={setQualificationValue}
                    placeholder="e.g. M.Sc., B.Ed."
                    inputClassName={inputClassName}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 py-5">
                <div className="min-w-0 md:pr-8">
                  <ProfileEditableCell
                    label="Teaching Experience"
                    value={experienceValue}
                    isEditing={isEditing}
                    onChange={setExperienceValue}
                    placeholder="e.g. 8+ Years"
                    inputClassName={inputClassName}
                  />
                </div>
                <div className="min-w-0 pt-4 mt-4 border-t border-[#E8EDF3] md:pt-0 md:mt-0 md:border-t-0 md:pl-8 md:border-l md:border-[#E8EDF3]">
                  <p className="text-xs font-medium text-[#64748B] mb-1.5">Assigned Branch</p>
                  <p className="text-sm font-medium text-[#0B1B43] break-words">
                    {branchDisplayName || 'All Branches'}
                  </p>
                </div>
              </div>

              <div className="pt-5">
                <p className="text-xs font-medium text-[#64748B] mb-1.5">Bio / Specialization</p>
                {isEditing ? (
                  <Textarea
                    value={biographyValue}
                    onChange={(e) => setBiographyValue(e.target.value)}
                    placeholder="Add a brief teaching summary or specialization"
                    rows={3}
                    className="rounded-lg border-[#CBD5E1] bg-[#F8FAFC]/60 focus:bg-white focus-visible:border-[#1D4ED8] focus-visible:ring-[#1D4ED8]/15 text-sm font-medium text-[#0B1B43]"
                  />
                ) : (
                  <p className="text-sm font-medium text-[#0B1B43] break-words leading-relaxed">
                    {user.biography?.trim() || 'Not provided'}
                  </p>
                )}
              </div>
            </div>
          </section>
        )}

        {/* 3. Account & Security Section (Plain Heading Only) */}
        <section className="px-6 py-6 sm:px-8 sm:py-7">
          <h2 className="text-[15px] font-semibold tracking-tight text-[#0B1B43] mb-5">
            Account &amp; Security
          </h2>
          <ReadOnlyTwoColumnRows
            entries={accountSecurityEntries}
            emptyMessage="Security metadata is not available for the current session."
          />

          {showPasswordChange && (
            <div className="pt-5 mt-5 border-t border-[#E8EDF3]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-[#64748B] mb-1">Password</p>
                  <p className="text-sm font-medium text-[#0B1B43]">••••••••••••</p>
                </div>
                {!isChangingPassword && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      resetPasswordForm();
                      setIsChangingPassword(true);
                    }}
                    className="h-9 px-3.5 rounded-lg border-[#CBD5E1] bg-white hover:bg-[#EFF6FF] hover:border-[#93C5FD] text-[#0B1B43] hover:text-[#1D4ED8] text-xs font-semibold shadow-none cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5 mr-1.5 text-[#1D4ED8]" />
                    Change Password
                  </Button>
                )}
              </div>

              {isChangingPassword && (
                <div
                  role="region"
                  aria-label="Change Password"
                  className="mt-4 rounded-xl border border-[#E8EDF3] bg-[#F8FAFC]/65 p-4 sm:p-5 space-y-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                    <PasswordInputField
                      label="Current Password"
                      value={currentPassword}
                      onChange={(next) => {
                        setCurrentPassword(next);
                        if (passwordError) setPasswordError(null);
                      }}
                      placeholder="Enter current password"
                      visible={showCurrentPassword}
                      onToggleVisible={() => setShowCurrentPassword((prev) => !prev)}
                      inputClassName={inputClassName}
                    />
                    <PasswordInputField
                      label="New Password"
                      value={newPassword}
                      onChange={(next) => {
                        setNewPassword(next);
                        if (passwordError) setPasswordError(null);
                      }}
                      placeholder="Min 6 characters"
                      visible={showNewPassword}
                      onToggleVisible={() => setShowNewPassword((prev) => !prev)}
                      inputClassName={inputClassName}
                    />
                    <PasswordInputField
                      label="Confirm New Password"
                      value={confirmPassword}
                      onChange={(next) => {
                        setConfirmPassword(next);
                        if (passwordError) setPasswordError(null);
                      }}
                      placeholder="Re-enter new password"
                      visible={showConfirmPassword}
                      onToggleVisible={() => setShowConfirmPassword((prev) => !prev)}
                      inputClassName={inputClassName}
                    />
                  </div>

                  {passwordError && (
                    <p role="alert" className="text-xs font-medium text-rose-600">
                      {passwordError}
                    </p>
                  )}

                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={isUpdatingPassword}
                      onClick={() => {
                        resetPasswordForm();
                        setIsChangingPassword(false);
                      }}
                      className="h-9 px-3.5 rounded-lg border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] text-xs font-semibold shadow-none cursor-pointer"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      disabled={isUpdatingPassword}
                      onClick={handlePasswordUpdate}
                      className="h-9 px-4 rounded-lg bg-[#102A68] hover:bg-[#0c2255] text-white text-xs font-semibold shadow-none cursor-pointer inline-flex items-center gap-1.5"
                    >
                      {isUpdatingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                      <span>{isUpdatingPassword ? 'Updating...' : 'Update Password'}</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 4. Bottom-Right Save Bar (Shown During Edit Mode) */}
        {isEditing && (
          <div className="px-6 py-4 sm:px-8 bg-[#F8FAFC]/50 flex items-center justify-end gap-2.5">
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={handleToggleEdit}
              className="h-9 px-4 rounded-lg border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] text-[#0B1B43] text-xs font-semibold shadow-none cursor-pointer"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSaving}
              className="h-9 px-5 rounded-lg bg-[#102A68] hover:bg-[#0c2255] text-white text-xs font-semibold shadow-none cursor-pointer inline-flex items-center gap-1.5"
            >
              {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSaving ? 'Saving...' : 'Save'}</span>
            </Button>
          </div>
        )}
      </div>

      {user.role === 'student' && (
        <SelectCourseDialog
          open={isCoursePickerOpen}
          onOpenChange={setIsCoursePickerOpen}
        />
      )}
    </form>
  );
}
