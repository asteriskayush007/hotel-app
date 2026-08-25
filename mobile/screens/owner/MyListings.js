import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { BASE_URL } from '../../api/api';

export default function MyListings({ navigation }) {
  const [hotels, setHotels] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadHotels = async () => {
    try {
      const { data } = await api.get('/hotels/mine');
      setHotels(data.hotels);
    } catch (err) {
      Alert.alert('Error', 'Could not load your listings');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadHotels(); }, []));

  const togglePublish = async (hotel) => {
    const newStatus = hotel.status === 'Published' ? 'Inactive' : 'Published';
    try {
      await api.patch(`/hotels/${hotel._id}/status`, { status: newStatus });
      loadHotels();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update status');
    }
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <View style={styles.container}>
      <FlatList
        data={hotels}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>No listings yet. Tap "+ Add Hotel" to create one.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('EditHotel', { hotelId: item._id })}>
            <Image
              source={{ uri: item.mainImage ? `${BASE_URL}${item.mainImage}` : 'https://placehold.co/100' }}
              style={styles.image}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.hotelName}>{item.hotelName}</Text>
              <Text style={styles.city}>{item.city}</Text>
              <Text style={[styles.status, statusColor(item.status)]}>{item.status}</Text>
            </View>
            <TouchableOpacity style={styles.publishBtn} onPress={() => togglePublish(item)}>
              <Text style={styles.publishText}>{item.status === 'Published' ? 'Unpublish' : 'Publish'}</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('AddHotel')}>
        <Text style={styles.fabText}>+ Add Hotel</Text>
      </TouchableOpacity>
    </View>
  );
}

function statusColor(status) {
  const map = {
    Published: { color: '#16A34A' },
    Draft: { color: '#64748B' },
    'Pending Review': { color: '#D97706' },
    Rejected: { color: '#DC2626' },
    Inactive: { color: '#94A3B8' },
    'Sold or Closed': { color: '#7C3AED' },
  };
  return map[status] || {};
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 12, alignItems: 'center' },
  image: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#E2E8F0' },
  hotelName: { fontSize: 16, fontWeight: '700' },
  city: { fontSize: 13, color: '#64748B' },
  status: { fontSize: 12, fontWeight: '700', marginTop: 4 },
  publishBtn: { backgroundColor: '#0F172A', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 8 },
  publishText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  fab: { position: 'absolute', bottom: 20, right: 20, left: 20, backgroundColor: '#F59E0B', padding: 16, borderRadius: 12, alignItems: 'center' },
  fabText: { fontWeight: '700', fontSize: 16, color: '#0F172A' },
});
