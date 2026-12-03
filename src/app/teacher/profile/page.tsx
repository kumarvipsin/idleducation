'use client';

import { editOwnProfile } from '@/app/actions';
import { AccountProfileView } from '@/components/profile/account-profile-view';

export default function TeacherProfilePage() {
  return (
    <AccountProfileView
      defaultDisplayName="Teacher"
      saveSuccessDescription="Your teacher profile has been saved."
      showPasswordChange
      onSaveProfile={(_user, formData) => editOwnProfile(formData)}
    />
  );
}
