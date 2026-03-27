import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Send, ChevronLeft } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { Message } from '@/types';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const searchParams = useLocalSearchParams<{
    agencyId?: string;
    agencyName?: string;
    propertyId?: string;
    propertyTitle?: string;
  }>();
  const { user } = useAuth();
  const { conversations, getConversationMessages, sendMessage, markConversationRead, getOrCreateConversation } = useData();
  const router = useRouter();
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList<Message>>(null);

  const isNewConversation = id === 'new';

  const conversation = useMemo(() => {
    if (isNewConversation) return null;
    return conversations.find(c => c.id === id) ?? null;
  }, [conversations, id, isNewConversation]);

  const chatMessages = useMemo(() => {
    if (isNewConversation) return [];
    return getConversationMessages(id ?? '');
  }, [isNewConversation, id, getConversationMessages]);

  useEffect(() => {
    if (conversation && user) {
      markConversationRead(conversation.id, user.id);
    }
  }, [conversation?.id, user?.id]);

  const otherName = useMemo(() => {
    if (isNewConversation) return searchParams.agencyName ? decodeURIComponent(searchParams.agencyName) : 'Agence';
    if (!conversation || !user) return 'Inconnu';
    const idx = conversation.participantIds.indexOf(user.id);
    return conversation.participantNames[idx === 0 ? 1 : 0];
  }, [isNewConversation, searchParams.agencyName, conversation, user]);

  const handleSend = useCallback(() => {
    if (!text.trim() || !user) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    let receiverId = '';
    let receiverName = '';
    let propId: string | undefined;
    let propTitle: string | undefined;

    if (isNewConversation) {
      receiverId = searchParams.agencyId ?? '';
      receiverName = searchParams.agencyName ? decodeURIComponent(searchParams.agencyName) : '';
      propId = searchParams.propertyId;
      propTitle = searchParams.propertyTitle ? decodeURIComponent(searchParams.propertyTitle) : undefined;

      const conv = getOrCreateConversation(
        user.id,
        user.name,
        user.role as 'client' | 'agency',
        receiverId,
        receiverName,
        propId,
        propTitle,
      );

      const msg: Message = {
        id: `msg-${Date.now()}`,
        senderId: user.id,
        senderName: user.name,
        senderRole: user.role,
        receiverId,
        receiverName,
        text: text.trim(),
        timestamp: new Date().toISOString(),
        read: false,
      };

      sendMessage(msg, propId, propTitle);
      setText('');

      setTimeout(() => {
        router.replace(`/chat/${conv.id}` as any);
      }, 100);
      return;
    }

    receiverId = conversation?.participantIds.find(pid => pid !== user.id) ?? '';
    receiverName = otherName;

    const msg: Message = {
      id: `msg-${Date.now()}`,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      receiverId,
      receiverName,
      text: text.trim(),
      timestamp: new Date().toISOString(),
      read: false,
    };

    sendMessage(msg, conversation?.propertyId, conversation?.propertyTitle);
    setText('');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [text, user, isNewConversation, searchParams, conversation, otherName, sendMessage, getOrCreateConversation, router]);

  const renderMessage = useCallback(({ item }: { item: Message }) => {
    const isMe = item.senderId === user?.id;
    return (
      <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
        {!isMe && (
          <View style={styles.msgAvatar}>
            <Text style={styles.msgAvatarText}>{item.senderName.charAt(0)}</Text>
          </View>
        )}
        <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther]}>
          <Text style={[styles.msgText, isMe && styles.msgTextMe]}>{item.text}</Text>
          <Text style={[styles.msgTime, isMe && styles.msgTimeMe]}>
            {new Date(item.timestamp).getHours()}:{String(new Date(item.timestamp).getMinutes()).padStart(2, '0')}
          </Text>
        </View>
      </View>
    );
  }, [user?.id]);

  const propertyTitle = isNewConversation
    ? (searchParams.propertyTitle ? decodeURIComponent(searchParams.propertyTitle) : undefined)
    : conversation?.propertyTitle;

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <Stack.Screen
        options={{
          headerTitle: otherName,
          headerStyle: { backgroundColor: Colors.white },
          headerTitleStyle: { fontWeight: '700' as const, color: Colors.text },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBackBtn}>
              <ChevronLeft size={24} color={Colors.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      {propertyTitle ? (
        <View style={styles.propertyBanner}>
          <Text style={styles.propertyBannerText} numberOfLines={1}>Bien: {propertyTitle}</Text>
        </View>
      ) : null}

      <FlatList
        ref={flatListRef}
        data={chatMessages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Text style={styles.emptyChatTitle}>Nouvelle conversation</Text>
            <Text style={styles.emptyChatText}>Envoyez un message pour demarrer</Text>
          </View>
        }
      />

      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Votre message..."
          placeholderTextColor={Colors.textLight}
          value={text}
          onChangeText={setText}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendBtn, !text.trim() && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!text.trim()}
          testID="send-message-btn"
        >
          <Send size={18} color={Colors.white} />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  headerBackBtn: {
    marginRight: 8,
  },
  propertyBanner: {
    backgroundColor: Colors.accent + '15',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  propertyBannerText: {
    fontSize: 13,
    color: Colors.accent,
    fontWeight: '600' as const,
  },
  messagesList: {
    padding: 16,
    paddingBottom: 8,
    flexGrow: 1,
  },
  msgRow: {
    flexDirection: 'row',
    marginBottom: 10,
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    gap: 8,
  },
  msgRowMe: {
    justifyContent: 'flex-end',
  },
  msgAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.accent + '25',
    alignItems: 'center',
    justifyContent: 'center',
  },
  msgAvatarText: {
    fontSize: 12,
    fontWeight: '700' as const,
    color: Colors.accent,
  },
  msgBubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  msgBubbleOther: {
    backgroundColor: Colors.card,
    borderBottomLeftRadius: 4,
  },
  msgBubbleMe: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: 4,
  },
  msgText: {
    fontSize: 14,
    color: Colors.text,
    lineHeight: 20,
  },
  msgTextMe: {
    color: Colors.white,
  },
  msgTime: {
    fontSize: 10,
    color: Colors.textLight,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  msgTimeMe: {
    color: 'rgba(255,255,255,0.6)',
  },
  emptyChat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 6,
  },
  emptyChatTitle: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  emptyChatText: {
    fontSize: 13,
    color: Colors.textLight,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    paddingBottom: 28,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: Colors.inputBg,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.text,
    maxHeight: 100,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: Colors.textLight,
  },
});
