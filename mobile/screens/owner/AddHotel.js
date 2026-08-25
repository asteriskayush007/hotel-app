import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Switch, ActivityIndicator, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../../api/api';

const DEAL_TYPES = ['Lease', 'Sale', 'Lease with Management', 'Other'];

export default function AddHotel({ navigation }) {
  const [form, setForm] = useState({
    hotelName: '', hotelType: '', shortDescription: '', detailedDescription: '',
    address: '', city: '', state: '', country: '', pinCode: '',
    totalRooms: '', numberOfFloors: '', propertyArea: '', builtUpArea: '', yearOfEstablishment: '',
    parkingAvailable: false, restaurantAvailable: false, banquetHallAvailable: false, swimmingPoolAvailable: false,
    otherFacilities: '',
    expectedAmount: '', minimumAcceptableOffer: '', dealType: 'Lease',
  });
  const [images, setImages] = useState([]);
  const [saving, setSaving] = useState(false);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const pickImages = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) return Alert.alert('Permission needed', 'Please allow photo library access');

    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsMultipleSelection: true, quality: 0.7 });
    if (!result.canceled) setImages((prev) => [...prev, ...result.assets]);
  };

  const saveListing = async (publish) => {
    if (!form.hotelName || !form.city || !form.expectedAmount) {
      return Alert.alert('Missing information', 'Hotel name, city, and expected amount are required');
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        totalRooms: Number(form.totalRooms) || undefined,
        numberOfFloors: Number(form.numberOfFloors) || undefined,
        propertyArea: Number(form.propertyArea) || undefined,
        builtUpArea: Number(form.builtUpArea) || undefined,
        yearOfEstablishment: Number(form.yearOfEstablishment) || undefined,
        expectedAmount: Number(form.expectedAmount),
        minimumAcceptableOffer: Number(form.minimumAcceptableOffer) || undefined,
        otherFacilities: form.otherFacilities
          ? form.otherFacilities.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
        status: publish ? 'Pending Review' : 'Draft',
      };
      const { data } = await api.post('/hotels', payload);
      const hotelId = data.hotel._id;

      if (images.length) {
        const imgData = new FormData();
        images.forEach((img, idx) => {
          imgData.append('images', { uri: img.uri, name: `photo_${idx}.jpg`, type: 'image/jpeg' });
        });
        await api.post(`/hotels/${hotelId}/images`, imgData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }

      Alert.alert('Success', publish ? 'Listing submitted for review' : 'Saved as draft');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to save listing');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Section title="Basic Information">
        <Input placeholder="Hotel Name *" value={form.hotelName} onChangeText={(v) => update('hotelName', v)} />
        <Input placeholder="Hotel Type (e.g. Business, Resort, Budget)" value={form.hotelType} onChangeText={(v) => update('hotelType', v)} />
        <Input placeholder="Short Description" value={form.shortDescription} onChangeText={(v) => update('shortDescription', v)} />
        <Input placeholder="Detailed Description" multiline value={form.detailedDescription} onChangeText={(v) => update('detailedDescription', v)} />
        <Input placeholder="Property Address" value={form.address} onChangeText={(v) => update('address', v)} />
        <Input placeholder="City *" value={form.city} onChangeText={(v) => update('city', v)} />
        <Input placeholder="State" value={form.state} onChangeText={(v) => update('state', v)} />
        <Input placeholder="Country" value={form.country} onChangeText={(v) => update('country', v)} />
        <Input placeholder="PIN Code" keyboardType="numeric" value={form.pinCode} onChangeText={(v) => update('pinCode', v)} />
      </Section>

      <Section title="Property Information">
        <Input placeholder="Total Number of Rooms" keyboardType="numeric" value={form.totalRooms} onChangeText={(v) => update('totalRooms', v)} />
        <Input placeholder="Number of Floors" keyboardType="numeric" value={form.numberOfFloors} onChangeText={(v) => update('numberOfFloors', v)} />
        <Input placeholder="Property Area (sq. ft.)" keyboardType="numeric" value={form.propertyArea} onChangeText={(v) => update('propertyArea', v)} />
        <Input placeholder="Built-up Area (sq. ft.)" keyboardType="numeric" value={form.builtUpArea} onChangeText={(v) => update('builtUpArea', v)} />
        <Input placeholder="Year of Establishment" keyboardType="numeric" value={form.yearOfEstablishment} onChangeText={(v) => update('yearOfEstablishment', v)} />

        <ToggleRow label="Parking Availability" value={form.parkingAvailable} onChange={(v) => update('parkingAvailable', v)} />
        <ToggleRow label="Restaurant Availability" value={form.restaurantAvailable} onChange={(v) => update('restaurantAvailable', v)} />
        <ToggleRow label="Banquet Hall Availability" value={form.banquetHallAvailable} onChange={(v) => update('banquetHallAvailable', v)} />
        <ToggleRow label="Swimming Pool Availability" value={form.swimmingPoolAvailable} onChange={(v) => update('swimmingPoolAvailable', v)} />
        <Input placeholder="Other Facilities (comma separated, e.g. Gym, Spa, Bar)" value={form.otherFacilities} onChangeText={(v) => update('otherFacilities', v)} />
      </Section>

      <Section title="Financial and Leasing Information">
        <Input placeholder="Expected Lease Amount / Selling Price *" keyboardType="numeric" value={form.expectedAmount} onChangeText={(v) => update('expectedAmount', v)} />
        <Input placeholder="Minimum Acceptable Offer (optional)" keyboardType="numeric" value={form.minimumAcceptableOffer} onChangeText={(v) => update('minimumAcceptableOffer', v)} />
        <Text style={styles.label}>Preferred Deal Type</Text>
        <View style={styles.dealTypeRow}>
          {DEAL_TYPES.map((type) => (
            <TouchableOpacity key={type} style={[styles.dealChip, form.dealType === type && styles.dealChipActive]} onPress={() => update('dealType', type)}>
              <Text style={[styles.dealChipText, form.dealType === type && styles.dealChipTextActive]}>{type}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Section>

      <Section title="Media Upload">
        <TouchableOpacity style={styles.imagePickerBtn} onPress={pickImages}>
          <Text style={styles.imagePickerText}>Select Images ({images.length} selected)</Text>
        </TouchableOpacity>
      </Section>

      <TouchableOpacity style={styles.draftBtn} onPress={() => saveListing(false)} disabled={saving}>
        {saving ? <ActivityIndicator color="#0F172A" /> : <Text style={styles.draftText}>Save as Draft</Text>}
      </TouchableOpacity>
      <TouchableOpacity style={styles.publishBtn} onPress={() => saveListing(true)} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.publishText}>Submit for Review</Text>}
      </TouchableOpacity>
    </ScrollView>
  );
}

function Section({ title, children }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {children}
    </View>
  );
}

function Input(props) {
  return <TextInput style={[styles.input, props.multiline && { height: 90, textAlignVertical: 'top' }]} placeholderTextColor="#94A3B8" {...props} />;
}

function ToggleRow({ label, value, onChange }) {
  return (
    <View style={styles.toggleRow}>
      <Text style={styles.toggleLabel}>{label}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10, color: '#0F172A' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, marginBottom: 10, fontSize: 14 },
  label: { fontSize: 13, color: '#64748B', marginBottom: 6 },
  toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
  toggleLabel: { fontSize: 14 },
  dealTypeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dealChip: { borderWidth: 1, borderColor: '#0F172A', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 14, marginRight: 8, marginBottom: 8 },
  dealChipActive: { backgroundColor: '#0F172A' },
  dealChipText: { color: '#0F172A', fontSize: 13 },
  dealChipTextActive: { color: '#fff' },
  imagePickerBtn: { borderWidth: 1, borderStyle: 'dashed', borderColor: '#94A3B8', borderRadius: 10, padding: 20, alignItems: 'center' },
  imagePickerText: { color: '#64748B' },
  draftBtn: { borderWidth: 1, borderColor: '#0F172A', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 10 },
  draftText: { fontWeight: '700', color: '#0F172A' },
  publishBtn: { backgroundColor: '#F59E0B', padding: 15, borderRadius: 10, alignItems: 'center', marginBottom: 30 },
  publishText: { fontWeight: '700', color: '#0F172A' },
});
