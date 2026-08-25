import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import api from '../../api/api';

const TABS = [
  { key: '', label: 'All' },
  { key: 'owner', label: 'Owners' },
  { key: 'buyer', label: 'Buyers' },
];

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [tab, setTab] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/users', { params: tab ? { role: tab } : {} });
      setUsers(data.users);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadUsers(); }, [tab]));

  const toggleActive = async (user) => {
    await api.patch(`/admin/users/${user._id}/status`, { isActive: !user.isActive });
    loadUsers();
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.tabRow}>
        {TABS.map((t) => (
          <TouchableOpacity key={t.key} style={[styles.tab, tab === t.key && styles.tabActive]} onPress={() => setTab(t.key)}>
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator style={{ flex: 1 }} size="large" />
      ) : (
        <FlatList
          data={users}
          keyExtractor={(item) => item._id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.empty}>No users found.</Text>}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{item.fullName}</Text>
                <Text style={styles.email}>{item.email}</Text>
                <Text style={styles.roleTag}>{item.role.toUpperCase()}</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <Text style={styles.switchLabel}>{item.isActive ? 'Active' : 'Inactive'}</Text>
                <Switch value={item.isActive} onValueChange={() => toggleActive(item)} />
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
  tabRow: { flexDirection: 'row', padding: 16, gap: 8 },
  tab: { flex: 1, borderWidth: 1, borderColor: '#0F172A', borderRadius: 10, paddingVertical: 8, alignItems: 'center' },
  tabActive: { backgroundColor: '#0F172A' },
  tabText: { color: '#0F172A', fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  card: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 12, padding: 14, marginBottom: 10, alignItems: 'center' },
  name: { fontSize: 15, fontWeight: '700' },
  email: { fontSize: 13, color: '#64748B' },
  roleTag: { fontSize: 11, color: '#F59E0B', fontWeight: '700', marginTop: 4 },
  switchLabel: { fontSize: 11, color: '#64748B', marginBottom: 4 },
});
