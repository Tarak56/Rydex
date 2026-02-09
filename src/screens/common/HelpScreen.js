// Help & Support Screen

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';

const HelpScreen = ({ navigation }) => {
    const faqs = [
        { q: 'How do I book a ride?', a: 'Select your pickup and drop location, choose ride type, and tap Book.' },
        { q: 'How does SOS work?', a: 'Press and hold the SOS button for 5 seconds to alert emergency contacts.' },
        { q: 'Are riders verified?', a: 'Yes, all riders undergo Aadhaar and license verification before approval.' },
        { q: 'How to cancel a ride?', a: 'Tap Cancel Ride on the tracking screen before rider arrives.' },
    ];

    const handleContact = (type) => {
        if (type === 'email') Linking.openURL('mailto:support@safra.app');
        if (type === 'phone') Linking.openURL('tel:1800123456');
    };

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Help & Support" showBack onBackPress={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                {/* Contact Options */}
                <View style={styles.contactRow}>
                    <TouchableOpacity style={styles.contactCard} onPress={() => handleContact('phone')}>
                        <Ionicons name="call" size={24} color={Colors.success} />
                        <Text style={styles.contactLabel}>Call Us</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.contactCard} onPress={() => handleContact('email')}>
                        <Ionicons name="mail" size={24} color={Colors.info} />
                        <Text style={styles.contactLabel}>Email Us</Text>
                    </TouchableOpacity>
                </View>

                {/* FAQs */}
                <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>
                {faqs.map((faq, index) => (
                    <Card key={index} style={styles.faqCard}>
                        <View style={styles.faqHeader}>
                            <Ionicons name="help-circle" size={20} color={Colors.primary} />
                            <Text style={styles.faqQuestion}>{faq.q}</Text>
                        </View>
                        <Text style={styles.faqAnswer}>{faq.a}</Text>
                    </Card>
                ))}

                {/* Safety Tips */}
                <Text style={styles.sectionTitle}>Safety Tips</Text>
                <Card style={styles.tipsCard}>
                    <View style={styles.tip}>
                        <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                        <Text style={styles.tipText}>Always verify rider details before boarding</Text>
                    </View>
                    <View style={styles.tip}>
                        <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                        <Text style={styles.tipText}>Share your ride status with family</Text>
                    </View>
                    <View style={styles.tip}>
                        <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                        <Text style={styles.tipText}>Use SOS button in case of emergency</Text>
                    </View>
                    <View style={styles.tip}>
                        <Ionicons name="checkmark-circle" size={20} color={Colors.success} />
                        <Text style={styles.tipText}>Keep emergency contacts updated</Text>
                    </View>
                </Card>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    contactRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
    contactCard: { flex: 1, backgroundColor: Colors.white, padding: 20, borderRadius: 12, alignItems: 'center' },
    contactLabel: { marginTop: 8, fontWeight: '600', color: Colors.textPrimary },
    sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
    faqCard: { marginBottom: 12 },
    faqHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
    faqQuestion: { marginLeft: 8, fontSize: 15, fontWeight: '600', flex: 1 },
    faqAnswer: { color: Colors.textSecondary, lineHeight: 20, paddingLeft: 28 },
    tipsCard: {},
    tip: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    tipText: { marginLeft: 12, color: Colors.textPrimary },
});

export default HelpScreen;
