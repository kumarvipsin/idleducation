'use client';

import { syncServerSessionFromProfile } from '@/app/actions/auth';
import { createRazorpayOrder } from '@/app/actions/forms';
import { recordPremiumCoursePurchase } from '@/app/actions/premium-courses';

export interface PremiumCheckoutUser {
  uid: string;
  email?: string | null;
  name?: string | null;
}

export interface StartPremiumCourseCheckoutOptions {
  user: PremiumCheckoutUser | null;
  classId: string;
  className: string;
  batchCourseId?: string;
  subjectId: string;
  subjectName: string;
  price: number;
  validity?: string;
  batchName?: string;
  medium?: string;
  toast: (opts: {
    variant?: 'default' | 'destructive';
    title: string;
    description?: string;
  }) => void;
  onLoginRequired: () => void;
  onSuccess: () => Promise<void> | void;
  onFinally?: () => void;
}

/** Ensures the Razorpay checkout SDK script is loaded before invoking Checkout. */
function ensureRazorpaySdk(): Promise<boolean> {
  if (typeof window === 'undefined') return Promise.resolve(false);
  if ((window as unknown as { Razorpay?: unknown }).Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
    );
    if (existing) {
      existing.addEventListener(
        'load',
        () => resolve(Boolean((window as unknown as { Razorpay?: unknown }).Razorpay)),
        { once: true }
      );
      existing.addEventListener('error', () => resolve(false), { once: true });
      window.setTimeout(
        () => resolve(Boolean((window as unknown as { Razorpay?: unknown }).Razorpay)),
        1500
      );
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(Boolean((window as unknown as { Razorpay?: unknown }).Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Initiates a verified Razorpay checkout flow for a Premium Course batch or legacy subject.
 */
export async function startPremiumCourseCheckout({
  user,
  classId,
  className,
  batchCourseId,
  subjectId,
  subjectName,
  price,
  validity,
  batchName,
  medium,
  toast,
  onLoginRequired,
  onSuccess,
  onFinally,
}: StartPremiumCourseCheckoutOptions): Promise<void> {
  if (!user) {
    toast({
      title: 'Login Required',
      description: `Please sign in to unlock ${className} · ${batchName || subjectName}.`,
    });
    onLoginRequired();
    return;
  }

  const effectivePrice = price > 0 ? price : 1999;

  try {
    await syncServerSessionFromProfile({ uid: user.uid, email: user.email });
    const [orderRes, sdkReady] = await Promise.all([
      createRazorpayOrder(
        { amount: effectivePrice * 100, currency: 'INR' },
        `prem_${batchCourseId || subjectId}_${Date.now()}`
      ),
      ensureRazorpaySdk(),
    ]);

    if (!orderRes.success || !orderRes.order) {
      toast({
        variant: 'destructive',
        title: 'Payment Error',
        description: orderRes.message || 'Could not initiate Razorpay checkout.',
      });
      onFinally?.();
      return;
    }

    const RazorpayCtor = sdkReady
      ? (
          window as unknown as {
            Razorpay?: new (opts: Record<string, unknown>) => { open: () => void };
          }
        ).Razorpay
      : undefined;

    if (!RazorpayCtor) {
      toast({
        variant: 'destructive',
        title: 'Checkout Loading',
        description: 'Payment gateway is still loading. Please try again in a moment.',
      });
      onFinally?.();
      return;
    }

    const label = batchName || subjectName;
    const rzp = new RazorpayCtor({
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_RKEYtYbYMDeMpw',
      amount: orderRes.order.amount,
      currency: orderRes.order.currency || 'INR',
      name: 'IDL Education',
      description: `${className} — ${label}`,
      order_id: orderRes.order.id,
      handler: async (response: {
        razorpay_payment_id: string;
        razorpay_order_id?: string;
        razorpay_signature?: string;
      }) => {
        const rec = await recordPremiumCoursePurchase({
          paymentId: response.razorpay_payment_id,
          razorpayOrderId: response.razorpay_order_id,
          razorpaySignature: response.razorpay_signature,
          classId,
          className,
          batchCourseId,
          subjectId,
          subjectName,
          price: effectivePrice,
          validity,
          batchName,
          medium,
        });
        if (rec.success) {
          toast({
            title: 'Course Unlocked!',
            description: rec.message,
          });
          await onSuccess();
        } else {
          toast({
            variant: 'destructive',
            title: 'Enrollment Verification Failed',
            description: rec.message,
          });
        }
        onFinally?.();
      },
      prefill: {
        name: user.name || '',
        email: user.email || '',
      },
      theme: { color: '#0B1F4B' },
      modal: {
        ondismiss: () => onFinally?.(),
      },
    });
    rzp.open();
  } catch (err: any) {
    toast({
      variant: 'destructive',
      title: 'Checkout Error',
      description: err?.message || 'Unable to start checkout.',
    });
    onFinally?.();
  }
}
