'use client';

import React from 'react';
import { EmailAuthCard } from '@/components/email-auth-card';
import { type UserProfile } from '@/context/auth-context';

const getLoginPageRedirectTarget = (profile: UserProfile | null) => {
  if (typeof window !== 'undefined') {
    const urlParams = new URLSearchParams(window.location.search);
    const redirectParam = urlParams.get('redirect') || urlParams.get('callbackUrl');
    if (redirectParam && redirectParam.startsWith('/') && !redirectParam.startsWith('//')) {
      return redirectParam;
    }
  }
  if (profile?.role === 'admin') {
    return '/admin/dashboard';
  }
  return profile?.role ? `/${profile.role}/dashboard` : '/';
};

export default function LoginPage() {
  return (
    <section className="w-full min-h-[clamp(440px,calc(100svh-75px),640px)] px-4 py-8 sm:py-12 flex items-center justify-center bg-slate-50/50 dark:bg-background">
      <div className="w-full max-w-[390px] sm:max-w-[410px] rounded-[22px] sm:rounded-[24px] border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-[0_20px_60px_-15px_rgba(11,31,75,0.12)] overflow-hidden">
        <h1 className="sr-only">Sign In to IDL Education</h1>
        <EmailAuthCard
          defaultMode="login"
          getRedirectTarget={getLoginPageRedirectTarget}
          signupHref="/signup"
        />
      </div>
    </section>
  );
}
