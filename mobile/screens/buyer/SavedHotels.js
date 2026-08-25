import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api, { BASE_URL } from '../../api/api';

export default function SavedHotels({ navigation }) {
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSaved = async () => {
    try {
      const { data } = await api.get('/saved');
      setSaved(data.saved);
    } catch (err) {
      Alert.alert('Error', 'Could not load saved hotels');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadSaved(); }, []));

  const removeSaved = async (hotelId) => {
    await api.delete(`/saved/${hotelId}`);
    loadSaved();
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={saved}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>You haven't saved any hotels yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <TouchableOpacity style={styles.cardMain} onPress={() => navigation.navigate('Explore', { screen: 'HotelDetails', params: { hotelId: item.hotel._id } })}>
              <Image
                source={{ uri: item.hotel.mainImage ? `${BASE_URL}${item.hotel.mainImage}` : 'https://placehold.co/100' }}
                style={styles.image}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.hotelName}>{item.hotel.hotelName}</Text>
                <Text style={styles.city}>{item.hotel.city}</Text>
                <Text style={styles.price}>₹{item.hotel.expectedAmount?.toLocaleString()}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity style={styles.removeBtn} onPress={() => removeSaved(item.hotel._id)}>
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 12, marginBottom: 12 },
  cardMain: { flexDirection: 'row', alignItems: 'center' },
  image: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#E2E8F0' },
  hotelName: { fontSize: 16, fontWeight: '700' },
  city: { fontSize: 13, color: '#64748B' },
  price: { fontSize: 14, fontWeight: '700', color: '#0F172A', marginTop: 2 },
  removeBtn: { marginTop: 10, alignSelf: 'flex-end' },
  removeText: { color: '#DC2626', fontWeight: '700', fontSize: 12 },
});
