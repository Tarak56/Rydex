// Onboarding Screen for SAFRA App

import React, { useState, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Dimensions,
    FlatList,
    Animated,
    TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors, Gradients } from '../constants/Colors';
import Button from '../components/Button';

const { width, height } = Dimensions.get('window');

const onboardingData = [
    {
        id: '1',
        title: 'Safe Rides, Always',
        description: 'Book verified women-friendly rides with real-time tracking and safety features.',
        icon: 'car',
        iconType: 'ionicons',
        gradient: ['#E91E63', '#C2185B'],
    },
    {
        id: '2',
        title: 'SOS Emergency',
        description: 'One-tap SOS alerts instantly notify your emergency contacts and authorities.',
        icon: 'shield-checkmark',
        iconType: 'ionicons',
        gradient: ['#FF5722', '#E64A19'],
    },
    {
        id: '3',
        title: 'Verified Riders',
        description: 'All riders are background-verified with Aadhaar and driving license checks.',
        icon: 'account-check',
        iconType: 'material',
        gradient: ['#9C27B0', '#7B1FA2'],
    },
    {
        id: '4',
        title: 'Live Tracking',
        description: 'Share your ride status with family and friends in real-time.',
        icon: 'location',
        iconType: 'ionicons',
        gradient: ['#2196F3', '#1976D2'],
    },
];

const OnboardingScreen = ({ navigation }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const flatListRef = useRef(null);
    const scrollX = useRef(new Animated.Value(0)).current;

    const handleNext = () => {
        if (currentIndex < onboardingData.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        }
    };

    const handleSkip = async () => {
        await AsyncStorage.setItem('onboardingComplete', 'true');
        navigation.replace('Login');
    };

    const handleGetStarted = async () => {
        await AsyncStorage.setItem('onboardingComplete', 'true');
        navigation.replace('Login');
    };

    const renderItem = ({ item, index }) => {
        const inputRange = [
            (index - 1) * width,
            index * width,
            (index + 1) * width,
        ];

        const scale = scrollX.interpolate({
            inputRange,
            outputRange: [0.8, 1, 0.8],
            extrapolate: 'clamp',
        });

        const opacity = scrollX.interpolate({
            inputRange,
            outputRange: [0.5, 1, 0.5],
            extrapolate: 'clamp',
        });

        return (
            <View style={styles.slide}>
                <Animated.View
                    style={[
                        styles.iconContainer,
                        { transform: [{ scale }], opacity },
                    ]}
                >
                    <LinearGradient
                        colors={item.gradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.iconGradient}
                    >
                        {item.iconType === 'material' ? (
                            <MaterialCommunityIcons
                                name={item.icon}
                                size={80}
                                color={Colors.white}
                            />
                        ) : (
                            <Ionicons
                                name={item.icon}
                                size={80}
                                color={Colors.white}
                            />
                        )}
                    </LinearGradient>
                </Animated.View>

                <Animated.View style={[styles.textContainer, { opacity }]}>
                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.description}>{item.description}</Text>
                </Animated.View>
            </View>
        );
    };

    const renderDots = () => {
        return (
            <View style={styles.dotsContainer}>
                {onboardingData.map((_, index) => {
                    const inputRange = [
                        (index - 1) * width,
                        index * width,
                        (index + 1) * width,
                    ];

                    const dotScale = scrollX.interpolate({
                        inputRange,
                        outputRange: [1, 2.5, 1],
                        extrapolate: 'clamp',
                    });

                    const dotOpacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.4, 1, 0.4],
                        extrapolate: 'clamp',
                    });

                    return (
                        <Animated.View
                            key={index}
                            style={[
                                styles.dot,
                                {
                                    transform: [{ scaleX: dotScale }],
                                    opacity: dotOpacity,
                                    backgroundColor: Colors.primary,
                                },
                            ]}
                        />
                    );
                })}
            </View>
        );
    };

    const isLastSlide = currentIndex === onboardingData.length - 1;

    return (
        <View style={styles.container}>
            <StatusBar style="dark" />

            {/* Skip Button */}
            {!isLastSlide && (
                <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
                    <Text style={styles.skipText}>Skip</Text>
                </TouchableOpacity>
            )}

            {/* Slides */}
            <Animated.FlatList
                ref={flatListRef}
                data={onboardingData}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                bounces={false}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                    { useNativeDriver: true }
                )}
                onMomentumScrollEnd={(e) => {
                    const newIndex = Math.round(e.nativeEvent.contentOffset.x / width);
                    setCurrentIndex(newIndex);
                }}
                scrollEventThrottle={16}
            />

            {/* Dots */}
            {renderDots()}

            {/* Buttons */}
            <View style={styles.buttonContainer}>
                {isLastSlide ? (
                    <Button
                        title="Get Started"
                        onPress={handleGetStarted}
                        size="large"
                        style={styles.button}
                    />
                ) : (
                    <Button
                        title="Next"
                        onPress={handleNext}
                        size="large"
                        style={styles.button}
                        icon={<Ionicons name="arrow-forward" size={20} color={Colors.white} />}
                        iconPosition="right"
                    />
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    skipButton: {
        position: 'absolute',
        top: 60,
        right: 20,
        zIndex: 10,
        padding: 10,
    },
    skipText: {
        fontSize: 16,
        color: Colors.textSecondary,
        fontWeight: '500',
    },
    slide: {
        width,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 40,
    },
    iconContainer: {
        marginBottom: 60,
    },
    iconGradient: {
        width: 160,
        height: 160,
        borderRadius: 80,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
    },
    textContainer: {
        alignItems: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: Colors.textPrimary,
        textAlign: 'center',
        marginBottom: 16,
    },
    description: {
        fontSize: 16,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 24,
    },
    dotsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 40,
    },
    dot: {
        width: 10,
        height: 8,
        borderRadius: 4,
        marginHorizontal: 4,
    },
    buttonContainer: {
        paddingHorizontal: 20,
        paddingBottom: 40,
    },
    button: {
        width: '100%',
    },
});

export default OnboardingScreen;
