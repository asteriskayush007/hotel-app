import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/api';

export default function ConversationList({ navigation }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadConversations = async () => {
    try {
      const { data } = await api.get('/chat');
      setConversations(data.conversations);
    } catch (err) {
      Alert.alert('Error', 'Could not load conversations');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadConversations(); }, []));

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <View style={styles.container}>
      <FlatList
        data={conversations}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>No conversations yet.</Text>}
        renderItem={({ item }) => {
          const otherUser = item.participants.find((p) => p._id !== user._id);
          return (
            <TouchableOpacity
              style={styles.card}
              onPress={() => navigation.navigate('ChatScreen', { conversationId: item._id, otherUserName: otherUser?.fullName })}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{otherUser?.fullName?.charAt(0) || '?'}</Text>
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.name}>{otherUser?.fullName || 'User'}</Text>
                <Text style={styles.hotelName}>{item.hotel?.hotelName}</Text>
                <Text style={styles.lastMessage} numberOfLines={1}>{item.lastMessage || 'No messages yet'}</Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 10 },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: '700' },
  name: { fontSize: 15, fontWeight: '700' },
  hotelName: { fontSize: 12, color: '#F59E0B', fontWeight: '600' },
  lastMessage: { fontSize: 13, color: '#64748B', marginTop: 2 },
});
