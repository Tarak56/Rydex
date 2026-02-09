// Auth Context for SAFRA App

import React, { createContext, useState, useContext, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth } from '../services/firebase';
import AuthService from '../services/AuthService';
import { USER_ROLES } from '../constants/Config';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [userData, setUserData] = useState(null);
    const [userRole, setUserRole] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                setUser(firebaseUser);
                await loadUserData(firebaseUser.uid);
                setIsAuthenticated(true);
            } else {
                setUser(null);
                setUserData(null);
                setUserRole(null);
                setIsAuthenticated(false);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const loadUserData = async (uid) => {
        if (!uid) {
            console.warn('loadUserData called without uid');
            return;
        }
        try {
            // Try to get user data first
            let data = await AuthService.getUserData(uid);
            if (data) {
                setUserData(data);
                setUserRole(USER_ROLES.USER);
                await AsyncStorage.setItem('userRole', USER_ROLES.USER);
                return;
            }

            // Try rider data
            data = await AuthService.getRiderData(uid);
            if (data) {
                setUserData(data);
                setUserRole(USER_ROLES.RIDER);
                await AsyncStorage.setItem('userRole', USER_ROLES.RIDER);
                return;
            }

            // Try admin data
            data = await AuthService.getAdminData(uid);
            if (data) {
                setUserData(data);
                setUserRole(USER_ROLES.ADMIN);
                await AsyncStorage.setItem('userRole', USER_ROLES.ADMIN);
                return;
            }
        } catch (error) {
            console.error('Load User Data Error:', error);
        }
    };

    const signupUser = async (data) => {
        const result = await AuthService.signupUser(data);
        if (result.success) {
            await loadUserData(result.user.uid);
        }
        return result;
    };

    const signupRider = async (data) => {
        const result = await AuthService.signupRider(data);
        if (result.success) {
            await loadUserData(result.user.uid);
        }
        return result;
    };

    const login = async (email, password, expectedRole = null) => {
        const result = await AuthService.login(email, password, expectedRole);
        if (result.success) {
            setUserData(result.userData);
            setUserRole(result.role);
            await AsyncStorage.setItem('userRole', result.role);
        }
        return result;
    };

    const logout = async () => {
        const result = await AuthService.logout();
        if (result.success) {
            setUser(null);
            setUserData(null);
            setUserRole(null);
            await AsyncStorage.removeItem('userRole');
        }
        return result;
    };

    const updateProfile = async (data) => {
        if (userRole === USER_ROLES.USER) {
            const result = await AuthService.updateUserProfile(user?.uid, data);
            if (result.success) {
                await loadUserData(user?.uid);
            }
            return result;
        } else if (userRole === USER_ROLES.RIDER) {
            const result = await AuthService.updateRiderProfile(user?.uid, data);
            if (result.success) {
                await loadUserData(user?.uid);
            }
            return result;
        }
        return { success: false, error: 'Invalid role' };
    };

    // Demo mode: Login with phone (sets user directly without Firebase Auth)
    const loginWithPhone = async (uid, phone) => {
        try {
            // Get user data from Firestore
            const data = await AuthService.getUserData(uid);
            if (data) {
                setUser({ uid, phone }); // Set a mock user object
                setUserData(data);
                setUserRole(USER_ROLES.USER);
                setIsAuthenticated(true);
                await AsyncStorage.setItem('userRole', USER_ROLES.USER);
                await AsyncStorage.setItem('demoUid', uid);
                return { success: true };
            }
            return { success: false, error: 'User not found' };
        } catch (error) {
            console.error('Login With Phone Error:', error);
            return { success: false, error: error.message };
        }
    };

    // Demo mode logout
    const demoLogout = async () => {
        setUser(null);
        setUserData(null);
        setUserRole(null);
        setIsAuthenticated(false);
        await AsyncStorage.removeItem('userRole');
        await AsyncStorage.removeItem('demoUid');
    };

    const value = {
        user,
        userData,
        userRole,
        loading,
        isAuthenticated,
        signupUser,
        signupRider,
        login,
        logout: async () => {
            // Try Firebase logout first, then demo logout
            const result = await AuthService.logout();
            await demoLogout();
            return result;
        },
        updateProfile,
        refreshUserData: () => loadUserData(user?.uid),
        loginWithPhone, // For demo mode
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default AuthContext;
