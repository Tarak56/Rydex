// MapView Component - Displays routes on OpenStreetMap

import React, { useEffect, useRef } from 'react';
import { StyleSheet, ActivityIndicator, View } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { Colors } from '../constants/Colors';

const CustomMapView = ({
    style,
    markers = [],
    polylineCoordinates = [],
    showsUserLocation = false,
    followsUserLocation = false,
    initialRegion = null
}) => {
    const mapRef = useRef(null);

    // Auto-fit markers when they change
    useEffect(() => {
        if (mapRef.current && markers.length > 0) {
            setTimeout(() => {
                mapRef.current.fitToCoordinates(
                    markers.map(m => m.coordinate),
                    {
                        edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                        animated: true,
                    }
                );
            }, 500);
        }
    }, [markers]);

    return (
        <View style={[styles.container, style]}>
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_DEFAULT}
                showsUserLocation={showsUserLocation}
                followsUserLocation={followsUserLocation}
                initialRegion={initialRegion || {
                    latitude: 17.385044,
                    longitude: 78.486671,
                    latitudeDelta: 0.1,
                    longitudeDelta: 0.1,
                }}
            >
                {/* Render markers */}
                {markers.map((marker) => (
                    <Marker
                        key={marker.id}
                        coordinate={marker.coordinate}
                        title={marker.title}
                        description={marker.description}
                        pinColor={marker.color || Colors.primary}
                    >
                        {marker.customView}
                    </Marker>
                ))}

                {/* Render polyline */}
                {polylineCoordinates.length > 0 && (
                    <Polyline
                        coordinates={polylineCoordinates}
                        strokeColor={Colors.primary}
                        strokeWidth={3}
                    />
                )}
            </MapView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: Colors.gray100,
    },
    map: {
        width: '100%',
        height: '100%',
    },
});

export default CustomMapView;
