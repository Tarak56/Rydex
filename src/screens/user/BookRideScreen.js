// Book Ride Screen for SAFRA App

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { RIDE_TYPES } from '../../constants/Config';
import { useAuth } from '../../context/AuthContext';
import RideService from '../../services/RideService';
import LocationService from '../../services/LocationService';
import Header from '../../components/Header';
import Button from '../../components/Button';
import { Card } from '../../components/Card';
import { FullScreenLoading } from '../../components/LoadingSpinner';
import MapView from '../../components/MapView';
import { PickupMarker, DropMarker } from '../../components/MapMarker';

const BookRideScreen = ({ navigation, route }) => {
    const { pickup, drop, rideType, estimatedDistance: passedDistance, estimatedFare: passedFare } = route.params;
    const { user } = useAuth();
    const [loading, setLoading] = useState(false);
    const [pickupCoords, setPickupCoords] = useState(null);
    const [dropCoords, setDropCoords] = useState(null);

    // Use passed distance/fare or calculate from RideService as fallback
    const estimatedDistance = passedDistance || 5.0;
    const rideInfo = RIDE_TYPES[rideType.toUpperCase()];
    const estimatedFare = passedFare || RideService.calculateFare(rideType, estimatedDistance);

    // Load coordinates for map
    useEffect(() => {
        const loadCoordinates = async () => {
            const pickupLocation = await LocationService.getCoordinatesForLocation(pickup);
            const dropLocation = await LocationService.getCoordinatesForLocation(drop);
            setPickupCoords(pickupLocation);
            setDropCoords(dropLocation);
        };
        loadCoordinates();
    }, [pickup, drop]);

    const handleConfirmBooking = async () => {
        setLoading(true);
        try {
            const result = await RideService.createRide({
                userId: user.uid,
                pickupLocation: { address: pickup },
                dropLocation: { address: drop },
                rideType,
                estimatedDistance,
                estimatedFare,
            });

            if (result.success) {
                navigation.replace('RideTracking', { rideId: result.rideId });
            }
        } catch (e) {
            console.error('Booking error:', e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <FullScreenLoading visible={loading} message="Booking ride..." />
            <Header title="Confirm Ride" showBack onBackPress={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Map View */}
                <View style={styles.mapContainer}>
                    {pickupCoords && dropCoords ? (
                        <MapView
                            style={styles.map}
                            markers={[
                                {
                                    id: 'pickup',
                                    coordinate: pickupCoords,
                                    title: 'Pickup',
                                    description: pickup,
                                    customView: <PickupMarker />
                                },
                                {
                                    id: 'drop',
                                    coordinate: dropCoords,
                                    title: 'Drop',
                                    description: drop,
                                    customView: <DropMarker />
                                }
                            ]}
                            polylineCoordinates={[pickupCoords, dropCoords]}
                        />
                    ) : (
                        <View style={styles.mapPlaceholder}>
                            <Ionicons name="map" size={48} color={Colors.gray400} />
                            <Text style={styles.mapText}>Loading map...</Text>
                        </View>
                    )}
                </View>

                {/* Route Info */}
                <Card style={styles.routeCard}>
                    <View style={styles.location}>
                        <View style={[styles.locationDot, { backgroundColor: Colors.success }]} />
                        <View style={styles.locationInfo}>
                            <Text style={styles.locationType}>Pickup</Text>
                            <Text style={styles.locationAddress} numberOfLines={2}>{pickup}</Text>
                        </View>
                    </View>
                    <View style={styles.routeLine} />
                    <View style={styles.location}>
                        <View style={[styles.locationDot, { backgroundColor: Colors.error }]} />
                        <View style={styles.locationInfo}>
                            <Text style={styles.locationType}>Drop</Text>
                            <Text style={styles.locationAddress} numberOfLines={2}>{drop}</Text>
                        </View>
                    </View>
                </Card>

                {/* Ride Details */}
                <Card style={styles.rideCard}>
                    <View style={styles.rideHeader}>
                        <View style={styles.rideType}>
                            <Ionicons name={rideInfo?.icon === 'motorbike' ? 'bicycle' : 'car'} size={24} color={Colors.primary} />
                            <Text style={styles.rideTypeName}>{rideInfo?.name}</Text>
                        </View>
                        <View style={styles.fareContainer}>
                            <Text style={styles.fareLabel}>Estimated Fare</Text>
                            <Text style={styles.fareAmount}>₹{estimatedFare}</Text>
                        </View>
                    </View>

                    <View style={styles.rideStats}>
                        <View style={styles.stat}>
                            <Ionicons name="speedometer-outline" size={20} color={Colors.textSecondary} />
                            <Text style={styles.statValue}>{estimatedDistance} km</Text>
                            <Text style={styles.statLabel}>Distance</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.stat}>
                            <Ionicons name="time-outline" size={20} color={Colors.textSecondary} />
                            <Text style={styles.statValue}>~{Math.round(estimatedDistance * 3)} min</Text>
                            <Text style={styles.statLabel}>Duration</Text>
                        </View>
                    </View>
                </Card>

                {/* Safety Info */}
                <Card style={styles.safetyCard}>
                    <View style={styles.safetyHeader}>
                        <Ionicons name="shield-checkmark" size={24} color={Colors.success} />
                        <Text style={styles.safetyTitle}>Safety Features</Text>
                    </View>
                    <View style={styles.safetyItems}>
                        <View style={styles.safetyItem}>
                            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                            <Text style={styles.safetyText}>Verified rider with Aadhaar</Text>
                        </View>
                        <View style={styles.safetyItem}>
                            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                            <Text style={styles.safetyText}>Real-time ride tracking</Text>
                        </View>
                        <View style={styles.safetyItem}>
                            <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                            <Text style={styles.safetyText}>SOS emergency button</Text>
                        </View>
                    </View>
                </Card>
            </ScrollView>

            <View style={styles.footer}>
                <Button title="Confirm Booking" onPress={handleConfirmBooking} size="large" />
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20, paddingBottom: 100 },
    mapContainer: { height: 200, borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
    map: { flex: 1 },
    mapPlaceholder: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.gray100 },
    mapGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mapText: { color: Colors.gray400, marginTop: 8 },
    oldMapPlaceholder: { height: 180, borderRadius: 16, overflow: 'hidden', marginBottom: 20 },
    mapGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    mapText: { color: Colors.gray400, marginTop: 8 },
    routeCard: { marginBottom: 16 },
    location: { flexDirection: 'row', alignItems: 'flex-start' },
    locationDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
    locationInfo: { marginLeft: 12, flex: 1 },
    locationType: { fontSize: 12, color: Colors.textSecondary },
    locationAddress: { fontSize: 15, color: Colors.textPrimary, fontWeight: '500', marginTop: 4 },
    routeLine: { width: 2, height: 24, backgroundColor: Colors.gray200, marginLeft: 5, marginVertical: 8 },
    rideCard: { marginBottom: 16 },
    rideHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    rideType: { flexDirection: 'row', alignItems: 'center' },
    rideTypeName: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginLeft: 8 },
    fareContainer: { alignItems: 'flex-end' },
    fareLabel: { fontSize: 12, color: Colors.textSecondary },
    fareAmount: { fontSize: 24, fontWeight: '800', color: Colors.primary },
    rideStats: { flexDirection: 'row', backgroundColor: Colors.gray50, borderRadius: 12, padding: 16 },
    stat: { flex: 1, alignItems: 'center' },
    statDivider: { width: 1, backgroundColor: Colors.gray200 },
    statValue: { fontSize: 16, fontWeight: '700', color: Colors.textPrimary, marginTop: 8 },
    statLabel: { fontSize: 12, color: Colors.textSecondary, marginTop: 4 },
    safetyCard: { marginBottom: 16 },
    safetyHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    safetyTitle: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary, marginLeft: 8 },
    safetyItems: { gap: 8 },
    safetyItem: { flexDirection: 'row', alignItems: 'center' },
    safetyText: { marginLeft: 8, color: Colors.textSecondary },
    footer: { padding: 20, borderTopWidth: 1, borderTopColor: Colors.gray100, backgroundColor: Colors.white },
});

export default BookRideScreen;

