// Rider Signup Screen for SAFRA App

import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import { VALIDATION, VEHICLE_TYPES } from '../../constants/Config';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Header from '../../components/Header';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const RiderSignupScreen = ({ navigation }) => {
    const { signupRider } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        fullName: '', email: '', phone: '', password: '', confirmPassword: '',
        aadhaar: '', drivingLicense: '', vehicleType: 'bike', vehicleNumber: '',
    });

    const updateFormData = (key, value) => {
        setFormData({ ...formData, [key]: value });
        if (errors[key]) setErrors({ ...errors, [key]: null });
    };

    const validateStep = () => {
        const newErrors = {};
        if (step === 1) {
            if (!formData.fullName.trim()) newErrors.fullName = 'Name required';
            if (!formData.email.trim()) newErrors.email = 'Email required';
            else if (!VALIDATION.EMAIL_REGEX.test(formData.email)) newErrors.email = 'Invalid email';
            if (!formData.phone) newErrors.phone = 'Phone required';
            else if (!VALIDATION.PHONE_REGEX.test(formData.phone)) newErrors.phone = 'Invalid phone';
            if (!formData.password) newErrors.password = 'Password required';
            else if (formData.password.length < 6) newErrors.password = 'Min 6 characters';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        } else if (step === 2) {
            if (!formData.aadhaar) newErrors.aadhaar = 'Aadhaar required';
            else if (!VALIDATION.AADHAAR_REGEX.test(formData.aadhaar)) newErrors.aadhaar = 'Invalid Aadhaar';
            if (!formData.drivingLicense) newErrors.drivingLicense = 'License required';
        } else if (step === 3) {
            if (!formData.vehicleType) newErrors.vehicleType = 'Select vehicle type';
            if (!formData.vehicleNumber) newErrors.vehicleNumber = 'Vehicle number required';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => { if (validateStep()) setStep(step + 1); };

    const handleSignup = async () => {
        if (!validateStep()) return;
        setLoading(true);
        try {
            const result = await signupRider(formData);
            if (!result.success) setErrors({ general: result.error || 'Signup failed' });
        } catch (e) {
            setErrors({ general: 'An error occurred' });
        } finally {
            setLoading(false);
        }
    };

    const vehicleOptions = [
        { id: 'bike', label: 'Bike', icon: 'bicycle' },
        { id: 'auto', label: 'Auto', icon: 'car' },
        { id: 'car', label: 'Car', icon: 'car-sport' },
    ];

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <FullScreenLoading visible={loading} message="Creating rider account..." />
            <Header title="Become a Rider" showBack onBackPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()} />

            <View style={styles.progress}>
                {[1, 2, 3].map((s) => (
                    <View key={s} style={[styles.dot, step >= s && styles.dotActive]}>
                        <Text style={[styles.dotText, step >= s && styles.dotTextActive]}>{s}</Text>
                    </View>
                ))}
            </View>

            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
                <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
                    {errors.general && (
                        <View style={styles.errorBox}><Text style={styles.errorText}>{errors.general}</Text></View>
                    )}

                    {step === 1 && (
                        <>
                            <Text style={styles.stepTitle}>Personal Details</Text>
                            <Input label="Full Name" value={formData.fullName} onChangeText={v => updateFormData('fullName', v)} error={errors.fullName} />
                            <Input label="Email" value={formData.email} onChangeText={v => updateFormData('email', v)} keyboardType="email-address" error={errors.email} />
                            <Input label="Phone" value={formData.phone} onChangeText={v => updateFormData('phone', v)} keyboardType="phone-pad" maxLength={10} error={errors.phone} />
                            <Input label="Password" value={formData.password} onChangeText={v => updateFormData('password', v)} secureTextEntry error={errors.password} />
                            <Input label="Confirm Password" value={formData.confirmPassword} onChangeText={v => updateFormData('confirmPassword', v)} secureTextEntry error={errors.confirmPassword} />
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <Text style={styles.stepTitle}>Identity Verification</Text>
                            <Input label="Aadhaar Number *" value={formData.aadhaar} onChangeText={v => updateFormData('aadhaar', v)} keyboardType="number-pad" maxLength={12} error={errors.aadhaar} />
                            <Input label="Driving License Number *" value={formData.drivingLicense} onChangeText={v => updateFormData('drivingLicense', v.toUpperCase())} error={errors.drivingLicense} />
                            <View style={styles.note}>
                                <Ionicons name="information-circle" size={20} color={Colors.info} />
                                <Text style={styles.noteText}>Your documents will be verified by admin before approval.</Text>
                            </View>
                        </>
                    )}

                    {step === 3 && (
                        <>
                            <Text style={styles.stepTitle}>Vehicle Details</Text>
                            <Text style={styles.label}>Select Vehicle Type</Text>
                            <View style={styles.vehicleGrid}>
                                {vehicleOptions.map((v) => (
                                    <TouchableOpacity
                                        key={v.id}
                                        style={[styles.vehicleCard, formData.vehicleType === v.id && styles.vehicleCardActive]}
                                        onPress={() => updateFormData('vehicleType', v.id)}
                                    >
                                        <Ionicons name={v.icon} size={32} color={formData.vehicleType === v.id ? Colors.primary : Colors.gray500} />
                                        <Text style={[styles.vehicleLabel, formData.vehicleType === v.id && styles.vehicleLabelActive]}>{v.label}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                            <Input label="Vehicle Number *" value={formData.vehicleNumber} onChangeText={v => updateFormData('vehicleNumber', v.toUpperCase())} placeholder="e.g., KA01AB1234" error={errors.vehicleNumber} />
                        </>
                    )}
                </ScrollView>

                <View style={styles.btnContainer}>
                    <Button title={step < 3 ? 'Continue' : 'Submit Application'} onPress={step < 3 ? handleNext : handleSignup} size="large" />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    progress: { flexDirection: 'row', justifyContent: 'center', gap: 40, padding: 16 },
    dot: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.gray200, alignItems: 'center', justifyContent: 'center' },
    dotActive: { backgroundColor: Colors.primary },
    dotText: { color: Colors.gray500, fontWeight: '600' },
    dotTextActive: { color: Colors.white },
    scroll: { padding: 20 },
    stepTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16, color: Colors.textPrimary },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 12, color: Colors.textPrimary },
    errorBox: { backgroundColor: Colors.errorLight, padding: 12, borderRadius: 8, marginBottom: 16 },
    errorText: { color: Colors.error },
    note: { flexDirection: 'row', backgroundColor: Colors.infoLight, padding: 12, borderRadius: 8, marginTop: 8 },
    noteText: { color: Colors.info, marginLeft: 8, flex: 1, fontSize: 13 },
    vehicleGrid: { flexDirection: 'row', gap: 12, marginBottom: 20 },
    vehicleCard: { flex: 1, padding: 16, borderRadius: 12, backgroundColor: Colors.white, alignItems: 'center', borderWidth: 2, borderColor: Colors.gray200 },
    vehicleCardActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryLight + '30' },
    vehicleLabel: { marginTop: 8, fontWeight: '600', color: Colors.gray500 },
    vehicleLabelActive: { color: Colors.primary },
    btnContainer: { padding: 20, borderTopWidth: 1, borderTopColor: Colors.gray100 },
});

export default RiderSignupScreen;
