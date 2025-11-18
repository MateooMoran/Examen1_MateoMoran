import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Message } from '../../domain/entities/Message';
import { SupabaseMessageDataSource } from '../../data/datasources/SupabaseMessageDataSource';
import { MessageRepository } from '../../data/repositories/MessageRepository';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export const ChatScreen: React.FC = ({ route, navigation }: any) => {
  // Accept multiple param names and guard when route or params is undefined
  const contractionId: string | undefined =
    route?.params?.contractionId ?? route?.params?.contraction_id ?? route?.params?.id;
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [remoteTyping, setRemoteTyping] = useState<{ userId: string | null; isTyping: boolean }>({ userId: null, isTyping: false });
  const typingTimeoutRef = React.useRef<any>(null);
  const { user } = useAuth();
  const [unsubscribe, setUnsubscribe] = useState<(() => void) | null>(null);
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    if (contractionId) {
      loadMessages();
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contractionId]);

  useEffect(() => {
    // subscribe to typing events
    if (!contractionId) return;
    const dataSource = new SupabaseMessageDataSource();
    const repo = new MessageRepository(dataSource);
    const unsubTyping = repo.subscribeToTyping(contractionId, (payload) => {
      if (!payload) return;
      setRemoteTyping({ userId: payload.userId, isTyping: payload.isTyping });
      if (payload.isTyping) {
        // clear after a timeout if no further events
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
          setRemoteTyping({ userId: null, isTyping: false });
        }, 2500);
      }
    });

    return () => {
      if (unsubTyping) unsubTyping();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    };
  }, [contractionId]);

  const loadMessages = async () => {
    if (!contractionId) return;
    try {
      const dataSource = new SupabaseMessageDataSource();
      const repository = new MessageRepository(dataSource);

      const messagesData = await repository.getMessages(contractionId);
      setMessages(messagesData);

      const unsub = repository.subscribeToMessages(contractionId, (updated) => {
        setMessages(updated);
      });

      setUnsubscribe(() => unsub);
    } catch (error) {
      console.error('Error al cargar mensajes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || !user?.id) return;

    try {
      setSending(true);
      const dataSource = new SupabaseMessageDataSource();
      const repository = new MessageRepository(dataSource);

      await repository.sendMessage(contractionId, user.id, inputMessage);
      setInputMessage('');
    } catch (error) {
      console.error('Error al enviar mensaje:', error);
    } finally {
      setSending(false);
    }
  };

  // Typing broadcast: notify others when user is typing
  const sendTypingBroadcast = async (isTyping: boolean) => {
    try {
      const dataSource = new SupabaseMessageDataSource();
      const repo = new MessageRepository(dataSource);
      await repo.sendTyping(contractionId, user?.id, isTyping);
    } catch (err) {
      // ignore
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwn = item.remitente_id === user?.id;
    return (
      <View style={[styles.messageRow, isOwn && styles.ownMessage]}>
        <View style={[styles.messageBubble, isOwn && styles.ownBubble]}>
          <Text style={[styles.messageText, isOwn && styles.ownText]}>
            {item.contenido}
          </Text>
          <Text style={[styles.messageTime, isOwn && styles.ownTime]}>
            {new Date(item.created_at).toLocaleTimeString('es-ES', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: (AppColors as any)[scheme].background }]}>
        <ActivityIndicator size="large" color={(AppColors as any)[scheme].primary} />
      </View>
    );
  }

  if (!contractionId) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: (AppColors as any)[scheme].background }]}> 
        <Text style={{ color: (AppColors as any)[scheme].text, marginBottom: 12 }}>No se encontró la conversación (faltan parámetros).</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: (AppColors as any)[scheme].primary }]}>← Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: (AppColors as any)[scheme].primary }]}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: (AppColors as any)[scheme].text }]}>Chat con Asesor</Text>
      </View>

      <FlatList
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        inverted
      />

      {/* Typing indicator */}
      {remoteTyping.isTyping && (
        <View style={[styles.typingContainer, { backgroundColor: (AppColors as any)[scheme].card }]}> 
          <Text style={{ color: (AppColors as any)[scheme].muted }}>escribiendo...</Text>
        </View>
      )}

      <View style={[styles.inputContainer, { backgroundColor: (AppColors as any)[scheme].card, borderTopColor: (AppColors as any)[scheme].border }] }>
        <View style={styles.inputWrapper}>
          <TextInput
            style={[styles.input, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]}
            placeholder="Escribe tu mensaje..."
            value={inputMessage}
            onChangeText={(text) => {
              setInputMessage(text);
              // notify typing
              if (text && text.length > 0) {
                sendTypingBroadcast(true);
                if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
                typingTimeoutRef.current = setTimeout(() => {
                  sendTypingBroadcast(false);
                }, 1500);
              } else {
                sendTypingBroadcast(false);
              }
            }}
            multiline
            editable={!sending}
            placeholderTextColor="#ccc"
          />
        </View>
        <TouchableOpacity style={[styles.sendButton, { backgroundColor: (AppColors as any)[scheme].primary }, sending && styles.sendButtonDisabled]} onPress={handleSendMessage} disabled={sending || !inputMessage.trim()}>
          <Text style={[styles.sendButtonText, { color: (AppColors as any)[scheme].buttonText }]}>
            {sending ? '⏳' : '➤'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
    marginRight: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  messagesList: {
    paddingVertical: 15,
  },
  messageRow: {
    paddingHorizontal: 15,
    marginBottom: 8,
    justifyContent: 'flex-start',
  },
  ownMessage: {
    justifyContent: 'flex-end',
  },
  messageBubble: {
    maxWidth: '80%',
    backgroundColor: '#E8E8E8',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  ownBubble: {
    backgroundColor: '#007AFF',
  },
  messageText: {
    fontSize: 14,
    color: '#000',
  },
  ownText: {
    color: '#fff',
  },
  messageTime: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  ownTime: {
    color: '#E8E8E8',
  },
  inputContainer: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    alignItems: 'flex-end',
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    maxHeight: 100,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    fontSize: 14,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    fontSize: 16,
    color: '#fff',
  },
  typingContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    alignItems: 'flex-start',
  },
});
