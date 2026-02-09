// SOS Button Component for SAFRA App
// 5-second long press to trigger emergency

import React, { useState, useRef, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Vibration,
    TouchableWithoutFeedback,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Gradients } from '../constants/Colors';
import { SOS_CONFIG } from '../constants/Config';

const SOSButton = ({
    onSOSTrigger,
    size = 'large', // small, medium, large
    style,
}) => {
    const [isPressed, setIsPressed] = useState(false);
    const [progress, setProgress] = useState(0);
    const progressAnim = useRef(new Animated.Value(0)).current;
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const timerRef = useRef(null);
    const intervalRef = useRef(null);

    const getSizeStyles = () => {
        switch (size) {
            case 'small':
                return { size: 60, iconSize: 24, fontSize: 10 };
            case 'medium':
                return { size: 80, iconSize: 32, fontSize: 12 };
            default:
                return { size: 100, iconSize: 40, fontSize: 14 };
        }
    };

    const sizeConfig = getSizeStyles();

    useEffect(() => {
        // Pulsing animation
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();

        return () => pulse.stop();
    }, []);

    const handlePressIn = () => {
        setIsPressed(true);
        setProgress(0);
        progressAnim.setValue(0);

        // Start timer for 5 seconds
        let progressValue = 0;
        intervalRef.current = setInterval(() => {
            progressValue += 100 / (SOS_CONFIG.LONG_PRESS_DURATION / 100);
            setProgress(Math.min(progressValue, 100));
            progressAnim.setValue(Math.min(progressValue / 100, 1));
            Vibration.vibrate(50); // Haptic feedback
        }, 100);

        timerRef.current = setTimeout(() => {
            // SOS Triggered!
            Vibration.vibrate([0, 500, 100, 500]); // Strong vibration pattern
            setIsPressed(false);
            setProgress(0);
            progressAnim.setValue(0);
            clearInterval(intervalRef.current);

            if (onSOSTrigger) {
                onSOSTrigger();
            }
        }, SOS_CONFIG.LONG_PRESS_DURATION);
    };

    const handlePressOut = () => {
        setIsPressed(false);
        setProgress(0);
        progressAnim.setValue(0);

        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    const progressRotation = progressAnim.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
    });

    return (
        <TouchableWithoutFeedback
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
        >
            <View style={[styles.container, style]}>
                {/* Pulse Animation */}
                <Animated.View
                    style={[
                        styles.pulseRing,
                        {
                            width: sizeConfig.size + 40,
                            height: sizeConfig.size + 40,
                            borderRadius: (sizeConfig.size + 40) / 2,
                            transform: [{ scale: pulseAnim }],
                        },
                    ]}
                />

                {/* Progress Ring */}
                {isPressed && (
                    <View
                        style={[
                            styles.progressRing,
                            {
                                width: sizeConfig.size + 20,
                                height: sizeConfig.size + 20,
                                borderRadius: (sizeConfig.size + 20) / 2,
                            },
                        ]}
                    >
                        <Animated.View
                            style={[
                                styles.progressFill,
                                {
                                    width: sizeConfig.size + 20,
                                    height: sizeConfig.size + 20,
                                    borderRadius: (sizeConfig.size + 20) / 2,
                                    transform: [{ rotate: progressRotation }],
                                },
                            ]}
                        />
                    </View>
                )}

                {/* Main Button */}
                <LinearGradient
                    colors={isPressed ? ['#FF0000', '#CC0000'] : Gradients.sos}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[
                        styles.button,
                        {
                            width: sizeConfig.size,
                            height: sizeConfig.size,
                            borderRadius: sizeConfig.size / 2,
                        },
                        isPressed && styles.buttonPressed,
                    ]}
                >
                    <Ionicons
                        name="warning"
                        size={sizeConfig.iconSize}
                        color={Colors.white}
                    />
                    <Text style={[styles.buttonText, { fontSize: sizeConfig.fontSize }]}>
                        {isPressed ? `${Math.round(progress)}%` : 'SOS'}
                    </Text>
                </LinearGradient>

                {/* Instructions */}
                {size === 'large' && (
                    <Text style={styles.instructions}>
                        {isPressed ? 'Keep holding...' : 'Hold for 5 seconds'}
                    </Text>
                )}
            </View>
        </TouchableWithoutFeedback>
    );
};

// Bottom Tab SOS Button
export const TabSOSButton = ({ onPress }) => {
    const pulseAnim = useRef(new Animated.Value(1)).current;

    useEffect(() => {
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.15,
                    duration: 600,
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 600,
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();
        return () => pulse.stop();
    }, []);

    return (
        <TouchableWithoutFeedback onPress={onPress}>
            <View style={styles.tabButtonContainer}>
                <Animated.View
                    style={[
                        styles.tabPulse,
                        { transform: [{ scale: pulseAnim }] },
                    ]}
                />
                <LinearGradient
                    colors={Gradients.sos}
                    style={styles.tabButton}
                >
                    <Ionicons name="warning" size={28} color={Colors.white} />
                </LinearGradient>
            </View>
        </TouchableWithoutFeedback>
    );
};

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    pulseRing: {
        position: 'absolute',
        backgroundColor: Colors.sosLight + '30',
    },
    progressRing: {
        position: 'absolute',
        backgroundColor: Colors.white,
        borderWidth: 3,
        borderColor: Colors.sosLight,
    },
    progressFill: {
        borderWidth: 3,
        borderColor: Colors.sos,
        borderBottomColor: 'transparent',
        borderLeftColor: 'transparent',
    },
    button: {
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.sos,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
    },
    buttonPressed: {
        transform: [{ scale: 0.95 }],
    },
    buttonText: {
        color: Colors.white,
        fontWeight: '800',
        marginTop: 4,
    },
    instructions: {
        marginTop: 16,
        fontSize: 14,
        color: Colors.textSecondary,
        fontWeight: '500',
    },

    // Tab Button
    tabButtonContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -30,
    },
    tabPulse: {
        position: 'absolute',
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: Colors.sosLight + '40',
    },
    tabButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.sos,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.4,
        shadowRadius: 8,
        elevation: 6,
    },
});

export default SOSButton;
