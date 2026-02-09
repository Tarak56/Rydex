// Header Component for SAFRA App

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../constants/Colors';

const Header = ({
    title,
    subtitle,
    showBack = false,
    onBackPress,
    rightIcon,
    onRightPress,
    transparent = false,
    light = false,
    style,
}) => {
    const insets = useSafeAreaInsets();

    const textColor = light ? Colors.white : Colors.textPrimary;
    const iconColor = light ? Colors.white : Colors.textPrimary;

    return (
        <View
            style={[
                styles.container,
                { paddingTop: insets.top + 10 },
                transparent && styles.transparent,
                style,
            ]}
        >
            <StatusBar
                barStyle={light ? 'light-content' : 'dark-content'}
                backgroundColor="transparent"
                translucent
            />
            <View style={styles.content}>
                {showBack ? (
                    <TouchableOpacity
                        onPress={onBackPress}
                        style={styles.backButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons name="arrow-back" size={24} color={iconColor} />
                    </TouchableOpacity>
                ) : (
                    <View style={styles.placeholder} />
                )}

                <View style={styles.titleContainer}>
                    <Text style={[styles.title, { color: textColor }]} numberOfLines={1}>
                        {title}
                    </Text>
                    {subtitle && (
                        <Text style={[styles.subtitle, { color: textColor }]} numberOfLines={1}>
                            {subtitle}
                        </Text>
                    )}
                </View>

                {rightIcon ? (
                    <TouchableOpacity
                        onPress={onRightPress}
                        style={styles.rightButton}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        {typeof rightIcon === 'string' ? (
                            <Ionicons name={rightIcon} size={24} color={iconColor} />
                        ) : (
                            rightIcon
                        )}
                    </TouchableOpacity>
                ) : (
                    <View style={styles.placeholder} />
                )}
            </View>
        </View>
    );
};

// Simple Header with just title
export const SimpleHeader = ({ title, style }) => (
    <View style={[styles.simpleHeader, style]}>
        <Text style={styles.simpleTitle}>{title}</Text>
    </View>
);

// Home Header with greeting
export const HomeHeader = ({
    userName,
    userPhoto,
    onProfilePress,
    onNotificationPress,
    notificationCount = 0,
}) => {
    const insets = useSafeAreaInsets();

    const getGreeting = () => {
        const hour = new Date().getHours();
        if (hour < 12) return 'Good Morning';
        if (hour < 17) return 'Good Afternoon';
        return 'Good Evening';
    };

    return (
        <View style={[styles.homeHeader, { paddingTop: insets.top + 10 }]}>
            <TouchableOpacity onPress={onProfilePress} style={styles.profileSection}>
                <View style={styles.avatarContainer}>
                    {userPhoto ? (
                        <Image source={{ uri: userPhoto }} style={styles.avatar} />
                    ) : (
                        <View style={styles.avatarPlaceholder}>
                            <Text style={styles.avatarText}>
                                {userName?.charAt(0)?.toUpperCase() || 'U'}
                            </Text>
                        </View>
                    )}
                </View>
                <View style={styles.greetingContainer}>
                    <Text style={styles.greeting}>{getGreeting()}</Text>
                    <Text style={styles.userName} numberOfLines={1}>
                        {userName || 'User'}
                    </Text>
                </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={onNotificationPress} style={styles.notificationButton}>
                <Ionicons name="notifications-outline" size={26} color={Colors.textPrimary} />
                {notificationCount > 0 && (
                    <View style={styles.notificationBadge}>
                        <Text style={styles.notificationCount}>
                            {notificationCount > 9 ? '9+' : notificationCount}
                        </Text>
                    </View>
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: Colors.white,
        paddingHorizontal: 16,
        paddingBottom: 16,
    },
    transparent: {
        backgroundColor: 'transparent',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
    },
    content: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rightButton: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: Colors.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    placeholder: {
        width: 40,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
    },
    subtitle: {
        fontSize: 13,
        opacity: 0.7,
        marginTop: 2,
    },

    // Simple Header
    simpleHeader: {
        paddingHorizontal: 20,
        paddingVertical: 16,
    },
    simpleTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: Colors.textPrimary,
    },

    // Home Header
    homeHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingBottom: 16,
        backgroundColor: Colors.white,
    },
    profileSection: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    avatarContainer: {
        marginRight: 12,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
    },
    avatarPlaceholder: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: Colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 20,
        fontWeight: '700',
        color: Colors.white,
    },
    greetingContainer: {
        flex: 1,
    },
    greeting: {
        fontSize: 13,
        color: Colors.textSecondary,
    },
    userName: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginTop: 2,
    },
    notificationButton: {
        width: 48,
        height: 48,
        borderRadius: 14,
        backgroundColor: Colors.gray100,
        alignItems: 'center',
        justifyContent: 'center',
    },
    notificationBadge: {
        position: 'absolute',
        top: 8,
        right: 8,
        backgroundColor: Colors.sos,
        minWidth: 18,
        height: 18,
        borderRadius: 9,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    notificationCount: {
        fontSize: 10,
        fontWeight: '700',
        color: Colors.white,
    },
});

export default Header;
