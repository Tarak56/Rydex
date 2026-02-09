// OTP Verification Screen for SAFRA App

import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import Button from '../../components/Button';
import Header from '../../components/Header';
import { FullScreenLoading } from '../../components/LoadingSpinner';
import AuthService from '../../services/AuthService';
import { useAuth } from '../../context/AuthContext';

const OTPScreen = ({ navigation, route }) => {
    const { phone, mode, verificationId } = route.params || {};
    const { loginWithPhone } = useAuth();
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(30);
    const [error, setError] = useState('');
    const inputRefs = useRef([]);

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => setTimer(t => t - 1), 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    // Auto-focus first input on mount
    useEffect(() => {
        setTimeout(() => {
            inputRefs.current[0]?.focus();
        }, 100);
    }, []);

    const handleChange = (value, index) => {
        // Only allow numbers
        const numericValue = value.replace(/[^0-9]/g, '');

        const newOtp = [...otp];
        newOtp[index] = numericValue;
        setOtp(newOtp);
        setError('');

        // Auto-focus next input
        if (numericValue && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }

        // Auto-submit when all digits entered
        if (index === 5 && numericValue) {
            const fullOtp = [...newOtp.slice(0, 5), numericValue].join('');
            if (fullOtp.length === 6) {
                handleVerify(fullOtp);
            }
        }
    };

    const handleKeyPress = (e, index) => {
        if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus();
            const newOtp = [...otp];
            newOtp[index - 1] = '';
            setOtp(newOtp);
        }
    };

    const handleVerify = async (otpValue) => {
        const code = otpValue || otp.join('');
        if (code.length < 6) {
            setError('Please enter complete 6-digit OTP');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // For demo purposes, we'll simulate OTP verification
            // In production, you would use Firebase Phone Auth with verificationId

            // Simulate a short delay for verification
            await new Promise(resolve => setTimeout(resolve, 1000));

            // Demo: Accept any 6-digit OTP for testing (remove in production)
            // In production, uncomment the Firebase verification below:
            /*
            const { PhoneAuthProvider, signInWithCredential } = await import('firebase/auth');
            const { auth } = await import('../../services/firebase');
            const credential = PhoneAuthProvider.credential(verificationId, code);
            const userCredential = await signInWithCredential(auth, credential);
            const uid = userCredential.user.uid;
            */

            // Check if user exists in database
            const userCheck = await AuthService.checkUserByPhone(phone);

            if (userCheck.exists) {
                // Existing user - login with their existing uid
                const existingUid = userCheck.userData.uid;
                Alert.alert('Welcome Back!', `Hello ${userCheck.userData.fullName}!`, [
                    {
                        text: 'Continue',
                        onPress: async () => {
                            // Use loginWithPhone for demo mode
                            await loginWithPhone(existingUid, phone);
                            // Navigation will be handled by AuthContext
                        }
                    }
                ]);
            } else {
                // New user - generate a new UID and navigate to complete profile screen
                const newUid = 'demo_' + phone.replace(/\D/g, '') + '_' + Date.now();
                navigation.replace('CompleteProfile', {
                    phone,
                    uid: newUid,
                });
            }
        } catch (e) {
            console.error('OTP Verification Error:', e);
            setError('Invalid OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResend = () => {
        if (timer > 0) return;
        setTimer(30);
        setOtp(['', '', '', '', '', '']);
        setError('');
        inputRefs.current[0]?.focus();
        // TODO: Resend OTP via Firebase
        Alert.alert('OTP Sent', 'A new verification code has been sent to your phone.');
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FullScreenLoading visible={loading} message="Verifying OTP..." />

            {/* Header */}
            <LinearGradient colors={Gradients.primary} style={styles.header}>
                <Header showBack onBackPress={() => navigation.goBack()} dark transparent />
                <View style={styles.headerContent}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="mail-open" size={40} color={Colors.primary} />
                    </View>
                    <Text style={styles.title}>Enter Verification Code</Text>
                    <Text style={styles.subtitle}>
                        We've sent a 6-digit code to
                    </Text>
                    <Text style={styles.phoneNumber}>{phone || '+91 XXXXXXXXXX'}</Text>
                </View>
                <View style={styles.headerCurve} />
            </LinearGradient>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.content}
            >
                {/* OTP Input */}
                <View style={styles.otpContainer}>
                    {[0, 1, 2, 3, 4, 5].map(index => (
                        <TextInput
                            key={index}
                            ref={el => inputRefs.current[index] = el}
                            style={[
                                styles.otpInput,
                                otp[index] && styles.otpInputFilled,
                                error && styles.otpInputError
                            ]}
                            value={otp[index]}
                            onChangeText={v => handleChange(v, index)}
                            onKeyPress={e => handleKeyPress(e, index)}
                            keyboardType="number-pad"
                            maxLength={1}
                            selectTextOnFocus
                            caretHidden
                        />
                    ))}
                </View>

                {error ? (
                    <View style={styles.errorContainer}>
                        <Ionicons name="alert-circle" size={16} color={Colors.error} />
                        <Text style={styles.errorText}>{error}</Text>
                    </View>
                ) : null}

                <Button
                    title="Verify & Continue"
                    onPress={() => handleVerify()}
                    size="large"
                    style={styles.btn}
                    disabled={otp.join('').length < 6}
                />

                {/* Resend Section */}
                <View style={styles.resendContainer}>
                    {timer > 0 ? (
                        <View style={styles.timerRow}>
                            <Ionicons name="time-outline" size={18} color={Colors.textSecondary} />
                            <Text style={styles.timerText}>Resend code in {timer}s</Text>
                        </View>
                    ) : (
                        <TouchableOpacity style={styles.resendBtn} onPress={handleResend}>
                            <Ionicons name="refresh" size={18} color={Colors.primary} />
                            <Text style={styles.resendText}>Resend Code</Text>
                        </TouchableOpacity>
                    )}
                </View>

                {/* Info */}
                <View style={styles.infoBox}>
                    <Ionicons name="information-circle" size={20} color={Colors.info} />
                    <Text style={styles.infoText}>
                        Didn't receive the code? Check your spam folder or try resending.
                    </Text>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { paddingBottom: 50 },
    headerContent: { alignItems: 'center', paddingTop: 16 },
    headerCurve: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 30,
        backgroundColor: Colors.background, borderTopLeftRadius: 30, borderTopRightRadius: 30,
    },
    iconContainer: {
        width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.white,
        alignItems: 'center', justifyContent: 'center', marginBottom: 16,
        shadowColor: Colors.black, shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2, shadowRadius: 8, elevation: 4,
    },
    title: { fontSize: 22, fontWeight: '700', color: Colors.white, marginBottom: 8 },
    subtitle: { fontSize: 14, color: Colors.white, opacity: 0.9 },
    phoneNumber: { fontSize: 16, fontWeight: '700', color: Colors.white, marginTop: 4 },
    content: { flex: 1, padding: 24 },
    otpContainer: { flexDirection: 'row', justifyContent: 'center', gap: 10, marginBottom: 24 },
    otpInput: {
        width: 48, height: 56, borderWidth: 2, borderColor: Colors.gray300, borderRadius: 12,
        fontSize: 24, fontWeight: '700', textAlign: 'center', backgroundColor: Colors.white,
        color: Colors.textPrimary,
    },
    otpInputFilled: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight + '20' },
    otpInputError: { borderColor: Colors.error },
    errorContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    errorText: { color: Colors.error, marginLeft: 6, fontSize: 14 },
    btn: { marginBottom: 24 },
    resendContainer: { alignItems: 'center', marginBottom: 24 },
    timerRow: { flexDirection: 'row', alignItems: 'center' },
    timerText: { marginLeft: 8, color: Colors.textSecondary, fontSize: 14 },
    resendBtn: { flexDirection: 'row', alignItems: 'center', padding: 12 },
    resendText: { marginLeft: 8, color: Colors.primary, fontWeight: '600', fontSize: 15 },
    infoBox: {
        flexDirection: 'row', backgroundColor: Colors.infoLight, padding: 16, borderRadius: 12,
    },
    infoText: { marginLeft: 12, color: Colors.info, flex: 1, lineHeight: 20, fontSize: 13 },
});

export default OTPScreen;
