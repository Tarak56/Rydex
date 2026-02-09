// User Navigator with Bottom Tabs

import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';
import { TabSOSButton } from '../components/SOSButton';

// Screens
import UserHomeScreen from '../screens/user/UserHomeScreen';
import BookRideScreen from '../screens/user/BookRideScreen';
import RideTrackingScreen from '../screens/user/RideTrackingScreen';
import SOSScreen from '../screens/SOSScreen';
import ProfileScreen from '../screens/common/ProfileScreen';
import ActivityScreen from '../screens/common/ActivityScreen';
import SettingsScreen from '../screens/common/SettingsScreen';
import HelpScreen from '../screens/common/HelpScreen';
import EmergencyContactsScreen from '../screens/common/EmergencyContactsScreen';
import EditProfileScreen from '../screens/common/EditProfileScreen';
import PaymentsScreen from '../screens/common/PaymentsScreen';
import TermsScreen from '../screens/common/TermsScreen';
import RideDetailsScreen from '../screens/common/RideDetailsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const EmptyComponent = () => null;

const UserTabs = ({ navigation }) => (
    <Tab.Navigator
        screenOptions={{
            headerShown: false,
            tabBarStyle: styles.tabBar,
            tabBarActiveTintColor: Colors.primary,
            tabBarInactiveTintColor: Colors.gray400,
            tabBarLabelStyle: styles.tabLabel,
        }}
    >
        <Tab.Screen
            name="HomeTab"
            component={UserHomeScreen}
            options={{
                tabBarLabel: 'Home',
                tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} />,
            }}
        />
        <Tab.Screen
            name="ServicesTab"
            component={EmptyComponent}
            options={{
                tabBarLabel: 'Services',
                tabBarIcon: ({ color, size }) => <Ionicons name="grid" size={size} color={color} />,
            }}
        />
        <Tab.Screen
            name="SOSTab"
            component={SOSScreen}
            options={{
                tabBarLabel: '',
                tabBarIcon: () => <TabSOSButton onPress={() => navigation.navigate('SOS')} />,
            }}
            listeners={({ navigation }) => ({
                tabPress: (e) => {
                    e.preventDefault();
                    navigation.navigate('SOS');
                },
            })}
        />
        <Tab.Screen
            name="ActivityTab"
            component={ActivityScreen}
            options={{
                tabBarLabel: 'Activity',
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

const UserNavigator = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="UserTabs" component={UserTabs} />
        <Stack.Screen name="BookRide" component={BookRideScreen} />
        <Stack.Screen name="RideTracking" component={RideTrackingScreen} />
        <Stack.Screen name="SOS" component={SOSScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Activity" component={ActivityScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Help" component={HelpScreen} />
        <Stack.Screen name="EmergencyContacts" component={EmergencyContactsScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="Payments" component={PaymentsScreen} />
        <Stack.Screen name="Terms" component={TermsScreen} />
        <Stack.Screen name="RideDetails" component={RideDetailsScreen} />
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
    tabLabel: {
        fontSize: 11,
        fontWeight: '600',
    },
});

export default UserNavigator;

