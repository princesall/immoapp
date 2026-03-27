import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { User, UserRole, ClientAccount, AgencyAccount } from '@/types';

const STORAGE_KEY = 'immo_auth';
const CLIENTS_KEY = 'immo_clients';
const AGENCY_ACCOUNTS_KEY = 'immo_agency_accounts';
const SMS_CODES_KEY = 'immo_sms_codes';

const ADMIN_USERNAME = 'Immo2026';
const ADMIN_PASSWORD = 'Im2026';

const adminUser: User = {
  id: 'admin-1',
  name: 'Administrateur',
  email: 'admin@immoconnect.com',
  role: 'admin',
  phone: '+225 07 00 00 00',
  username: ADMIN_USERNAME,
};

export const [AuthProvider, useAuth] = createContextHook(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [clients, setClients] = useState<ClientAccount[]>([]);
  const [agencyAccounts, setAgencyAccounts] = useState<AgencyAccount[]>([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [stored, storedClients, storedAgencyAccounts] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEY),
          AsyncStorage.getItem(CLIENTS_KEY),
          AsyncStorage.getItem(AGENCY_ACCOUNTS_KEY),
        ]);
        if (stored) {
          setUser(JSON.parse(stored));
        }
        if (storedClients) {
          setClients(JSON.parse(storedClients));
        }
        if (storedAgencyAccounts) {
          setAgencyAccounts(JSON.parse(storedAgencyAccounts));
        }
      } catch (e) {
        console.log('Failed to load auth:', e);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const persistClients = useCallback(async (data: ClientAccount[]) => {
    await AsyncStorage.setItem(CLIENTS_KEY, JSON.stringify(data));
  }, []);

  const persistAgencyAccounts = useCallback(async (data: AgencyAccount[]) => {
    await AsyncStorage.setItem(AGENCY_ACCOUNTS_KEY, JSON.stringify(data));
  }, []);

  const loginAdmin = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      setUser(adminUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(adminUser));
      return { success: true };
    }
    return { success: false, error: 'Identifiant ou mot de passe incorrect' };
  }, []);

  const loginAgency = useCallback(async (username: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const account = agencyAccounts.find(a => a.username === username && a.password === password);
    if (account) {
      const agencyUser: User = {
        id: account.agencyId,
        name: account.agencyName,
        email: account.agencyEmail,
        role: 'agency',
        username: account.username,
        agencyId: account.agencyId,
      };
      setUser(agencyUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(agencyUser));
      return { success: true };
    }
    return { success: false, error: 'Identifiant ou mot de passe incorrect' };
  }, [agencyAccounts]);

  const loginClient = useCallback(async (phone: string, password: string): Promise<{ success: boolean; error?: string }> => {
    const client = clients.find(c => c.phone === phone && c.password === password);
    if (!client) {
      return { success: false, error: 'Numero ou mot de passe incorrect' };
    }
    if (!client.isVerified) {
      return { success: false, error: 'Votre compte n\'est pas encore verifie. Veuillez verifier votre numero.' };
    }
    const clientUser: User = {
      id: client.id,
      name: client.name,
      email: client.email,
      role: 'client',
      phone: client.phone,
      isVerified: true,
    };
    setUser(clientUser);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(clientUser));
    return { success: true };
  }, [clients]);

  const registerClient = useCallback(async (
    name: string,
    phone: string,
    email: string,
    password: string
  ): Promise<{ success: boolean; error?: string; code?: string }> => {
    const existing = clients.find(c => c.phone === phone);
    if (existing) {
      return { success: false, error: 'Ce numero de telephone est deja utilise.' };
    }

    const smsCode = String(Math.floor(1000 + Math.random() * 9000));
    console.log(`SMS Code for ${phone}: ${smsCode}`);

    const newClient: ClientAccount = {
      id: `client-${Date.now()}`,
      name,
      phone,
      email,
      password,
      isVerified: false,
      createdAt: new Date().toISOString(),
    };

    const updated = [...clients, newClient];
    setClients(updated);
    await persistClients(updated);

    await AsyncStorage.setItem(`${SMS_CODES_KEY}_${phone}`, smsCode);

    return { success: true, code: smsCode };
  }, [clients, persistClients]);

  const verifySmsCode = useCallback(async (phone: string, code: string): Promise<{ success: boolean; error?: string }> => {
    const storedCode = await AsyncStorage.getItem(`${SMS_CODES_KEY}_${phone}`);
    if (storedCode !== code) {
      return { success: false, error: 'Code de verification incorrect.' };
    }

    const updated = clients.map(c =>
      c.phone === phone ? { ...c, isVerified: true } : c
    );
    setClients(updated);
    await persistClients(updated);

    await AsyncStorage.removeItem(`${SMS_CODES_KEY}_${phone}`);

    const client = updated.find(c => c.phone === phone);
    if (client) {
      const clientUser: User = {
        id: client.id,
        name: client.name,
        email: client.email,
        role: 'client',
        phone: client.phone,
        isVerified: true,
      };
      setUser(clientUser);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(clientUser));
    }

    return { success: true };
  }, [clients, persistClients]);

  const resendSmsCode = useCallback(async (phone: string): Promise<{ success: boolean; code?: string }> => {
    const smsCode = String(Math.floor(1000 + Math.random() * 9000));
    console.log(`Resent SMS Code for ${phone}: ${smsCode}`);
    await AsyncStorage.setItem(`${SMS_CODES_KEY}_${phone}`, smsCode);
    return { success: true, code: smsCode };
  }, []);

  const generateAgencyCredentials = useCallback(async (agencyId: string, agencyName: string, agencyEmail?: string): Promise<{ username: string; password: string }> => {
    const cleanName = agencyName.replace(/[^a-zA-Z0-9]/g, '').substring(0, 8);
    const randomNum = Math.floor(100 + Math.random() * 900);
    const username = `${cleanName}${randomNum}`;
    const password = `Ag${Math.floor(1000 + Math.random() * 9000)}`;

    const newAccount: AgencyAccount = {
      id: `acc-${Date.now()}`,
      agencyId,
      agencyName,
      agencyEmail: agencyEmail ?? '',
      username,
      password,
      createdAt: new Date().toISOString(),
    };

    const updated = [...agencyAccounts, newAccount];
    setAgencyAccounts(updated);
    await persistAgencyAccounts(updated);

    return { username, password };
  }, [agencyAccounts, persistAgencyAccounts]);

  const getAgencyCredentials = useCallback((agencyId: string): AgencyAccount | undefined => {
    return agencyAccounts.find(a => a.agencyId === agencyId);
  }, [agencyAccounts]);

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

  return {
    user,
    isLoading,
    clients,
    agencyAccounts,
    loginAdmin,
    loginAgency,
    loginClient,
    registerClient,
    verifySmsCode,
    resendSmsCode,
    generateAgencyCredentials,
    getAgencyCredentials,
    logout,
    updateUser,
  };
});
