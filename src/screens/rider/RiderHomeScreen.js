// Rider Home Screen for SAFRA App

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { RIDER_APPROVAL_STATUS } from '../../constants/Config';
import { useAuth } from '../../context/AuthContext';
import RideService from '../../services/RideService';
import { HomeHeader } from '../../components/Header';
import { Card } from '../../components/Card';
import Button from '../../components/Button';

const RiderHomeScreen = ({ navigation }) => {
    const { userData } = useAuth();
    const [isOnline, setIsOnline] = useState(false);
    const [pendingRides, setPendingRides] = useState([]);

    const isApproved = userData?.approvalStatus === RIDER_APPROVAL_STATUS.APPROVED;

    useEffect(() => {
        if (isOnline && isApproved && userData?.vehicleType) {
            const unsubscribe = RideService.subscribeToPendingRides(userData.vehicleType, setPendingRides);
            return () => unsubscribe?.();
        } else {
            setPendingRides([]);
        }
    }, [isOnline, isApproved, userData?.vehicleType]);

    const handleAcceptRide = async (ride) => {
        await RideService.acceptRide(ride.id, userData.uid);
        navigation.navigate('ActiveRide', { rideId: ride.id });
    };

    if (!isApproved) {
        return (
            <View style={styles.container}>
                <StatusBar style="dark" />
                <HomeHeader userName={userData?.fullName} />
                <View style={styles.pendingApproval}>
                    <Ionicons name="time" size={64} color={Colors.warning} />
                    <Text style={styles.pendingTitle}>Pending Approval</Text>
                    <Text style={styles.pendingText}>
                        Your account is being verified by our team. You'll be notified once approved.
                    </Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <HomeHeader userName={userData?.fullName} />

            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Online Toggle */}
                <Card style={styles.toggleCard}>
                    <View style={styles.toggleRow}>
                        <View>
                            <Text style={styles.toggleLabel}>{isOnline ? 'You are Online' : 'You are Offline'}</Text>
                            <Text style={styles.toggleSub}>{isOnline ? 'Accepting ride requests' : 'Go online to receive rides'}</Text>
                        </View>
                        <Switch
                            value={isOnline}
                            onValueChange={setIsOnline}
                            trackColor={{ false: Colors.gray300, true: Colors.successLight }}
                            thumbColor={isOnline ? Colors.success : Colors.gray500}
                        />
                    </View>
                </Card>

                {/* Stats */}
                <View style={styles.statsRow}>
                    <Card style={styles.statCard}>
                        <Ionicons name="car" size={24} color={Colors.primary} />
                        <Text style={styles.statValue}>{userData?.totalRides || 0}</Text>
                        <Text style={styles.statLabel}>Total Rides</Text>
                    </Card>
                    <Card style={styles.statCard}>
                        <Ionicons name="star" size={24} color={Colors.warning} />
                        <Text style={styles.statValue}>{userData?.rating?.toFixed(1) || '5.0'}</Text>
                        <Text style={styles.statLabel}>Rating</Text>
                    </Card>
                </View>

                {/* Ride Requests */}
                {isOnline && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Ride Requests</Text>
                        {pendingRides.length === 0 ? (
                            <Card style={styles.emptyCard}>
                                <Ionicons name="hourglass-outline" size={48} color={Colors.gray400} />
                                <Text style={styles.emptyText}>Waiting for ride requests...</Text>
                            </Card>
                        ) : (
                            pendingRides.map((ride) => (
                                <Card key={ride.id} style={styles.rideCard}>
                                    <View style={styles.rideHeader}>
                                        <Text style={styles.rideType}>{ride.rideType?.toUpperCase()}</Text>
                                        <Text style={styles.rideFare}>₹{ride.estimatedFare}</Text>
                                    </View>
                                    <View style={styles.rideRoute}>
                                        <View style={styles.routePoint}>
                                            <View style={[styles.dot, { backgroundColor: Colors.success }]} />
                                            <Text style={styles.routeText} numberOfLines={1}>{ride.pickupLocation?.address}</Text>
                                        </View>
                                        <View style={styles.routePoint}>
                                            <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                                            <Text style={styles.routeText} numberOfLines={1}>{ride.dropLocation?.address}</Text>
                                        </View>
                                    </View>
                                    <View style={styles.rideActions}>
                                        <TouchableOpacity style={styles.rejectBtn}>
                                            <Text style={styles.rejectText}>Reject</Text>
                                        </TouchableOpacity>
                                        <Button title="Accept" onPress={() => handleAcceptRide(ride)} size="small" style={{ flex: 1 }} />
                                    </View>
                                </Card>
                            ))
                        )}
                    </View>
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    pendingApproval: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 },
    pendingTitle: { fontSize: 24, fontWeight: '700', color: Colors.warning, marginTop: 16 },
    pendingText: { fontSize: 15, color: Colors.textSecondary, textAlign: 'center', marginTop: 8, lineHeight: 22 },
    toggleCard: { marginBottom: 20 },
    toggleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    toggleLabel: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary },
    toggleSub: { color: Colors.textSecondary, marginTop: 4 },
    statsRow: { flexDirection: 'row', gap: 16, marginBottom: 20 },
    statCard: { flex: 1, alignItems: 'center', padding: 20 },
    statValue: { fontSize: 24, fontWeight: '800', color: Colors.textPrimary, marginTop: 8 },
    statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
    section: { marginBottom: 20 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
    emptyCard: { alignItems: 'center', padding: 40 },
    emptyText: { color: Colors.gray400, marginTop: 12 },
    rideCard: { marginBottom: 12 },
    rideHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
    rideType: { fontWeight: '600', color: Colors.primary },
    rideFare: { fontSize: 20, fontWeight: '800', color: Colors.primary },
    rideRoute: { marginBottom: 12 },
    routePoint: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    dot: { width: 8, height: 8, borderRadius: 4 },
    routeText: { marginLeft: 12, flex: 1, color: Colors.textSecondary },
    rideActions: { flexDirection: 'row', gap: 12 },
    rejectBtn: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: Colors.errorLight, alignItems: 'center' },
    rejectText: { color: Colors.error, fontWeight: '600' },
});

export default RiderHomeScreen;
