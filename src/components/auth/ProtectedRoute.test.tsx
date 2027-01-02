import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from '../../context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';

vi.mock('../../context/AuthContext', () => ({ useAuth: vi.fn() }));
vi.mock('./AdminAccessFrame', () => ({ AdminAccessStatus: () => <p>Checking</p> }));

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
  it('withholds children during session restoration and records a known destination', async () => {
    const state = (user: unknown, isAdmin: boolean, isLoading: boolean) =>
      ({ user, isAdmin, isLoading }) as ReturnType<typeof useAuth>;
    const Login = () => {
      const { state: entry } = useLocation();
      return <p>{entry.reason} · {entry.destination}</p>;
    };
    vi.mocked(useAuth).mockReturnValue(state(null, false, true));
    const app = () => (
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<ProtectedRoute>Editor</ProtectedRoute>} />
        </Routes>
      </MemoryRouter>
    );
    const view = render(app());
    expect(screen.getByText('Checking')).toBeTruthy();
    expect(screen.queryByText('Editor')).toBeNull();
    vi.mocked(useAuth).mockReturnValue(state({ id: 'editor' }, true, false));
    view.rerender(app());
    expect(await screen.findByText('Editor')).toBeTruthy();
    vi.mocked(useAuth).mockReturnValue(state(null, false, false));
    view.rerender(app());
    expect(await screen.findByText('ended · /admin')).toBeTruthy();
  });
});
