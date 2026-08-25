import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../api/api';

export default function MyOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadOffers = async () => {
    try {
      const { data } = await api.get('/offers/mine');
      setOffers(data.offers);
    } catch (err) {
      Alert.alert('Error', 'Could not load your offers');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadOffers(); }, []));

  const withdraw = async (offerId) => {
    try {
      await api.patch(`/offers/${offerId}/withdraw`);
      loadOffers();
    } catch (err) {
      Alert.alert('Error', 'Failed to withdraw offer');
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={offers}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>You haven't submitted any offers yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.hotelName}>{item.hotel?.hotelName}</Text>
            <Text style={styles.amount}>Your Offer: ₹{item.offerAmount.toLocaleString()}</Text>
            <Text style={[styles.status, statusColor(item.status)]}>{item.status}</Text>
            {item.status === 'Counter Offered' && (
              <Text style={styles.counter}>Owner countered with: ₹{item.counterAmount?.toLocaleString()}</Text>
            )}
            {item.status === 'Pending' && (
              <TouchableOpacity style={styles.withdrawBtn} onPress={() => withdraw(item._id)}>
                <Text style={styles.withdrawText}>Withdraw Offer</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

function statusColor(status) {
  const map = {
    Pending: { color: '#D97706' },
    Accepted: { color: '#16A34A' },
    Rejected: { color: '#DC2626' },
    'Counter Offered': { color: '#7C3AED' },
    Withdrawn: { color: '#94A3B8' },
  };
  return map[status] || {};
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 16, marginBottom: 12 },
  hotelName: { fontSize: 16, fontWeight: '700' },
  amount: { fontSize: 15, color: '#0F172A', marginTop: 4 },
  status: { fontSize: 13, fontWeight: '700', marginTop: 6 },
  counter: { fontSize: 13, color: '#7C3AED', marginTop: 4 },
  withdrawBtn: { marginTop: 10, alignSelf: 'flex-start' },
  withdrawText: { color: '#DC2626', fontWeight: '700', fontSize: 12 },
});
