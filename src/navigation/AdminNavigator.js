// Admin Navigator

import React from 'react';
import { StyleSheet } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

// Screens
import AdminDashboard from '../screens/admin/AdminDashboard';
import RiderVerificationScreen from '../screens/admin/RiderVerificationScreen';
import SOSMonitorScreen from '../screens/admin/SOSMonitorScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import SettingsScreen from '../screens/common/SettingsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AdminTabs = () => (
    <Tab.Navigator
        screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: Colors.gray400,
        }}
    >
        <Tab.Screen
            name="DashboardTab"
            component={AdminDashboard}
            options={{
                tabBarLabel: 'Dashboard',
                tabBarIcon: ({ color, size }) => <Ionicons name="grid" size={size} color={color} />,
            }}
        />
        <Tab.Screen
            name="VerifyTab"
            component={RiderVerificationScreen}
            options={{
                tabBarLabel: 'Verify',
                tabBarIcon: ({ color, size }) => <Ionicons name="checkmark-circle" size={size} color={color} />,
                tabBarBadge: 12,
            }}
        />
        <Tab.Screen
            name="SOSTab"
            component={SOSMonitorScreen}
            options={{
                tabBarLabel: 'SOS',
                tabBarIcon: ({ color, size }) => <Ionicons name="warning" size={size} color={color} />,
                tabBarBadge: 3,
                tabBarBadgeStyle: { backgroundColor: Colors.error },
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

const AdminNavigator = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="AdminTabs" component={AdminTabs} />
        <Stack.Screen name="RiderVerification" component={RiderVerificationScreen} />
        <Stack.Screen name="SOSMonitor" component={SOSMonitorScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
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

export default AdminNavigator;
