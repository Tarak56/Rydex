// Ride Details Screen - Shows detailed information about a ride

import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';

const RideDetailsScreen = ({ route, navigation }) => {
    const { ride } = route.params;

    const formatDate = (timestamp) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp.seconds * 1000);
        return date.toLocaleString();
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return Colors.success;
            case 'cancelled': return Colors.error;
            case 'active': return Colors.info;
            default: return Colors.gray500;
        }
    };

    return (
        <View style={styles.container}>
            <Header
                title="Ride Details"
                onBackPress={() => navigation.goBack()}
                showBack
            />

            <ScrollView style={styles.content}>
                {/* Status Card */}
                <Card style={styles.card}>
                    <View style={styles.statusContainer}>
                        <Text style={styles.label}>Status</Text>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ride.status) + '20' }]}>
                            <Text style={[styles.statusText, { color: getStatusColor(ride.status) }]}>
                                {ride.status?.toUpperCase()}
                            </Text>
                        </View>
                    </View>
                </Card>

                {/* Locations Card */}
                <Card style={styles.card}>
                    <Text style={styles.cardTitle}>Trip Details</Text>

                    <View style={styles.locationRow}>
                        <Ionicons name="location" size={20} color={Colors.success} />
                        <View style={styles.locationInfo}>
                            <Text style={styles.locationLabel}>Pickup</Text>
                            <Text style={styles.locationText}>{ride.pickupLocation?.address || 'N/A'}</Text>
                        </View>
                    </View>

                    <View style={styles.locationRow}>
                        <Ionicons name="location" size={20} color={Colors.error} />
                        <View style={styles.locationInfo}>
                            <Text style={styles.locationLabel}>Drop</Text>
                            <Text style={styles.locationText}>{ride.dropLocation?.address || 'N/A'}</Text>
                        </View>
                    </View>
                </Card>

                {/* Ride Info Card */}
                <Card style={styles.card}>
                    <Text style={styles.cardTitle}>Ride Information</Text>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Ride Type</Text>
                        <Text style={styles.infoValue}>{ride.rideType?.toUpperCase()}</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Distance</Text>
                        <Text style={styles.infoValue}>{ride.estimatedDistance} km</Text>
                    </View>

                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Fare</Text>
                        <Text style={styles.fareValue}>₹{ride.actualFare || ride.estimatedFare}</Text>
                    </View>
                </Card>

                {/* Timestamps Card */}
                <Card style={styles.card}>
                    <Text style={styles.cardTitle}>Timeline</Text>

                    {ride.createdAt && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Requested</Text>
                            <Text style={styles.timeValue}>{formatDate(ride.createdAt)}</Text>
                        </View>
                    )}

                    {ride.acceptedAt && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Accepted</Text>
                            <Text style={styles.timeValue}>{formatDate(ride.acceptedAt)}</Text>
                        </View>
                    )}

                    {ride.startedAt && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Started</Text>
                            <Text style={styles.timeValue}>{formatDate(ride.startedAt)}</Text>
                        </View>
                    )}

                    {ride.completedAt && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Completed</Text>
                            <Text style={styles.timeValue}>{formatDate(ride.completedAt)}</Text>
                        </View>
                    )}

                    {ride.cancelledAt && (
                        <View style={styles.infoRow}>
                            <Text style={styles.infoLabel}>Cancelled</Text>
                            <Text style={styles.timeValue}>{formatDate(ride.cancelledAt)}</Text>
                        </View>
                    )}
                </Card>

                {ride.cancelReason && (
                    <Card style={styles.card}>
                        <Text style={styles.cardTitle}>Cancellation Reason</Text>
                        <Text style={styles.cancelReason}>{ride.cancelReason}</Text>
                    </Card>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    content: { flex: 1, padding: 20 },
    card: { marginBottom: 16 },
    cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
    statusContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    label: { fontSize: 14, color: Colors.textSecondary },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
    statusText: { fontSize: 14, fontWeight: '700' },
    locationRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 16 },
    locationInfo: { marginLeft: 12, flex: 1 },
    locationLabel: { fontSize: 12, color: Colors.textSecondary, marginBottom: 4 },
    locationText: { fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
    infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    infoLabel: { fontSize: 14, color: Colors.textSecondary },
    infoValue: { fontSize: 14, color: Colors.textPrimary, fontWeight: '600' },
    fareValue: { fontSize: 16, color: Colors.primary, fontWeight: '700' },
    timeValue: { fontSize: 13, color: Colors.textPrimary },
    cancelReason: { fontSize: 14, color: Colors.textSecondary, fontStyle: 'italic' },
});

export default RideDetailsScreen;
