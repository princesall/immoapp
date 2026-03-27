import { useState, useCallback, useMemo } from 'react';
import createContextHook from '@nkzw/create-context-hook';
import { Agency, Property, Conversation, Message, PropertyStatus } from '@/types';
import { mockAgencies, mockProperties, mockConversations, mockMessages } from '@/mocks/data';

export const [DataProvider, useData] = createContextHook(() => {
  const [agencies, setAgencies] = useState<Agency[]>(mockAgencies);
  const [properties, setProperties] = useState<Property[]>(mockProperties);
  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [favorites, setFavorites] = useState<string[]>([]);

  const approveAgency = useCallback((id: string) => {
    setAgencies(prev => prev.map(a => a.id === id ? { ...a, status: 'approved' as const } : a));
  }, []);

  const rejectAgency = useCallback((id: string) => {
    setAgencies(prev => prev.map(a => a.id === id ? { ...a, status: 'rejected' as const } : a));
  }, []);

  const addProperty = useCallback((property: Property) => {
    setProperties(prev => [property, ...prev]);
    setAgencies(prev => prev.map(a =>
      a.id === property.agencyId ? { ...a, propertyCount: a.propertyCount + 1 } : a
    ));
  }, []);

  const updatePropertyStatus = useCallback((id: string, status: PropertyStatus) => {
    setProperties(prev => prev.map(p => p.id === id ? { ...p, status } : p));
  }, []);

  const deleteProperty = useCallback((id: string) => {
    setProperties(prev => {
      const prop = prev.find(p => p.id === id);
      if (prop) {
        setAgencies(ags => ags.map(a =>
          a.id === prop.agencyId ? { ...a, propertyCount: Math.max(0, a.propertyCount - 1) } : a
        ));
      }
      return prev.filter(p => p.id !== id);
    });
  }, []);

  const toggleFavorite = useCallback((propertyId: string) => {
    setFavorites(prev =>
      prev.includes(propertyId)
        ? prev.filter(id => id !== propertyId)
        : [...prev, propertyId]
    );
  }, []);

  const isFavorite = useCallback((propertyId: string) => {
    return favorites.includes(propertyId);
  }, [favorites]);

  const sendMessage = useCallback((msg: Message) => {
    setMessages(prev => [...prev, msg]);
    setConversations(prev => {
      const existing = prev.find(c =>
        c.participantIds.includes(msg.senderId) && c.participantIds.includes(msg.receiverId)
      );
      if (existing) {
        return prev.map(c => c.id === existing.id ? {
          ...c,
          lastMessage: msg.text,
          lastMessageTime: msg.timestamp,
          unreadCount: c.unreadCount + 1,
        } : c);
      }
      const newConv: Conversation = {
        id: `conv-${Date.now()}`,
        participantIds: [msg.senderId, msg.receiverId],
        participantNames: [msg.senderName, msg.receiverName],
        participantRoles: [msg.senderRole, 'agency'],
        lastMessage: msg.text,
        lastMessageTime: msg.timestamp,
        unreadCount: 1,
      };
      return [newConv, ...prev];
    });
  }, []);

  const getConversationMessages = useCallback((convId: string) => {
    const conv = conversations.find(c => c.id === convId);
    if (!conv) return [];
    return messages.filter(m =>
      conv.participantIds.includes(m.senderId) && conv.participantIds.includes(m.receiverId)
    );
  }, [conversations, messages]);

  const stats = useMemo(() => ({
    totalAgencies: agencies.length,
    pendingAgencies: agencies.filter(a => a.status === 'pending').length,
    approvedAgencies: agencies.filter(a => a.status === 'approved').length,
    totalProperties: properties.length,
    availableProperties: properties.filter(p => p.status === 'available').length,
    rentedProperties: properties.filter(p => p.status === 'rented').length,
    soldProperties: properties.filter(p => p.status === 'sold').length,
  }), [agencies, properties]);

  return {
    agencies,
    properties,
    conversations,
    messages,
    favorites,
    stats,
    approveAgency,
    rejectAgency,
    addProperty,
    updatePropertyStatus,
    deleteProperty,
    toggleFavorite,
    isFavorite,
    sendMessage,
    getConversationMessages,
  };
});
