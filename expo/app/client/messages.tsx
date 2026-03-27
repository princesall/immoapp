import React, { useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { MessageSquare } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { Conversation } from '@/types';

export default function ClientMessages() {
  const { user } = useAuth();
  const { conversations } = useData();
  const router = useRouter();

  const myConversations = useMemo(() =>
    conversations
      .filter(c => c.participantIds.includes(user?.id ?? '') && c.lastMessage !== '')
      .sort((a, b) => new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime()),
    [conversations, user?.id]
  );

  const getOtherName = (conv: Conversation) => {
    const idx = conv.participantIds.indexOf(user?.id ?? '');
    return conv.participantNames[idx === 0 ? 1 : 0];
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) {
      return `${date.getHours()}:${String(date.getMinutes()).padStart(2, '0')}`;
    } else if (diffDays === 1) {
      return 'Hier';
    } else if (diffDays < 7) {
      const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      return days[date.getDay()];
    }
    return `${date.getDate()}/${date.getMonth() + 1}`;
  };

  const renderConversation = ({ item }: { item: Conversation }) => (
    <TouchableOpacity
      style={[styles.convItem, item.unreadCount > 0 && styles.convItemUnread]}
      onPress={() => router.push(`/chat/${item.id}` as any)}
      activeOpacity={0.8}
    >
      <View style={styles.convAvatar}>
        <Text style={styles.convAvatarText}>{getOtherName(item).charAt(0)}</Text>
      </View>
      <View style={styles.convInfo}>
        <View style={styles.convTopRow}>
          <Text style={[styles.convName, item.unreadCount > 0 && styles.convNameBold]}>{getOtherName(item)}</Text>
          <Text style={styles.convTime}>{formatTime(item.lastMessageTime)}</Text>
        </View>
        {item.propertyTitle && (
          <Text style={styles.convProperty} numberOfLines={1}>{item.propertyTitle}</Text>
        )}
        <Text style={[styles.convLastMsg, item.unreadCount > 0 && styles.convLastMsgBold]} numberOfLines={1}>
          {item.lastMessage}
        </Text>
      </View>
      {item.unreadCount > 0 && (
        <View style={styles.unreadBadge}>
          <Text style={styles.unreadText}>{item.unreadCount}</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={myConversations}
        keyExtractor={item => item.id}
        renderItem={renderConversation}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MessageSquare size={48} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>Aucun message</Text>
            <Text style={styles.emptyText}>Contactez une agence depuis la page d'un bien pour demarrer une conversation</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  list: {
    padding: 16,
  },
  convItem: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  convItemUnread: {
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  convAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  convAvatarText: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.primary,
  },
  convInfo: {
    flex: 1,
  },
  convTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  convName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  convNameBold: {
    fontWeight: '800' as const,
  },
  convTime: {
    fontSize: 11,
    color: Colors.textLight,
  },
  convProperty: {
    fontSize: 11,
    color: Colors.accent,
    fontWeight: '500' as const,
    marginTop: 2,
  },
  convLastMsg: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 3,
  },
  convLastMsgBold: {
    color: Colors.text,
    fontWeight: '600' as const,
  },
  unreadBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
