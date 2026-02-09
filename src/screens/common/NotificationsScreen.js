import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    FlatList,
    RefreshControl,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../constants/Colors';
import Header from '../../components/Header';

const NotificationsScreen = ({ navigation }) => {
    const [refreshing, setRefreshing] = useState(false);
    const [notifications, setNotifications] = useState([
        {
            id: '1',
            title: 'Ride Accepted',
            message: 'Your ride with John has been accepted. ETA 5 minutes',
            timestamp: '2 minutes ago',
            read: false,
            type: 'ride',
            icon: 'checkmark-circle',
        },
        {
            id: '2',
            title: 'Safety Tip',
            message: 'Always share your ride details with trusted contacts',
            timestamp: '1 hour ago',
            read: true,
            type: 'safety',
            icon: 'shield-checkmark',
        },
        {
            id: '3',
            title: 'Promotion',
            message: 'Get 20% off on your next 5 rides',
            timestamp: '3 hours ago',
            read: true,
            type: 'promo',
            icon: 'gift',
        },
        {
            id: '4',
            title: 'Ride Completed',
            message: 'Rate your recent ride to help us improve',
            timestamp: '5 hours ago',
            read: true,
            type: 'ride',
            icon: 'star',
        },
    ]);

    const handleRefresh = async () => {
        setRefreshing(true);
        // Simulate API call
        setTimeout(() => {
            setRefreshing(false);
        }, 1000);
    };

    const markAsRead = (id) => {
        setNotifications(
            notifications.map((notif) =>
                notif.id === id ? { ...notif, read: true } : notif
            )
        );
    };

    const deleteNotification = (id) => {
        setNotifications(notifications.filter((notif) => notif.id !== id));
    };

    const getIconColor = (type) => {
        switch (type) {
            case 'ride':
                return Colors.primary;
            case 'safety':
                return Colors.warning;
            case 'promo':
                return Colors.success;
            default:
                return Colors.primary;
        }
    };

    const renderNotification = ({ item }) => (
        <TouchableOpacity
            style={[styles.notificationCard, !item.read && styles.unread]}
            onPress={() => markAsRead(item.id)}
        >
            <View style={styles.notificationContent}>
                <View
                    style={[
                        styles.iconContainer,
                        { backgroundColor: getIconColor(item.type) },
                    ]}
                >
                    <Ionicons name={item.icon} size={24} color={Colors.white} />
                </View>
                <View style={styles.textContainer}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.message} numberOfLines={2}>
                        {item.message}
                    </Text>
                    <Text style={styles.timestamp}>{item.timestamp}</Text>
                </View>
            </View>
            <TouchableOpacity
                onPress={() => deleteNotification(item.id)}
                style={styles.deleteButton}
            >
                <Ionicons name="close" size={20} color={Colors.gray400} />
            </TouchableOpacity>
        </TouchableOpacity>
    );

    const unreadCount = notifications.filter((n) => !n.read).length;

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />
            <Header
                title="Notifications"
                onBackPress={() => navigation.goBack()}
                badge={unreadCount > 0 ? unreadCount : null}
            />

            <FlatList
                data={notifications}
                renderItem={renderNotification}
                keyExtractor={(item) => item.id}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={handleRefresh}
                        tintColor={Colors.primary}
                    />
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons
                            name="notifications-off-outline"
                            size={64}
                            color={Colors.gray300}
                        />
                        <Text style={styles.emptyText}>No notifications yet</Text>
                        <Text style={styles.emptySubtext}>
                            Your notifications will appear here
                        </Text>
                    </View>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    listContent: {
        padding: 16,
        paddingBottom: 32,
    },
    notificationCard: {
        flexDirection: 'row',
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        alignItems: 'center',
        elevation: 2,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
    },
    unread: {
        backgroundColor: '#F0F7FF',
        borderLeftWidth: 4,
        borderLeftColor: Colors.primary,
    },
    notificationContent: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    textContainer: {
        flex: 1,
    },
    title: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginBottom: 4,
    },
    message: {
        fontSize: 13,
        color: Colors.gray600,
        marginBottom: 6,
        lineHeight: 18,
    },
    timestamp: {
        fontSize: 12,
        color: Colors.gray400,
    },
    deleteButton: {
        padding: 8,
        marginLeft: 8,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginTop: 16,
    },
    emptySubtext: {
        fontSize: 14,
        color: Colors.gray400,
        marginTop: 8,
        textAlign: 'center',
    },
});

export default NotificationsScreen;
