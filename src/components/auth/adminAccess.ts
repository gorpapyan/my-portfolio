export type AdminDestination = '/admin' | '/admin/dashboard' | `/admin/dashboard?${string}`;
export type AdminAccessReason = 'required' | 'ended' | 'restricted';

export function adminDestination(value: unknown): AdminDestination {
  if (value === '/admin' || (typeof value === 'string' && value.startsWith('/admin?'))) return '/admin';
  if (typeof value === 'string' && value.startsWith('/admin/dashboard?')) {
    const query = new URLSearchParams(value.slice('/admin/dashboard?'.length));
    return `/admin/dashboard?${query}`;
  }
  return '/admin/dashboard';
}
