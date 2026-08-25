import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{user?.fullName?.charAt(0)}</Text>
      </View>
      <Text style={styles.name}>{user?.fullName}</Text>
      <Text style={styles.role}>{user?.role?.toUpperCase()}</Text>

      <View style={styles.infoBox}>
        <InfoRow label="Email" value={user?.email} />
        <InfoRow label="Mobile" value={user?.mobileNumber} />
        {user?.businessName ? <InfoRow label="Business" value={user.businessName} /> : null}
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, alignItems: 'center', backgroundColor: '#fff' },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#0F172A', justifyContent: 'center', alignItems: 'center', marginTop: 20 },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '700', marginTop: 14 },
  role: { fontSize: 12, color: '#F59E0B', fontWeight: '700', marginTop: 4 },
  infoBox: { width: '100%', marginTop: 30, backgroundColor: '#F8FAFC', borderRadius: 12, padding: 16 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#E2E8F0' },
  infoLabel: { color: '#64748B' },
  infoValue: { fontWeight: '600' },
  logoutBtn: { marginTop: 40, borderWidth: 1, borderColor: '#DC2626', paddingVertical: 12, paddingHorizontal: 40, borderRadius: 10 },
  logoutText: { color: '#DC2626', fontWeight: '700' },
});
