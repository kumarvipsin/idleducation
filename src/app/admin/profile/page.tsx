'use client';

import { AccountProfileView } from '@/components/profile/account-profile-view';

export default function AdminProfilePage() {
  return (
    <AccountProfileView
      defaultDisplayName="Administrator"
      editDialogDescription="Update your administrator profile photo and contact information."
      saveSuccessDescription="Your administrator profile has been saved."
    />
  );
}
