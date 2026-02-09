// Ride Service for SAFRA App

import {
    doc,
    collection,
    addDoc,
    setDoc,
    getDoc,
    getDocs,
    updateDoc,
    query,
    where,
    orderBy,
    onSnapshot,
    serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS, RIDE_STATUS, RIDE_TYPES } from '../constants/Config';

class RideService {
    // Calculate fare based on distance
    calculateFare(rideType, distanceKm) {
        const type = RIDE_TYPES[rideType.toUpperCase()] || RIDE_TYPES.AUTO;
        const fare = type.basePrice + (type.pricePerKm * distanceKm);
        return Math.round(fare);
    }

    // Create a new ride
    async createRide(rideData) {
        try {
            const {
                userId,
                pickupLocation,
                dropLocation,
                rideType,
                estimatedDistance,
                estimatedFare,
            } = rideData;

            const rideRef = await addDoc(collection(db, COLLECTIONS.RIDES), {
                userId,
                riderId: null,
                pickupLocation,
                dropLocation,
                rideType,
                estimatedDistance,
                estimatedFare,
                actualFare: null,
                status: RIDE_STATUS.PENDING,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                acceptedAt: null,
                startedAt: null,
                completedAt: null,
                cancelledAt: null,
                cancelReason: null,
                sosTriggered: false,
            });

            return { success: true, rideId: rideRef.id };
        } catch (error) {
            console.error('Create Ride Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Accept ride (Rider)
    async acceptRide(rideId, riderId) {
        try {
            const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
            await updateDoc(rideRef, {
                riderId,
                status: RIDE_STATUS.ACCEPTED,
                acceptedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Accept Ride Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Start ride
    async startRide(rideId) {
        try {
            const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
            await updateDoc(rideRef, {
                status: RIDE_STATUS.IN_PROGRESS,
                startedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Start Ride Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Complete ride
    async completeRide(rideId, actualFare) {
        try {
            const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
            await updateDoc(rideRef, {
                status: RIDE_STATUS.COMPLETED,
                actualFare,
                completedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Complete Ride Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Cancel ride
    async cancelRide(rideId, reason) {
        try {
            const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
            await updateDoc(rideRef, {
                status: RIDE_STATUS.CANCELLED,
                cancelReason: reason,
                cancelledAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Cancel Ride Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get ride by ID
    async getRide(rideId) {
        try {
            const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
            const rideSnap = await getDoc(rideRef);
            return rideSnap.exists() ? { id: rideSnap.id, ...rideSnap.data() } : null;
        } catch (error) {
            console.error('Get Ride Error:', error);
            return null;
        }
    }

    // Get user's ride history
    async getUserRideHistory(userId) {
        try {
            const q = query(
                collection(db, COLLECTIONS.RIDES),
                where('userId', '==', userId),
                orderBy('createdAt', 'desc')
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error('Get User Ride History Error:', error);
            return [];
        }
    }

    // Get rider's ride history
    async getRiderRideHistory(riderId) {
        try {
            const q = query(
                collection(db, COLLECTIONS.RIDES),
                where('riderId', '==', riderId),
                orderBy('createdAt', 'desc')
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error('Get Rider Ride History Error:', error);
            return [];
        }
    }

    // Get pending rides (for riders)
    async getPendingRides(rideType) {
        try {
            const q = query(
                collection(db, COLLECTIONS.RIDES),
                where('status', '==', RIDE_STATUS.PENDING),
                where('rideType', '==', rideType),
                orderBy('createdAt', 'desc')
            );
            const snapshot = await getDocs(q);
            return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        } catch (error) {
            console.error('Get Pending Rides Error:', error);
            return [];
        }
    }

    // Subscribe to ride updates
    subscribeToRide(rideId, callback) {
        const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
        return onSnapshot(rideRef, (doc) => {
            if (doc.exists()) {
                callback({ id: doc.id, ...doc.data() });
            }
        });
    }

    // Subscribe to pending rides (for riders)
    subscribeToPendingRides(rideType, callback) {
        const q = query(
            collection(db, COLLECTIONS.RIDES),
            where('status', '==', RIDE_STATUS.PENDING),
            where('rideType', '==', rideType)
        );
        return onSnapshot(q, (snapshot) => {
            const rides = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(rides);
        });
    }

    // Update rider location during ride
    async updateRiderLocation(rideId, location) {
        try {
            const rideRef = doc(db, COLLECTIONS.RIDES, rideId);
            await updateDoc(rideRef, {
                riderLocation: location,
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Update Rider Location Error:', error);
            return { success: false, error: error.message };
        }
    }
}

export default new RideService();
