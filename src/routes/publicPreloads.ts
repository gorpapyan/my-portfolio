export const loadLabRoute = () => import('../pages/LabPage').then(module => ({ Component: module.LabPage }));
export const loadContactRoute = () => import('./ContactRoute');

export function preloadPublicRoute(path: string) {
  const load = path === '/lab' ? loadLabRoute : path === '/contact' ? loadContactRoute : undefined;
  // A failed speculative load must not disrupt navigation or surface an unhandled rejection.
  if (load) void load().catch(() => undefined);
}
