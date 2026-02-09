// Edit Profile Screen for SAFRA App

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';
import { useAuth } from '../../context/AuthContext';

const EditProfileScreen = ({ navigation }) => {
    const { userData, updateProfile } = useAuth();
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({
        fullName: userData?.fullName || '',
        phone: userData?.phone || '',
        email: userData?.email || '',
    });

    const handleSave = async () => {
        if (!form.fullName || !form.phone) {
            Alert.alert('Error', 'Name and phone are required');
            return;
        }

        setLoading(true);
        try {
            if (updateProfile) {
                await updateProfile(form);
            }
            Alert.alert('Success', 'Profile updated successfully');
            navigation.goBack();
        } catch (error) {
            Alert.alert('Error', 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Edit Profile" showBack onBack={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                <View style={styles.avatarSection}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{form.fullName?.charAt(0) || 'U'}</Text>
                    </View>
                    <TouchableOpacity style={styles.changePhotoBtn}>
                        <Ionicons name="camera" size={16} color={Colors.primary} />
                        <Text style={styles.changePhotoText}>Change Photo</Text>
                    </TouchableOpacity>
                </View>

                <Card style={styles.formCard}>
                    <Text style={styles.label}>Full Name</Text>
                    <TextInput
                        style={styles.input}
                        value={form.fullName}
                        onChangeText={(text) => setForm({ ...form, fullName: text })}
                        placeholder="Enter your full name"
                        placeholderTextColor={Colors.gray400}
                    />

                    <Text style={styles.label}>Phone Number</Text>
                    <TextInput
                        style={styles.input}
                        value={form.phone}
                        onChangeText={(text) => setForm({ ...form, phone: text })}
                        placeholder="Enter your phone number"
                        keyboardType="phone-pad"
                        placeholderTextColor={Colors.gray400}
                    />

                    <Text style={styles.label}>Email</Text>
                    <TextInput
                        style={[styles.input, styles.disabledInput]}
                        value={form.email}
                        editable={false}
                        placeholderTextColor={Colors.gray400}
                    />
                    <Text style={styles.hint}>Email cannot be changed</Text>
                </Card>

                <TouchableOpacity
                    style={[styles.saveBtn, loading && styles.saveBtnDisabled]}
                    onPress={handleSave}
                    disabled={loading}
                >
                    <Text style={styles.saveBtnText}>
                        {loading ? 'Saving...' : 'Save Changes'}
                    </Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    avatarSection: { alignItems: 'center', marginBottom: 24 },
    avatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: { fontSize: 40, fontWeight: '700', color: Colors.primary },
    changePhotoBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
    },
    changePhotoText: {
        color: Colors.primary,
        fontWeight: '600',
        marginLeft: 6,
    },
    formCard: { borderRadius: 16 },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginBottom: 8,
        marginTop: 16,
    },
    input: {
        backgroundColor: Colors.gray50,
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: Colors.textPrimary,
    },
    disabledInput: {
        backgroundColor: Colors.gray100,
        color: Colors.gray400,
    },
    hint: {
        fontSize: 12,
        color: Colors.gray400,
        marginTop: 4,
    },
    saveBtn: {
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 24,
    },
    saveBtnDisabled: { opacity: 0.6 },
    saveBtnText: { fontSize: 16, fontWeight: '600', color: Colors.white },
});

export default EditProfileScreen;
