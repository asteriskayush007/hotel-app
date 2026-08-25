import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Modal, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../api/api';

export default function ReceivedOffers() {
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [counterModal, setCounterModal] = useState(null); // holds offer being countered
  const [counterAmount, setCounterAmount] = useState('');

  const loadOffers = async () => {
    try {
      const { data } = await api.get('/offers/received');
      setOffers(data.offers);
    } catch (err) {
      Alert.alert('Error', 'Could not load offers');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadOffers(); }, []));

  const respond = async (offerId, action, extra = {}) => {
    try {
      await api.patch(`/offers/${offerId}`, { action, ...extra });
      loadOffers();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to respond');
    }
  };

  const submitCounter = async () => {
    if (!counterAmount) return Alert.alert('Enter an amount');
    await respond(counterModal._id, 'counter', { counterAmount: Number(counterAmount) });
    setCounterModal(null);
    setCounterAmount('');
  };

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={offers}
        keyExtractor={(item) => item._id}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={styles.empty}>No offers received yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.hotelName}>{item.hotel?.hotelName}</Text>
            <Text style={styles.buyer}>From: {item.buyer?.fullName}</Text>
            <Text style={styles.amount}>Offer: ₹{item.offerAmount.toLocaleString()}</Text>
            {item.message ? <Text style={styles.message}>"{item.message}"</Text> : null}
            <Text style={styles.status}>Status: {item.status}</Text>

            {item.status === 'Pending' && (
              <View style={styles.actionsRow}>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#16A34A' }]} onPress={() => respond(item._id, 'accept')}>
                  <Text style={styles.actionText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#DC2626' }]} onPress={() => respond(item._id, 'reject')}>
                  <Text style={styles.actionText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#0F172A' }]} onPress={() => setCounterModal(item)}>
                  <Text style={styles.actionText}>Counter</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}
      />

      <Modal visible={!!counterModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Send Counter Offer</Text>
            <TextInput style={styles.input} placeholder="Counter Amount" keyboardType="numeric" value={counterAmount} onChangeText={setCounterAmount} />
            <TouchableOpacity style={styles.submitBtn} onPress={submitCounter}>
              <Text style={styles.submitText}>Send</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setCounterModal(null)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { backgroundColor: '#F8FAFC', borderRadius: 12, padding: 16, marginBottom: 12 },
  hotelName: { fontSize: 16, fontWeight: '700' },
  buyer: { fontSize: 13, color: '#64748B', marginTop: 2 },
  amount: { fontSize: 18, fontWeight: '700', color: '#0F172A', marginTop: 6 },
  message: { fontSize: 13, fontStyle: 'italic', color: '#64748B', marginTop: 4 },
  status: { fontSize: 12, fontWeight: '700', marginTop: 6, color: '#D97706' },
  actionsRow: { flexDirection: 'row', marginTop: 12, gap: 8 },
  actionBtn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  actionText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 30 },
  modalBox: { backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, marginBottom: 14 },
  submitBtn: { backgroundColor: '#0F172A', padding: 14, borderRadius: 10, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
  cancelText: { textAlign: 'center', marginTop: 12, color: '#64748B' },
});
