import { initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, getReactNativePersistence, browserLocalPersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyBKSQ9r2DINWWrjxuOSf3siunJ_8RlfFhA",
  authDomain: "dlfitness-bookings.firebaseapp.com",
  projectId: "dlfitness-bookings",
  storageBucket: "dlfitness-bookings.firebasestorage.app",
  messagingSenderId: "264214664633",
  appId: "1:264214664633:web:0e9a8c9e4b7b930aea9268",
  measurementId: "G-QXHJKET22B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth with platform-specific persistence
let auth;
if (Platform.OS === 'web') {
  // Use browser persistence for web
  auth = initializeAuth(app, {
    persistence: browserLocalPersistence
  });
} else {
  // Use AsyncStorage for React Native (iOS/Android)
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage)
  });
}

// Initialize Firestore
const db = getFirestore(app);

// Initialize Functions
const functions = getFunctions(app);

// Uncomment to use local emulator during development
// if (__DEV__) {
//   connectFunctionsEmulator(functions, 'localhost', 5001);
// }

export { auth, db, functions };
export default app;
