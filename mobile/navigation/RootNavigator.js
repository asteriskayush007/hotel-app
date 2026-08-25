import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import AuthNavigator from './AuthNavigator';
import OwnerNavigator from './OwnerNavigator';
import BuyerNavigator from './BuyerNavigator';
import AdminNavigator from './AdminNavigator';

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!user) return <AuthNavigator />;
  if (user.role === 'owner') return <OwnerNavigator />;
  if (user.role === 'buyer') return <BuyerNavigator />;
  if (user.role === 'admin') return <AdminNavigator />;
  return <AuthNavigator />;
}
