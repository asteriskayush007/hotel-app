import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, TextInput, StyleSheet, TouchableOpacity, Image, ActivityIndicator, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import api, { BASE_URL } from '../../api/api';

const DEAL_TYPES = ['Lease', 'Sale', 'Lease with Management', 'Other'];
const HOTEL_TYPES = ['Business', 'Resort', 'Budget', 'Boutique', 'Luxury'];
const FACILITIES = [
  { key: 'parking', label: 'Parking' },
  { key: 'restaurant', label: 'Restaurant' },
  { key: 'banquet', label: 'Banquet Hall' },
  { key: 'pool', label: 'Swimming Pool' },
];

const EMPTY_FILTERS = {
  city: '', state: '', hotelType: '', dealType: '',
  minPrice: '', maxPrice: '', minRooms: '', maxRooms: '', facilities: [],
};

export default function Marketplace({ navigation }) {
  const [hotels, setHotels] = useState([]);
  const [keyword, setKeyword] = useState('');
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const setFilter = (key, value) => setFilters((prev) => ({ ...prev, [key]: value }));

  const toggleFacility = (key) =>
    setFilters((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(key)
        ? prev.facilities.filter((f) => f !== key)
        : [...prev.facilities, key],
    }));

  // count active filters so we can show a badge on the Filters button
  const activeFilterCount =
    Object.entries(filters).filter(([k, v]) => (k === 'facilities' ? v.length > 0 : !!v)).length;

  const loadHotels = async (activeFilters = filters, activeKeyword = keyword) => {
    setLoading(true);
    try {
      const params = {
        keyword: activeKeyword || undefined,
        city: activeFilters.city || undefined,
        state: activeFilters.state || undefined,
        hotelType: activeFilters.hotelType || undefined,
        dealType: activeFilters.dealType || undefined,
        minPrice: activeFilters.minPrice || undefined,
        maxPrice: activeFilters.maxPrice || undefined,
        minRooms: activeFilters.minRooms || undefined,
        maxRooms: activeFilters.maxRooms || undefined,
        facilities: activeFilters.facilities.length ? activeFilters.facilities.join(',') : undefined,
      };
      const { data } = await api.get('/hotels', { params });
      setHotels(data.hotels);
    } catch (err) {
      // handle silently, empty list will show
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadHotels(); }, []));

  const applyFilters = () => {
    setShowFilters(false);
    loadHotels();
  };

  const resetFilters = () => {
    setFilters(EMPTY_FILTERS);
    setKeyword('');
    loadHotels(EMPTY_FILTERS, ''); // reload immediately with cleared values
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchRow}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search hotels..."
          value={keyword}
          onChangeText={setKeyword}
          onSubmitEditing={() => loadHotels()}
          returnKeyType="search"
        />
        <TouchableOpacity style={styles.filterBtn} onPress={() => setShowFilters((s) => !s)}>
          <Text style={styles.filterBtnText}>Filters{activeFilterCount ? ` (${activeFilterCount})` : ''}</Text>
        </TouchableOpacity>
      </View>

      {showFilters && (
        <ScrollView style={styles.filterPanel} contentContainerStyle={{ paddingBottom: 12 }} keyboardShouldPersistTaps="handled">
          <View style={styles.row2}>
            <TextInput style={[styles.filterInput, styles.half]} placeholder="City" value={filters.city} onChangeText={(v) => setFilter('city', v)} />
            <TextInput style={[styles.filterInput, styles.half]} placeholder="State" value={filters.state} onChangeText={(v) => setFilter('state', v)} />
          </View>

          <Text style={styles.filterLabel}>Hotel Type</Text>
          <View style={styles.chipRow}>
            {HOTEL_TYPES.map((t) => (
              <TouchableOpacity key={t} style={[styles.chip, filters.hotelType === t && styles.chipActive]} onPress={() => setFilter('hotelType', filters.hotelType === t ? '' : t)}>
                <Text style={[styles.chipText, filters.hotelType === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.filterLabel}>Deal Type</Text>
          <View style={styles.chipRow}>
            {DEAL_TYPES.map((t) => (
              <TouchableOpacity key={t} style={[styles.chip, filters.dealType === t && styles.chipActive]} onPress={() => setFilter('dealType', filters.dealType === t ? '' : t)}>
                <Text style={[styles.chipText, filters.dealType === t && styles.chipTextActive]}>{t}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.filterLabel}>Price Range (₹)</Text>
          <View style={styles.row2}>
            <TextInput style={[styles.filterInput, styles.half]} placeholder="Min" keyboardType="numeric" value={filters.minPrice} onChangeText={(v) => setFilter('minPrice', v)} />
            <TextInput style={[styles.filterInput, styles.half]} placeholder="Max" keyboardType="numeric" value={filters.maxPrice} onChangeText={(v) => setFilter('maxPrice', v)} />
          </View>

          <Text style={styles.filterLabel}>Number of Rooms</Text>
          <View style={styles.row2}>
            <TextInput style={[styles.filterInput, styles.half]} placeholder="Min rooms" keyboardType="numeric" value={filters.minRooms} onChangeText={(v) => setFilter('minRooms', v)} />
            <TextInput style={[styles.filterInput, styles.half]} placeholder="Max rooms" keyboardType="numeric" value={filters.maxRooms} onChangeText={(v) => setFilter('maxRooms', v)} />
          </View>

          <Text style={styles.filterLabel}>Facilities</Text>
          <View style={styles.chipRow}>
            {FACILITIES.map((f) => (
              <TouchableOpacity key={f.key} style={[styles.chip, filters.facilities.includes(f.key) && styles.chipActive]} onPress={() => toggleFacility(f.key)}>
                <Text style={[styles.chipText, filters.facilities.includes(f.key) && styles.chipTextActive]}>{f.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.filterActions}>
            <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.applyBtn} onPress={applyFilters}>
              <Text style={styles.applyText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" />
      ) : (
        <FlatList
          data={hotels}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>No hotels found. Try adjusting your search or filters.</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('HotelDetails', { hotelId: item._id })}>
              <Image
                source={{ uri: item.mainImage ? `${BASE_URL}${item.mainImage}` : 'https://placehold.co/300x200' }}
                style={styles.image}
              />
              <View style={styles.cardBody}>
                <Text style={styles.hotelName}>{item.hotelName}</Text>
                <Text style={styles.location}>{item.city}{item.state ? `, ${item.state}` : ''}</Text>
                <Text style={styles.meta}>{item.totalRooms ? `${item.totalRooms} rooms` : ''} {item.hotelType ? `• ${item.hotelType}` : ''}</Text>
                <Text style={styles.price}>₹{item.expectedAmount?.toLocaleString()} • {item.dealType}</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  searchRow: { flexDirection: 'row', padding: 16, gap: 10 },
  searchInput: { flex: 1, borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12 },
  filterBtn: { backgroundColor: '#0F172A', paddingHorizontal: 16, justifyContent: 'center', borderRadius: 10 },
  filterBtnText: { color: '#fff', fontWeight: '700' },
  filterPanel: { maxHeight: 360, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  filterLabel: { fontSize: 13, fontWeight: '700', color: '#334155', marginTop: 12, marginBottom: 6 },
  row2: { flexDirection: 'row', gap: 10 },
  half: { flex: 1 },
  filterInput: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 10, marginBottom: 4 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderWidth: 1, borderColor: '#0F172A', borderRadius: 20, paddingVertical: 7, paddingHorizontal: 12, marginRight: 8, marginBottom: 8 },
  chipActive: { backgroundColor: '#0F172A' },
  chipText: { color: '#0F172A', fontSize: 12 },
  chipTextActive: { color: '#fff' },
  filterActions: { flexDirection: 'row', gap: 10, marginTop: 12 },
  resetBtn: { flex: 1, borderWidth: 1, borderColor: '#0F172A', borderRadius: 10, padding: 12, alignItems: 'center' },
  resetText: { color: '#0F172A', fontWeight: '700' },
  applyBtn: { flex: 2, backgroundColor: '#F59E0B', borderRadius: 10, padding: 12, alignItems: 'center' },
  applyText: { color: '#0F172A', fontWeight: '700' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { backgroundColor: '#F8FAFC', borderRadius: 12, marginBottom: 16, overflow: 'hidden' },
  image: { width: '100%', height: 160, backgroundColor: '#E2E8F0' },
  cardBody: { padding: 14 },
  hotelName: { fontSize: 16, fontWeight: '700' },
  location: { fontSize: 13, color: '#64748B', marginTop: 2 },
  meta: { fontSize: 12, color: '#64748B', marginTop: 4 },
  price: { fontSize: 15, fontWeight: '700', color: '#0F172A', marginTop: 6 },
});
