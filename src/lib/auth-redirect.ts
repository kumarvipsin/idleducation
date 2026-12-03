/**
 * Builds the homepage popup trigger URL when someone visits /login or /signup directly.
 */
export function buildAuthPopupRedirectUrl(
  mode: 'login' | 'signup',
  params: Record<string, string | string[] | undefined>
): string {
  const query = new URLSearchParams();
  query.set('auth', mode);

  const rawRedirect = params.redirect ?? params.callbackUrl;
  const redirectValue = Array.isArray(rawRedirect) ? rawRedirect[0] : rawRedirect;
  if (redirectValue && redirectValue.startsWith('/') && !redirectValue.startsWith('//')) {
    query.set('redirect', redirectValue);
  }

  return `/?${query.toString()}`;
}
