import React, { createContext, useContext, useEffect, useState } from 'react';
import type { UserProfile } from '../types/currency';

interface AuthContextType {
  user: UserProfile | null;
  isAuthenticated: boolean;
  loginDemo: (name?: string) => void;
  logout: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  isAuthModalOpen: boolean;
}

const STORAGE_KEY = 'fx_user_profile';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [user]);

  const loginDemo = (displayName = 'Guest Trader') => {
    const cleanName = displayName.trim() || 'Guest Trader';
    const profile: UserProfile = {
      id: 'usr_local_' + Math.random().toString(36).substring(2, 9),
      name: cleanName,
      email: `${cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '.')}@local.currencyfx`,
      avatarUrl: '',
      provider: 'demo',
    };

    setUser(profile);
    setIsAuthModalOpen(false);
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loginDemo,
        logout,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
        isAuthModalOpen,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
