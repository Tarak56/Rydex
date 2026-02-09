// Login Screen for SAFRA App

import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Modal,
    Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'expo-status-bar';
import { Colors, Gradients } from '../../constants/Colors';
import { VALIDATION } from '../../constants/Config';
import { useAuth } from '../../context/AuthContext';
import Button from '../../components/Button';
import Input from '../../components/Input';
import { FullScreenLoading } from '../../components/LoadingSpinner';

const LoginScreen = ({ navigation }) => {
    const { login, loginRider } = useAuth();
    const [loginType, setLoginType] = useState('user'); // 'user' or 'rider'
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [showErrorPopup, setShowErrorPopup] = useState(false);
    const [errorPopupMessage, setErrorPopupMessage] = useState('');

    const validateForm = () => {
        const newErrors = {};

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!VALIDATION.EMAIL_REGEX.test(email)) {
            newErrors.email = 'Please enter a valid email';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < VALIDATION.MIN_PASSWORD_LENGTH) {
            newErrors.password = `Password must be at least ${VALIDATION.MIN_PASSWORD_LENGTH} characters`;
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const getErrorMessage = (error) => {
        if (error?.includes('invalid-credential') || error?.includes('wrong-password')) {
            return 'Invalid email or password. Please check your credentials and try again.';
        } else if (error?.includes('user-not-found')) {
            return 'No account found with this email. Please sign up first.';
        } else if (error?.includes('too-many-requests')) {
            return 'Too many failed attempts. Please try again later.';
        } else if (error?.includes('network-request-failed')) {
            return 'Network error. Please check your internet connection.';
        } else if (error?.includes('wrong-role')) {
            return `This account is not registered as a ${loginType}. Please select the correct login type.`;
        }
        return error || 'Login failed. Please try again.';
    };

    const handleLogin = async () => {
        if (!validateForm()) return;

        setLoading(true);
        setErrors({});

        try {
            // Use the appropriate login function based on selected type
            const result = await login(email.trim(), password, loginType);

            if (result.success) {
                // Navigation will be handled by AppNavigator based on auth state
            } else {
                const errorMessage = getErrorMessage(result.error);
                setErrors({ general: errorMessage });
                setErrorPopupMessage(errorMessage);
                setShowErrorPopup(true);
            }
        } catch (error) {
            const errorMessage = 'An unexpected error occurred. Please try again.';
            setErrors({ general: errorMessage });
            setErrorPopupMessage(errorMessage);
            setShowErrorPopup(true);
        } finally {
            setLoading(false);
        }
    };

    const handleCloseErrorPopup = () => {
        setShowErrorPopup(false);
        setPassword('');
    };

    return (
        <View style={styles.container}>
            <StatusBar style="light" />
            <FullScreenLoading visible={loading} message="Signing in..." />

            {/* Error Popup Modal */}
            <Modal
                visible={showErrorPopup}
                transparent={true}
                animationType="fade"
                onRequestClose={handleCloseErrorPopup}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContainer}>
                        <View style={styles.modalIconContainer}>
                            <View style={styles.modalIconCircle}>
                                <Ionicons name="close" size={40} color={Colors.white} />
                            </View>
                        </View>
                        <Text style={styles.modalTitle}>Login Failed</Text>
                        <Text style={styles.modalMessage}>{errorPopupMessage}</Text>
                        <TouchableOpacity
                            style={styles.modalButton}
                            onPress={handleCloseErrorPopup}
                        >
                            <LinearGradient
                                colors={loginType === 'user' ? Gradients.primary : ['#4A90D9', '#357ABD']}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={styles.modalButtonGradient}
                            >
                                <Text style={styles.modalButtonText}>Try Again</Text>
                            </LinearGradient>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Header Gradient */}
            <LinearGradient
                colors={loginType === 'user' ? Gradients.primary : ['#4A90D9', '#357ABD']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.header}
            >
                <View style={styles.headerContent}>
                    <View style={styles.logoContainer}>
                        <View style={styles.logo}>
                            <Ionicons
                                name={loginType === 'user' ? 'person' : 'car'}
                                size={36}
                                color={loginType === 'user' ? Colors.primary : '#4A90D9'}
                            />
                        </View>
                    </View>
                    <Text style={styles.welcomeText}>
                        {loginType === 'user' ? 'Welcome Back' : 'Rider Login'}
                    </Text>
                    <Text style={styles.subtitleText}>
                        {loginType === 'user'
                            ? 'Sign in to continue your safe journey'
                            : 'Sign in to start accepting rides'}
                    </Text>
                </View>
                <View style={styles.headerCurve} />
            </LinearGradient>

            {/* Form */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.formContainer}
            >
                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Login Type Toggle */}
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity
                            style={[
                                styles.toggleButton,
                                loginType === 'user' && styles.toggleButtonActive,
                            ]}
                            onPress={() => setLoginType('user')}
                        >
                            <Ionicons
                                name="person"
                                size={20}
                                color={loginType === 'user' ? Colors.white : Colors.gray500}
                            />
                            <Text style={[
                                styles.toggleText,
                                loginType === 'user' && styles.toggleTextActive
                            ]}>
                                User
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[
                                styles.toggleButton,
                                loginType === 'rider' && styles.toggleButtonActiveRider,
                            ]}
                            onPress={() => setLoginType('rider')}
                        >
                            <Ionicons
                                name="car"
                                size={20}
                                color={loginType === 'rider' ? Colors.white : Colors.gray500}
                            />
                            <Text style={[
                                styles.toggleText,
                                loginType === 'rider' && styles.toggleTextActive
                            ]}>
                                Rider
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <Input
                        label="Email"
                        value={email}
                        onChangeText={setEmail}
                        placeholder="Enter your email"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        error={errors.email}
                        iconName="mail-outline"
                    />

                    <Input
                        label="Password"
                        value={password}
                        onChangeText={setPassword}
                        placeholder="Enter your password"
                        secureTextEntry
                        error={errors.password}
                        iconName="lock-closed-outline"
                    />

                    <TouchableOpacity
                        style={styles.forgotPassword}
                        onPress={() => navigation.navigate('ForgotPassword')}
                    >
                        <Text style={[
                            styles.forgotPasswordText,
                            loginType === 'rider' && { color: '#4A90D9' }
                        ]}>Forgot Password?</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleLogin} style={styles.loginButton}>
                        <LinearGradient
                            colors={loginType === 'user' ? Gradients.primary : ['#4A90D9', '#357ABD']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 0 }}
                            style={styles.loginButtonGradient}
                        >
                            <Text style={styles.loginButtonText}>
                                {loginType === 'user' ? 'Sign In as User' : 'Sign In as Rider'}
                            </Text>
                        </LinearGradient>
                    </TouchableOpacity>

                    <View style={styles.divider}>
                        <View style={styles.dividerLine} />
                        <Text style={styles.dividerText}>or</Text>
                        <View style={styles.dividerLine} />
                    </View>

                    {/* Phone Login Option */}
                    <TouchableOpacity
                        onPress={() => navigation.navigate('PhoneLogin', { loginType })}
                        style={[
                            styles.phoneLoginBtn,
                            { borderColor: loginType === 'user' ? Colors.primary : '#4A90D9' }
                        ]}
                    >
                        <Ionicons
                            name="call-outline"
                            size={20}
                            color={loginType === 'user' ? Colors.primary : '#4A90D9'}
                        />
                        <Text style={[
                            styles.phoneLoginText,
                            { color: loginType === 'user' ? Colors.primary : '#4A90D9' }
                        ]}>
                            Sign in with Phone
                        </Text>
                    </TouchableOpacity>

                    {/* Signup Links */}
                    <View style={styles.signupContainer}>
                        <Text style={styles.signupText}>Don't have an account?</Text>
                    </View>

                    <View style={styles.signupButtons}>
                        <TouchableOpacity
                            style={styles.signupOption}
                            onPress={() => navigation.navigate('UserSignup')}
                        >
                            <LinearGradient
                                colors={['#FFF5F8', '#FFF5F8']}
                                style={styles.signupIconBg}
                            >
                                <Ionicons name="person-outline" size={24} color={Colors.primary} />
                            </LinearGradient>
                            <Text style={styles.signupOptionText}>User</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.signupOption}
                            onPress={() => navigation.navigate('RiderSignup')}
                        >
                            <LinearGradient
                                colors={['#E8F4FD', '#E8F4FD']}
                                style={styles.signupIconBg}
                            >
                                <Ionicons name="car-outline" size={24} color="#4A90D9" />
                            </LinearGradient>
                            <Text style={styles.signupOptionText}>Rider</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        paddingTop: 60,
        paddingBottom: 60,
        paddingHorizontal: 20,
    },
    headerContent: {
        alignItems: 'center',
    },
    headerCurve: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: 30,
        backgroundColor: Colors.background,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
    },
    logoContainer: {
        marginBottom: 16,
    },
    logo: {
        width: 70,
        height: 70,
        borderRadius: 35,
        backgroundColor: Colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    welcomeText: {
        fontSize: 28,
        fontWeight: '700',
        color: Colors.white,
        marginBottom: 8,
    },
    subtitleText: {
        fontSize: 15,
        color: Colors.white,
        opacity: 0.9,
    },
    formContainer: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 40,
    },
    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: Colors.gray100,
        borderRadius: 12,
        padding: 4,
        marginBottom: 20,
    },
    toggleButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 10,
        gap: 8,
    },
    toggleButtonActive: {
        backgroundColor: Colors.primary,
    },
    toggleButtonActiveRider: {
        backgroundColor: '#4A90D9',
    },
    toggleText: {
        fontSize: 15,
        fontWeight: '600',
        color: Colors.gray500,
    },
    toggleTextActive: {
        color: Colors.white,
    },
    errorBox: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.errorLight,
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        marginBottom: 20,
    },
    errorBoxText: {
        color: Colors.error,
        fontSize: 14,
        marginLeft: 10,
        flex: 1,
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 24,
        marginTop: -8,
    },
    forgotPasswordText: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '600',
    },
    loginButton: {
        marginBottom: 24,
        borderRadius: 12,
        overflow: 'hidden',
    },
    loginButtonGradient: {
        paddingVertical: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    loginButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
    phoneLoginBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 12,
        borderWidth: 2,
        gap: 8,
        backgroundColor: Colors.white,
    },
    phoneLoginText: {
        fontSize: 16,
        fontWeight: '600',
    },
    divider: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: Colors.gray200,
    },
    dividerText: {
        color: Colors.textSecondary,
        paddingHorizontal: 16,
        fontSize: 14,
    },
    signupContainer: {
        alignItems: 'center',
        marginTop: 24,
        marginBottom: 16,
    },
    signupText: {
        color: Colors.textSecondary,
        fontSize: 15,
    },
    signupButtons: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 40,
    },
    signupOption: {
        alignItems: 'center',
    },
    signupIconBg: {
        width: 60,
        height: 60,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
        borderWidth: 2,
        borderColor: Colors.primary + '30',
    },
    signupOptionText: {
        fontSize: 14,
        color: Colors.textPrimary,
        fontWeight: '600',
    },
    // Error Popup Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    modalContainer: {
        backgroundColor: Colors.white,
        borderRadius: 24,
        padding: 24,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        shadowColor: Colors.black,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.25,
        shadowRadius: 20,
        elevation: 10,
    },
    modalIconContainer: {
        marginBottom: 20,
    },
    modalIconCircle: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#E91E63',
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#E91E63',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: Colors.textPrimary,
        marginBottom: 12,
        textAlign: 'center',
    },
    modalMessage: {
        fontSize: 15,
        color: Colors.textSecondary,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
        paddingHorizontal: 10,
    },
    modalButton: {
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
    },
    modalButtonGradient: {
        paddingVertical: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 12,
    },
    modalButtonText: {
        color: Colors.white,
        fontSize: 16,
        fontWeight: '700',
    },
});

export default LoginScreen;
