import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, MockUser } from '../lib/types';
import { supabase, isMockMode } from '../lib/supabase';
import { MOCK_WHITELIST, MOCK_ADMIN } from '../lib/data';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  register: (
    email: string,
    password: string,
    fullName: string
  ) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => ({ error: null }),
  register: async () => ({ error: null }),
  logout: async () => {},
  isAdmin: false,
});

export const useAuthContext = () => useContext(AuthContext);

// --- Mock helpers ---
const STORAGE_USER_KEY = 'aa_user';
const STORAGE_USERS_KEY = 'aa_users';
const STORAGE_WHITELIST_KEY = 'aa_whitelist';

function getWhitelist(): string[] {
  try {
    const stored = localStorage.getItem(STORAGE_WHITELIST_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [...MOCK_WHITELIST];
}

function getStoredUsers(): MockUser[] {
  try {
    const stored = localStorage.getItem(STORAGE_USERS_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return [];
}

function saveUsers(users: MockUser[]) {
  localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function hashPassword(password: string): string {
  return btoa(password + 'aa_salt_2024');
}

function getCurrentMockUser(): User | null {
  try {
    const stored = localStorage.getItem(STORAGE_USER_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isMockMode) {
      // Initialize default admin if not exists
      const users = getStoredUsers();
      const adminExists = users.find((u) => u.email === MOCK_ADMIN.email);
      if (!adminExists) {
        users.push({
          ...MOCK_ADMIN,
          password_hash: hashPassword('admin123'),
        });
        saveUsers(users);
      }

      const current = getCurrentMockUser();
      setUser(current);
      setLoading(false);
    } else {
      supabase?.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            full_name: session.user.user_metadata?.full_name || '',
            role: session.user.user_metadata?.role || 'student',
            created_at: session.user.created_at,
          });
        }
        setLoading(false);
      });

      const {
        data: { subscription },
      } = supabase!.auth.onAuthStateChange((_event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            full_name: session.user.user_metadata?.full_name || '',
            role: session.user.user_metadata?.role || 'student',
            created_at: session.user.created_at,
          });
        } else {
          setUser(null);
        }
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  const login = async (
    email: string,
    password: string
  ): Promise<{ error: string | null }> => {
    if (isMockMode) {
      const users = getStoredUsers();
      const found = users.find(
        (u) =>
          u.email.toLowerCase() === email.toLowerCase() &&
          u.password_hash === hashPassword(password)
      );
      if (!found) {
        return { error: 'Email sau parolă incorectă.' };
      }
      const { password_hash: _, ...userWithoutHash } = found;
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userWithoutHash));
      setUser(userWithoutHash);
      return { error: null };
    } else {
      const { error } = await supabase!.auth.signInWithPassword({
        email,
        password,
      });
      return { error: error?.message || null };
    }
  };

  const register = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error: string | null }> => {
    if (isMockMode) {
      const whitelist = getWhitelist();
      if (!whitelist.includes(email.toLowerCase())) {
        return {
          error:
            'Adresa de email nu este în lista de acces. Contactează administratorul.',
        };
      }

      const users = getStoredUsers();
      const existing = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
      if (existing) {
        return { error: 'Există deja un cont cu această adresă de email.' };
      }

      const newUser: MockUser = {
        id: `user-${Date.now()}`,
        email: email.toLowerCase(),
        full_name: fullName,
        role: email.toLowerCase() === MOCK_ADMIN.email ? 'admin' : 'student',
        created_at: new Date().toISOString(),
        password_hash: hashPassword(password),
      };

      users.push(newUser);
      saveUsers(users);

      const { password_hash: _, ...userWithoutHash } = newUser;
      localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(userWithoutHash));
      setUser(userWithoutHash);
      return { error: null };
    } else {
      const { error } = await supabase!.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName, role: 'student' } },
      });
      return { error: error?.message || null };
    }
  };

  const logout = async () => {
    if (isMockMode) {
      localStorage.removeItem(STORAGE_USER_KEY);
      setUser(null);
    } else {
      await supabase?.auth.signOut();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAdmin: user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
