// SOS Monitor Screen for Admin

import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';

const SOSMonitorScreen = ({ navigation }) => {
    // Mock data - in real app, fetch from Firestore with real-time listener
    const [alerts, setAlerts] = useState([
        { id: '1', userName: 'Priya Sharma', phone: '9876543210', location: 'MG Road, Bangalore', time: '2 min ago', status: 'active' },
        { id: '2', userName: 'Anita Das', phone: '9876543211', location: 'Koramangala, Bangalore', time: '15 min ago', status: 'active' },
        { id: '3', userName: 'Kavya Reddy', phone: '9876543212', location: 'Whitefield, Bangalore', time: '1 hour ago', status: 'resolved' },
    ]);

    const getStatusColor = (status) => status === 'active' ? Colors.error : Colors.success;

    const renderAlert = ({ item }) => (
        <Card style={[styles.alertCard, item.status === 'active' && styles.alertCardActive]}>
            <View style={styles.alertHeader}>
                <View style={[styles.statusDot, { backgroundColor: getStatusColor(item.status) }]} />
                <Text style={styles.alertTime}>{item.time}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
                        {item.status.toUpperCase()}
                    </Text>
                </View>
            </View>

            <View style={styles.alertBody}>
                <Text style={styles.userName}>{item.userName}</Text>
                <View style={styles.infoRow}>
                    <Ionicons name="call" size={16} color={Colors.textSecondary} />
                    <Text style={styles.infoText}>{item.phone}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Ionicons name="location" size={16} color={Colors.textSecondary} />
                    <Text style={styles.infoText}>{item.location}</Text>
                </View>
            </View>

            <View style={styles.alertActions}>
                <TouchableOpacity style={styles.actionBtn}>
                    <Ionicons name="call" size={18} color={Colors.success} />
                    <Text style={[styles.actionText, { color: Colors.success }]}>Call</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.actionBtn}>
                    <Ionicons name="navigate" size={18} color={Colors.info} />
                    <Text style={[styles.actionText, { color: Colors.info }]}>Track</Text>
                </TouchableOpacity>
                {item.status === 'active' && (
                    <TouchableOpacity style={styles.resolveBtn}>
                        <Text style={styles.resolveText}>Mark Resolved</Text>
                    </TouchableOpacity>
                )}
            </View>
        </Card>
    );

    const activeAlerts = alerts.filter(a => a.status === 'active');

    return (
        <View style={styles.container}>
            <StatusBar style="light" />

            <LinearGradient colors={Gradients.sos} style={styles.header}>
                <Header title="SOS Monitor" showBack onBackPress={() => navigation.goBack()} light transparent />
                <View style={styles.headerStats}>
                    <View style={styles.stat}>
                        <Text style={styles.statValue}>{activeAlerts.length}</Text>
                        <Text style={styles.statLabel}>Active Alerts</Text>
                    </View>
                </View>
            </LinearGradient>

            <FlatList
                data={alerts}
                renderItem={renderAlert}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.list}
                ListEmptyComponent={
                    <View style={styles.empty}>
                        <Ionicons name="checkmark-circle" size={64} color={Colors.success} />
                        <Text style={styles.emptyTitle}>No SOS Alerts</Text>
                        <Text style={styles.emptyText}>All users are safe</Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { paddingBottom: 20 },
    headerStats: { alignItems: 'center', paddingVertical: 20 },
    stat: { alignItems: 'center' },
    statValue: { fontSize: 48, fontWeight: '800', color: Colors.white },
    statLabel: { fontSize: 16, color: Colors.white, opacity: 0.9 },
    list: { padding: 20, marginTop: -10 },
    alertCard: { marginBottom: 16 },
    alertCardActive: { borderLeftWidth: 4, borderLeftColor: Colors.error },
    alertHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    statusDot: { width: 8, height: 8, borderRadius: 4 },
    alertTime: { marginLeft: 8, color: Colors.textSecondary, flex: 1 },
    statusBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8 },
    statusText: { fontSize: 10, fontWeight: '700' },
    alertBody: { marginBottom: 12 },
    userName: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
    infoText: { marginLeft: 8, color: Colors.textSecondary },
    alertActions: { flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderTopColor: Colors.gray100, paddingTop: 12 },
    actionBtn: { flexDirection: 'row', alignItems: 'center', marginRight: 20 },
    actionText: { marginLeft: 4, fontWeight: '600' },
    resolveBtn: { marginLeft: 'auto', backgroundColor: Colors.success, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    resolveText: { color: Colors.white, fontWeight: '600' },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingTop: 100 },
    emptyTitle: { fontSize: 20, fontWeight: '700', marginTop: 16 },
    emptyText: { color: Colors.textSecondary, marginTop: 8 },
});

export default SOSMonitorScreen;
