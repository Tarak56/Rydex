// Rider Navigator

import React from 'react';
import { StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

// Screens
import RiderHomeScreen from '../screens/rider/RiderHomeScreen';
import ActiveRideScreen from '../screens/rider/ActiveRideScreen';
import SOSScreen from '../screens/SOSScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import ActivityScreen from '../screens/common/ActivityScreen';
import SettingsScreen from '../screens/common/SettingsScreen';
import HelpScreen from '../screens/common/HelpScreen';
import EditProfileScreen from '../screens/common/EditProfileScreen';
import PaymentsScreen from '../screens/common/PaymentsScreen';
import TermsScreen from '../screens/common/TermsScreen';
import EmergencyContactsScreen from '../screens/common/EmergencyContactsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const RiderTabs = () => (
    <Tab.Navigator
        screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: Colors.gray400,
        }}
    >
        <Tab.Screen
            name="RiderHomeTab"
            component={RiderHomeScreen}
            options={{
                tabBarLabel: 'Home',
                tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
            }}
        />
        <Tab.Screen
            name="EarningsTab"
            component={ActivityScreen}
            options={{
                tabBarLabel: 'Earnings',
                tabBarIcon: ({ color, size }) => <Ionicons name="wallet" size={size} color={color} />,
            }}
        />
        <Tab.Screen
            name="HistoryTab"
            component={ActivityScreen}
            options={{
                tabBarLabel: 'History',
                tabBarIcon: ({ color, size }) => <Ionicons name="time" size={size} color={color} />,
            }}
        />
        <Tab.Screen
            name="ProfileTab"
            component={ProfileScreen}
            options={{
                tabBarLabel: 'Profile',
                tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
            }}
        />
    </Tab.Navigator>
);

const RiderNavigator = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="RiderTabs" component={RiderTabs} />
        <Stack.Screen name="ActiveRide" component={ActiveRideScreen} />
        <Stack.Screen name="SOS" component={SOSScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Activity" component={ActivityScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Payments" component={PaymentsScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="EmergencyContacts" component={EmergencyContactsScreen} />
    </Stack.Navigator>
);

const styles = StyleSheet.create({
    tabBar: {
        height: 70,
        paddingTop: 8,
        paddingBottom: 12,
        backgroundColor: Colors.white,
        borderTopWidth: 1,
        borderTopColor: Colors.gray100,
    },
});

export default RiderNavigator;
