import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../api/api';

const OFFER_STATUSES = ['', 'Pending', 'Accepted', 'Rejected', 'Counter Offered', 'Withdrawn'];

export default function OfferActivityMonitoring() {
  const [view, setView] = useState('offers'); // 'offers' | 'activity'
  const [offers, setOffers] = useState([]);
  const [activity, setActivity] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      if (view === 'offers') {
        const { data } = await api.get('/admin/offers', { params: statusFilter ? { status: statusFilter } : {} });
        setOffers(data.offers);
      } else {
        const { data } = await api.get('/admin/activity');
        setActivity(data.activity);
      }
    } catch (err) {
      // empty state will show
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, [view, statusFilter]));

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <Text style={styles.heading}>Offer & Activity Monitoring</Text>

      <View style={styles.segment}>
        <TouchableOpacity style={[styles.segmentBtn, view === 'offers' && styles.segmentActive]} onPress={() => setView('offers')}>
          <Text style={[styles.segmentText, view === 'offers' && styles.segmentTextActive]}>All Offers</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.segmentBtn, view === 'activity' && styles.segmentActive]} onPress={() => setView('activity')}>
          <Text style={[styles.segmentText, view === 'activity' && styles.segmentTextActive]}>Recent Activity</Text>
        </TouchableOpacity>
      </View>

      {view === 'offers' && (
        <FlatList
          horizontal
          data={OFFER_STATUSES}
          keyExtractor={(s) => s || 'all'}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 8, gap: 8 }}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity style={[styles.filterChip, statusFilter === item && styles.filterChipActive]} onPress={() => setStatusFilter(item)}>
              <Text style={[styles.filterText, statusFilter === item && styles.filterTextActive]}>{item || 'All'}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" />
      ) : view === 'offers' ? (
        <FlatList
          data={offers}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>No offers found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.hotelName}>{item.hotel?.hotelName || 'Listing removed'}</Text>
                <Text style={[styles.badge, statusColor(item.status)]}>{item.status}</Text>
              </View>
              <Text style={styles.amount}>₹{item.offerAmount?.toLocaleString()}</Text>
              {item.status === 'Counter Offered' && item.counterAmount ? (
                <Text style={styles.counter}>Countered: ₹{item.counterAmount?.toLocaleString()}</Text>
              ) : null}
              <Text style={styles.line}>Buyer: {item.buyer?.fullName || '—'}</Text>
              <Text style={styles.line}>Owner: {item.owner?.fullName || '—'}</Text>
              <Text style={styles.date}>{new Date(item.createdAt).toLocaleString()}</Text>
            </View>
          )}
        />
      ) : (
        <FlatList
          data={activity}
          keyExtractor={(item, idx) => `${item.kind}-${idx}`}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>No recent activity.</Text>}
          renderItem={({ item }) => (
            <View style={styles.activityRow}>
              <View style={[styles.dot, dotColor(item.kind)]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.activityText}>{item.text}</Text>
                <Text style={styles.date}>{new Date(item.date).toLocaleString()}</Text>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function statusColor(status) {
  const map = {
    Pending: { backgroundColor: '#FEF3C7', color: '#B45309' },
    Accepted: { backgroundColor: '#DCFCE7', color: '#15803D' },
    Rejected: { backgroundColor: '#FEE2E2', color: '#B91C1C' },
    'Counter Offered': { backgroundColor: '#EDE9FE', color: '#6D28D9' },
    Withdrawn: { backgroundColor: '#E2E8F0', color: '#475569' },
  };
  return map[status] || { backgroundColor: '#E2E8F0', color: '#475569' };
}

function dotColor(kind) {
  const map = { user: { backgroundColor: '#0EA5E9' }, hotel: { backgroundColor: '#F59E0B' }, offer: { backgroundColor: '#16A34A' } };
  return map[kind] || { backgroundColor: '#94A3B8' };
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  heading: { fontSize: 20, fontWeight: '700', paddingHorizontal: 16, paddingTop: 8, paddingBottom: 12 },
  segment: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 12, borderWidth: 1, borderColor: '#0F172A', borderRadius: 10, overflow: 'hidden' },
  segmentBtn: { flex: 1, paddingVertical: 10, alignItems: 'center' },
  segmentActive: { backgroundColor: '#0F172A' },
  segmentText: { color: '#0F172A', fontWeight: '600' },
  segmentTextActive: { color: '#fff' },
  filterChip: { borderWidth: 1, borderColor: '#0F172A', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, height: 34, justifyContent: 'center' },
  filterChipActive: { backgroundColor: '#0F172A' },
  filterText: { fontSize: 12, color: '#0F172A' },
  filterTextActive: { color: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, marginBottom: 12 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hotelName: { fontSize: 15, fontWeight: '700', flex: 1, marginRight: 8 },
  badge: { fontSize: 11, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' },
  amount: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginTop: 6 },
  counter: { fontSize: 13, color: '#6D28D9', marginTop: 2 },
  line: { fontSize: 13, color: '#475569', marginTop: 2 },
  date: { fontSize: 11, color: '#94A3B8', marginTop: 6 },
  activityRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  dot: { width: 10, height: 10, borderRadius: 5, marginTop: 4, marginRight: 12 },
  activityText: { fontSize: 14, color: '#0F172A' },
});
