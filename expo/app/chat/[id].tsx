import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Send, ChevronLeft } from 'lucide-react-native';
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
  const { conversations, getConversationMessages, sendMessage } = useData();
  const router = useRouter();
  const [text, setText] = useState('');
  const flatListRef = useRef<FlatList<Message>>(null);

  const isNewConversation = id === 'new';

  const conversation = useMemo(() =>
    conversations.find(c => c.id === id),
    [conversations, id]
  );

  const messages = useMemo(() => {
    if (isNewConversation) return [];
    return getConversationMessages(id ?? '');
  }, [isNewConversation, id, getConversationMessages]);

  const otherName = useMemo(() => {
    if (isNewConversation) return searchParams.agencyName ?? 'Agence';
    if (!conversation || !user) return 'Inconnu';
    const idx = conversation.participantIds.indexOf(user.id);
    return conversation.participantNames[idx === 0 ? 1 : 0];
  }, [isNewConversation, searchParams.agencyName, conversation, user]);

  const handleSend = useCallback(() => {
    if (!text.trim() || !user) return;

    const receiverId = isNewConversation
      ? searchParams.agencyId ?? ''
      : conversation?.participantIds.find(pid => pid !== user.id) ?? '';
    const receiverName = isNewConversation
      ? searchParams.agencyName ?? ''
      : otherName;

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

    sendMessage(msg);
    setText('');

    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [text, user, isNewConversation, searchParams, conversation, otherName, sendMessage]);

  const renderMessage = useCallback(({ item }: { item: Message }) => {
    const isMe = item.senderId === user?.id;
    return (
      <View style={[styles.msgRow, isMe && styles.msgRowMe]}>
        <View style={[styles.msgBubble, isMe ? styles.msgBubbleMe : styles.msgBubbleOther]}>
          <Text style={[styles.msgText, isMe && styles.msgTextMe]}>{item.text}</Text>
          <Text style={[styles.msgTime, isMe && styles.msgTimeMe]}>
            {new Date(item.timestamp).getHours()}:{String(new Date(item.timestamp).getMinutes()).padStart(2, '0')}
          </Text>
        </View>
      </View>
    );
  }, [user?.id]);

  const propertyTitle = isNewConversation ? searchParams.propertyTitle : conversation?.propertyTitle;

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
          headerTitleStyle: { fontWeight: '700', color: Colors.text },
          headerLeft: () => (
            <TouchableOpacity onPress={() => router.back()} style={styles.headerBackBtn}>
              <ChevronLeft size={24} color={Colors.primary} />
            </TouchableOpacity>
          ),
        }}
      />

      {propertyTitle && (
        <View style={styles.propertyBanner}>
          <Text style={styles.propertyBannerText} numberOfLines={1}>🏠 {propertyTitle}</Text>
        </View>
      )}

      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={item => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
        ListEmptyComponent={
          <View style={styles.emptyChat}>
            <Text style={styles.emptyChatText}>Démarrez la conversation</Text>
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
  },
  msgRowMe: {
    justifyContent: 'flex-end',
  },
  msgBubble: {
    maxWidth: '78%',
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
  },
  emptyChatText: {
    fontSize: 14,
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
