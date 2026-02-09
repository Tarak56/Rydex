// Active Ride Screen for Rider

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { RIDE_STATUS } from '../../constants/Config';
import RideService from '../../services/RideService';
import Header from '../../components/Header';
import Button from '../../components/Button';
import { Card } from '../../components/Card';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const ActiveRideScreen = ({ navigation, route }) => {
    const { rideId } = route.params;
    const [ride, setRide] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = RideService.subscribeToRide(rideId, (data) => {
            setRide(data);
            setLoading(false);
        });
        return () => unsubscribe?.();
    }, [rideId]);

    const handleStartRide = async () => {
        await RideService.startRide(rideId);
    };

    const handleEndRide = async () => {
        Alert.alert('End Ride', 'Are you sure you want to complete this ride?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Complete',
                onPress: async () => {
                    await RideService.completeRide(rideId, ride.estimatedFare);
                    navigation.replace('RiderTabs');
                },
            },
        ]);
    };

    if (loading) return <FullScreenLoading visible message="Loading..." />;

    const isInProgress = ride?.status === RIDE_STATUS.IN_PROGRESS;

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Active Ride" />

            {/* Map */}
            <View style={styles.mapPlaceholder}>
                <LinearGradient colors={['#E8E8E8', '#F5F5F5']} style={styles.mapGradient}>
                    <Ionicons name="navigate" size={48} color={Colors.primary} />
                    <Text style={styles.mapText}>Navigation</Text>
                </LinearGradient>
            </View>

            {/* Ride Info */}
            <Card style={styles.infoCard}>
                <View style={styles.fareRow}>
                    <Text style={styles.fareLabel}>Estimated Fare</Text>
                    <Text style={styles.fareAmount}>₹{ride?.estimatedFare}</Text>
                </View>

                <View style={styles.route}>
                    <View style={styles.routePoint}>
                        <View style={[styles.dot, { backgroundColor: Colors.success }]} />
                        <View style={styles.routeInfo}>
                            <Text style={styles.routeLabel}>Pickup</Text>
                            <Text style={styles.routeAddress}>{ride?.pickupLocation?.address}</Text>
                        </View>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.routePoint}>
                        <View style={[styles.dot, { backgroundColor: Colors.error }]} />
                        <View style={styles.routeInfo}>
                            <Text style={styles.routeLabel}>Drop</Text>
                            <Text style={styles.routeAddress}>{ride?.dropLocation?.address}</Text>
                        </View>
                    </View>
                </View>
            </Card>

            {/* Actions */}
            <View style={styles.actions}>
                {!isInProgress ? (
                    <Button
                        title="Start Ride"
                        onPress={handleStartRide}
                        size="large"
                        gradient={Gradients.success}
                    />
                ) : (
                    <Button
                        title="End Ride"
                        onPress={handleEndRide}
                        size="large"
                        variant="sos"
                    />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    mapPlaceholder: { height: 250, margin: 20, borderRadius: 16, overflow: 'hidden' },
    mapGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mapText: { color: Colors.primary, marginTop: 8, fontWeight: '600' },
    infoCard: { marginHorizontal: 20 },
    fareRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    fareLabel: { color: Colors.textSecondary },
    fareAmount: { fontSize: 24, fontWeight: '800', color: Colors.primary },
    route: {},
    routePoint: { flexDirection: 'row', alignItems: 'flex-start' },
    dot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
    routeInfo: { marginLeft: 12, flex: 1 },
    routeLabel: { fontSize: 12, color: Colors.textSecondary },
    routeAddress: { fontSize: 15, fontWeight: '500', marginTop: 2 },
    routeLine: { width: 2, height: 20, backgroundColor: Colors.gray200, marginLeft: 5, marginVertical: 4 },
    actions: { padding: 20, marginTop: 'auto' },
});

export default ActiveRideScreen;
