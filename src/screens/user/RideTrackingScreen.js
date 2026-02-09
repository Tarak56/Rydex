// Ride Tracking Screen for SAFRA App

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { RIDE_STATUS } from '../../constants/Config';
import RideService from '../../services/RideService';
import Header from '../../components/Header';
import { Card } from '../../components/Card';
import SOSButton from '../../components/SOSButton';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const RideTrackingScreen = ({ navigation, route }) => {
    const { rideId } = route.params;
    const [ride, setRide] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = RideService.subscribeToRide(rideId, (rideData) => {
            setRide(rideData);
            setLoading(false);
        });
        return () => unsubscribe?.();
    }, [rideId]);

    const handleSOS = () => {
        navigation.navigate('SOS', { rideData: ride });
    };

    const handleCancelRide = async () => {
        setLoading(true);
        await RideService.cancelRide(rideId, 'Cancelled by user');
        navigation.goBack();
    };

    const getStatusInfo = () => {
        switch (ride?.status) {
            case RIDE_STATUS.PENDING: return { text: 'Finding a rider...', color: Colors.warning, icon: 'search' };
            case RIDE_STATUS.ACCEPTED: return { text: 'Rider is on the way', color: Colors.info, icon: 'car' };
            case RIDE_STATUS.ARRIVING: return { text: 'Rider arriving soon', color: Colors.info, icon: 'navigate' };
            case RIDE_STATUS.IN_PROGRESS: return { text: 'Ride in progress', color: Colors.success, icon: 'checkmark-circle' };
            case RIDE_STATUS.COMPLETED: return { text: 'Ride completed', color: Colors.success, icon: 'checkmark-done' };
            default: return { text: 'Loading...', color: Colors.gray500, icon: 'hourglass' };
        }
    };

    const status = getStatusInfo();

    if (loading) return <FullScreenLoading visible message="Loading ride..." />;

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Track Ride" showBack onBackPress={() => navigation.goBack()} />

            {/* Map Placeholder */}
            <View style={styles.mapPlaceholder}>
                <LinearGradient colors={['#E8E8E8', '#F5F5F5']} style={styles.mapGradient}>
                    <Ionicons name="map" size={48} color={Colors.gray400} />
                    <Text style={styles.mapText}>Live Tracking</Text>
                </LinearGradient>
            </View>

            {/* Status Card */}
            <Card style={styles.statusCard}>
                <View style={styles.statusRow}>
                    <View style={[styles.statusIcon, { backgroundColor: status.color + '20' }]}>
                        <Ionicons name={status.icon} size={24} color={status.color} />
                    </View>
                    <View style={styles.statusInfo}>
                        <Text style={[styles.statusText, { color: status.color }]}>{status.text}</Text>
                        <Text style={styles.statusSub}>Estimated arrival: ~5 min</Text>
                    </View>
                </View>
            </Card>

            {/* Ride Info */}
            {ride?.riderId && (
                <Card style={styles.riderCard}>
                    <View style={styles.riderInfo}>
                        <View style={styles.riderAvatar}>
                            <Text style={styles.riderInitial}>R</Text>
                        </View>
                        <View style={styles.riderDetails}>
                            <Text style={styles.riderName}>Rider</Text>
                            <Text style={styles.vehicleInfo}>{ride.rideType} - {ride.vehicleNumber || 'Loading...'}</Text>
                        </View>
                    </View>
                    <View style={styles.riderActions}>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="call" size={20} color={Colors.success} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionBtn}>
                            <Ionicons name="chatbubble" size={20} color={Colors.info} />
                        </TouchableOpacity>
                    </View>
                </Card>
            )}

            {/* Route Summary */}
            <Card style={styles.routeCard}>
                <View style={styles.routePoint}>
                    <View style={[styles.routeDot, { backgroundColor: Colors.success }]} />
                    <Text style={styles.routeText} numberOfLines={1}>{ride?.pickupLocation?.address}</Text>
                </View>
                <View style={styles.routeLine} />
                <View style={styles.routePoint}>
                    <View style={[styles.routeDot, { backgroundColor: Colors.error }]} />
                    <Text style={styles.routeText} numberOfLines={1}>{ride?.dropLocation?.address}</Text>
                </View>
            </Card>

            {/* Action Buttons */}
            <View style={styles.actions}>
                {ride?.status === RIDE_STATUS.PENDING && (
                    <TouchableOpacity style={styles.cancelBtn} onPress={handleCancelRide}>
                        <Text style={styles.cancelText}>Cancel Ride</Text>
                    </TouchableOpacity>
                )}
                <SOSButton size="medium" onSOSTrigger={handleSOS} />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    mapPlaceholder: { height: 200, margin: 20, borderRadius: 16, overflow: 'hidden' },
    mapGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mapText: { color: Colors.gray400, marginTop: 8 },
    statusCard: { marginHorizontal: 20, marginBottom: 16 },
    statusRow: { flexDirection: 'row', alignItems: 'center' },
    statusIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
    statusInfo: { marginLeft: 16, flex: 1 },
    statusText: { fontSize: 18, fontWeight: '700' },
    statusSub: { color: Colors.textSecondary, marginTop: 4 },
    riderCard: { marginHorizontal: 20, marginBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    riderInfo: { flexDirection: 'row', alignItems: 'center' },
    riderAvatar: { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
    riderInitial: { color: Colors.white, fontSize: 20, fontWeight: '700' },
    riderDetails: { marginLeft: 12 },
    riderName: { fontSize: 16, fontWeight: '600' },
    vehicleInfo: { color: Colors.textSecondary, marginTop: 2 },
    riderActions: { flexDirection: 'row', gap: 12 },
    actionBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.gray100, alignItems: 'center', justifyContent: 'center' },
    routeCard: { marginHorizontal: 20, marginBottom: 16 },
    routePoint: { flexDirection: 'row', alignItems: 'center' },
    routeDot: { width: 10, height: 10, borderRadius: 5 },
    routeText: { marginLeft: 12, flex: 1, color: Colors.textSecondary },
    routeLine: { width: 2, height: 20, backgroundColor: Colors.gray200, marginLeft: 4, marginVertical: 4 },
    actions: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', padding: 20, gap: 20 },
    cancelBtn: { padding: 16, borderRadius: 12, backgroundColor: Colors.errorLight },
    cancelText: { color: Colors.error, fontWeight: '600' },
});

export default RideTrackingScreen;
