import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { useAuth } from '../../context/AuthContext';

export default function SignUpScreen({ navigation }) {
  const { register } = useAuth();
  const [role, setRole] = useState('buyer'); // 'owner' | 'buyer'
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!fullName || !email || !mobileNumber || !password) {
      Alert.alert('Missing information', 'Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      await register({
        fullName,
        email: email.trim().toLowerCase(),
        mobileNumber,
        password,
        role,
        businessName: role === 'owner' ? businessName : undefined,
      });
    } catch (err) {
      Alert.alert('Registration failed', err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Create Account</Text>

      <View style={styles.roleRow}>
        <TouchableOpacity
          style={[styles.roleBtn, role === 'buyer' && styles.roleBtnActive]}
          onPress={() => setRole('buyer')}
        >
          <Text style={[styles.roleText, role === 'buyer' && styles.roleTextActive]}>Buyer / Investor</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.roleBtn, role === 'owner' && styles.roleBtnActive]}
          onPress={() => setRole('owner')}
        >
          <Text style={[styles.roleText, role === 'owner' && styles.roleTextActive]}>Hotel Owner</Text>
        </TouchableOpacity>
      </View>

      <TextInput style={styles.input} placeholder="Full Name" value={fullName} onChangeText={setFullName} />
      <TextInput
        style={styles.input}
        placeholder="Email Address"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Mobile Number"
        keyboardType="phone-pad"
        value={mobileNumber}
        onChangeText={setMobileNumber}
      />
      {role === 'owner' && (
        <TextInput
          style={styles.input}
          placeholder="Business or Company Name (optional)"
          value={businessName}
          onChangeText={setBusinessName}
        />
      )}
      <TextInput style={styles.input} placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />

      <TouchableOpacity style={styles.button} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign Up</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('SignIn')}>
        <Text style={styles.link}>Already have an account? Sign In</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  heading: { fontSize: 24, fontWeight: '700', marginBottom: 24, textAlign: 'center' },
  roleRow: { flexDirection: 'row', marginBottom: 20, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#0F172A' },
  roleBtn: { flex: 1, padding: 12, alignItems: 'center' },
  roleBtnActive: { backgroundColor: '#0F172A' },
  roleText: { color: '#0F172A', fontWeight: '600' },
  roleTextActive: { color: '#fff' },
  input: { borderWidth: 1, borderColor: '#CBD5E1', borderRadius: 10, padding: 14, marginBottom: 14, fontSize: 15 },
  button: { backgroundColor: '#F59E0B', padding: 15, borderRadius: 10, alignItems: 'center', marginTop: 8 },
  buttonText: { color: '#0F172A', fontWeight: '700', fontSize: 16 },
  link: { textAlign: 'center', marginTop: 18, color: '#0F172A' },
});
