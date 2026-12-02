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
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <FormModalDialogContent
        maxWidthClass="max-w-[390px] sm:max-w-[410px]"
        className="p-0 overflow-hidden"
      >
        <DialogTitle className="sr-only">
          {defaultMode === 'signup' ? 'Create Student Account' : 'Sign In'}
        </DialogTitle>

        <EmailAuthCard
          defaultMode={defaultMode}
          resetKey={isOpen}
          onSuccess={() => onOpenChange(false)}
        />
      </FormModalDialogContent>
    </Dialog>
  );
}
