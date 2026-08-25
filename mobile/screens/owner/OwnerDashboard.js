import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/api';

export default function OwnerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ total: 0, published: 0, offers: 0, conversations: 0 });
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const [hotelsRes, offersRes, chatRes] = await Promise.all([
        api.get('/hotels/mine'),
        api.get('/offers/received'),
        api.get('/chat'),
      ]);
      const hotels = hotelsRes.data.hotels;
      setStats({
        total: hotels.length,
        published: hotels.filter((h) => h.status === 'Published').length,
        offers: offersRes.data.offers.length,
        conversations: chatRes.data.conversations.length,
      });
    } catch (err) {
      // fail silently on dashboard; individual screens show their own errors
    }
  };

  useFocusEffect(useCallback(() => { loadStats(); }, []));

  const onRefresh = async () => {
    setRefreshing(true);
    await loadStats();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Text style={styles.greeting}>Welcome, {user?.fullName}</Text>
        <Text style={styles.subtitle}>{user?.businessName || 'Hotel Owner'}</Text>

        <View style={styles.grid}>
          <StatCard label="Total Listings" value={stats.total} />
          <StatCard label="Published" value={stats.published} />
          <StatCard label="Offers Received" value={stats.offers} />
          <StatCard label="Active Conversations" value={stats.conversations} />
        </View>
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
});
