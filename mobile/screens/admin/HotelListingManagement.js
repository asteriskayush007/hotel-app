import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { BASE_URL } from '../../api/api';

export default function HotelListingManagement() {
  const [hotels, setHotels] = useState([]);
  const [filter, setFilter] = useState('Pending Review');
  const [loading, setLoading] = useState(true);

  const loadHotels = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/hotels', { params: filter ? { status: filter } : {} });
      setHotels(data.hotels);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadHotels(); }, [filter]));

  const changeStatus = async (hotelId, status) => {
    try {
      await api.patch(`/hotels/${hotelId}/status`, { status });
      loadHotels();
    } catch (err) {
      Alert.alert('Error', 'Failed to update listing status');
    }
  };

  const removeListing = (hotelId) => {
    Alert.alert('Remove Listing', 'Remove this invalid or inappropriate listing?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: async () => { await api.delete(`/hotels/${hotelId}`); loadHotels(); } },
    ]);
  };

  const filters = ['Pending Review', 'Published', 'Rejected', ''];

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        horizontal
        data={filters}
        keyExtractor={(f) => f || 'all'}
        contentContainerStyle={{ padding: 16, gap: 8 }}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.filterChip, filter === item && styles.filterChipActive]} onPress={() => setFilter(item)}>
            <Text style={[styles.filterText, filter === item && styles.filterTextActive]}>{item || 'All'}</Text>
          </TouchableOpacity>
        )}
      />

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" />
      ) : (
        <FlatList
          data={hotels}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>No listings in this category.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.hotelName}>{item.hotelName}</Text>
              <Text style={styles.owner}>Owner: {item.owner?.fullName}</Text>
              <Text style={styles.status}>Status: {item.status}</Text>

              <View style={styles.actionsRow}>
                {item.status === 'Pending Review' && (
                  <>
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#16A34A' }]} onPress={() => changeStatus(item._id, 'Published')}>
                      <Text style={styles.actionText}>Approve</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#DC2626' }]} onPress={() => changeStatus(item._id, 'Rejected')}>
                      <Text style={styles.actionText}>Reject</Text>
                    </TouchableOpacity>
                  </>
                )}
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#64748B' }]} onPress={() => removeListing(item._id)}>
                  <Text style={styles.actionText}>Remove</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  filterChip: { borderWidth: 1, borderColor: '#0F172A', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14 },
  filterChipActive: { backgroundColor: '#0F172A' },
  filterText: { fontSize: 12, color: '#0F172A' },
  filterTextActive: { color: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, marginBottom: 12 },
  hotelName: { fontSize: 16, fontWeight: '700' },
  owner: { fontSize: 13, color: '#64748B', marginTop: 2 },
  status: { fontSize: 12, fontWeight: '700', marginTop: 4, color: '#D97706' },
  actionsRow: { flexDirection: 'row', marginTop: 10, gap: 8 },
  actionBtn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 12 },
});
