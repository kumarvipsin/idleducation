'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { z } from 'zod';
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  User,
  type LucideIcon,
} from 'lucide-react';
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
          'relative flex items-center h-[42px] rounded-xl border transition-colors duration-150 group',
          error
            ? 'bg-rose-50/45 dark:bg-rose-950/20 border-rose-300 dark:border-rose-500/80 focus-within:border-rose-500 focus-within:ring-2 focus-within:ring-rose-500/12'
            : 'bg-[#F8FAFC]/90 hover:bg-[#F8FAFC] dark:bg-slate-900/60 border-[#DCE4F0] hover:border-[#BFD0EA] dark:border-slate-800 dark:hover:border-slate-700 focus-within:bg-white dark:focus-within:bg-slate-950 focus-within:border-[#1D4ED8] dark:focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-[#1D4ED8]/10'
        )}
      >
        <div className="pl-3.5 pr-1 flex items-center justify-center pointer-events-none shrink-0">
          <Icon
            className={cn(
              'h-4 w-4 transition-colors duration-150',
              error
                ? 'text-rose-400'
                : 'text-[#8494AA] group-hover:text-[#5B6E8D] group-focus-within:text-[#1D4ED8] dark:group-focus-within:text-blue-400'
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
          className="h-full flex-1 min-w-0 bg-transparent border-0 rounded-none font-medium text-[13px] leading-none text-[#0B1B43] dark:text-white px-2 focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-[#8A99B0] placeholder:font-normal"
        />
        {rightAdornment}
      </div>
      {error && (
        <p role="alert" className="text-[11px] font-medium text-rose-500 mt-1 px-1">
          {error}
        </p>
      )}
    </div>
  );
}

function buildScallopedSealPath(baseR: number, amp: number, lobes: number): string {
  const cx = 70;
  const cy = 70;
  const steps = 240;
  const points: string[] = [];

  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const r = baseR + amp * Math.cos(lobes * (a + Math.PI / 2));
    const x = (cx + r * Math.cos(a)).toFixed(2);
    const y = (cy + r * Math.sin(a)).toFixed(2);
    points.push(`${i === 0 ? 'M' : 'L'}${x} ${y}`);
  }

  return `${points.join(' ')} Z`;
}

const AUTH_OUTER_SEAL_PATH = buildScallopedSealPath(61, 2.8, 12);
const AUTH_INNER_SEAL_PATH = buildScallopedSealPath(55.5, 2.8, 12);

/**
 * Centered IDL Education mobile-frame emblem inside a smooth symmetrical 12-lobe scalloped seal,
 * locked in the same top position across Login, Signup, and Select Class steps.
 */
function AuthBrandEmblem() {
  const sealGradId = React.useId();

  return (
    <div className="relative mx-auto w-[90px] h-[90px] flex items-center justify-center select-none">
      <svg
        viewBox="0 0 140 140"
        fill="none"
        aria-hidden="true"
        className="w-full h-full drop-shadow-[0_4px_10px_rgba(16,42,104,0.10)]"
      >
        <defs>
          <linearGradient id={sealGradId} x1="20" y1="20" x2="120" y2="120" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFDF2" />
            <stop offset="60%" stopColor="#FEF9C3" />
            <stop offset="100%" stopColor="#FEF08A" />
          </linearGradient>
        </defs>

        {/* Subtle soft warm outer aura */}
        <path
          d={AUTH_OUTER_SEAL_PATH}
          fill="#FEF9C3"
          fillOpacity="0.45"
        />

        {/* Smooth symmetrical 12-lobe scalloped seal */}
        <path
          d={AUTH_INNER_SEAL_PATH}
          fill={`url(#${sealGradId})`}
          stroke="#102A68"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />

        {/* Crisp modern mobile frame centered cleanly inside seal */}
        <rect
          x="46"
          y="29"
          width="48"
          height="82"
          rx="9"
          fill="#FFFFFF"
          stroke="#102A68"
          strokeWidth="2.2"
        />
        {/* Top speaker notch */}
        <rect x="61.5" y="35.5" width="17" height="4" rx="2" fill="#102A68" />
        {/* Center circular badge for IDL logo */}
        <circle
          cx="70"
          cy="60"
          r="15.5"
          fill="#FFFFFF"
          stroke="#102A68"
          strokeWidth="1.4"
        />
        {/* Two warm golden accent bars */}
        <rect x="54.5" y="82" width="31" height="5.5" rx="2.75" fill="#FACC15" />
        <rect x="54.5" y="91" width="31" height="5.5" rx="2.75" fill="#F59E0B" />
      </svg>

      {/* Crisp IDL Education logo centered inside phone screen circle */}
      <div className="pointer-events-none absolute left-1/2 top-[42.86%] -translate-x-1/2 -translate-y-1/2 w-[17px] h-[17px] flex items-center justify-center">
        <Image
          src="/idllogo.png"
          alt="IDL Education Logo"
          width={32}
          height={32}
          className="w-full h-full object-contain"
          priority
        />
      </div>
    </div>
  );
}

/**
 * Shared security & terms footer anchored at bottom of Login/Signup card.
 */
function AuthTrustFooter() {
  return (
    <div className="mt-auto shrink-0">
      <div className="border-t border-[#E8EDF3] bg-[#F8FAFD] px-4 py-2 flex items-center justify-center gap-1.5 text-center">
        <ShieldCheck className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0" />
        <span className="text-[11px] font-medium text-[#3B4E6B] leading-tight">
          Never share your login details on unauthorised apps or websites
        </span>
      </div>
      <div className="border-t border-[#EFF3F8] bg-white px-4 py-2 text-center text-[11px] text-[#5B6E8D]">
        <span>By continuing you agree to our </span>
        <Link
          href="/terms-conditions"
          className="font-semibold text-[#102A68] hover:text-[#1D4ED8] underline underline-offset-2 transition-colors"
        >
          Terms of use &amp; Privacy Policy
        </Link>
      </div>
    </div>
  );
}

export interface EmailAuthCardProps {
  defaultMode?: 'login' | 'signup';
  resetKey?: string | number | boolean;
  onSuccess?: (profile: UserProfile) => void;
  getRedirectTarget?: (profile: UserProfile | null) => string;
  signupHref?: string;
  signinHref?: string;
  reserveCloseSpace?: boolean;
  className?: string;
}

const getDefaultRedirectTarget = (profile: UserProfile | null) => {
  if (typeof window !== 'undefined') {
    const pendingRedirect = sessionStorage.getItem('idl_auth_redirect');
    if (pendingRedirect) {
      sessionStorage.removeItem('idl_auth_redirect');
      if (pendingRedirect.startsWith('/') && !pendingRedirect.startsWith('//')) {
        return pendingRedirect;
      }
    }
  }
  if (profile?.role === 'admin') {
    return '/admin/dashboard';
  }
  return profile?.role ? `/${profile.role}/dashboard` : '/';
};

const FOOTER_LINK_CLASS =
  'inline-flex items-center justify-center gap-1.5 text-[12px] text-[#5B6E8D] hover:text-[#102A68] dark:text-slate-400 dark:hover:text-blue-400 font-medium transition-colors cursor-pointer';

/**
 * Shared IDL Education email login/signup card body used by AuthModal, /login, and /signup.
 */
export function EmailAuthCard({
  defaultMode = 'login',
  resetKey,
  onSuccess,
  getRedirectTarget,
  signupHref,
  signinHref,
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
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setEmailMode(defaultMode);
    setErrors({});
    setFormError(null);
    setFormSuccess(null);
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

  const handleCompleteSignup = async () => {
    if (isSubmitting) return;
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
    setFormError(null);
    setFormSuccess(null);
    setIsSubmitting(true);
    try {
      const result = await signUpUser({
        ...parsed.data,
        role: 'student',
      });

      if (result.success) {
        const successMessage = result.message || 'Please sign in with your credentials.';
        toast({
          title: 'Account Created',
          description: successMessage,
        });
        setFormSuccess(successMessage);
        setName('');
        setPassword('');
        setShowPassword(false);
        if (signinHref) {
          router.push(signinHref);
        } else {
          setEmailMode('login');
        }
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

  const submitForm = async () => {
    if (isSubmitting) return;
    setFormError(null);
    setFormSuccess(null);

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

    await handleCompleteSignup();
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
    <div className={cn('w-full bg-white dark:bg-slate-950 flex flex-col flex-1 min-h-0 overflow-hidden', className)}>
      {/* Fixed Top Emblem Header — stays locked in the exact same position across Login and Signup */}
      <div className="relative shrink-0 pt-4 pb-1 px-5 flex items-center justify-center">
        <AuthBrandEmblem />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-2 pb-3 sm:px-7 sm:pb-4">
        <form noValidate onSubmit={handleFormSubmit} className="space-y-2.5">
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
                className="flex items-center justify-center pr-3.5 pl-1.5 text-[#8494AA] hover:text-[#102A68] dark:hover:text-slate-300 transition-colors cursor-pointer shrink-0"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
          />

          {formSuccess && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-200/90 bg-emerald-50/90 px-3.5 py-2.5 text-[12px] font-medium text-emerald-700 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
              <span>{formSuccess}</span>
            </div>
          )}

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
            className="group/btn w-full h-[42px] mt-1 text-[12.5px] font-bold bg-[#102A68] hover:bg-[#143480] text-white rounded-xl shadow-[0_2px_8px_-2px_rgba(16,42,104,0.28)] hover:shadow-[0_4px_12px_-2px_rgba(16,42,104,0.34)] transition-all duration-150 active:scale-[0.99] uppercase tracking-[0.06em] cursor-pointer flex items-center justify-center gap-2 disabled:opacity-75 disabled:cursor-not-allowed"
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

          <div className="text-center pt-1.5">
            {emailMode === 'login' ? (
              signupHref ? (
                <Link href={signupHref} className={FOOTER_LINK_CLASS}>
                  <span>Don&apos;t have an account?</span>
                  <span className="text-[#102A68] hover:text-[#1D4ED8] dark:text-blue-400 underline underline-offset-2 font-semibold transition-colors">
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
                    setFormSuccess(null);
                  }}
                  className={FOOTER_LINK_CLASS}
                >
                  <span>Don&apos;t have an account?</span>
                  <span className="text-[#102A68] hover:text-[#1D4ED8] dark:text-blue-400 underline underline-offset-2 font-semibold transition-colors">
                    Signup
                  </span>
                </button>
              )
            ) : signinHref ? (
              <Link href={signinHref} className={FOOTER_LINK_CLASS}>
                <span>Have an account?</span>
                <span className="text-[#102A68] hover:text-[#1D4ED8] dark:text-blue-400 underline underline-offset-2 font-semibold transition-colors">
                  Signin
                </span>
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setEmailMode('login');
                  setErrors({});
                  setFormError(null);
                  setFormSuccess(null);
                }}
                className={FOOTER_LINK_CLASS}
              >
                <span>Have an account?</span>
                <span className="text-[#102A68] hover:text-[#1D4ED8] dark:text-blue-400 underline underline-offset-2 font-semibold transition-colors">
                  Signin
                </span>
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Bottom Trust & Legal Footer */}
      <AuthTrustFooter />
    </div>
  );
}
