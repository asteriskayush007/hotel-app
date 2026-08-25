import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import BuyerDashboard from '../screens/buyer/BuyerDashboard';
import Marketplace from '../screens/buyer/Marketplace';
import HotelDetails from '../screens/buyer/HotelDetails';
import SavedHotels from '../screens/buyer/SavedHotels';
import MyOffers from '../screens/buyer/MyOffers';
import ConversationList from '../screens/shared/ConversationList';
import ChatScreen from '../screens/shared/ChatScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// Marketplace tab is a stack: list -> hotel details -> chat
function MarketplaceStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Marketplace" component={Marketplace} options={{ title: 'Hotel Marketplace' }} />
      <Stack.Screen name="HotelDetails" component={HotelDetails} options={{ title: 'Hotel Details' }} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUserName || 'Chat' })} />
    </Stack.Navigator>
  );
}

function MessagesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="ConversationList" component={ConversationList} options={{ title: 'Conversations' }} />
      <Stack.Screen name="ChatScreen" component={ChatScreen} options={({ route }) => ({ title: route.params?.otherUserName || 'Chat' })} />
    </Stack.Navigator>
  );
}

export default function BuyerNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={BuyerDashboard} />
      <Tab.Screen name="Explore" component={MarketplaceStack} />
      <Tab.Screen name="Saved" component={SavedHotels} />
      <Tab.Screen name="MyOffers" component={MyOffers} />
      <Tab.Screen name="Messages" component={MessagesStack} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
