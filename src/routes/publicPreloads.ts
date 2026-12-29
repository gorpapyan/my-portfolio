export const loadLabPage = () => import('../pages/LabPage').then(module => ({ default: module.LabPage }));

export function preloadPublicRoute(path: string) {
  if (path === '/lab') {
    // A failed speculative load must not disrupt navigation or surface an unhandled rejection.
    void loadLabPage().catch(() => undefined);
  }
}
