'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, User, type LucideIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useAuth, type UserProfile } from '@/context/auth-context';
import { loginUser, signUpUser } from '@/app/actions';
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().trim().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(1, { message: 'Password is required.' }),
});

const signupSchema = z.object({
  name: z.string().trim().min(2, { message: 'Name must be at least 2 characters.' }),
  email: z.string().trim().email({ message: 'Please enter a valid email.' }),
  password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
});

type AuthFieldErrors = {
  name?: string;
  email?: string;
  password?: string;
};

interface AuthFieldProps {
  icon: LucideIcon;
  type: string;
  name: string;
  autoComplete: string;
  enterKeyHint: 'next' | 'go';
  placeholder: string;
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  rightAdornment?: React.ReactNode;
}

function AuthField({
  icon: Icon,
  type,
  name,
  autoComplete,
  enterKeyHint,
  placeholder,
  value,
  error,
  disabled,
  onChange,
  onKeyDown,
  rightAdornment,
}: AuthFieldProps) {
  return (
    <div>
      <div
        className={cn(
          'relative flex items-center h-12 rounded-xl border transition-all group',
          error
            ? 'bg-rose-50/40 dark:bg-rose-950/20 border-rose-400 dark:border-rose-500/80 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/15'
            : 'bg-slate-50/85 dark:bg-slate-900/60 border-slate-200/90 dark:border-slate-800 focus-within:bg-white dark:focus-within:bg-slate-950 focus-within:border-[#102A68] dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-[#102A68]/12'
        )}
      >
        <div className="pl-3.5 pr-1.5 pointer-events-none shrink-0">
          <Icon
            className={cn(
              'h-4 w-4 transition-colors',
              error
                ? 'text-rose-400'
                : 'text-slate-400 group-focus-within:text-[#102A68] dark:group-focus-within:text-blue-400'
            )}
          />
        </div>
        <Input
          type={type}
          name={name}
          autoComplete={autoComplete}
          enterKeyHint={enterKeyHint}
          placeholder={placeholder}
          value={value}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          className="h-full flex-1 min-w-0 bg-transparent border-0 rounded-none font-semibold text-[13px] text-slate-900 dark:text-white px-2 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-slate-400 placeholder:font-medium"
        />
        {rightAdornment}
      </div>
      {error && (
        <p role="alert" className="text-[11.5px] font-medium text-rose-500 mt-1.5 px-1">
          {error}
        </p>
      )}
    </div>
  );
}

export interface EmailAuthCardProps {
  defaultMode?: 'login' | 'signup';
  resetKey?: string | number | boolean;
  onSuccess?: (profile: UserProfile) => void;
  getRedirectTarget?: (profile: UserProfile | null) => string;
  signupHref?: string;
  className?: string;
}

const getDefaultRedirectTarget = (profile: UserProfile | null) => {
  if (profile?.role === 'admin') {
    return '/admin/dashboard';
  }
  return profile?.role ? `/${profile.role}/dashboard` : '/';
};

const FOOTER_LINK_CLASS =
  'inline-flex items-center justify-center gap-1 text-[11px] uppercase tracking-wider text-slate-500 hover:text-[#102A68] dark:text-slate-400 dark:hover:text-blue-400 font-bold transition-colors cursor-pointer';

/**
 * Shared IDL Education email login/signup card body used by both AuthModal and /login.
 */
export function EmailAuthCard({
  defaultMode = 'login',
  resetKey,
  onSuccess,
  getRedirectTarget,
  signupHref,
  className,
}: EmailAuthCardProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { login } = useAuth();

  const [emailMode, setEmailMode] = useState<'login' | 'signup'>(defaultMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setEmailMode(defaultMode);
    setErrors({});
    setFormError(null);
    setShowPassword(false);
  }, [defaultMode, resetKey]);

  const clearFieldError = (field: keyof AuthFieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (formError) {
      setFormError(null);
    }
  };

  const submitForm = async () => {
    if (isSubmitting) return;
    setFormError(null);

    if (emailMode === 'login') {
      const parsed = loginSchema.safeParse({ email, password });
      if (!parsed.success) {
        const fieldErrors = parsed.error.flatten().fieldErrors;
        setErrors({
          email: fieldErrors.email?.[0],
          password: fieldErrors.password?.[0],
        });
        return;
      }

      setErrors({});
      setIsSubmitting(true);
      try {
        const result = await loginUser(parsed.data);

        if (result.success && result.user) {
          const userProfile = result.user as UserProfile;
          toast({
            title: 'Login Successful',
            description: 'Welcome back!',
          });

          login(userProfile);
          onSuccess?.(userProfile);

          const target = getRedirectTarget
            ? getRedirectTarget(userProfile)
            : getDefaultRedirectTarget(userProfile);

          router.push(target);
        } else {
          const errorMessage = result.message || 'Invalid email or password.';
          setFormError(errorMessage);
          toast({
            variant: 'destructive',
            title: 'Login Failed',
            description: errorMessage,
          });
        }
      } catch {
        const fallbackError = 'Unable to sign in right now. Please try again.';
        setFormError(fallbackError);
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: fallbackError,
        });
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const parsed = signupSchema.safeParse({ name, email, password });
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      setErrors({
        name: fieldErrors.name?.[0],
        email: fieldErrors.email?.[0],
        password: fieldErrors.password?.[0],
      });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    try {
      const result = await signUpUser({ ...parsed.data, role: 'student' });

      if (result.success) {
        toast({
          title: 'Account Created',
          description: result.message || 'Please sign in with your credentials.',
        });
        setName('');
        setPassword('');
        setShowPassword(false);
        setEmailMode('login');
      } else {
        const errorMessage = result.message || 'Unable to create account.';
        setFormError(errorMessage);
        toast({
          variant: 'destructive',
          title: 'Signup Failed',
          description: errorMessage,
        });
      }
    } catch {
      const fallbackError = 'Unable to create account right now. Please try again.';
      setFormError(fallbackError);
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: fallbackError,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void submitForm();
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      void submitForm();
    }
  };

  return (
    <div className={cn('w-full bg-white dark:bg-slate-950', className)}>
      {/* Top IDL Logo */}
      <div className="pt-6 pb-4 px-6 text-center border-b border-slate-100 dark:border-slate-800/80">
        <Image
          src="/idllogo.png"
          alt="IDL Education Logo"
          width={160}
          height={48}
          className="h-11 sm:h-12 w-auto object-contain mx-auto select-none"
          priority
        />
      </div>

      {/* Email Authentication Form */}
      <div className="px-5 py-5 sm:px-6 sm:py-6 flex flex-col">
        <form noValidate onSubmit={handleFormSubmit} className="space-y-3.5">
          {emailMode === 'signup' && (
            <AuthField
              icon={User}
              type="text"
              name="name"
              autoComplete="name"
              enterKeyHint="next"
              placeholder="Full Name *"
              value={name}
              disabled={isSubmitting}
              error={errors.name}
              onChange={(value) => {
                setName(value);
                clearFieldError('name');
              }}
              onKeyDown={handleInputKeyDown}
            />
          )}

          <AuthField
            icon={Mail}
            type="email"
            name="email"
            autoComplete="email"
            enterKeyHint="next"
            placeholder="Email Address *"
            value={email}
            disabled={isSubmitting}
            error={errors.email}
            onChange={(value) => {
              setEmail(value);
              clearFieldError('email');
            }}
            onKeyDown={handleInputKeyDown}
          />

          <AuthField
            icon={Lock}
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete={emailMode === 'login' ? 'current-password' : 'new-password'}
            enterKeyHint="go"
            placeholder={emailMode === 'login' ? 'Password *' : 'Create Password (min 6 chars) *'}
            value={password}
            disabled={isSubmitting}
            error={errors.password}
            onChange={(value) => {
              setPassword(value);
              clearFieldError('password');
            }}
            onKeyDown={handleInputKeyDown}
            rightAdornment={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="pr-3.5 pl-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer shrink-0"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {formError && (
            <div
              role="alert"
              className="rounded-xl border border-rose-200/90 bg-rose-50/90 px-3.5 py-2.5 text-[12px] font-medium text-rose-600 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-400"
            >
              {formError}
            </div>
          )}

          <Button
            type="submit"
            disabled={isSubmitting}
            className="group/btn w-full h-12 mt-0.5 text-[12px] font-bold bg-[#102A68] hover:bg-[#0c2255] text-white rounded-xl shadow-sm shadow-[#102A68]/20 transition-all active:scale-[0.985] uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
          >
            <span>
              {isSubmitting
                ? emailMode === 'login'
                  ? 'SIGNING IN...'
                  : 'CREATING ACCOUNT...'
                : emailMode === 'login'
                  ? 'SIGN IN WITH EMAIL'
                  : 'CREATE ACCOUNT'}
            </span>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            ) : (
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover/btn:translate-x-0.5" />
            )}
          </Button>

          <div className="text-center pt-1">
            {emailMode === 'login' ? (
              signupHref ? (
                <Link href={signupHref} className={FOOTER_LINK_CLASS}>
                  <span>Don&apos;t have an account?</span>
                  <span className="text-[#102A68] dark:text-blue-400 underline underline-offset-2">
                    Signup
                  </span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEmailMode('signup');
                    setErrors({});
                    setFormError(null);
                  }}
                  className={FOOTER_LINK_CLASS}
                >
                  <span>Don&apos;t have an account?</span>
                  <span className="text-[#102A68] dark:text-blue-400 underline underline-offset-2">
                    Signup
                  </span>
                </button>
              )
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEmailMode('login');
                  setErrors({});
                  setFormError(null);
                }}
                className={FOOTER_LINK_CLASS}
              >
                <span>Have an account?</span>
                <span className="text-[#102A68] dark:text-blue-400 underline underline-offset-2">
                  Signin
                </span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
