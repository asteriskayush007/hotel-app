import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import api from '../../api/api';

const STATUSES = ['Draft', 'Pending Review', 'Published', 'Inactive', 'Sold or Closed'];

export default function EditHotel({ route, navigation }) {
  const { hotelId } = route.params;
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/hotels/${hotelId}`).then(({ data }) => setForm(data.hotel)).catch(() =>
      Alert.alert('Error', 'Could not load hotel details')
    ).finally(() => setLoading(false));
  }, [hotelId]);

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const saveChanges = async () => {
    setSaving(true);
    try {
      await api.put(`/hotels/${hotelId}`, form);
      Alert.alert('Saved', 'Listing updated successfully');
      navigation.goBack();
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update listing');
    } finally {
      setSaving(false);
    }
  };

  const changeStatus = async (status) => {
    try {
      await api.patch(`/hotels/${hotelId}/status`, { status });
      update('status', status);
    } catch (err) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to update status');
    }
  };

  const removeListing = () => {
    Alert.alert('Remove Listing', 'Are you sure you want to delete this listing?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          await api.delete(`/hotels/${hotelId}`);
          navigation.goBack();
        },
      },
    ]);
  };

  if (loading || !form) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>Listing Status</Text>
      <View style={styles.statusRow}>
        {STATUSES.map((s) => (
          <TouchableOpacity key={s} style={[styles.statusChip, form.status === s && styles.statusChipActive]} onPress={() => changeStatus(s)}>
            <Text style={[styles.statusChipText, form.status === s && styles.statusChipTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.sectionTitle}>Basic Information</Text>
      <TextInput style={styles.input} value={form.hotelName} onChangeText={(v) => update('hotelName', v)} placeholder="Hotel Name" />
      <TextInput style={styles.input} value={form.shortDescription} onChangeText={(v) => update('shortDescription', v)} placeholder="Short Description" />
      <TextInput style={[styles.input, { height: 90 }]} multiline value={form.detailedDescription} onChangeText={(v) => update('detailedDescription', v)} placeholder="Detailed Description" />
      <TextInput style={styles.input} value={form.city} onChangeText={(v) => update('city', v)} placeholder="City" />

      <Text style={styles.sectionTitle}>Financial Information</Text>
      <TextInput style={styles.input} keyboardType="numeric" value={String(form.expectedAmount || '')} onChangeText={(v) => update('expectedAmount', Number(v))} placeholder="Expected Amount" />

      <TouchableOpacity style={styles.saveBtn} onPress={saveChanges} disabled={saving}>
        {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveText}>Save Changes</Text>}
      </TouchableOpacity>

      <TouchableOpacity style={styles.deleteBtn} onPress={removeListing}>
        <Text style={styles.deleteText}>Delete Listing</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginVertical: 10 },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 12, marginBottom: 10, fontSize: 14 },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap' },
  statusChip: { borderWidth: 1, borderColor: '#0F172A', borderRadius: 20, paddingVertical: 6, paddingHorizontal: 12, marginRight: 8, marginBottom: 8 },
  statusChipActive: { backgroundColor: '#0F172A' },
  statusChipText: { fontSize: 12, color: '#0F172A' },
  statusChipTextActive: { color: '#fff' },
  saveBtn: { backgroundColor: '#F59E0B', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10 },
  saveText: { fontWeight: '700', color: '#0F172A' },
  deleteBtn: { padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 10, marginBottom: 30 },
  deleteText: { fontWeight: '700', color: '#DC2626' },
});
