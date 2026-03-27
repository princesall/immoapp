import { useState, useCallback, useMemo, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { Agency, Property, Conversation, Message, PropertyStatus } from '@/types';
import { mockAgencies, mockProperties, mockConversations, mockMessages } from '@/mocks/data';

const KEYS = {
  agencies: 'immo_agencies',
  properties: 'immo_properties',
  conversations: 'immo_conversations',
  messages: 'immo_messages',
  favorites: 'immo_favorites',
  initialized: 'immo_data_init',
};

export const [DataProvider, useData] = createContextHook(() => {
  const [agencies, setAgencies] = useState<Agency[]>(mockAgencies);
  const [properties, setProperties] = useState<Property[]>(mockProperties);
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const wasInit = await AsyncStorage.getItem(KEYS.initialized);
        if (wasInit) {
          const [ag, pr, co, ms, fv] = await Promise.all([
            AsyncStorage.getItem(KEYS.agencies),
            AsyncStorage.getItem(KEYS.properties),
            AsyncStorage.getItem(KEYS.conversations),
            AsyncStorage.getItem(KEYS.messages),
            AsyncStorage.getItem(KEYS.favorites),
          ]);
          if (ag) setAgencies(JSON.parse(ag));
          if (pr) setProperties(JSON.parse(pr));
          if (co) setConversations(JSON.parse(co));
          if (ms) setMessages(JSON.parse(ms));
          if (fv) setFavorites(JSON.parse(fv));
        } else {
          await AsyncStorage.setItem(KEYS.initialized, 'true');
          await persist(mockAgencies, mockProperties, mockConversations, mockMessages, []);
        }
      } catch (e) {
        console.log('Failed to load data:', e);
      } finally {
        setIsLoaded(true);
      }
    };
    load();
  }, []);

  const persist = async (
    ag: Agency[],
    pr: Property[],
    co: Conversation[],
    ms: Message[],
    fv: string[]
  ) => {
    try {
      await Promise.all([
        AsyncStorage.setItem(KEYS.agencies, JSON.stringify(ag)),
        AsyncStorage.setItem(KEYS.properties, JSON.stringify(pr)),
        AsyncStorage.setItem(KEYS.conversations, JSON.stringify(co)),
        AsyncStorage.setItem(KEYS.messages, JSON.stringify(ms)),
        AsyncStorage.setItem(KEYS.favorites, JSON.stringify(fv)),
      ]);
    } catch (e) {
      console.log('Failed to persist data:', e);
    }
  };

  const persistAgencies = useCallback((ag: Agency[]) => {
    AsyncStorage.setItem(KEYS.agencies, JSON.stringify(ag)).catch(console.log);
  }, []);

  const persistProperties = useCallback((pr: Property[]) => {
    AsyncStorage.setItem(KEYS.properties, JSON.stringify(pr)).catch(console.log);
  }, []);

  const persistConversations = useCallback((co: Conversation[]) => {
    AsyncStorage.setItem(KEYS.conversations, JSON.stringify(co)).catch(console.log);
  }, []);

  const persistMessages = useCallback((ms: Message[]) => {
    AsyncStorage.setItem(KEYS.messages, JSON.stringify(ms)).catch(console.log);
  }, []);

  const persistFavorites = useCallback((fv: string[]) => {
    AsyncStorage.setItem(KEYS.favorites, JSON.stringify(fv)).catch(console.log);
  }, []);

  const approveAgency = useCallback((id: string) => {
    setAgencies(prev => {
      const next = prev.map(a => a.id === id ? { ...a, status: 'approved' as const } : a);
      persistAgencies(next);
      return next;
    });
  }, [persistAgencies]);

  const rejectAgency = useCallback((id: string) => {
    setAgencies(prev => {
      const next = prev.map(a => a.id === id ? { ...a, status: 'rejected' as const } : a);
      persistAgencies(next);
      return next;
    });
  }, [persistAgencies]);

  const deleteAgency = useCallback((id: string) => {
    setAgencies(prev => {
      const next = prev.filter(a => a.id !== id);
      persistAgencies(next);
      return next;
    });
    setProperties(prev => {
      const next = prev.filter(p => p.agencyId !== id);
      persistProperties(next);
      return next;
    });
  }, [persistAgencies, persistProperties]);

  const addAgency = useCallback((agency: Agency) => {
    setAgencies(prev => {
      const next = [agency, ...prev];
      persistAgencies(next);
      return next;
    });
  }, [persistAgencies]);

  const addProperty = useCallback((property: Property) => {
    setProperties(prev => {
      const next = [property, ...prev];
      persistProperties(next);
      return next;
    });
    setAgencies(prev => {
      const next = prev.map(a =>
        a.id === property.agencyId ? { ...a, propertyCount: a.propertyCount + 1 } : a
      );
      persistAgencies(next);
      return next;
    });
  }, [persistProperties, persistAgencies]);

  const updateProperty = useCallback((id: string, updates: Partial<Property>) => {
    setProperties(prev => {
      const next = prev.map(p => p.id === id ? { ...p, ...updates } : p);
      persistProperties(next);
      return next;
    });
  }, [persistProperties]);

  const updatePropertyStatus = useCallback((id: string, status: PropertyStatus) => {
    setProperties(prev => {
      const next = prev.map(p => p.id === id ? { ...p, status } : p);
      persistProperties(next);
      return next;
    });
  }, [persistProperties]);

  const deleteProperty = useCallback((id: string) => {
    setProperties(prev => {
      const prop = prev.find(p => p.id === id);
      if (prop) {
        setAgencies(ags => {
          const next = ags.map(a =>
            a.id === prop.agencyId ? { ...a, propertyCount: Math.max(0, a.propertyCount - 1) } : a
          );
          persistAgencies(next);
          return next;
        });
      }
      const next = prev.filter(p => p.id !== id);
      persistProperties(next);
      return next;
    });
  }, [persistProperties, persistAgencies]);

  const toggleFavorite = useCallback((propertyId: string) => {
    setFavorites(prev => {
      const next = prev.includes(propertyId)
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId];
      persistFavorites(next);
      return next;
    });
  }, [persistFavorites]);

  const isFavorite = useCallback((propertyId: string) => {
    return favorites.includes(propertyId);
  }, [favorites]);

  const sendMessage = useCallback((msg: Message, propertyId?: string, propertyTitle?: string) => {
    setMessages(prev => {
      const next = [...prev, msg];
      persistMessages(next);
      return next;
    });
    setConversations(prev => {
      const existing = prev.find(c =>
        c.participantIds.includes(msg.senderId) && c.participantIds.includes(msg.receiverId)
      );
      let next: Conversation[];
      if (existing) {
        next = prev.map(c => c.id === existing.id ? {
          ...c,
          lastMessage: msg.text,
          lastMessageTime: msg.timestamp,
          unreadCount: c.unreadCount + 1,
        } : c);
      } else {
        const receiverRole = msg.senderRole === 'client' ? 'agency' : 'client';
        const newConv: Conversation = {
          id: `conv-${Date.now()}`,
          participantIds: [msg.senderId, msg.receiverId],
          participantNames: [msg.senderName, msg.receiverName],
          participantRoles: [msg.senderRole, receiverRole],
          lastMessage: msg.text,
          lastMessageTime: msg.timestamp,
          unreadCount: 1,
          propertyId,
          propertyTitle,
        };
        next = [newConv, ...prev];
      }
      persistConversations(next);
      return next;
    });
  }, [persistMessages, persistConversations]);

  const markConversationRead = useCallback((convId: string, userId: string) => {
    setConversations(prev => {
      const next = prev.map(c => c.id === convId ? { ...c, unreadCount: 0 } : c);
      persistConversations(next);
      return next;
    });
    setMessages(prev => {
      const conv = conversations.find(c => c.id === convId);
      if (!conv) return prev;
      const next = prev.map(m => {
        if (conv.participantIds.includes(m.senderId) &&
            conv.participantIds.includes(m.receiverId) &&
            m.receiverId === userId && !m.read) {
          return { ...m, read: true };
        }
        return m;
      });
      persistMessages(next);
      return next;
    });
  }, [conversations, persistConversations, persistMessages]);

  const getConversationMessages = useCallback((convId: string) => {
    const conv = conversations.find(c => c.id === convId);
    if (!conv) return [];
    return messages.filter(m =>
      conv.participantIds.includes(m.senderId) && conv.participantIds.includes(m.receiverId)
    );
  }, [conversations, messages]);

  const getOrCreateConversation = useCallback((
    userId: string,
    userName: string,
    userRole: 'client' | 'agency',
    otherUserId: string,
    otherUserName: string,
    propertyId?: string,
    propertyTitle?: string,
  ): Conversation => {
    const existing = conversations.find(c =>
      c.participantIds.includes(userId) && c.participantIds.includes(otherUserId)
    );
    if (existing) return existing;

    const otherRole = userRole === 'client' ? 'agency' : 'client';
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      participantIds: [userId, otherUserId],
      participantNames: [userName, otherUserName],
      participantRoles: [userRole, otherRole],
      lastMessage: '',
      lastMessageTime: new Date().toISOString(),
      unreadCount: 0,
      propertyId,
      propertyTitle,
    };

    setConversations(prev => {
      const next = [newConv, ...prev];
      persistConversations(next);
      return next;
    });

    return newConv;
  }, [conversations, persistConversations]);

  const stats = useMemo(() => ({
    totalAgencies: agencies.length,
    pendingAgencies: agencies.filter(a => a.status === 'pending').length,
    approvedAgencies: agencies.filter(a => a.status === 'approved').length,
    rejectedAgencies: agencies.filter(a => a.status === 'rejected').length,
    totalProperties: properties.length,
    availableProperties: properties.filter(p => p.status === 'available').length,
    rentedProperties: properties.filter(p => p.status === 'rented').length,
    soldProperties: properties.filter(p => p.status === 'sold').length,
  }), [agencies, properties]);

  const getAgencyById = useCallback((id: string) => {
    return agencies.find(a => a.id === id);
  }, [agencies]);

  const getPropertyById = useCallback((id: string) => {
    return properties.find(p => p.id === id);
  }, [properties]);

  const resetData = useCallback(async () => {
    setAgencies(mockAgencies);
    setProperties(mockProperties);
    setConversations(mockConversations);
    setMessages(mockMessages);
    setFavorites([]);
    await persist(mockAgencies, mockProperties, mockConversations, mockMessages, []);
  }, []);

  return {
    agencies,
    properties,
    conversations,
    messages,
    favorites,
    stats,
    isLoaded,
    approveAgency,
    rejectAgency,
    deleteAgency,
    addAgency,
    addProperty,
    updateProperty,
    updatePropertyStatus,
    deleteProperty,
    toggleFavorite,
    isFavorite,
    sendMessage,
    markConversationRead,
    getConversationMessages,
    getOrCreateConversation,
    getAgencyById,
    getPropertyById,
    resetData,
  };
});
