import React, { useState, useMemo, useCallback } from 'react';
import { AuthContext } from './authContextInstance';

const AUTH_STORAGE_KEY = '24horc_auth_session';

/**
 * Single-owner default profile
 * Separated cleanly from future backend / API integrations
 */
const DEFAULT_OWNER = {
  name: 'Workspace Owner',
  email: 'owner@24horc.internal',
  role: 'Private Owner',
  avatar: '24',
};

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    try {
      const stored =
        localStorage.getItem(AUTH_STORAGE_KEY) ||
        sessionStorage.getItem(AUTH_STORAGE_KEY);
      return stored === 'true';
    } catch {
      return false;
    }
  });

  const [user, setUser] = useState(DEFAULT_OWNER);

  const login = useCallback(async (password, rememberMe = true) => {
    // Simulated realistic verification delay (frontend UI stage)
    await new Promise((resolve) => setTimeout(resolve, 350));

    if (!password || password.trim().length === 0) {
      throw new Error('Please enter your owner password or access PIN.');
    }

    try {
      if (rememberMe) {
        localStorage.setItem(AUTH_STORAGE_KEY, 'true');
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, 'true');
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('Storage unavailable', e);
    }

    setIsAuthenticated(true);
    setUser(DEFAULT_OWNER);
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch (e) {
      console.warn('Storage unavailable', e);
    }
    setIsAuthenticated(false);
  }, []);

  const value = useMemo(
    () => ({
      isAuthenticated,
      user,
      login,
      logout,
    }),
    [isAuthenticated, user, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
