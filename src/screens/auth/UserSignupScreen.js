// User Signup Screen for SAFRA App

import React, { useState } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import { VALIDATION } from '../../constants/Config';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Header from '../../components/Header';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const UserSignupScreen = ({ navigation }) => {
    const { signupUser } = useAuth();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [formData, setFormData] = useState({
        fullName: '', email: '', phone: '', password: '', confirmPassword: '',
        aadhaar: '', pan: '',
        emergencyContacts: [
            { name: '', phone: '', relation: '' },
            { name: '', phone: '', relation: '' },
        ],
    });

    const updateFormData = (key, value) => {
        setFormData({ ...formData, [key]: value });
        if (errors[key]) setErrors({ ...errors, [key]: null });
    };

    const updateEmergencyContact = (index, field, value) => {
        const contacts = [...formData.emergencyContacts];
        contacts[index][field] = value;
        setFormData({ ...formData, emergencyContacts: contacts });
    };

    const validateStep = () => {
        const newErrors = {};
        if (step === 1) {
            if (!formData.fullName.trim()) newErrors.fullName = 'Full name is required';
            if (!formData.email.trim()) newErrors.email = 'Email is required';
            else if (!VALIDATION.EMAIL_REGEX.test(formData.email)) newErrors.email = 'Invalid email';
            if (!formData.phone) newErrors.phone = 'Phone is required';
            else if (!VALIDATION.PHONE_REGEX.test(formData.phone)) newErrors.phone = 'Invalid phone';
            if (!formData.password) newErrors.password = 'Password is required';
            else if (formData.password.length < 6) newErrors.password = 'Min 6 characters';
            if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match';
        } else if (step === 2) {
            if (!formData.aadhaar) newErrors.aadhaar = 'Aadhaar is required';
            else if (!VALIDATION.AADHAAR_REGEX.test(formData.aadhaar)) newErrors.aadhaar = 'Invalid Aadhaar';
            if (formData.pan && !VALIDATION.PAN_REGEX.test(formData.pan)) newErrors.pan = 'Invalid PAN';
        } else if (step === 3) {
            const valid = formData.emergencyContacts.filter(c => c.name.trim() && c.phone.trim());
            if (valid.length < 2) newErrors.emergencyContacts = 'Add at least 2 contacts';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => { if (validateStep()) setStep(step + 1); };

    const handleSignup = async () => {
        if (!validateStep()) return;
        setLoading(true);
        try {
            const result = await signupUser({
                ...formData,
                emergencyContacts: formData.emergencyContacts.filter(c => c.name.trim() && c.phone.trim()),
            });
            if (!result.success) setErrors({ general: result.error || 'Signup failed' });
        } catch (e) {
            setErrors({ general: 'An error occurred' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <FullScreenLoading visible={loading} message="Creating account..." />
            <Header title="Create Account" showBack onBackPress={() => step > 1 ? setStep(step - 1) : navigation.goBack()} />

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
                        <View style={styles.errorBox}>
                            <Text style={styles.errorText}>{errors.general}</Text>
                        </View>
                    )}

                    {step === 1 && (
                        <>
                            <Input label="Full Name" value={formData.fullName} onChangeText={v => updateFormData('fullName', v)} error={errors.fullName} />
                            <Input label="Email" value={formData.email} onChangeText={v => updateFormData('email', v)} keyboardType="email-address" error={errors.email} />
                            <Input label="Phone" value={formData.phone} onChangeText={v => updateFormData('phone', v)} keyboardType="phone-pad" maxLength={10} error={errors.phone} />
                            <Input label="Password" value={formData.password} onChangeText={v => updateFormData('password', v)} secureTextEntry error={errors.password} />
                            <Input label="Confirm Password" value={formData.confirmPassword} onChangeText={v => updateFormData('confirmPassword', v)} secureTextEntry error={errors.confirmPassword} />
                        </>
                    )}

                    {step === 2 && (
                        <>
                            <Input label="Aadhaar Number *" value={formData.aadhaar} onChangeText={v => updateFormData('aadhaar', v)} keyboardType="number-pad" maxLength={12} error={errors.aadhaar} />
                            <Input label="PAN Number (Optional)" value={formData.pan} onChangeText={v => updateFormData('pan', v.toUpperCase())} maxLength={10} error={errors.pan} />
                        </>
                    )}

                    {step === 3 && (
                        <>
                            {errors.emergencyContacts && <Text style={styles.errorText}>{errors.emergencyContacts}</Text>}
                            {formData.emergencyContacts.map((c, i) => (
                                <View key={i} style={styles.contactCard}>
                                    <Text style={styles.contactTitle}>Contact {i + 1}</Text>
                                    <Input label="Name" value={c.name} onChangeText={v => updateEmergencyContact(i, 'name', v)} />
                                    <Input label="Phone" value={c.phone} onChangeText={v => updateEmergencyContact(i, 'phone', v)} keyboardType="phone-pad" maxLength={10} />
                                    <Input label="Relation" value={c.relation} onChangeText={v => updateEmergencyContact(i, 'relation', v)} />
                                </View>
                            ))}
                            <TouchableOpacity style={styles.addBtn} onPress={() => setFormData({ ...formData, emergencyContacts: [...formData.emergencyContacts, { name: '', phone: '', relation: '' }] })}>
                                <Ionicons name="add-circle-outline" size={24} color={Colors.primary} />
                                <Text style={styles.addText}>Add Another Contact</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </ScrollView>

                <View style={styles.btnContainer}>
                    <Button title={step < 3 ? 'Continue' : 'Create Account'} onPress={step < 3 ? handleNext : handleSignup} size="large" />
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
    errorBox: { backgroundColor: Colors.errorLight, padding: 12, borderRadius: 8, marginBottom: 16 },
    errorText: { color: Colors.error },
    contactCard: { backgroundColor: Colors.white, padding: 16, borderRadius: 12, marginBottom: 12 },
    contactTitle: { fontSize: 16, fontWeight: '600', marginBottom: 12 },
    addBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 12 },
    addText: { color: Colors.primary, marginLeft: 8, fontWeight: '600' },
    btnContainer: { padding: 20, borderTopWidth: 1, borderTopColor: Colors.gray100 },
});

export default UserSignupScreen;
