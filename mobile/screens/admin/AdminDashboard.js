import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../api/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalUsers: 0, totalHotels: 0, activeListings: 0, totalOffers: 0 });
  const [activity, setActivity] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadStats = async () => {
    try {
      const [statsRes, activityRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/activity'),
      ]);
      setStats(statsRes.data);
      setActivity(activityRes.data.activity || []);
    } catch (err) {}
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
        <Text style={styles.heading}>Platform Overview</Text>
        <View style={styles.grid}>
          <StatCard label="Total Users" value={stats.totalUsers} />
          <StatCard label="Total Listings" value={stats.totalHotels} />
          <StatCard label="Active Listings" value={stats.activeListings} />
          <StatCard label="Total Offers" value={stats.totalOffers} />
        </View>

        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {activity.length === 0 ? (
          <Text style={styles.empty}>No recent activity.</Text>
        ) : (
          activity.map((item, idx) => (
            <View key={`${item.kind}-${idx}`} style={styles.activityRow}>
              <View style={[styles.dot, dotColor(item.kind)]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.activityText}>{item.text}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
              </View>
            </View>
          ))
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

function dotColor(kind) {
  const map = { user: { backgroundColor: '#0EA5E9' }, hotel: { backgroundColor: '#F59E0B' }, offer: { backgroundColor: '#16A34A' } };
  return map[kind] || { backgroundColor: '#94A3B8' };
}

const styles = StyleSheet.create({
  container: { padding: 20 },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  card: { width: '48%', backgroundColor: '#F1F5F9', borderRadius: 12, padding: 18, marginBottom: 14 },
  cardValue: { fontSize: 26, fontWeight: '700', color: '#0F172A' },
  cardLabel: { fontSize: 13, color: '#64748B', marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 8, marginBottom: 12, color: '#0F172A' },
  empty: { color: '#64748B', fontSize: 13 },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4, marginRight: 12 },
  activityText: { fontSize: 14, color: '#0F172A' },
  date: { fontSize: 11, color: '#94A3B8', marginTop: 4 },
});
