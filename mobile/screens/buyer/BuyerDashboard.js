import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/api';

export default function BuyerDashboard({ navigation }) {
  const { user } = useAuth();
  const [stats, setStats] = useState({ saved: 0, offers: 0, conversations: 0 });
  const [recentMessages, setRecentMessages] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const [savedRes, offersRes, chatRes] = await Promise.all([
        api.get('/saved'),
        api.get('/offers/mine'),
        api.get('/chat'),
      ]);
      const conversations = chatRes.data.conversations;
      setStats({
        saved: savedRes.data.saved.length,
        offers: offersRes.data.offers.length,
        conversations: conversations.length,
      });
      setRecentMessages(conversations.slice(0, 3));
    } catch (err) {}
  };

  useFocusEffect(useCallback(() => { loadStats(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  const openConversation = (conv) => {
    const other = conv.participants?.find((p) => p._id !== user._id);
    navigation.navigate('Messages', {
      screen: 'ChatScreen',
      params: { conversationId: conv._id, otherUserName: other?.fullName },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={styles.greeting}>Welcome, {user?.fullName}</Text>
        <Text style={styles.subtitle}>Buyer / Investor</Text>

        <View style={styles.grid}>
          <StatCard label="Saved Hotels" value={stats.saved} />
          <StatCard label="Submitted Offers" value={stats.offers} />
          <StatCard label="Active Negotiations" value={stats.conversations} />
        </View>

        <Text style={styles.sectionTitle}>Recent Messages</Text>
        {recentMessages.length === 0 ? (
          <Text style={styles.empty}>No conversations yet. Connect with an owner from a hotel's details.</Text>
        ) : (
          recentMessages.map((conv) => {
            const other = conv.participants?.find((p) => p._id !== user._id);
            return (
              <TouchableOpacity key={conv._id} style={styles.msgCard} onPress={() => openConversation(conv)}>
                <View style={styles.avatar}><Text style={styles.avatarText}>{other?.fullName?.charAt(0) || '?'}</Text></View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.msgName}>{other?.fullName || 'User'}</Text>
                  <Text style={styles.msgHotel}>{conv.hotel?.hotelName}</Text>
                  <Text style={styles.msgLast} numberOfLines={1}>{conv.lastMessage || 'No messages yet'}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ label, value }) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  greeting: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 14, color: '#64748B', marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: '#F1F5F9', borderRadius: 12, padding: 18, marginBottom: 14 },
  cardValue: { fontSize: 26, fontWeight: '700', color: '#0F172A' },
  cardLabel: { fontSize: 13, color: '#64748B', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 12, color: '#0F172A' },
  empty: { color: '#64748B', fontSize: 13 },
  msgCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontWeight: '700' },
  msgName: { fontSize: 15, fontWeight: '700' },
  msgHotel: { fontSize: 12, color: '#F59E0B', fontWeight: '600' },
  msgLast: { fontSize: 13, color: '#64748B', marginTop: 2 },
});
