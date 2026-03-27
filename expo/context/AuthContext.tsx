import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { User, UserRole } from '@/types';

const STORAGE_KEY = 'immo_auth';

const defaultUsers: Record<UserRole, User> = {
  admin: {
    id: 'admin-1',
    name: 'Administrateur',
    email: 'admin@immoapp.com',
    role: 'admin',
    phone: '+225 07 00 00 00',
  },
  agency: {
    id: 'agency-1',
    name: 'Prestige Immobilier',
    email: 'contact@prestige-immo.com',
    role: 'agency',
    phone: '+225 07 00 00 01',
  },
  client: {
    id: 'client-1',
    name: 'Jean Kouassi',
    email: 'jean@email.com',
    role: 'client',
    phone: '+225 07 00 00 10',
  },
};

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setUser(JSON.parse(stored));
        }
      } catch (e) {
        console.log('Failed to load auth:', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadUser();
  }, []);

  const login = useCallback(async (role: UserRole) => {
    const u = defaultUsers[role];
    setUser(u);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    setUser(prev => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated)).catch(console.log);
      return updated;
    });
  }, []);

  return { user, isLoading, login, logout, updateUser };
});
