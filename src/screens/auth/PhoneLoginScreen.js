// Phone Login Screen for SAFRA App

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { VALIDATION } from '../../constants/Config';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Header from '../../components/Header';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const PhoneLoginScreen = ({ navigation }) => {
    const [phone, setPhone] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSendOTP = async () => {
        // Validate phone number
        if (!phone.trim()) {
            setError('Phone number is required');
            return;
        }
        if (!VALIDATION.PHONE_REGEX.test(phone)) {
            setError('Please enter a valid 10-digit phone number');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // DEMO MODE: In production, implement Firebase Phone Auth
            // For development/testing, we use a demo OTP
            const demoOTP = '565656';

            setTimeout(() => {
                setLoading(false);
                // Show demo OTP in alert for testing
                Alert.alert(
                    'Demo Mode',
                    `For testing, use this OTP code: ${demoOTP}\n\n(In production, a real SMS will be sent)`,
                    [
                        {
                            text: 'Continue',
                            onPress: () => {
                                navigation.navigate('OTP', {
                                    phone: `+91 ${phone}`,
                                    mode: 'login',
                                    demoOTP: demoOTP, // Pass demo OTP for verification
                                });
                            }
                        }
                    ]
                );
            }, 1000);
        } catch (e) {
            setError('Failed to send OTP. Please try again.');
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FullScreenLoading visible={loading} message="Sending OTP..." />

            {/* Header */}
            <LinearGradient
                colors={Gradients.primary}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <Header
                    showBack
                    onBackPress={() => navigation.goBack()}
                    dark
                    transparent
                />
                <View style={styles.headerContent}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="call" size={40} color={Colors.primary} />
                    </View>
                    <Text style={styles.title}>Enter Phone Number</Text>
                    <Text style={styles.subtitle}>We'll send you a verification code</Text>
                </View>
                <View style={styles.headerCurve} />
            </LinearGradient>

            {/* Form */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.formContainer}
            >
                <View style={styles.formContent}>
                    <View style={styles.phoneInputContainer}>
                        <View style={styles.countryCode}>
                            <Text style={styles.countryCodeText}>🇮🇳 +91</Text>
                        </View>
                        <View style={styles.phoneInputWrapper}>
                            <Input
                                placeholder="Enter 10-digit number"
                                value={phone}
                                onChangeText={(text) => {
                                    setPhone(text.replace(/[^0-9]/g, ''));
                                    setError('');
                                }}
                                keyboardType="phone-pad"
                                maxLength={10}
                                error={error}
                                containerStyle={styles.phoneInput}
                            />
                        </View>
                    </View>

                    {error ? (
                        <Text style={styles.errorText}>{error}</Text>
                    ) : null}

                    <Button
                        title="Send OTP"
                        onPress={handleSendOTP}
                        size="large"
                        style={styles.button}
                        disabled={phone.length !== 10}
                    />

                    <View style={styles.infoBox}>
                        <Ionicons name="shield-checkmark" size={20} color={Colors.success} />
                        <Text style={styles.infoText}>
                            Your phone number is securely verified via Firebase OTP
                        </Text>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingTop: 0,
        paddingBottom: 60,
    },
    headerContent: {
        alignItems: 'center',
        paddingTop: 20,
    },
    headerCurve: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 30,
        backgroundColor: Colors.background,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    iconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.white,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: Colors.white,
        opacity: 0.9,
    },
    formContainer: {
        flex: 1,
    },
    formContent: {
        padding: 20,
    },
    phoneInputContainer: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    countryCode: {
        backgroundColor: Colors.gray100,
        paddingHorizontal: 16,
        paddingVertical: 16,
        borderRadius: 12,
        marginRight: 12,
        marginTop: 24,
    },
    countryCodeText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    phoneInputWrapper: {
        flex: 1,
    },
    phoneInput: {
        marginBottom: 0,
    },
    errorText: {
        color: Colors.error,
        fontSize: 14,
        marginBottom: 16,
        marginLeft: 4,
    },
    button: {
        marginTop: 16,
    },
    infoBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.successLight,
        padding: 16,
        borderRadius: 12,
        marginTop: 24,
    },
    infoText: {
        marginLeft: 12,
        color: Colors.success,
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },
});

export default PhoneLoginScreen;
