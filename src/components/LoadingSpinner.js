// Loading Spinner Component for SAFRA App

import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    Animated,
    ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients } from '../constants/Colors';

// Simple Loading Spinner
export const LoadingSpinner = ({
    size = 'large',
    color = Colors.primary,
    style,
}) => {
    return (
        <View style={[styles.spinnerContainer, style]}>
            <ActivityIndicator size={size} color={color} />
        </View>
    );
};

// Full Screen Loading
export const FullScreenLoading = ({
    visible = false,
    message = 'Loading...',
    transparent = false,
}) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 200,
                useNativeDriver: true,
            }).start();
        } else {
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 200,
                useNativeDriver: true,
            }).start();
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <Modal transparent visible={visible} animationType="none">
            <Animated.View
                style={[
                    styles.fullScreenContainer,
                    { opacity: fadeAnim },
                    transparent && styles.transparentBg,
                ]}
            >
                <View style={styles.loadingBox}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingMessage}>{message}</Text>
                </View>
            </Animated.View>
        </Modal>
    );
};

// Pulse Loading (for SOS/Emergency)
export const PulseLoading = ({
    visible = false,
    message = 'Processing...',
    color = Colors.primary,
}) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        if (visible) {
            const pulse = Animated.loop(
                Animated.sequence([
                    Animated.timing(pulseAnim, {
                        toValue: 1.3,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                    Animated.timing(pulseAnim, {
                        toValue: 1,
                        duration: 500,
                        useNativeDriver: true,
                    }),
                ])
            );
            pulse.start();
            return () => pulse.stop();
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <Modal transparent visible={visible} animationType="fade">
            <View style={styles.fullScreenContainer}>
                <View style={styles.pulseContainer}>
                    <Animated.View
                        style={[
                            styles.pulseRing,
                            {
                                backgroundColor: color + '30',
                                transform: [{ scale: pulseAnim }],
                            },
                        ]}
                    />
                    <LinearGradient
                        colors={color === Colors.sos ? Gradients.sos : Gradients.primary}
                        style={styles.pulseDot}
                    >
                        <ActivityIndicator size="small" color={Colors.white} />
                    </LinearGradient>
                </View>
                <Text style={styles.pulseMessage}>{message}</Text>
            </View>
        </Modal>
    );
};

// Skeleton Loading
export const Skeleton = ({
    width = '100%',
    height = 20,
    borderRadius = 8,
    style,
}) => {
    const shimmerAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const shimmer = Animated.loop(
            Animated.timing(shimmerAnim, {
                toValue: 1,
                duration: 1500,
                useNativeDriver: true,
            })
        );
        shimmer.start();
        return () => shimmer.stop();
    }, []);

    const translateX = shimmerAnim.interpolate({
        inputRange: [0, 1],
        outputRange: [-200, 200],
    });

    return (
        <View
            style={[
                styles.skeleton,
                { width, height, borderRadius },
                style,
            ]}
        >
            <Animated.View
                style={[
                    styles.shimmer,
                    { transform: [{ translateX }] },
                ]}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    spinnerContainer: {
        padding: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },

    // Full Screen Loading
    fullScreenContainer: {
        flex: 1,
        backgroundColor: Colors.overlay,
        alignItems: 'center',
        justifyContent: 'center',
    },
    transparentBg: {
        backgroundColor: 'rgba(0, 0, 0, 0.3)',
    },
    loadingBox: {
        backgroundColor: Colors.white,
        borderRadius: 20,
        padding: 30,
        alignItems: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
        elevation: 8,
    },
    loadingMessage: {
        marginTop: 16,
        fontSize: 16,
        color: Colors.textPrimary,
        fontWeight: '500',
    },

    // Pulse Loading
    pulseContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    pulseRing: {
        position: 'absolute',
        width: 100,
        height: 100,
        borderRadius: 50,
    },
    pulseDot: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    pulseMessage: {
        marginTop: 24,
        fontSize: 16,
        color: Colors.white,
        fontWeight: '600',
    },

    // Skeleton
    skeleton: {
        backgroundColor: Colors.gray200,
        overflow: 'hidden',
    },
    shimmer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: Colors.gray100,
        opacity: 0.5,
    },
});

export default LoadingSpinner;
