import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('../shared/TranslationText', () => ({ TranslationText: () => null }));

afterEach(cleanup);

describe('Portfolio admin access', () => {
  it.each([
    { user: null, isAdmin: false, expected: 'Sign in' },
    { user: { id: 'reader' }, isAdmin: false, expected: 'Sign in' },
    { user: { id: 'editor' }, isAdmin: true, expected: 'Dashboard' },
  ])('renders $expected for $user with isAdmin=$isAdmin', async ({ user, isAdmin, expected }) => {
    vi.mocked(useAuth).mockReturnValue({ user, isAdmin, isLoading: false } as ReturnType<typeof useAuth>);
    render(
      <MemoryRouter initialEntries={['/admin/dashboard']}>
        <Routes>
          <Route path="/admin/login" element={<p>Sign in</p>} />
          <Route path="/admin/dashboard" element={<ProtectedRoute>Dashboard</ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );
    expect(await screen.findByText(expected)).toBeTruthy();
  });
});
