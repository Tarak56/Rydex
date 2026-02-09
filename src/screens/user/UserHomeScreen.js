// User Home Screen for SAFRA App

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { RIDE_TYPES } from '../../constants/Config';
import { findRoute, getAllFares, searchLocations } from '../../constants/RouteData';
import { useAuth } from '../../context/AuthContext';
import LocationService from '../../services/LocationService';
import { HomeHeader } from '../../components/Header';
import { RideTypeCard } from '../../components/Card';
import Input from '../../components/Input';

const { width } = Dimensions.get('window');

const UserHomeScreen = ({ navigation }) => {
    const { userData } = useAuth();
    const [selectedRide, setSelectedRide] = useState(null);
    const [pickup, setPickup] = useState('');
    const [drop, setDrop] = useState('');
    const [routeInfo, setRouteInfo] = useState(null);
    const [fares, setFares] = useState(null);
    const [pickupSuggestions, setPickupSuggestions] = useState([]);
    const [dropSuggestions, setDropSuggestions] = useState([]);
    const [showPickupSuggestions, setShowPickupSuggestions] = useState(false);
    const [showDropSuggestions, setShowDropSuggestions] = useState(false);
    const [loadingLocation, setLoadingLocation] = useState(false);

    const rideTypes = Object.values(RIDE_TYPES);

    // Check for route when pickup or drop changes
    useEffect(() => {
        if (pickup && drop) {
            const route = findRoute(pickup, drop);
            if (route) {
                setRouteInfo(route);
                setFares(getAllFares(route.distanceKm, route));
            } else {
                setRouteInfo(null);
                setFares(null);
            }
        } else {
            setRouteInfo(null);
            setFares(null);
        }
    }, [pickup, drop]);

    // Handle pickup input change
    const handlePickupChange = (text) => {
        setPickup(text);
        if (text.length >= 2) {
            const suggestions = searchLocations(text);
            setPickupSuggestions(suggestions);
            setShowPickupSuggestions(suggestions.length > 0);
        } else {
            setPickupSuggestions([]);
            setShowPickupSuggestions(false);
        }
    };

    // Handle drop input change
    const handleDropChange = (text) => {
        setDrop(text);
        if (text.length >= 2) {
            const suggestions = searchLocations(text);
            setDropSuggestions(suggestions);
            setShowDropSuggestions(suggestions.length > 0);
        } else {
            setDropSuggestions([]);
            setShowDropSuggestions(false);
        }
    };

    const selectPickup = (location) => {
        setPickup(location);
        setShowPickupSuggestions(false);
    };

    const selectDrop = (location) => {
        setDrop(location);
        setShowDropSuggestions(false);
    };

    const handleBookRide = () => {
        if (!pickup || !drop || !selectedRide) return;
        const fare = fares ? fares[selectedRide] : null;
        const distance = routeInfo ? routeInfo.distanceKm : null;
        navigation.navigate('BookRide', {
            pickup,
            drop,
            rideType: selectedRide,
            estimatedFare: fare,
            estimatedDistance: distance
        });
    };

    // Use current location as pickup
    const useCurrentLocation = async () => {
        setLoadingLocation(true);
        try {
            const result = await LocationService.getCurrentLocation();
            if (result.success) {
                // Use "Current Location" as the pickup text
                setPickup('Current Location');
                // You can also try to get address from coordinates if needed
            } else {
                alert(result.error || 'Unable to get current location');
            }
        } catch (error) {
            console.error('Location error:', error);
            alert('Failed to get current location');
        } finally {
            setLoadingLocation(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            <HomeHeader
                userName={userData?.fullName}
                userPhoto={userData?.profilePhoto}
                onProfilePress={() => navigation.navigate('Profile')}
                onNotificationPress={() => navigation.navigate('Notifications')}
            />

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
                {/* Safety Banner */}
                <LinearGradient colors={Gradients.primary} style={styles.banner}>
                    <View style={styles.bannerContent}>
                        <Ionicons name="shield-checkmark" size={32} color={Colors.white} />
                        <View style={styles.bannerText}>
                            <Text style={styles.bannerTitle}>Safe Rides Guaranteed</Text>
                            <Text style={styles.bannerSubtitle}>All riders are verified for your safety</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Location Inputs */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Where to?</Text>
                    <View style={styles.locationContainer}>
                        <View style={styles.locationDots}>
                            <View style={[styles.dot, styles.dotGreen]} />
                            <View style={styles.dotLine} />
                            <View style={[styles.dot, styles.dotRed]} />
                        </View>
                        <View style={styles.locationInputs}>
                            <View style={styles.pickupInputContainer}>
                                <View style={{ flex: 1 }}>
                                    <Input
                                        placeholder="Pickup location"
                                        value={pickup}
                                        onChangeText={handlePickupChange}
                                        onFocus={() => pickup.length >= 2 && setShowPickupSuggestions(pickupSuggestions.length > 0)}
                                        onBlur={() => setTimeout(() => setShowPickupSuggestions(false), 200)}
                                        icon={<Ionicons name="location" size={20} color={Colors.success} />}
                                        containerStyle={styles.locationInput}
                                    />
                                    {showPickupSuggestions && (
                                        <View style={styles.suggestionsContainer}>
                                            {pickupSuggestions.slice(0, 5).map((loc, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    style={styles.suggestionItem}
                                                    onPress={() => selectPickup(loc)}
                                                >
                                                    <Ionicons name="location-outline" size={16} color={Colors.gray500} />
                                                    <Text style={styles.suggestionText}>{loc}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>
                                <TouchableOpacity
                                    style={styles.currentLocationBtn}
                                    onPress={useCurrentLocation}
                                    disabled={loadingLocation}
                                >
                                    <Ionicons
                                        name={loadingLocation ? "hourglass" : "navigate"}
                                        size={20}
                                        color={Colors.primary}
                                    />
                                </TouchableOpacity>
                            </View>
                            <View>
                                <Input
                                    placeholder="Drop location"
                                    value={drop}
                                    onChangeText={handleDropChange}
                                    onFocus={() => drop.length >= 2 && setShowDropSuggestions(dropSuggestions.length > 0)}
                                    onBlur={() => setTimeout(() => setShowDropSuggestions(false), 200)}
                                    icon={<Ionicons name="location" size={20} color={Colors.error} />}
                                    containerStyle={styles.locationInput}
                                />
                                {showDropSuggestions && (
                                    <View style={styles.suggestionsContainer}>
                                        {dropSuggestions.slice(0, 5).map((loc, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={styles.suggestionItem}
                                                onPress={() => selectDrop(loc)}
                                            >
                                                <Ionicons name="location-outline" size={16} color={Colors.gray500} />
                                                <Text style={styles.suggestionText}>{loc}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Route Info - Show when valid route found */}
                {routeInfo && fares && (
                    <View style={styles.routeInfoCard}>
                        <View style={styles.routeInfoHeader}>
                            <Ionicons name="navigate" size={20} color={Colors.primary} />
                            <Text style={styles.routeInfoTitle}>Route Found!</Text>
                        </View>
                        <View style={styles.routeInfoRow}>
                            <View style={styles.routeInfoItem}>
                                <Text style={styles.routeInfoLabel}>Distance</Text>
                                <Text style={styles.routeInfoValue}>{routeInfo.distanceKm} km</Text>
                            </View>
                            <View style={styles.routeInfoDivider} />
                            <View style={styles.routeInfoItem}>
                                <Text style={styles.routeInfoLabel}>Est. Time</Text>
                                <Text style={styles.routeInfoValue}>~{Math.round(routeInfo.distanceKm * 3)} min</Text>
                            </View>
                        </View>
                    </View>
                )}

                {/* Ride Types */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Choose Ride</Text>
                    {rideTypes.map((type) => (
                        <RideTypeCard
                            key={type.id}
                            type={type.id}
                            name={type.name}
                            description={fares ? `₹${fares[type.id]} estimated` : type.description}
                            price={fares ? fares[type.id] : type.basePrice}
                            icon={type.icon}
                            color={Colors[type.id] || Colors.primary}
                            selected={selectedRide === type.id}
                            onPress={() => setSelectedRide(type.id)}
                        />
                    ))}
                </View>

                {/* Quick Actions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Quick Actions</Text>
                    <View style={styles.quickActions}>
                        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Activity')}>
                            <View style={[styles.quickIcon, { backgroundColor: Colors.infoLight }]}>
                                <Ionicons name="time" size={24} color={Colors.info} />
                            </View>
                            <Text style={styles.quickLabel}>History</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('EmergencyContacts')}>
                            <View style={[styles.quickIcon, { backgroundColor: Colors.warningLight || '#FFF3CD' }]}>
                                <Ionicons name="people" size={24} color={Colors.warning || '#856404'} />
                            </View>
                            <Text style={styles.quickLabel}>Contacts</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('SOS')}>
                            <View style={[styles.quickIcon, { backgroundColor: Colors.errorLight }]}>
                                <Ionicons name="warning" size={24} color={Colors.error} />
                            </View>
                            <Text style={styles.quickLabel}>SOS</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.quickAction} onPress={() => navigation.navigate('Help')}>
                            <View style={[styles.quickIcon, { backgroundColor: Colors.successLight }]}>
                                <Ionicons name="help-circle" size={24} color={Colors.success} />
                            </View>
                            <Text style={styles.quickLabel}>Help</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>

            {/* Book Button */}
            {selectedRide && pickup && drop && (
                <View style={styles.bookContainer}>
                    <TouchableOpacity onPress={handleBookRide}>
                        <LinearGradient colors={Gradients.primary} style={styles.bookButton}>
                            <Text style={styles.bookText}>
                                Book {RIDE_TYPES[selectedRide.toUpperCase()]?.name}
                                {fares && ` • ₹${fares[selectedRide]}`}
                            </Text>
                            <Ionicons name="arrow-forward" size={20} color={Colors.white} />
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20, paddingBottom: 100 },
    banner: { borderRadius: 16, padding: 20, marginBottom: 24 },
    bannerContent: { flexDirection: 'row', alignItems: 'center' },
    bannerText: { marginLeft: 16, flex: 1 },
    bannerTitle: { color: Colors.white, fontSize: 18, fontWeight: '700' },
    bannerSubtitle: { color: Colors.white, opacity: 0.9, marginTop: 4 },
    section: { marginBottom: 24 },
    sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 16 },
    locationContainer: { flexDirection: 'row', backgroundColor: Colors.white, borderRadius: 16, padding: 16 },
    locationDots: { width: 20, alignItems: 'center', paddingTop: 18 },
    dot: { width: 10, height: 10, borderRadius: 5 },
    dotGreen: { backgroundColor: Colors.success },
    dotRed: { backgroundColor: Colors.error },
    dotLine: { width: 2, height: 40, backgroundColor: Colors.gray300, marginVertical: 4 },
    locationInputs: { flex: 1, marginLeft: 8 },
    locationInput: { marginBottom: 8 },
    suggestionsContainer: {
        backgroundColor: Colors.white,
        borderRadius: 8,
        marginTop: -4,
        marginBottom: 8,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
        zIndex: 10,
    },
    suggestionItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: Colors.gray100,
    },
    suggestionText: {
        marginLeft: 8,
        fontSize: 14,
        color: Colors.textPrimary,
    },
    routeInfoCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 2,
    },
    routeInfoHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    routeInfoTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.primary,
        marginLeft: 8,
    },
    routeInfoRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    routeInfoItem: {
        flex: 1,
        alignItems: 'center',
    },
    routeInfoDivider: {
        width: 1,
        height: 40,
        backgroundColor: Colors.gray200,
        marginHorizontal: 16,
    },
    routeInfoLabel: {
        fontSize: 12,
        color: Colors.textSecondary,
        marginBottom: 4,
    },
    routeInfoValue: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
    },
    quickActions: { flexDirection: 'row', justifyContent: 'space-around' },
    quickAction: { alignItems: 'center' },
    quickIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
    quickLabel: { fontSize: 13, color: Colors.textSecondary, fontWeight: '600' },
    bookContainer: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 20, backgroundColor: Colors.white, borderTopWidth: 1, borderTopColor: Colors.gray100 },
    bookButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 16, borderRadius: 12 },
    bookText: { color: Colors.white, fontSize: 16, fontWeight: '700', marginRight: 8 },
    pickupInputContainer: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
    currentLocationBtn: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#E3F2FD', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
});

export default UserHomeScreen;

