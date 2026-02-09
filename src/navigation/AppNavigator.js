// App Navigator - Main Navigation Setup

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { USER_ROLES } from '../constants/Config';
import { FullScreenLoading } from '../components/LoadingSpinner';

// Auth Screens
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import UserSignupScreen from '../screens/auth/UserSignupScreen';
import RiderSignupScreen from '../screens/auth/RiderSignupScreen';
import OTPScreen from '../screens/auth/OTPScreen';
import PhoneLoginScreen from '../screens/auth/PhoneLoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import CompleteProfileScreen from '../screens/auth/CompleteProfileScreen';

// User Screens
import UserNavigator from './UserNavigator';

// Rider Screens
import RiderNavigator from './RiderNavigator';

// Admin Screens
import AdminNavigator from './AdminNavigator';

const Stack = createNativeStackNavigator();

const AuthStack = () => (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="PhoneLogin" component={PhoneLoginScreen} />
        <Stack.Screen name="UserSignup" component={UserSignupScreen} />
        <Stack.Screen name="RiderSignup" component={RiderSignupScreen} />
        <Stack.Screen name="OTP" component={OTPScreen} />
        <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
        <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
    </Stack.Navigator>
);

const AppNavigator = () => {
    const { isAuthenticated, loading, userRole } = useAuth();

    if (loading) {
        return <FullScreenLoading visible message="Loading..." />;
    }

    const getNavigator = () => {
        if (!isAuthenticated) {
            return <AuthStack />;
        }

        switch (userRole) {
            case USER_ROLES.ADMIN:
                return <AdminNavigator />;
            case USER_ROLES.RIDER:
                return <RiderNavigator />;
            case USER_ROLES.USER:
            default:
                return <UserNavigator />;
        }
    };

    return (
        <NavigationContainer>
            {getNavigator()}
        </NavigationContainer>
    );
};

export default AppNavigator;
