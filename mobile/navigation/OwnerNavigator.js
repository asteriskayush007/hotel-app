import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import OwnerDashboard from '../screens/owner/OwnerDashboard';
import MyListings from '../screens/owner/MyListings';
import AddHotel from '../screens/owner/AddHotel';
import EditHotel from '../screens/owner/EditHotel';
import ReceivedOffers from '../screens/owner/ReceivedOffers';
import ConversationList from '../screens/shared/ConversationList';
import ChatScreen from '../screens/shared/ChatScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// "My Listings" tab is its own stack because it drills into Add/Edit Hotel screens
function ListingsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MyListings" component={MyListings} options={{ title: 'My Hotel Listings' }} />
      <Stack.Screen name="AddHotel" component={AddHotel} options={{ title: 'Add Hotel' }} />
      <Stack.Screen name="EditHotel" component={EditHotel} options={{ title: 'Edit Hotel' }} />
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

export default function OwnerNavigator() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Dashboard" component={OwnerDashboard} />
      <Tab.Screen name="Listings" component={ListingsStack} />
      <Tab.Screen name="Offers" component={ReceivedOffers} />
      <Tab.Screen name="Messages" component={MessagesStack} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
