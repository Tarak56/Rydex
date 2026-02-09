// Terms & Privacy Screen for SAFRA App

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';

const TermsScreen = ({ navigation }) => {
    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Terms & Privacy" showBack onBack={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                <Card style={styles.card}>
                    <Text style={styles.sectionTitle}>Terms of Service</Text>
                    <Text style={styles.paragraph}>
                        By using SAFRA, you agree to these terms. SAFRA provides a safe
                        ride-hailing platform with enhanced safety features including SOS
                        alerts, ride tracking, and emergency contact notifications.
                    </Text>
                    <Text style={styles.paragraph}>
                        Users must provide accurate information during registration and
                        maintain their account security. Misuse of the platform or its
                        safety features may result in account suspension.
                    </Text>
                </Card>

                <Card style={styles.card}>
                    <Text style={styles.sectionTitle}>Privacy Policy</Text>
                    <Text style={styles.paragraph}>
                        Your privacy is important to us. SAFRA collects and uses your
                        personal information to provide safe transportation services.
                    </Text>

                    <Text style={styles.subTitle}>Information We Collect</Text>
                    <Text style={styles.bulletPoint}>• Name, email, and phone number</Text>
                    <Text style={styles.bulletPoint}>• Location data during rides</Text>
                    <Text style={styles.bulletPoint}>• Emergency contact information</Text>
                    <Text style={styles.bulletPoint}>• Ride history and preferences</Text>

                    <Text style={styles.subTitle}>How We Use Your Data</Text>
                    <Text style={styles.bulletPoint}>• To provide ride-hailing services</Text>
                    <Text style={styles.bulletPoint}>• To enable safety features like SOS</Text>
                    <Text style={styles.bulletPoint}>• To improve our services</Text>
                    <Text style={styles.bulletPoint}>• To communicate important updates</Text>
                </Card>

                <Card style={styles.card}>
                    <Text style={styles.sectionTitle}>Safety Commitment</Text>
                    <Text style={styles.paragraph}>
                        SAFRA is committed to your safety. All riders undergo verification,
                        and our platform includes real-time tracking, SOS alerts, and
                        direct communication with emergency services.
                    </Text>
                </Card>

                <Text style={styles.footer}>Last updated: January 2026</Text>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    card: { borderRadius: 16, marginBottom: 16 },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 12,
    },
    subTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginTop: 16,
        marginBottom: 8,
    },
    paragraph: {
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 22,
        marginBottom: 8,
    },
    bulletPoint: {
        fontSize: 14,
        color: Colors.textSecondary,
        lineHeight: 24,
        marginLeft: 8,
    },
    footer: {
        textAlign: 'center',
        color: Colors.gray400,
        fontSize: 12,
        marginTop: 8,
        marginBottom: 20,
    },
});

export default TermsScreen;
