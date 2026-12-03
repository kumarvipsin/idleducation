'use client';

import React from 'react';
import { Dialog, DialogTitle } from '@/components/ui/dialog';
import { FormModalDialogContent } from '@/components/ui/form-modal-dialog';
import { EmailAuthCard } from '@/components/email-auth-card';

interface AuthModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMode?: 'login' | 'signup';
}

export function AuthModal({ isOpen, onOpenChange, defaultMode = 'login' }: AuthModalProps) {
  const handleOpenChange = (open: boolean) => {
    if (!open && typeof window !== 'undefined') {
      sessionStorage.removeItem('idl_auth_redirect');
    }
    onOpenChange(open);
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <FormModalDialogContent
        maxWidthClass="max-w-[390px] sm:max-w-[416px]"
        className="p-0 overflow-hidden rounded-[18px] h-[min(444px,calc(100dvh-28px))] sm:h-[444px] max-h-[calc(100dvh-28px)] sm:max-h-[calc(100dvh-40px)] flex flex-col shadow-[0_20px_50px_-12px_rgba(11,27,67,0.28)] border border-slate-200/80"
      >
        <DialogTitle className="sr-only">
          {defaultMode === 'signup' ? 'Create Student Account' : 'Sign In'}
        </DialogTitle>

        <EmailAuthCard
          defaultMode={defaultMode}
          resetKey={isOpen}
          reserveCloseSpace={true}
          className="flex-1 flex flex-col"
          onSuccess={() => onOpenChange(false)}
        />
      </FormModalDialogContent>
    </Dialog>
  );
}
