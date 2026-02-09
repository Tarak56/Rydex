// Authentication Service for SAFRA App

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    sendPasswordResetEmail,
    updateProfile,
    PhoneAuthProvider,
    signInWithCredential,
} from 'firebase/auth';
import {
    doc,
    setDoc,
    getDoc,
    updateDoc,
    serverTimestamp,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { COLLECTIONS, USER_ROLES, RIDER_APPROVAL_STATUS } from '../constants/Config';

class AuthService {
    // User Signup
    async signupUser(userData) {
        try {
            const { email, password, fullName, phone, aadhaar, pan, emergencyContacts } = userData;

            // Create auth user
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Update display name
            await updateProfile(user, { displayName: fullName });

            // Store user data in Firestore
            await setDoc(doc(db, COLLECTIONS.USERS, user.uid), {
                uid: user.uid,
                email,
                fullName,
                phone,
                aadhaar,
                pan: pan || null,
                emergencyContacts,
                role: USER_ROLES.USER,
                profilePhoto: null,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            return { success: true, user };
        } catch (error) {
            console.error('Signup Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Rider Signup
    async signupRider(riderData) {
        try {
            const {
                email,
                password,
                fullName,
                phone,
                aadhaar,
                drivingLicense,
                vehicleType,
                vehicleNumber,
                profilePhoto,
            } = riderData;

            // Create auth user
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Update display name
            await updateProfile(user, { displayName: fullName });

            // Store rider data in Firestore
            await setDoc(doc(db, COLLECTIONS.RIDERS, user.uid), {
                uid: user.uid,
                email,
                fullName,
                phone,
                aadhaar,
                drivingLicense,
                vehicleType,
                vehicleNumber,
                profilePhoto: profilePhoto || null,
                role: USER_ROLES.RIDER,
                approvalStatus: RIDER_APPROVAL_STATUS.PENDING,
                isOnline: false,
                rating: 0,
                totalRides: 0,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            return { success: true, user };
        } catch (error) {
            console.error('Rider Signup Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Login (for both User and Rider)
    async login(email, password, expectedRole = null) {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Check each collection for user data
            const userData = await this.getUserData(user.uid);
            const riderData = await this.getRiderData(user.uid);
            const adminData = await this.getAdminData(user.uid);

            let finalUserData = null;
            let role = null;

            // Determine the actual role based on where data exists
            if (userData) {
                finalUserData = userData;
                role = USER_ROLES.USER;
            } else if (riderData) {
                finalUserData = riderData;
                role = USER_ROLES.RIDER;
            } else if (adminData) {
                finalUserData = adminData;
                role = USER_ROLES.ADMIN;
            }

            // If no user data found in any collection, logout and return error
            if (!finalUserData) {
                await this.logout();
                return { success: false, error: 'Account data not found. Please contact support.' };
            }

            // If an expected role was specified, verify it matches
            if (expectedRole && role !== expectedRole) {
                await this.logout();
                return { success: false, error: 'wrong-role' };
            }

            return { success: true, user, userData: finalUserData, role };
        } catch (error) {
            console.error('Login Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get User Data
    async getUserData(uid) {
        try {
            if (!uid) {
                console.warn('getUserData called with undefined uid');
                return null;
            }
            const docRef = doc(db, COLLECTIONS.USERS, uid);
            const docSnap = await getDoc(docRef);
            return docSnap.exists() ? docSnap.data() : null;
        } catch (error) {
            console.error('Get User Data Error:', error);
            return null;
        }
    }

    // Get Rider Data
    async getRiderData(uid) {
        try {
            if (!uid) {
                console.warn('getRiderData called with undefined uid');
                return null;
            }
            const docRef = doc(db, COLLECTIONS.RIDERS, uid);
            const docSnap = await getDoc(docRef);
            return docSnap.exists() ? docSnap.data() : null;
        } catch (error) {
            console.error('Get Rider Data Error:', error);
            return null;
        }
    }

    // Get Admin Data
    async getAdminData(uid) {
        try {
            if (!uid) {
                console.warn('getAdminData called with undefined uid');
                return null;
            }
            const docRef = doc(db, COLLECTIONS.ADMINS, uid);
            const docSnap = await getDoc(docRef);
            return docSnap.exists() ? docSnap.data() : null;
        } catch (error) {
            console.error('Get Admin Data Error:', error);
            return null;
        }
    }

    // Logout
    async logout() {
        try {
            await signOut(auth);
            return { success: true };
        } catch (error) {
            console.error('Logout Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Forgot Password
    async forgotPassword(email) {
        try {
            await sendPasswordResetEmail(auth, email);
            return { success: true };
        } catch (error) {
            console.error('Forgot Password Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Update User Profile
    async updateUserProfile(uid, data) {
        try {
            const docRef = doc(db, COLLECTIONS.USERS, uid);
            await updateDoc(docRef, {
                ...data,
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Update Profile Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Update Rider Profile
    async updateRiderProfile(uid, data) {
        try {
            const docRef = doc(db, COLLECTIONS.RIDERS, uid);
            await updateDoc(docRef, {
                ...data,
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Update Rider Profile Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Check if user exists by phone number
    async checkUserByPhone(phone) {
        try {
            const { collection, query, where, getDocs } = await import('firebase/firestore');

            // Check in users collection
            const usersRef = collection(db, COLLECTIONS.USERS);
            const q = query(usersRef, where('phone', '==', phone));
            const querySnapshot = await getDocs(q);

            if (!querySnapshot.empty) {
                const userData = querySnapshot.docs[0].data();
                return { exists: true, role: USER_ROLES.USER, userData };
            }

            // Check in riders collection
            const ridersRef = collection(db, COLLECTIONS.RIDERS);
            const riderQuery = query(ridersRef, where('phone', '==', phone));
            const riderSnapshot = await getDocs(riderQuery);

            if (!riderSnapshot.empty) {
                const riderData = riderSnapshot.docs[0].data();
                return { exists: true, role: USER_ROLES.RIDER, userData: riderData };
            }

            return { exists: false };
        } catch (error) {
            console.error('Check User By Phone Error:', error);
            return { exists: false, error: error.message };
        }
    }

    // Create user with phone (for new phone users)
    async signupWithPhone(userData) {
        try {
            const { fullName, phone, uid } = userData;

            // Store user data in Firestore
            await setDoc(doc(db, COLLECTIONS.USERS, uid), {
                uid,
                email: null,
                fullName,
                phone,
                aadhaar: null,
                pan: null,
                emergencyContacts: [],
                role: USER_ROLES.USER,
                profilePhoto: null,
                authProvider: 'phone',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });

            return { success: true };
        } catch (error) {
            console.error('Signup With Phone Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get all pending riders for admin approval
    async getPendingRiders() {
        try {
            const { collection, query, where, getDocs } = await import('firebase/firestore');
            const ridersRef = collection(db, COLLECTIONS.RIDERS);
            const q = query(ridersRef, where('approvalStatus', '==', RIDER_APPROVAL_STATUS.PENDING));
            const querySnapshot = await getDocs(q);

            const pendingRiders = [];
            querySnapshot.forEach((doc) => {
                pendingRiders.push({ id: doc.id, ...doc.data() });
            });

            return { success: true, riders: pendingRiders };
        } catch (error) {
            console.error('Get Pending Riders Error:', error);
            return { success: false, error: error.message, riders: [] };
        }
    }

    // Approve a rider
    async approveRider(riderId) {
        try {
            const riderRef = doc(db, COLLECTIONS.RIDERS, riderId);
            await updateDoc(riderRef, {
                approvalStatus: RIDER_APPROVAL_STATUS.APPROVED,
                approvedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Approve Rider Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Reject a rider
    async rejectRider(riderId, reason = '') {
        try {
            const riderRef = doc(db, COLLECTIONS.RIDERS, riderId);
            await updateDoc(riderRef, {
                approvalStatus: RIDER_APPROVAL_STATUS.REJECTED,
                rejectionReason: reason,
                rejectedAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
            });
            return { success: true };
        } catch (error) {
            console.error('Reject Rider Error:', error);
            return { success: false, error: error.message };
        }
    }

    // Get current user
    getCurrentUser() {
        return auth.currentUser;
    }
}

export default new AuthService();
