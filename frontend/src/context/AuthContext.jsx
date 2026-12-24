import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/index.js';
import { tokenStorage } from '../services/api.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

/**
 * Holds the signed-in user. The token is a JWT stored in localStorage and sent
 * as a Bearer header; the server re-validates identity and role on every request.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() => (tokenStorage.get() ? 'loading' : 'anonymous'));

  const signOut = useCallback(
    (message) => {
      tokenStorage.clear();
      setUser(null);
      setStatus('anonymous');
      queryClient.clear();
      if (message) toast.info(message);
    },
    [queryClient, toast],
  );

  // Restore the session on first load.
  useEffect(() => {
    if (!tokenStorage.get()) return;
    let cancelled = false;
    authService
      .me()
      .then(({ user: me }) => {
        if (cancelled) return;
        setUser(me);
        setStatus('authenticated');
      })
      .catch(() => {
        if (cancelled) return;
        tokenStorage.clear();
        setStatus('anonymous');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // React to 401s from any API call (expired token, deactivated account).
  useEffect(() => {
    const onExpired = (event) => {
      signOut(event.detail || 'Your session has ended. Please sign in again.');
    };
    window.addEventListener('auth:expired', onExpired);
    return () => window.removeEventListener('auth:expired', onExpired);
  }, [signOut]);

  const completeAuth = useCallback(
    ({ token, user: authedUser }) => {
      tokenStorage.set(token);
      queryClient.clear();
      setUser(authedUser);
      setStatus('authenticated');
      return authedUser;
    },
    [queryClient],
  );

  const login = useCallback(async (credentials) => completeAuth(await authService.login(credentials)), [completeAuth]);
  const register = useCallback(async (payload) => completeAuth(await authService.register(payload)), [completeAuth]);
  const logout = useCallback(() => signOut(), [signOut]);

  const value = useMemo(
    () => ({ user, status, isAuthenticated: status === 'authenticated', login, register, logout, setUser }),
    [user, status, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
