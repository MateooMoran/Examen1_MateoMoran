import React, { createContext, useEffect, useState, useCallback } from 'react';
import { AuthRepository } from '../../data/repositories/AuthRepository';
import { SupabaseAuthDataSource } from '../../data/datasources/SupabaseAuthDataSource';
import { User } from '../../domain/entities/User';
import { UserRole } from '../../config/constants';

const authDataSource = new SupabaseAuthDataSource();
const authRepository = new AuthRepository(authDataSource);

export interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isSignedIn: boolean;
  isAuthenticated: boolean;        
  userRole: UserRole | null;

  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, nombre_completo: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}


export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const currentUser = await authRepository.getCurrentUser();
        if (currentUser) {
          setUser(currentUser);
          setIsSignedIn(true);
        }
      } catch (error) {
        console.error('[AuthContext] Error checking session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkSession();
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      setIsLoading(true);
      const user = await authRepository.login(email, password);
      setUser(user);
      setIsSignedIn(true);
    } catch (error) {
      // Map known auth errors to friendlier messages and avoid printing stacks to the console
      let message = 'Error al iniciar sesión. Inténtalo de nuevo.';
      try {
        const err: any = error;
        const text = (err?.message || '').toString();
        if (/invalid login credentials/i.test(text) || err?.name === 'AuthApiError') {
          message = 'Credenciales inválidas. Verifica tu email y contraseña.';
        } else if (text) {
          // keep a short version of the remote message if available
          message = text;
        }
      } catch (e) {
        // fallback
      }

      console.warn(`[AuthContext] Login failed: ${message}`);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const register = useCallback(async (email: string, password: string, nombre_completo: string) => {
    try {
      setIsLoading(true);
      await authRepository.register(email, password, nombre_completo);
    } catch (error) {
      // Map common Supabase auth errors to friendly messages
      let message = 'Error al registrar. Inténtalo nuevamente.';
      try {
        const err: any = error;
        const text = (err?.message || '').toString();
        if (/invalid format|invalid email|unable to validate email/i.test(text)) {
          message = 'El formato del email es inválido. Verifica y vuelve a intentarlo.';
        } else if (/password/i.test(text)) {
          message = text;
        } else if (text) {
          message = text;
        }
      } catch (e) {
        // fallback
      }
      console.warn(`[AuthContext] Register failed: ${message}`);
      throw new Error(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await authRepository.logout();
      setUser(null);
      setIsSignedIn(false);
    } catch (error) {
      console.error('[AuthContext] Logout error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetPassword = useCallback(async (email: string) => {
    try {
      await authRepository.resetPassword(email);
    } catch (error) {
      console.error('[AuthContext] Reset password error:', error);
      throw error;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isSignedIn,
        userRole: (user?.rol as UserRole) || null,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};