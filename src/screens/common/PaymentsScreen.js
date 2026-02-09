// Payment Methods Screen for SAFRA App

import React from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';

const PaymentsScreen = ({ navigation }) => {
    const paymentMethods = [
        { id: '1', type: 'cash', label: 'Cash', icon: 'cash-outline', isDefault: true },
    ];

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header title="Payment Methods" showBack onBack={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                <Text style={styles.sectionTitle}>Saved Payment Methods</Text>

                <Card style={styles.methodsCard}>
                    {paymentMethods.map((method, index) => (
                        <View
                            key={method.id}
                            style={[
                                styles.methodItem,
                                index < paymentMethods.length - 1 && styles.methodItemBorder,
                            ]}
                        >
                            <View style={styles.methodInfo}>
                                <View style={styles.methodIcon}>
                                    <Ionicons
                                        name={method.icon}
                                        size={24}
                                        color={Colors.primary}
                                    />
                                </View>
                                <View>
                                    <Text style={styles.methodLabel}>{method.label}</Text>
                                    {method.isDefault && (
                                        <Text style={styles.defaultBadge}>Default</Text>
                                    )}
                                </View>
                            </View>
                            <Ionicons
                                name="checkmark-circle"
                                size={24}
                                color={method.isDefault ? Colors.success : Colors.gray200}
                            />
                        </View>
                    ))}
                </Card>

                <TouchableOpacity style={styles.addBtn}>
                    <Ionicons name="add-circle" size={24} color={Colors.white} />
                    <Text style={styles.addBtnText}>Add Payment Method</Text>
                </TouchableOpacity>

                <Card style={styles.infoCard}>
                    <Ionicons name="information-circle" size={24} color={Colors.info} />
                    <Text style={styles.infoText}>
                        Currently, SAFRA supports cash payments. More payment options coming soon!
                    </Text>
                </Card>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textSecondary,
        marginBottom: 12,
    },
    methodsCard: { borderRadius: 16 },
    methodItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
    },
    methodItemBorder: {
        borderBottomWidth: 1,
        borderBottomColor: Colors.gray100,
    },
    methodInfo: { flexDirection: 'row', alignItems: 'center' },
    methodIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        backgroundColor: Colors.primaryLight,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    methodLabel: { fontSize: 16, fontWeight: '600', color: Colors.textPrimary },
    defaultBadge: { fontSize: 12, color: Colors.success, marginTop: 2 },
    addBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Colors.primary,
        paddingVertical: 16,
        borderRadius: 12,
        marginTop: 20,
    },
    addBtnText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.white,
        marginLeft: 8,
    },
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        marginTop: 20,
        backgroundColor: Colors.infoLight,
    },
    infoText: {
        flex: 1,
        fontSize: 14,
        color: Colors.info,
        marginLeft: 12,
        lineHeight: 20,
    },
});

export default PaymentsScreen;
