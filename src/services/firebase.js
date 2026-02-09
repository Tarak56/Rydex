// Firebase Configuration for SAFRA App
// Replace with your Firebase project credentials

import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// TODO: Replace with your Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyANylApW590Vm0AZFHL2VH0O3XwkPiMzow",
    authDomain: "safra-f591d.firebaseapp.com",
    projectId: "safra-f591d",
    storageBucket: "safra-f591d.appspot.com",
    messagingSenderId: "496089961544",
    appId: "1:496089961544:android:fb919e9fe98864c0ec747d"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with AsyncStorage persistence
const auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
});

// Initialize Firestore
const db = getFirestore(app);

// Initialize Storage
const storage = getStorage(app);

export { app, auth, db, storage };
export default app;
