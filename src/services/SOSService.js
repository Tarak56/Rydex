// SOS Service for SAFRA App

import {
    doc,
    collection,
    addDoc,
    updateDoc,
    serverTimestamp,
} from 'firebase/firestore';
import * as SMS from 'expo-sms';
import * as Location from 'expo-location';
import { db } from './firebase';
import { COLLECTIONS, SOS_CONFIG, EMERGENCY_CONTACTS } from '../constants/Config';

class SOSService {
    // Trigger SOS Alert
    async triggerSOS(userData, rideData = null, videoRecordingCallback = null) {
        try {
            // Get current location
            const location = await this.getCurrentLocation();

            // Create SOS alert in Firestore
            const sosRef = await addDoc(collection(db, COLLECTIONS.SOS_ALERTS), {
                userId: userData.uid,
                userName: userData.fullName,
                userPhone: userData.phone,
                location: location,
                rideId: rideData?.id || null,
                riderId: rideData?.riderId || null,
                status: 'active',
                hasVideo: false, // Will be updated when video upload completes
                videoId: null,
                videoUrl: null,
                createdAt: serverTimestamp(),
                resolvedAt: null,
            });

            // Trigger video recording callback if provided
            if (videoRecordingCallback) {
                videoRecordingCallback(sosRef.id);
            }

            // Send SMS to emergency contacts
            await this.sendEmergencySMS(userData, location, rideData);

            return { success: true, sosId: sosRef.id };
        } catch (error) {
            console.error('SOS Trigger Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get current location
    async getCurrentLocation() {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                throw new Error('Location permission denied');
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.High,
            });

            return {
                latitude: location.coords.latitude,
                longitude: location.coords.longitude,
                accuracy: location.coords.accuracy,
                timestamp: location.timestamp,
            };
        } catch (error) {
            console.error('Get Location Error:', error);
            return null;
        }
    }

    // Send Emergency SMS
    // Note: expo-sms always opens the SMS app for security reasons
    // For truly silent SMS, you'd need a backend service (Twilio, etc.)
    async sendEmergencySMS(userData, location, rideData = null, skipSMSApp = false) {
        try {
            const isAvailable = await SMS.isAvailableAsync();
            if (!isAvailable) {
                console.log('SMS is not available on this device - Firestore alert still saved');
                return { success: true, smsSent: false, message: 'SMS not available, alert saved to database' };
            }

            const locationUrl = location
                ? `https://maps.google.com/?q=${location.latitude},${location.longitude}`
                : 'Location unavailable';

            let message = `🆘 ${SOS_CONFIG.ALERT_MESSAGE}\n\n`;
            message += `👤 Name: ${userData.fullName}\n`;
            message += `📞 Phone: ${userData.phone}\n`;
            message += `📍 Location: ${locationUrl}\n`;

            if (rideData) {
                message += `\n🚗 Ride Details:\n`;
                message += `Ride ID: ${rideData.id}\n`;
                message += `Vehicle: ${rideData.rideType}\n`;
                if (rideData.riderId) {
                    message += `Rider ID: ${rideData.riderId}\n`;
                }
            }

            message += `\n⏰ Time: ${new Date().toLocaleString()}`;
            message += `\n\nSent via SAFRA - Safety For Women`;

            // Get emergency contact numbers
            const emergencyNumbers = userData.emergencyContacts || [];
            const recipients = emergencyNumbers.map(contact => contact.phone);

            if (recipients.length > 0 && !skipSMSApp) {
                // This will open SMS app with pre-filled message
                // User just needs to tap send
                await SMS.sendSMSAsync(recipients, message);
                return { success: true, smsSent: true };
            }

            // If no contacts or skipping SMS app, alert is already saved in Firestore
            return {
                success: true,
                smsSent: false,
                message: recipients.length === 0
                    ? 'No emergency contacts configured'
                    : 'Alert saved to database'
            };
        } catch (error) {
            console.error('Send SMS Error:', error);
            // Even if SMS fails, the Firestore alert was saved
            return { success: true, smsSent: false, error: error.message };
        }
    }

    // Make emergency call
    makeEmergencyCall(type) {
        const contact = EMERGENCY_CONTACTS[type.toUpperCase()];
        if (contact) {
            // This would need Linking API
            return contact.number;
        }
        return null;
    }

    // Resolve SOS Alert
    async resolveSOS(sosId) {
        try {
            const sosRef = doc(db, COLLECTIONS.SOS_ALERTS, sosId);
            await updateDoc(sosRef, {
                status: 'resolved',
                resolvedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Resolve SOS Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get emergency contacts list
    getEmergencyContacts() {
        return Object.values(EMERGENCY_CONTACTS);
    }
}

export default new SOSService();
