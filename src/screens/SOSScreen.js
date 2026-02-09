// SOS Screen for SAFRA App

import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../constants/Colors';
import { EMERGENCY_CONTACTS } from '../constants/Config';
import { useAuth } from '../context/AuthContext';
import SOSService from '../services/SOSService';
import VideoRecorder from '../components/VideoRecorder';
import Header from '../components/Header';
import SOSButton from '../components/SOSButton';
import { EmergencyContactCard } from '../components/Card';
import { PulseLoading } from '../components/LoadingSpinner';

const SOSScreen = ({ navigation, route }) => {
    const { userData } = useAuth();
    const { rideData } = route.params || {};
    const [loading, setLoading] = useState(false);
    const [sosTriggered, setSosTriggered] = useState(false);
    const [isRecording, setIsRecording] = useState(false);
    const [currentSosId, setCurrentSosId] = useState(null);

    const emergencyContacts = Object.values(EMERGENCY_CONTACTS);

    const handleSOSTrigger = async () => {
        setLoading(true);
        try {
            const result = await SOSService.triggerSOS(userData, rideData, (sosId) => {
                // Callback to start video recording
                setCurrentSosId(sosId);
                setIsRecording(true);
            });

            if (result.success) {
                setSosTriggered(true);

                // Show success message
                Alert.alert(
                    '🆘 SOS Alert Activated!',
                    'Your emergency alert has been saved and sent to:\n\n' +
                    '✓ SAFRA Admin Dashboard (for monitoring)\n' +
                    '✓ Your emergency contacts (via SMS)\n' +
                    '✓ Safety video recording started\n\n' +
                    'Your current location and details have been shared.',
                    [
                        {
                            text: 'OK',
                            style: 'default'
                        }
                    ]
                );
            } else {
                Alert.alert(
                    'Alert Sent',
                    'SOS alert saved. If SMS didn\'t open, please call emergency services directly.',
                    [{ text: 'OK' }]
                );
            }
        } catch (e) {
            console.error('SOS Error:', e);
            Alert.alert(
                'Error',
                'Failed to send SOS alert. Please try calling emergency services directly.',
                [
                    { text: 'Call 112', onPress: () => Linking.openURL('tel:112') },
                    { text: 'OK', style: 'cancel' }
                ]
            );
        } finally {
            setLoading(false);
        }
    };

    const handleRecordingComplete = (result) => {
        setIsRecording(false);
        if (result.success) {
            console.log('Safety video uploaded successfully:', result.videoUrl);
        } else {
            console.error('Video recording failed:', result.error);
            // Don't show error to user - SOS is already sent
        }
    };

    const handleCall = (number) => {
        Linking.openURL(`tel:${number}`);
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <PulseLoading visible={loading} message="Sending SOS Alert..." color={Colors.sos} />

            {/* Video Recorder Component */}
            {isRecording && (
                <VideoRecorder
                    isRecording={isRecording}
                    sosId={currentSosId}
                    userData={userData}
                    onRecordingComplete={handleRecordingComplete}
                />
            )}

            <LinearGradient colors={Gradients.sos} style={styles.header}>
                <Header showBack onBackPress={() => navigation.goBack()} dark transparent />
                <View style={styles.sosContainer}>
                    <SOSButton size="large" onSOSTrigger={handleSOSTrigger} />
                </View>
            </LinearGradient>

            <ScrollView contentContainerStyle={styles.scroll}>
                {sosTriggered && (
                    <View style={styles.alertBanner}>
                        <Ionicons name="checkmark-circle" size={24} color={Colors.success} />
                        <Text style={styles.alertText}>SOS alert has been sent to your emergency contacts</Text>
                    </View>
                )}

                <Text style={styles.sectionTitle}>Emergency Services</Text>
                <View style={styles.contactsGrid}>
                    {emergencyContacts.map((contact) => (
                        <TouchableOpacity
                            key={contact.number}
                            style={styles.contactItem}
                            onPress={() => handleCall(contact.number)}
                        >
                            <EmergencyContactCard
                                name={contact.name}
                                number={contact.number}
                                icon={contact.icon}
                                color={contact.color}
                            />
                        </TouchableOpacity>
                    ))}
                </View>

                {userData?.emergencyContacts?.length > 0 && (
                    <>
                        <Text style={styles.sectionTitle}>Your Emergency Contacts</Text>
                        {userData.emergencyContacts.map((contact, index) => (
                            <TouchableOpacity
                                key={index}
                                style={styles.personalContact}
                                onPress={() => handleCall(contact.phone)}
                            >
                                <View style={styles.contactInfo}>
                                    <Ionicons name="person" size={24} color={Colors.primary} />
                                    <View style={styles.contactDetails}>
                                        <Text style={styles.contactName}>{contact.name}</Text>
                                        <Text style={styles.contactRelation}>{contact.relation || 'Emergency Contact'}</Text>
                                    </View>
                                </View>
                                <TouchableOpacity style={styles.callBtn} onPress={() => handleCall(contact.phone)}>
                                    <Ionicons name="call" size={20} color={Colors.white} />
                                </TouchableOpacity>
                            </TouchableOpacity>
                        ))}
                    </>
                )}

                <View style={styles.infoBox}>
                    <Ionicons name="information-circle" size={20} color={Colors.info} />
                    <Text style={styles.infoText}>
                        Pressing the SOS button for 5 seconds will automatically send your live location and ride details to your emergency contacts and local authorities.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { paddingBottom: 40 },
    sosContainer: { alignItems: 'center', paddingTop: 20, paddingBottom: 40 },
    scroll: { padding: 20, paddingTop: 0, marginTop: -20, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: Colors.background },
    alertBanner: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.successLight, padding: 16, borderRadius: 12, marginBottom: 20 },
    alertText: { marginLeft: 12, color: Colors.success, fontWeight: '600', flex: 1 },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, marginTop: 8 },
    contactsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
    contactItem: { width: '48%' },
    personalContact: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.white, padding: 16, borderRadius: 12, marginBottom: 12 },
    contactInfo: { flexDirection: 'row', alignItems: 'center', flex: 1 },
    contactDetails: { marginLeft: 12 },
    contactName: { fontSize: 16, fontWeight: '600' },
    contactRelation: { color: Colors.textSecondary, marginTop: 2 },
    callBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.success, alignItems: 'center', justifyContent: 'center' },
    infoBox: { flexDirection: 'row', backgroundColor: Colors.infoLight, padding: 16, borderRadius: 12, marginTop: 20 },
    infoText: { marginLeft: 12, color: Colors.info, flex: 1, lineHeight: 20 },
});

export default SOSScreen;
