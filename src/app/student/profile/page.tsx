'use client';

import { editOwnProfile } from '@/app/actions';
import { AccountProfileView } from '@/components/profile/account-profile-view';

export default function StudentProfilePage() {
  return (
    <AccountProfileView
      defaultDisplayName="Student"
      editDialogDescription="Update your student profile photo and contact information."
      saveSuccessDescription="Your student profile has been saved."
      onSaveProfile={(_user, formData) => editOwnProfile(formData)}
    />
  );
}
