// Admin Dashboard Screen

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { useAuth } from '../../context/AuthContext';
import { HomeHeader } from '../../components/Header';
import { Card } from '../../components/Card';

const AdminDashboard = ({ navigation }) => {
    const { userData } = useAuth();

    const stats = [
        { label: 'Total Users', value: '1,234', icon: 'people', color: Colors.info },
        { label: 'Active Riders', value: '56', icon: 'car', color: Colors.success },
        { label: 'Pending Approvals', value: '12', icon: 'time', color: Colors.warning },
        { label: 'SOS Alerts', value: '3', icon: 'warning', color: Colors.error },
    ];

    const menuItems = [
        { label: 'Rider Verification', icon: 'checkmark-circle', screen: 'RiderVerification', count: 12 },
        { label: 'SOS Monitor', icon: 'alert-circle', screen: 'SOSMonitor', count: 3 },
        { label: 'All Users', icon: 'people', screen: 'AllUsers' },
        { label: 'All Riders', icon: 'car', screen: 'AllRiders' },
        { label: 'Ride History', icon: 'time', screen: 'AdminRides' },
        { label: 'Reports', icon: 'bar-chart', screen: 'Reports' },
    ];

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <HomeHeader userName={userData?.fullName || 'Admin'} />

            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Stats Grid */}
                <View style={styles.statsGrid}>
                    {stats.map((stat) => (
                        <Card key={stat.label} style={styles.statCard}>
                            <View style={[styles.statIcon, { backgroundColor: stat.color + '20' }]}>
                                <Ionicons name={stat.icon} size={24} color={stat.color} />
                            </View>
                            <Text style={styles.statValue}>{stat.value}</Text>
                            <Text style={styles.statLabel}>{stat.label}</Text>
                        </Card>
                    ))}
                </View>

                {/* Menu Items */}
                <Text style={styles.sectionTitle}>Quick Actions</Text>
                {menuItems.map((item) => (
                    <TouchableOpacity key={item.label} onPress={() => navigation.navigate(item.screen)}>
                        <Card style={styles.menuCard}>
                            <View style={styles.menuLeft}>
                                <Ionicons name={item.icon} size={24} color={Colors.primary} />
                                <Text style={styles.menuLabel}>{item.label}</Text>
                            </View>
                            <View style={styles.menuRight}>
                                {item.count && (
                                    <View style={styles.badge}>
                                        <Text style={styles.badgeText}>{item.count}</Text>
                                    </View>
                                )}
                                <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
                            </View>
                        </Card>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
    statCard: { width: '48%', alignItems: 'center', padding: 16 },
    statIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    statValue: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary },
    statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
    menuCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    menuLeft: { flexDirection: 'row', alignItems: 'center' },
    menuLabel: { marginLeft: 12, fontSize: 16, fontWeight: '500' },
    menuRight: { flexDirection: 'row', alignItems: 'center' },
    badge: { backgroundColor: Colors.error, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10, marginRight: 8 },
    badgeText: { color: Colors.white, fontSize: 12, fontWeight: '700' },
});

export default AdminDashboard;
