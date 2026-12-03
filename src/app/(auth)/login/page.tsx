import { redirect } from 'next/navigation';
import { buildAuthPopupRedirectUrl } from '@/lib/auth-redirect';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolved = await searchParams;
  redirect(buildAuthPopupRedirectUrl('login', resolved));
}
