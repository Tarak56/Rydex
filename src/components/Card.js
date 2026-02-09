// Card Component for SAFRA App

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors, Gradients } from '../constants/Colors';

// Basic Card
export const Card = ({
    children,
    style,
    onPress,
    elevation = true,
}) => {
    const CardWrapper = onPress ? TouchableOpacity : View;

    return (
        <CardWrapper
            onPress={onPress}
            activeOpacity={0.8}
            style={[styles.card, elevation && styles.cardElevation, style]}
        >
            {children}
        </CardWrapper>
    );
};

// Ride Type Card
export const RideTypeCard = ({
    type,
    name,
    description,
    price,
    icon,
    color,
    selected = false,
    onPress,
}) => {
    const getIcon = () => {
        switch (icon) {
            case 'motorbike':
                return <MaterialCommunityIcons name="motorbike" size={32} color={color || Colors.primary} />;
            case 'rickshaw':
                return <MaterialCommunityIcons name="rickshaw" size={32} color={color || Colors.primary} />;
            case 'car':
                return <Ionicons name="car" size={32} color={color || Colors.primary} />;
            case 'bicycle':
                return <Ionicons name="bicycle" size={32} color={color || Colors.primary} />;
            default:
                return <Ionicons name="car" size={32} color={color || Colors.primary} />;
        }
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={[
                styles.rideTypeCard,
                selected && styles.rideTypeCardSelected,
                { borderColor: selected ? (color || Colors.primary) : Colors.gray200 },
            ]}
        >
            <View style={[styles.rideTypeIconContainer, { backgroundColor: (color || Colors.primary) + '15' }]}>
                {getIcon()}
            </View>
            <View style={styles.rideTypeInfo}>
                <Text style={styles.rideTypeName}>{name}</Text>
                <Text style={styles.rideTypeDescription}>{description}</Text>
            </View>
        </TouchableOpacity>
    );
};

// Info Card
export const InfoCard = ({
    title,
    value,
    icon,
    iconColor = Colors.primary,
    style,
}) => {
    return (
        <View style={[styles.infoCard, style]}>
            <View style={[styles.infoIconContainer, { backgroundColor: iconColor + '15' }]}>
                {icon || <Ionicons name="information-circle" size={24} color={iconColor} />}
            </View>
            <View style={styles.infoContent}>
                <Text style={styles.infoTitle}>{title}</Text>
                <Text style={styles.infoValue}>{value}</Text>
            </View>
        </View>
    );
};

// Ride History Card
export const RideHistoryCard = ({
    ride,
    onPress,
}) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'completed':
                return Colors.success;
            case 'cancelled':
                return Colors.error;
            case 'in_progress':
                return Colors.info;
            default:
                return Colors.warning;
        }
    };

    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.rideHistoryCard}
        >
            <View style={styles.rideHistoryHeader}>
                <View style={styles.rideHistoryType}>
                    <MaterialCommunityIcons
                        name={ride.rideType === 'bike' ? 'motorbike' : ride.rideType === 'auto' ? 'rickshaw' : 'car'}
                        size={20}
                        color={Colors.primary}
                    />
                    <Text style={styles.rideHistoryTypeText}>{ride.rideType}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(ride.status) + '20' }]}>
                    <Text style={[styles.statusText, { color: getStatusColor(ride.status) }]}>
                        {ride.status}
                    </Text>
                </View>
            </View>

            <View style={styles.rideHistoryLocations}>
                <View style={styles.locationRow}>
                    <View style={[styles.locationDot, { backgroundColor: Colors.success }]} />
                    <Text style={styles.locationText} numberOfLines={1}>
                        {ride.pickupLocation?.address || 'Pickup Location'}
                    </Text>
                </View>
                <View style={styles.locationLine} />
                <View style={styles.locationRow}>
                    <View style={[styles.locationDot, { backgroundColor: Colors.error }]} />
                    <Text style={styles.locationText} numberOfLines={1}>
                        {ride.dropLocation?.address || 'Drop Location'}
                    </Text>
                </View>
            </View>

            <View style={styles.rideHistoryFooter}>
                <Text style={styles.rideHistoryFare}>₹{ride.actualFare || ride.estimatedFare}</Text>
                <Text style={styles.rideHistoryDate}>
                    {ride.createdAt?.toDate?.()?.toLocaleDateString() || 'Recent'}
                </Text>
            </View>
        </TouchableOpacity>
    );
};

// Emergency Contact Card
export const EmergencyContactCard = ({
    name,
    number,
    icon,
    color,
    onPress,
}) => {
    return (
        <TouchableOpacity
            onPress={onPress}
            activeOpacity={0.8}
            style={styles.emergencyCard}
        >
            <LinearGradient
                colors={[color, color + 'CC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.emergencyGradient}
            >
                <View style={styles.emergencyIconContainer}>
                    <Ionicons name={icon} size={28} color={Colors.white} />
                </View>
                <Text style={styles.emergencyName}>{name}</Text>
                <Text style={styles.emergencyNumber}>{number}</Text>
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    // Basic Card
    card: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
    },
    cardElevation: {
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 3,
    },

    // Ride Type Card
    rideTypeCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
        borderWidth: 2,
        marginBottom: 12,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    rideTypeCardSelected: {
        shadowColor: Colors.primary,
        shadowOpacity: 0.2,
        elevation: 4,
    },
    rideTypeIconContainer: {
        width: 56,
        height: 56,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    rideTypeInfo: {
        flex: 1,
        marginLeft: 12,
    },
    rideTypeName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
    },
    rideTypeDescription: {
        fontSize: 13,
        color: Colors.textSecondary,
        marginTop: 2,
    },
    rideTypePrice: {
        fontSize: 18,
        fontWeight: '700',
    },

    // Info Card
    infoCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.white,
        borderRadius: 12,
        padding: 12,
    },
    infoIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoContent: {
        marginLeft: 12,
    },
    infoTitle: {
        fontSize: 12,
        color: Colors.textSecondary,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginTop: 2,
    },

    // Ride History Card
    rideHistoryCard: {
        backgroundColor: Colors.white,
        borderRadius: 16,
        padding: 16,
        marginBottom: 12,
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 2,
    },
    rideHistoryHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    rideHistoryType: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    rideHistoryTypeText: {
        fontSize: 14,
        fontWeight: '600',
        color: Colors.textPrimary,
        marginLeft: 8,
        textTransform: 'capitalize',
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    rideHistoryLocations: {
        marginBottom: 12,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    locationDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    locationLine: {
        width: 2,
        height: 20,
        backgroundColor: Colors.gray200,
        marginLeft: 4,
    },
    locationText: {
        fontSize: 14,
        color: Colors.textSecondary,
        marginLeft: 12,
        flex: 1,
    },
    rideHistoryFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: Colors.gray100,
        paddingTop: 12,
    },
    rideHistoryFare: {
        fontSize: 18,
        fontWeight: '700',
        color: Colors.primary,
    },
    rideHistoryDate: {
        fontSize: 12,
        color: Colors.textSecondary,
    },

    // Emergency Contact Card
    emergencyCard: {
        borderRadius: 16,
        overflow: 'hidden',
        marginBottom: 12,
    },
    emergencyGradient: {
        padding: 16,
        alignItems: 'center',
    },
    emergencyIconContainer: {
        width: 52,
        height: 52,
        borderRadius: 26,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    emergencyName: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.white,
        marginBottom: 4,
    },
    emergencyNumber: {
        fontSize: 20,
        fontWeight: '700',
        color: Colors.white,
    },
});

export default Card;
