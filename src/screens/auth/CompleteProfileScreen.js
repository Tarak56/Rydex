// Complete Profile Screen - For new phone users to enter their name

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Header from '../../components/Header';
import { FullScreenLoading } from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import AuthService from '../../services/AuthService';

const CompleteProfileScreen = ({ navigation, route }) => {
    const { phone, uid } = route.params || {};
    const { loginWithPhone } = useAuth();
    const [fullName, setFullName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleComplete = async () => {
        if (!fullName.trim()) {
            setError('Please enter your name');
            return;
        }

        if (fullName.trim().length < 2) {
            setError('Name must be at least 2 characters');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // First, create the user profile in Firestore
            const result = await AuthService.signupWithPhone({
                fullName: fullName.trim(),
                phone,
                uid,
            });

            if (result.success) {
                // Then login with the new user data (demo mode)
                const loginResult = await loginWithPhone(uid, phone);
                if (!loginResult.success) {
                    setError('Profile created but login failed. Please try logging in again.');
                }
                // Navigation will happen automatically via AuthContext when isAuthenticated becomes true
            } else {
                setError(result.error || 'Failed to save profile');
            }
        } catch (e) {
            console.error('Complete Profile Error:', e);
            setError('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FullScreenLoading visible={loading} message="Setting up your profile..." />

            {/* Header */}
            <LinearGradient colors={Gradients.primary} style={styles.header}>
                <Header light transparent />
                <View style={styles.headerContent}>
                    <View style={styles.iconContainer}>
                        <Ionicons name="person-add" size={40} color={Colors.primary} />
                    </View>
                    <Text style={styles.title}>Welcome to SAFRA!</Text>
                    <Text style={styles.subtitle}>Please enter your name to continue</Text>
                </View>
                <View style={styles.headerCurve} />
            </LinearGradient>

            {/* Form */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.formContainer}
            >
                <View style={styles.formContent}>
                    <Input
                        label="Full Name"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChangeText={(text) => {
                            setFullName(text);
                            setError('');
                        }}
                        autoCapitalize="words"
                        leftIcon={<Ionicons name="person-outline" size={20} color={Colors.gray400} />}
                        error={error}
                    />

                    <View style={styles.phoneInfo}>
                        <Ionicons name="call" size={18} color={Colors.success} />
                        <Text style={styles.phoneText}>Phone: {phone}</Text>
                        <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
                    </View>

                    <Button
                        title="Continue"
                        onPress={handleComplete}
                        size="large"
                        style={styles.button}
                        disabled={!fullName.trim()}
                    />

                    <View style={styles.infoBox}>
                        <Ionicons name="shield-checkmark" size={20} color={Colors.info} />
                        <Text style={styles.infoText}>
                            Your information is securely stored and will be used to personalize your SAFRA experience.
                        </Text>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    header: { paddingBottom: 60 },
    headerContent: { alignItems: 'center', paddingTop: 20 },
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
    title: { fontSize: 24, fontWeight: '700', color: Colors.white, marginBottom: 8 },
    subtitle: { fontSize: 15, color: Colors.white, opacity: 0.9 },
    formContainer: { flex: 1 },
    formContent: { padding: 20 },
    phoneInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.successLight,
        padding: 12,
        borderRadius: 12,
        marginBottom: 24,
    },
    phoneText: {
        flex: 1,
        marginLeft: 10,
        fontSize: 15,
        color: Colors.success,
        fontWeight: '500',
    },
    button: { marginBottom: 24 },
    infoBox: {
        flexDirection: 'row',
        backgroundColor: Colors.infoLight,
        padding: 16,
        borderRadius: 12,
    },
    infoText: {
        marginLeft: 12,
        color: Colors.info,
        flex: 1,
        fontSize: 14,
        lineHeight: 20,
    },
});

export default CompleteProfileScreen;
