/* eslint-disable react-refresh/only-export-components -- context + hook belong together */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import seed from '../data/seed.json';
import { ensureSeeded, storage } from '../services/storage';

const AuthContext = createContext(null);

/** Demo mode: the app auto-logs in as the seeded admin on every load. */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    ensureSeeded();
    let active = true;

    const loadSession = async () => {
      const session = await storage.getSession();
      const activeSession = session || (await storage.switchUser(seed.admin._id));
      if (active) setUser(activeSession);
    };

    loadSession()
      .catch(() => {
        if (active) setUser(seed.admin);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const session = await storage.login(credentials);
    setUser(session);
    return session;
  }, []);

  const register = useCallback(async (data) => {
    const session = await storage.register(data);
    setUser(session);
    return session;
  }, []);

  const logout = useCallback(async () => {
    await storage.logout();
    setUser(null);
  }, []);

  const switchUser = useCallback(async (userId) => {
    const session = await storage.switchUser(userId);
    setUser(session);
    return session;
  }, []);

  const resetDemo = useCallback(async () => {
    await storage.resetDemoData();
    setUser(seed.admin);
  }, []);

  const value = useMemo(
    () => ({
      user,
      _id: user?._id ?? null,
      name: user?.name ?? null,
      email: user?.email ?? null,
      role: user?.role ?? null,
      token: user?.token ?? null,
      avatar: user?.avatar || seed.admin.avatar,
      isLoggedIn: Boolean(user),
      isAdmin: user?.role === 'admin',
      isLoading,
      login,
      register,
      logout,
      switchUser,
      resetDemo,
    }),
    [user, isLoading, login, register, logout, switchUser, resetDemo],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}

export default AuthContext;
