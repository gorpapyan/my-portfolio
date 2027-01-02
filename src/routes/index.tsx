import { createBrowserRouter } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { Layout } from '../components/Layout';
import { RootLayout } from '../components/RootLayout';
import { HomePage } from '../pages/HomePage';
import { StudyPage } from '../pages/StudyPage';
import { WorkPage } from '../pages/WorkPage/index';
import { BlogPage } from '../pages/BlogPage/index';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { AdminAccessStatus } from '../components/auth/AdminAccessFrame';
import { loadContactRoute, loadLabRoute } from './publicPreloads';

// Lazy load heavy/infrequent routes to reduce initial bundle size
// These routes contain large dependencies (Markdown/Shiki, Three.js, admin logic)
const BlogViewPage = lazy(() => import('../pages/BlogPage/BlogViewPage').then(m => ({ default: m.BlogViewPage })));
const AboutPage = lazy(() => import('../pages/AboutPage').then(m => ({ default: m.AboutPage })));
const AdminLoginPage = lazy(() => import('../pages/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminPage = lazy(() => import('../pages/AdminPage').then(m => ({ default: m.AdminPage })));
const AdminDashboard = lazy(() => import('../pages/AdminDashboard').then(m => ({ default: m.AdminDashboard })));


export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: '/',
        element: <Layout />,
        children: [
          {
            index: true,
            element: <HomePage />,
          },
          {
            path: 'about',
            element: <AboutPage />,
          },
          {
            path: 'lab',
            lazy: loadLabRoute,
          },
          {
            path: 'work/:id',
            element: <StudyPage />,
          },
          {
            path: 'work',
            element: <WorkPage />,
          },
          {
            path: 'blog',
            element: <BlogPage />,
          },
          {
            path: 'blog/:slug',
            element: <BlogViewPage />,
          },
          {
            path: 'contact',
            lazy: loadContactRoute,
          },
          {
            path: '*',
            element: <NotFoundPage />,
          },
        ],
      },
      {
        path: '/admin/login',
        element: (
          <Suspense fallback={<AdminAccessStatus />}>
            <AdminLoginPage />
          </Suspense>
        ),
      },
      {
        path: '/admin',
        element: (
          <ProtectedRoute>
            <Suspense fallback={<AdminAccessStatus />}>
              <AdminPage />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '/admin/dashboard',
        element: (
          <ProtectedRoute>
            <Suspense fallback={<AdminAccessStatus />}>
              <AdminDashboard />
            </Suspense>
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
], { basename: import.meta.env.BASE_URL });
