// Location Service for SAFRA App

import * as Location from 'expo-location';

class LocationService {
    // Request location permissions
    async requestPermissions() {
        try {
            const { status: foregroundStatus } = await Location.requestForegroundPermissionsAsync();

            if (foregroundStatus !== 'granted') {
                return { success: false, error: 'Foreground location permission denied' };
            }

            // Request background permission for ride tracking
            const { status: backgroundStatus } = await Location.requestBackgroundPermissionsAsync();

            return {
                success: true,
                foreground: foregroundStatus === 'granted',
                background: backgroundStatus === 'granted',
            };
        } catch (error) {
            console.error('Request Permissions Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get current location
    async getCurrentLocation() {
        try {
            // Check if location services are enabled
            const enabled = await Location.hasServicesEnabledAsync();
            if (!enabled) {
                return {
                    success: false,
                    error: 'Please enable GPS/Location Services in your device settings',
                    needsSettings: true
                };
            }

            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                return {
                    success: false,
                    error: 'Location permission denied. Please enable in settings.',
                    needsPermission: true
                };
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
                timeInterval: 10000,
            });

            return {
                success: true,
                location: {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                    accuracy: location.coords.accuracy,
                },
            };
        } catch (error) {
            console.error('Get Current Location Error:', error);

            // Handle specific errors
            if (error.message?.includes('unsatisfied device settings')) {
                return {
                    success: false,
                    error: 'Please enable GPS/Location in your device settings',
                    needsSettings: true
                };
            }

            return { success: false, error: error.message };
        }
    }

    // Watch location updates
    async watchLocation(callback) {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                throw new Error('Location permission denied');
            }

            const subscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.High,
                    timeInterval: 5000,
                    distanceInterval: 10,
                },
                (location) => {
                    callback({
                        latitude: location.coords.latitude,
                        longitude: location.coords.longitude,
                        accuracy: location.coords.accuracy,
                    });
                }
            );

            return { success: true, subscription };
        } catch (error) {
            console.error('Watch Location Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Stop watching location
    stopWatching(subscription) {
        if (subscription) {
            subscription.remove();
        }
    }

    // Get address from coordinates (reverse geocoding)
    async getAddressFromCoordinates(latitude, longitude) {
        try {
            const [address] = await Location.reverseGeocodeAsync({
                latitude,
                longitude,
            });

            if (address) {
                const formattedAddress = [
                    address.name,
                    address.street,
                    address.city,
                    address.region,
                    address.postalCode,
                ]
                    .filter(Boolean)
                    .join(', ');

                return { success: true, address: formattedAddress, details: address };
            }

            return { success: false, error: 'Address not found' };
        } catch (error) {
            console.error('Reverse Geocode Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get coordinates from address (geocoding)
    async getCoordinatesFromAddress(address) {
        try {
            const results = await Location.geocodeAsync(address);

            if (results.length > 0) {
                return {
                    success: true,
                    location: {
                        latitude: results[0].latitude,
                        longitude: results[0].longitude,
                    },
                };
            }

            return { success: false, error: 'Coordinates not found' };
        } catch (error) {
            console.error('Geocode Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Calculate distance between two points (in km)
    calculateDistance(point1, point2) {
        const R = 6371; // Earth's radius in km
        const dLat = this.toRad(point2.latitude - point1.latitude);
        const dLon = this.toRad(point2.longitude - point1.longitude);

        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(this.toRad(point1.latitude)) *
            Math.cos(this.toRad(point2.latitude)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        return Math.round(distance * 100) / 100; // Round to 2 decimal places
    }

    toRad(value) {
        return (value * Math.PI) / 180;
    }


    // Predefined coordinates for locations
    knownCoordinates = {
        'hyderabad': { latitude: 17.385044, longitude: 78.486671 },
        'vijayawada': { latitude: 16.5062, longitude: 80.6480 },
        'madhapur': { latitude: 17.4485, longitude: 78.3908 },
        'koti': { latitude: 17.3753, longitude: 78.4804 },
        'huzurabad': { latitude: 18.1926, longitude: 79.4738 },
    };

    // Get coordinates for a location name
    async getCoordinatesForLocation(locationName) {
        if (!locationName) return null;

        const normalized = locationName.toLowerCase().trim();

        // 1. Check known coordinates first for faster response on common locations
        if (this.knownCoordinates[normalized]) {
            return this.knownCoordinates[normalized];
        }

        // 2. Try real geocoding with context for accuracy
        try {
            // Priority 1: Search with " India" added to narrow down results
            let result = await this.getCoordinatesFromAddress(`${locationName}, India`);
            if (result.success) return result.location;

            // Priority 2: Search with ", Telangana, India" (common region for this app)
            result = await this.getCoordinatesFromAddress(`${locationName}, Telangana, India`);
            if (result.success) return result.location;

            // Priority 3: Search exactly as typed
            result = await this.getCoordinatesFromAddress(locationName);
            if (result.success) return result.location;
        } catch (error) {
            console.error('Geocoding error for:', locationName, error);
        }

        // 3. Fallback to Hyderabad center if nothing else works
        return { latitude: 17.385044, longitude: 78.486671 };
    }
}

export default new LocationService();
