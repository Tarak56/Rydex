// Settings Screen

import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';
import { Card } from '../../components/Card';
import { useTheme } from '../../context/ThemeContext';

const SettingsScreen = ({ navigation }) => {
    const [notifications, setNotifications] = React.useState(true);
    const [locationSharing, setLocationSharing] = React.useState(true);
    const { isDarkMode, toggleTheme } = useTheme();

    const handleDarkModeToggle = () => {
        toggleTheme();
        Alert.alert(
            'Theme Changed',
            `Switched to ${!isDarkMode ? 'Dark' : 'Light'} mode. Some screens may require a restart to fully apply the theme.`,
            [{ text: 'OK' }]
        );
    };

    const settingGroups = [
        {
            title: 'Notifications',
            items: [
                { label: 'Push Notifications', type: 'switch', value: notifications, onToggle: setNotifications },
                { label: 'Email Notifications', type: 'link' },
                { label: 'SMS Notifications', type: 'link' },
            ],
        },
        {
            title: 'Privacy & Security',
            items: [
                { label: 'Share Live Location', type: 'switch', value: locationSharing, onToggle: setLocationSharing },
                { label: 'Change Password', type: 'link' },
                { label: 'Two-Factor Auth', type: 'link' },
            ],
        },
        {
            title: 'Appearance',
            items: [
                { label: 'Dark Mode', type: 'switch', value: isDarkMode, onToggle: handleDarkModeToggle },
                { label: 'Language', type: 'link', value: 'English' },
            ],
        },
    ];

    return (
        <View style={styles.container}>
            <StatusBar style={isDarkMode ? 'light' : 'dark'} />
            <Header title="Settings" showBack onBackPress={() => navigation.goBack()} />

            <ScrollView contentContainerStyle={styles.scroll}>
                {settingGroups.map((group) => (
                    <View key={group.title} style={styles.group}>
                        <Text style={styles.groupTitle}>{group.title}</Text>
                        <Card style={styles.card}>
                            {group.items.map((item, index) => (
                                <TouchableOpacity
                                    key={item.label}
                                    style={[styles.item, index < group.items.length - 1 && styles.itemBorder]}
                                    disabled={item.type === 'switch'}
                                >
                                    <Text style={styles.itemLabel}>{item.label}</Text>
                                    {item.type === 'switch' ? (
                                        <Switch
                                            value={item.value}
                                            onValueChange={item.onToggle}
                                            trackColor={{ false: Colors.gray300, true: Colors.primaryLight }}
                                            thumbColor={item.value ? Colors.primary : Colors.gray500}
                                        />
                                    ) : (
                                        <View style={styles.itemRight}>
                                            {item.value && <Text style={styles.itemValue}>{item.value}</Text>}
                                            <Ionicons name="chevron-forward" size={20} color={Colors.gray400} />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            ))}
                        </Card>
                    </View>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.background },
    scroll: { padding: 20 },
    group: { marginBottom: 24 },
    groupTitle: { fontSize: 14, fontWeight: '600', color: Colors.textSecondary, marginBottom: 12, marginLeft: 4 },
    card: { padding: 0 },
    item: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
    itemBorder: { borderBottomWidth: 1, borderBottomColor: Colors.gray100 },
    itemLabel: { fontSize: 16, color: Colors.textPrimary },
    itemRight: { flexDirection: 'row', alignItems: 'center' },
    itemValue: { color: Colors.textSecondary, marginRight: 8 },
});

export default SettingsScreen;
