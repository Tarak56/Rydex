// Rider Verification Screen for Admin

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import { RIDER_APPROVAL_STATUS } from '../../constants/Config';
import AuthService from '../../services/AuthService';
import Header from '../../components/Header';
import { Card } from '../../components/Card';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const RiderVerificationScreen = ({ navigation }) => {
    const [riders, setRiders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadPendingRiders();
    }, []);

    const loadPendingRiders = async () => {
        try {
            const result = await AuthService.getPendingRiders();
            if (result.success) {
                setRiders(result.riders);
            }
        } catch (error) {
            console.error('Load pending riders error:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        loadPendingRiders();
    };

    const handleApprove = (rider) => {
        Alert.alert(
            'Approve Rider',
            `Are you sure you want to approve ${rider.fullName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Approve',
                    style: 'default',
                    onPress: async () => {
                        const result = await AuthService.approveRider(rider.id);
                        if (result.success) {
                            Alert.alert('Success', `${rider.fullName} has been approved!`);
                            setRiders(riders.filter(r => r.id !== rider.id));
                        } else {
                            Alert.alert('Error', 'Failed to approve rider');
                        }
                    },
                },
            ]
        );
    };

    const handleReject = (rider) => {
        Alert.alert(
            'Reject Rider',
            `Are you sure you want to reject ${rider.fullName}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reject',
                    style: 'destructive',
                    onPress: async () => {
                        const result = await AuthService.rejectRider(rider.id);
                        if (result.success) {
                            Alert.alert('Rejected', `${rider.fullName} has been rejected.`);
                            setRiders(riders.filter(r => r.id !== rider.id));
                        } else {
                            Alert.alert('Error', 'Failed to reject rider');
                        }
                    },
                },
            ]
        );
    };

    const renderRider = ({ item }) => (
        <Card style={styles.riderCard}>
            <View style={styles.riderHeader}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{item.fullName?.charAt(0) || 'R'}</Text>
                </View>
                <View style={styles.riderInfo}>
                    <Text style={styles.riderName}>{item.fullName}</Text>
                    <Text style={styles.riderPhone}>{item.phone}</Text>
                    <View style={styles.vehicleBadge}>
                        <Ionicons name="car" size={14} color={Colors.primary} />
                        <Text style={styles.vehicleText}>{item.vehicleType} • {item.vehicleNumber}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.details}>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Aadhaar:</Text>
                    <Text style={styles.detailValue}>{item.aadhaar || 'N/A'}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>License:</Text>
                    <Text style={styles.detailValue}>{item.drivingLicense || 'N/A'}</Text>
                </View>
                <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Email:</Text>
                    <Text style={styles.detailValue}>{item.email || 'N/A'}</Text>
                </View>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity style={styles.rejectBtn} onPress={() => handleReject(item)}>
                    <Ionicons name="close" size={20} color={Colors.error} />
                    <Text style={styles.rejectText}>Reject</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.approveBtn} onPress={() => handleApprove(item)}>
                    <Ionicons name="checkmark" size={20} color={Colors.white} />
                    <Text style={styles.approveText}>Approve</Text>
                </TouchableOpacity>
            </View>
        </Card>
    );

    if (loading) {
        return (
            <View style={styles.container}>
                <StatusBar style="dark" />
                <Header title="Rider Verification" showBack onBackPress={() => navigation.goBack()} />
                <LoadingSpinner />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Rider Verification" showBack onBackPress={() => navigation.goBack()} />

            {riders.length === 0 ? (
                <View style={styles.empty}>
                    <Ionicons name="checkmark-circle" size={64} color={Colors.success} />
                    <Text style={styles.emptyTitle}>All caught up!</Text>
                    <Text style={styles.emptyText}>No pending verifications</Text>
                    <TouchableOpacity style={styles.refreshBtn} onPress={onRefresh}>
                        <Text style={styles.refreshText}>Refresh</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={riders}
                    renderItem={renderRider}
                    keyExtractor={(item) => item.id}
                    contentContainerStyle={styles.list}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
                    }
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    list: { padding: 20 },
    riderCard: { marginBottom: 16 },
    riderHeader: { flexDirection: 'row', marginBottom: 12 },
    avatar: { width: 50, height: 50, borderRadius: 25, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: Colors.white, fontSize: 20, fontWeight: '700' },
    riderInfo: { marginLeft: 12, flex: 1 },
    riderName: { fontSize: 16, fontWeight: '600' },
    riderPhone: { color: Colors.textSecondary, marginTop: 2 },
    vehicleBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
    vehicleText: { marginLeft: 4, color: Colors.primary, textTransform: 'capitalize', fontWeight: '500' },
    details: { backgroundColor: Colors.gray50, borderRadius: 8, padding: 12, marginBottom: 12 },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
    detailLabel: { color: Colors.textSecondary, fontSize: 13 },
    detailValue: { color: Colors.textPrimary, fontSize: 13, fontWeight: '500' },
    actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, borderTopWidth: 1, borderTopColor: Colors.gray100, paddingTop: 12 },
    rejectBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.errorLight, gap: 6 },
    rejectText: { color: Colors.error, fontWeight: '600' },
    approveBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8, backgroundColor: Colors.success, gap: 6 },
    approveText: { color: Colors.white, fontWeight: '600' },
    empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    emptyTitle: { fontSize: 20, fontWeight: '700', marginTop: 16 },
    emptyText: { color: Colors.textSecondary, marginTop: 8 },
    refreshBtn: { marginTop: 20, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8, backgroundColor: Colors.primary },
    refreshText: { color: Colors.white, fontWeight: '600' },
});

export default RiderVerificationScreen;
