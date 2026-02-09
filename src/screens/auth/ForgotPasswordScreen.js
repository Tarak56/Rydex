// Forgot Password Screen for SAFRA App

import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { VALIDATION } from '../../constants/Config';
import AuthService from '../../services/AuthService';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Header from '../../components/Header';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const ForgotPasswordScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleReset = async () => {
        if (!email.trim()) {
            setError('Email is required');
            return;
        }
        if (!VALIDATION.EMAIL_REGEX.test(email)) {
            setError('Please enter a valid email');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const result = await AuthService.forgotPassword(email.trim());
            if (result.success) {
                setSuccess(true);
            } else {
                setError(result.error || 'Failed to send reset email');
            }
        } catch (e) {
            setError('An error occurred. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <View style={styles.container}>
                <StatusBar style="light" />
                <LinearGradient colors={Gradients.success} style={styles.successHeader}>
                    <View style={styles.successContent}>
                        <View style={styles.successIconContainer}>
                            <Ionicons name="checkmark-circle" size={80} color={Colors.white} />
                        </View>
                        <Text style={styles.successTitle}>Email Sent!</Text>
                        <Text style={styles.successText}>
                            We've sent a password reset link to
                        </Text>
                        <Text style={styles.successEmail}>{email}</Text>
                    </View>
                </LinearGradient>
                <View style={styles.successBody}>
                    <View style={styles.instructionBox}>
                        <View style={styles.instructionRow}>
                            <View style={styles.stepNumber}><Text style={styles.stepText}>1</Text></View>
                            <Text style={styles.instructionText}>Check your email inbox</Text>
                        </View>
                        <View style={styles.instructionRow}>
                            <View style={styles.stepNumber}><Text style={styles.stepText}>2</Text></View>
                            <Text style={styles.instructionText}>Click the reset password link</Text>
                        </View>
                        <View style={styles.instructionRow}>
                            <View style={styles.stepNumber}><Text style={styles.stepText}>3</Text></View>
                            <Text style={styles.instructionText}>Create a new strong password</Text>
                        </View>
                    </View>
                    <Button title="Back to Login" onPress={() => navigation.navigate('Login')} size="large" />
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FullScreenLoading visible={loading} message="Sending reset link..." />

            {/* Header */}
            <LinearGradient colors={Gradients.primary} style={styles.header}>
                <Header title="Forgot Password" showBack onBackPress={() => navigation.goBack()} light transparent />
                <View style={styles.headerContent}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="key" size={40} color={Colors.primary} />
                    </View>
                    <Text style={styles.title}>Reset Password</Text>
                    <Text style={styles.subtitle}>
                        Enter your email to receive a reset link
                    </Text>
                </View>
                <View style={styles.headerCurve} />
            </LinearGradient>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
                <Input
                    label="Email Address"
                    value={email}
                    onChangeText={(v) => { setEmail(v); setError(''); }}
                    placeholder="Enter your registered email"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    error={error}
                    iconName="mail-outline"
                />

                <Button title="Send Reset Link" onPress={handleReset} size="large" style={styles.btn} />

                <View style={styles.infoBox}>
                    <Ionicons name="shield-checkmark" size={20} color={Colors.info} />
                    <Text style={styles.infoText}>
                        We'll send a secure link to reset your password. The link expires in 1 hour.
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
    title: { fontSize: 24, fontWeight: '700', color: Colors.white, marginBottom: 8 },
    subtitle: { fontSize: 14, color: Colors.white, opacity: 0.9, textAlign: 'center', paddingHorizontal: 40 },
    content: { flex: 1, padding: 24 },
    btn: { marginTop: 8, marginBottom: 24 },
    infoBox: {
        flexDirection: 'row', backgroundColor: Colors.infoLight, padding: 16, borderRadius: 12,
    },
    infoText: { marginLeft: 12, color: Colors.info, flex: 1, lineHeight: 20 },
    // Success state
    successHeader: { paddingTop: 80, paddingBottom: 40, alignItems: 'center' },
    successContent: { alignItems: 'center' },
    successIconContainer: { marginBottom: 16 },
    successTitle: { fontSize: 28, fontWeight: '800', color: Colors.white, marginBottom: 8 },
    successText: { fontSize: 15, color: Colors.white, opacity: 0.9 },
    successEmail: { fontSize: 16, fontWeight: '700', color: Colors.white, marginTop: 4 },
    successBody: { flex: 1, padding: 24 },
    instructionBox: { backgroundColor: Colors.white, borderRadius: 16, padding: 20, marginBottom: 24 },
    instructionRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
    stepNumber: {
        width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary,
        alignItems: 'center', justifyContent: 'center', marginRight: 12,
    },
    stepText: { color: Colors.white, fontWeight: '700' },
    instructionText: { fontSize: 15, color: Colors.textPrimary, flex: 1 },
});

export default ForgotPasswordScreen;
