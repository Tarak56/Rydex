// Location Permission Modal for SAFRA App
// Shows a friendly popup when location permission is denied

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Linking,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Gradients } from '../constants/Colors';

const LocationPermissionModal = ({
    visible,
    onClose,
    type = 'permission', // 'permission' or 'settings'
    title,
    message,
}) => {
    const isSettings = type === 'settings';

    const defaultTitle = isSettings
        ? 'Enable Location Services'
        : 'Location Permission Required';

    const defaultMessage = isSettings
        ? 'Please enable GPS/Location Services in your device settings to use this feature.'
        : 'This feature requires location access to work properly. Please enable location permission in your settings.';

    const handleOpenSettings = () => {
        if (Platform.OS === 'ios') {
            Linking.openURL('app-settings:');
        } else {
            Linking.openSettings();
        }
        onClose();
    };

    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={styles.container}>
                    {/* Icon */}
                    <View style={styles.iconContainer}>
                        <LinearGradient
                            colors={['#FF9800', '#F57C00']}
                            style={styles.iconCircle}
                        >
                            <Ionicons name="location-outline" size={40} color={Colors.white} />
                        </LinearGradient>
                    </View>

                    {/* Title */}
                    <Text style={styles.title}>{title || defaultTitle}</Text>

                    {/* Message */}
                    <Text style={styles.message}>{message || defaultMessage}</Text>

                    {/* Instructions */}
                    <View style={styles.instructionBox}>
                        <View style={styles.instructionRow}>
                            <Ionicons name="settings-outline" size={20} color={Colors.primary} />
                            <Text style={styles.instructionText}>
                                Go to Settings → Location → Enable
                            </Text>
                        </View>
                    </View>

                    {/* Buttons */}
                    <View style={styles.buttonContainer}>
                        <TouchableOpacity
                            style={styles.settingsButton}
                            onPress={handleOpenSettings}
                        >
                            <LinearGradient
                                colors={Gradients.primary}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.buttonGradient}
                            >
                                <Ionicons name="settings" size={20} color={Colors.white} />
                                <Text style={styles.settingsButtonText}>Open Settings</Text>
                            </LinearGradient>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelButton}
                            onPress={onClose}
                        >
                            <Text style={styles.cancelButtonText}>Maybe Later</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    container: {
        backgroundColor: Colors.white,
        borderRadius: 24,
        padding: 24,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    iconContainer: {
        marginBottom: 20,
    },
    iconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#FF9800',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 12,
        textAlign: 'center',
    },
    message: {
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 20,
        paddingHorizontal: 10,
    },
    instructionBox: {
        backgroundColor: Colors.gray100,
        borderRadius: 12,
        padding: 16,
        width: '100%',
        marginBottom: 24,
    },
    instructionRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    instructionText: {
        fontSize: 14,
        color: Colors.textPrimary,
        marginLeft: 12,
        flex: 1,
    },
    buttonContainer: {
        width: '100%',
        gap: 12,
    },
    settingsButton: {
        borderRadius: 12,
        overflow: 'hidden',
    },
    buttonGradient: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 14,
        gap: 8,
    },
    settingsButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
    cancelButton: {
        paddingVertical: 12,
        alignItems: 'center',
    },
    cancelButtonText: {
        color: Colors.textSecondary,
        fontSize: 15,
        fontWeight: '600',
    },
});

export default LocationPermissionModal;
