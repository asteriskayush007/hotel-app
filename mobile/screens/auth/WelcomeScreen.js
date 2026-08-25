import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hotel Leasing & Acquisition</Text>
      <Text style={styles.subtitle}>Discover, lease, and acquire hospitality properties</Text>

      <TouchableOpacity style={styles.primaryBtn} onPress={() => navigation.navigate('SignIn')}>
        <Text style={styles.primaryText}>Sign In</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryBtn} onPress={() => navigation.navigate('SignUp')}>
        <Text style={styles.secondaryText}>Create an Account</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#0F172A' },
  title: { fontSize: 28, fontWeight: '700', color: '#fff', textAlign: 'center' },
  subtitle: { fontSize: 15, color: '#94A3B8', textAlign: 'center', marginTop: 10, marginBottom: 40 },
  primaryBtn: { backgroundColor: '#F59E0B', paddingVertical: 14, paddingHorizontal: 40, borderRadius: 10, marginBottom: 14, width: '100%' },
  primaryText: { color: '#0F172A', fontWeight: '700', textAlign: 'center', fontSize: 16 },
  secondaryBtn: { paddingVertical: 14, paddingHorizontal: 40, borderRadius: 10, borderWidth: 1, borderColor: '#F59E0B', width: '100%' },
  secondaryText: { color: '#F59E0B', fontWeight: '700', textAlign: 'center', fontSize: 16 },
});
