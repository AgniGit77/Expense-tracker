import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { apiFetch } from '../lib/api';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
  resetPassword: (prevPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = async () => {
    try {
      const res = await apiFetch('/api/stats');
      if (res.ok) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (e) {
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  const login = () => setIsAuthenticated(true);
  
  const logout = async () => {
    try {
      // Assuming you might want to call a logout endpoint later
      setIsAuthenticated(false);
    } catch (e) {
      console.error(e);
    }
  };

  const resetPassword = async (prevPassword: string, newPassword: string) => {
    try {
      const res = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ prevPassword, newPassword }),
      });
      if (!res.ok) {
        throw new Error('Failed to reset password');
      }
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const deleteAccount = async () => {
    try {
      const res = await apiFetch('/api/auth/delete-account', {
        method: 'DELETE',
      });
      if (!res.ok) {
        throw new Error('Failed to delete account');
      }
      setIsAuthenticated(false);
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout, resetPassword, deleteAccount, checkAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
