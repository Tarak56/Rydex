// Map Markers - Custom marker components

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

export const PickupMarker = () => (
    <View style={[styles.markerContainer, { backgroundColor: Colors.success }]}>
        <Ionicons name="location" size={20} color={Colors.white} />
    </View>
);

export const DropMarker = () => (
    <View style={[styles.markerContainer, { backgroundColor: Colors.error }]}>
        <Ionicons name="location" size={20} color={Colors.white} />
    </View>
);

export const RiderMarker = () => (
    <View style={[styles.markerContainer, { backgroundColor: Colors.info }]}>
        <Ionicons name="bicycle" size={20} color={Colors.white} />
    </View>
);

export const UserMarker = () => (
    <View style={[styles.markerContainer, { backgroundColor: '#00BCD4' }]}>
        <Ionicons name="person" size={20} color={Colors.white} />
    </View>
);

const styles = StyleSheet.create({
    markerContainer: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 3,
        elevation: 5,
    },
});
