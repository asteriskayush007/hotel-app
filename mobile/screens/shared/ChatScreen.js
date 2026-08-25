import React, { useState, useEffect, useRef } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import io from 'socket.io-client';
import { useAuth } from '../../context/AuthContext';
import api, { BASE_URL } from '../../api/api';

export default function ChatScreen({ route }) {
  const { conversationId } = route.params;
  const { user } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const socketRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    loadMessages();

    // Real-time messaging via Socket.io (optional enhancement per section 12 -
    // works fine without this too, since sendMessage always persists to the DB
    // and the list can be refreshed by re-opening the screen)
    socketRef.current = io(BASE_URL);
    socketRef.current.emit('joinConversation', conversationId);
    socketRef.current.on('newMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    return () => socketRef.current?.disconnect();
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      const { data } = await api.get(`/chat/${conversationId}/messages`);
      setMessages(data.messages);
    } catch (err) {
      // silently fail, empty chat will show
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!text.trim()) return;
    const messageText = text;
    setText('');
    try {
      const { data } = await api.post(`/chat/${conversationId}/messages`, { text: messageText });
      setMessages((prev) => [...prev, data.message]);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      // put text back if sending failed
      setText(messageText);
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <FlatList
        ref={listRef}
        data={messages}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => {
          const isMine = item.sender._id === user._id || item.sender === user._id;
          return (
            <View style={[styles.bubbleRow, isMine && styles.bubbleRowMine]}>
              <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
                <Text style={[styles.bubbleText, isMine && { color: '#fff' }]}>{item.text}</Text>
                <Text style={[styles.timestamp, isMine && { color: '#CBD5E1' }]}>
                  {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          );
        }}
      />
      <View style={styles.inputRow}>
        <TextInput style={styles.input} placeholder="Type a message..." value={text} onChangeText={setText} multiline />
        <TouchableOpacity style={styles.sendBtn} onPress={sendMessage}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  bubbleRow: { flexDirection: 'row', marginBottom: 10 },
  bubbleRowMine: { justifyContent: 'flex-end' },
  bubble: { maxWidth: '75%', padding: 12, borderRadius: 14 },
  bubbleMine: { backgroundColor: '#0F172A', borderBottomRightRadius: 4 },
  bubbleTheirs: { backgroundColor: '#F1F5F9', borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 14, color: '#0F172A' },
  timestamp: { fontSize: 10, color: '#94A3B8', marginTop: 4, textAlign: 'right' },
  inputRow: { flexDirection: 'row', padding: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0', alignItems: 'flex-end' },
  input: { flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, maxHeight: 100 },
  sendBtn: { backgroundColor: '#F59E0B', paddingHorizontal: 18, paddingVertical: 12, borderRadius: 20, marginLeft: 8 },
  sendText: { fontWeight: '700', color: '#0F172A' },
});
