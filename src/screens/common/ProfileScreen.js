// Profile Screen for SAFRA App

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { USER_ROLES } from '../../constants/Config';
import Header from '../../components/Header';
import { Card } from '../../components/Card';

const ProfileScreen = ({ navigation }) => {
    const { userData, userRole, logout } = useAuth();

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Logout', style: 'destructive', onPress: logout },
        ]);
    };

    // Check if user is female (for showing emergency contacts)
    const isFemale = userData?.gender?.toLowerCase() === 'female' ||
        userData?.gender?.toLowerCase() === 'woman' ||
        userData?.gender?.toLowerCase() === 'f';

    // Check if user is a regular user (not rider) - all users get emergency contacts
    const isUser = userRole === USER_ROLES.USER;

    // Show emergency contacts for: all users OR female riders
    const showEmergencyContacts = isUser || (userRole === USER_ROLES.RIDER && isFemale);

    // Build menu items based on role and gender
    const getMenuItems = () => {
        const items = [
            { icon: 'person-outline', label: 'Edit Profile', screen: 'EditProfile' },
            { icon: 'time-outline', label: 'Ride History', screen: 'Activity' },
            { icon: 'card-outline', label: 'Payment Methods', screen: 'Payments' },
        ];

        // Only show emergency contacts for users or female riders
        if (showEmergencyContacts) {
            items.push({ icon: 'call-outline', label: 'Emergency Contacts', screen: 'EmergencyContacts' });
        }

        items.push(
            { icon: 'help-circle-outline', label: 'Help & Support', screen: 'Help' },
            { icon: 'settings-outline', label: 'Settings', screen: 'Settings' },
            { icon: 'document-text-outline', label: 'Terms & Privacy', screen: 'Terms' }
        );

        return items;
    };

    const menuItems = getMenuItems();

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <LinearGradient colors={Gradients.primary} style={styles.header}>
                <Header title="Profile" light transparent />
                <View style={styles.profileSection}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{userData?.fullName?.charAt(0) || 'U'}</Text>
                    </View>
                    <Text style={styles.name}>{userData?.fullName || 'User'}</Text>
                    <Text style={styles.email}>{userData?.email || userData?.phone}</Text>
                    <View style={styles.roleBadge}>
                        <Text style={styles.roleText}>{userRole?.toUpperCase()}</Text>
                    </View>
                </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.scroll}>
                <Card style={styles.menuCard}>
                    {menuItems.map((item, index) => (
                        <TouchableOpacity
                            key={item.label}
                            style={[styles.menuItem, index < menuItems.length - 1 && styles.menuItemBorder]}
                            onPress={() => navigation.navigate(item.screen)}
                        >
                            <View style={styles.menuLeft}>
                                <Ionicons name={item.icon} size={22} color={Colors.primary} />
                                <Text style={styles.menuLabel}>{item.label}</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
                        </TouchableOpacity>
                    ))}
                </Card>

                <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                    <Ionicons name="log-out-outline" size={22} color={Colors.error} />
                    <Text style={styles.logoutText}>Logout</Text>
                </TouchableOpacity>

                <Text style={styles.version}>SAFRA v1.0.0</Text>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { paddingBottom: 30 },
    profileSection: { alignItems: 'center', paddingTop: 10 },
    avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.white, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    avatarText: { fontSize: 32, fontWeight: '700', color: Colors.primary },
    name: { fontSize: 22, fontWeight: '700', color: Colors.white },
    email: { color: Colors.white, opacity: 0.9, marginTop: 4 },
    roleBadge: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, marginTop: 8 },
    roleText: { color: Colors.white, fontSize: 12, fontWeight: '600' },
    scroll: { padding: 20, marginTop: -20 },
    menuCard: { borderRadius: 16 },
    menuItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16 },
    menuItemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.gray100 },
    menuLeft: { flexDirection: 'row', alignItems: 'center' },
    menuLabel: { marginLeft: 12, fontSize: 16, color: Colors.textPrimary },
    logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, marginTop: 20, backgroundColor: Colors.errorLight, borderRadius: 12 },
    logoutText: { marginLeft: 8, color: Colors.error, fontWeight: '600', fontSize: 16 },
    version: { textAlign: 'center', color: Colors.textSecondary, marginTop: 20 },
});

export default ProfileScreen;
