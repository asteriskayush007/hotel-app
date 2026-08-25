import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Image, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, TextInput, Modal, FlatList, Dimensions } from 'react-native';
import api, { BASE_URL } from '../../api/api';

const { width } = Dimensions.get('window');

export default function HotelDetails({ route, navigation }) {
  const { hotelId } = route.params;
  const [hotel, setHotel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [offerModal, setOfferModal] = useState(false);
  const [offerAmount, setOfferAmount] = useState('');
  const [offerMessage, setOfferMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadHotel();
    checkSaved();
  }, [hotelId]);

  const loadHotel = async () => {
    try {
      const { data } = await api.get(`/hotels/${hotelId}`);
      setHotel(data.hotel);
    } catch (err) {
      Alert.alert('Error', 'Could not load hotel details');
    } finally {
      setLoading(false);
    }
  };

  const checkSaved = async () => {
    try {
      const { data } = await api.get('/saved');
      setSaved(data.saved.some((s) => s.hotel?._id === hotelId));
    } catch (err) {}
  };

  const toggleSave = async () => {
    try {
      if (saved) {
        await api.delete(`/saved/${hotelId}`);
      } else {
        await api.post(`/saved/${hotelId}`);
      }
      setSaved(!saved);
    } catch (err) {
      Alert.alert('Error', 'Could not update saved hotels');
    }
  };

  const submitOffer = async () => {
    if (!offerAmount) return Alert.alert('Enter an offer amount');
    setSubmitting(true);
    try {
      await api.post('/offers', { hotelId, offerAmount: Number(offerAmount), message: offerMessage });
      Alert.alert('Success', 'Your offer has been submitted');
      setOfferModal(false);
      setOfferAmount('');
      setOfferMessage('');
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to submit offer');
    } finally {
      setSubmitting(false);
    }
  };

  const connectWithOwner = async () => {
    try {
      const { data } = await api.post('/chat/start', { hotelId, otherUserId: hotel.owner._id });
      navigation.navigate('ChatScreen', { conversationId: data.conversation._id, otherUserName: hotel.owner.fullName });
    } catch (err) {
      Alert.alert('Error', 'Could not start conversation');
    }
  };

  if (loading || !hotel) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  const gallery = hotel.images?.length ? hotel.images : hotel.mainImage ? [hotel.mainImage] : [];

  return (
    <ScrollView style={styles.container}>
      {gallery.length > 0 ? (
        <FlatList
          data={gallery}
          horizontal
          pagingEnabled
          keyExtractor={(item, idx) => `${item}-${idx}`}
          renderItem={({ item }) => <Image source={{ uri: `${BASE_URL}${item}` }} style={{ width, height: 240 }} />}
        />
      ) : (
        <View style={[styles.image, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={{ color: '#94A3B8' }}>No images available</Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.hotelName}>{hotel.hotelName}</Text>
          <TouchableOpacity onPress={toggleSave}>
            <Text style={styles.saveIcon}>{saved ? '★ Saved' : '☆ Save'}</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.location}>{hotel.address ? `${hotel.address}, ` : ''}{hotel.city}, {hotel.state}, {hotel.country}</Text>

        <View style={styles.priceRow}>
          <Text style={styles.price}>₹{hotel.expectedAmount?.toLocaleString()}</Text>
          <Text style={styles.dealType}>{hotel.dealType}</Text>
        </View>

        <Text style={styles.sectionHeading}>Description</Text>
        <Text style={styles.description}>{hotel.detailedDescription || hotel.shortDescription}</Text>

        <Text style={styles.sectionHeading}>Property Details</Text>
        <View style={styles.detailsGrid}>
          <DetailItem label="Rooms" value={hotel.totalRooms} />
          <DetailItem label="Floors" value={hotel.numberOfFloors} />
          <DetailItem label="Area" value={hotel.propertyArea ? `${hotel.propertyArea} sq.ft` : '-'} />
          <DetailItem label="Built-up Area" value={hotel.builtUpArea ? `${hotel.builtUpArea} sq.ft` : '-'} />
          <DetailItem label="Established" value={hotel.yearOfEstablishment} />
          <DetailItem label="Listed" value={new Date(hotel.createdAt).toLocaleDateString()} />
        </View>

        <Text style={styles.sectionHeading}>Facilities</Text>
        <View style={styles.facilitiesRow}>
          {hotel.parkingAvailable && <Facility label="Parking" />}
          {hotel.restaurantAvailable && <Facility label="Restaurant" />}
          {hotel.banquetHallAvailable && <Facility label="Banquet Hall" />}
          {hotel.swimmingPoolAvailable && <Facility label="Swimming Pool" />}
          {hotel.otherFacilities?.map((f) => <Facility key={f} label={f} />)}
          {!hotel.parkingAvailable && !hotel.restaurantAvailable && !hotel.banquetHallAvailable &&
            !hotel.swimmingPoolAvailable && !(hotel.otherFacilities?.length) && (
              <Text style={styles.description}>No facilities listed.</Text>
          )}
        </View>
      </View>

      <Modal visible={offerModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Make an Offer</Text>
            <TextInput style={styles.input} placeholder="Offer Amount" keyboardType="numeric" value={offerAmount} onChangeText={setOfferAmount} />
            <TextInput style={[styles.input, { height: 80 }]} multiline placeholder="Optional message" value={offerMessage} onChangeText={setOfferMessage} />
            <TouchableOpacity style={styles.submitBtn} onPress={submitOffer} disabled={submitting}>
              {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Submit Offer</Text>}
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setOfferModal(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <View style={styles.actionsBar}>
        <TouchableOpacity style={styles.connectBtn} onPress={connectWithOwner}>
          <Text style={styles.connectText}>Connect with Owner</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.offerBtn} onPress={() => setOfferModal(true)}>
          <Text style={styles.offerText}>Make an Offer</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function DetailItem({ label, value }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailValue}>{value ?? '-'}</Text>
      <Text style={styles.detailLabel}>{label}</Text>
    </View>
  );
}

function Facility({ label }) {
  return (
    <View style={styles.facilityChip}>
      <Text style={styles.facilityText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  image: { width: '100%', height: 240, backgroundColor: '#E2E8F0' },
  content: { padding: 20, paddingBottom: 100 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  hotelName: { fontSize: 22, fontWeight: '700', flex: 1 },
  saveIcon: { color: '#F59E0B', fontWeight: '700' },
  location: { color: '#64748B', marginTop: 4 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 },
  price: { fontSize: 24, fontWeight: '700', color: '#0F172A' },
  dealType: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, fontSize: 12, fontWeight: '700' },
  sectionHeading: { fontSize: 16, fontWeight: '700', marginTop: 20, marginBottom: 8 },
  description: { color: '#475569', lineHeight: 20 },
  detailsGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  detailItem: { width: '33%', marginBottom: 14 },
  detailValue: { fontSize: 16, fontWeight: '700' },
  detailLabel: { fontSize: 12, color: '#64748B' },
  facilitiesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  facilityChip: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, marginRight: 8, marginBottom: 8 },
  facilityText: { fontSize: 12, fontWeight: '600' },
  actionsBar: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E2E8F0', gap: 10 },
  connectBtn: { flex: 1, borderWidth: 1, borderColor: '#0F172A', padding: 14, borderRadius: 10, alignItems: 'center' },
  connectText: { fontWeight: '700', color: '#0F172A' },
  offerBtn: { flex: 1, backgroundColor: '#F59E0B', padding: 14, borderRadius: 10, alignItems: 'center' },
  offerText: { fontWeight: '700', color: '#0F172A' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', padding: 30 },
  modalBox: { backgroundColor: '#fff', borderRadius: 12, padding: 20 },
  modalTitle: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, marginBottom: 14 },
  submitBtn: { backgroundColor: '#0F172A', padding: 14, borderRadius: 10, alignItems: 'center' },
  submitText: { color: '#fff', fontWeight: '700' },
  cancelText: { textAlign: 'center', marginTop: 12, color: '#64748B' },
});
