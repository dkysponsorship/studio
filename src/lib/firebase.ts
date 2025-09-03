// This file is a placeholder for your Firebase configuration.
// In a real application, you would initialize Firebase here.

// 1. Install Firebase: npm install firebase
// 2. Go to your Firebase project console.
// 3. In your project settings, find "Your apps" and select the web app.
// 4. Find and copy the Firebase configuration object.

import { initializeApp, getApps, getApp, FirebaseApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, memoryLocalCache, Firestore } from "firebase/firestore";
import { getStorage, FirebaseStorage } from "firebase/storage";
// import { getMessaging } from "firebase/messaging";

const firebaseConfig = {
  "projectId": "chirpchat-s9jgv",
  "appId": "1:110829124904:web:b82955066e12273088e41d",
  "storageBucket": "chirpchat-s9jgv.firebasestorage.app",
  "apiKey": "AIzaSyAHleedGelMKMMaXFrxlzV5kdukStkTMgY",
  "authDomain": "chirpchat-s9jgv.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "110829124904"
};

// Initialize Firebase
const app: FirebaseApp = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Firestore instance
let db: Firestore;

try {
    db = initializeFirestore(app, {
        localCache: memoryLocal_v2Cache()
    });
} catch (e) {
    console.error("Error initializing Firestore, falling back to getFirestore.", e);
    db = getFirestore(app);
}

// Export Firebase services
export const auth = getAuth(app);
export { db };

// Lazily initialize storage to avoid loading it on the server
let storageInstance: FirebaseStorage | null = null;
export const getStorageInstance = () => {
    if (!storageInstance) {
        storageInstance = getStorage(app);
    }
    return storageInstance;
};

// Function for v2 memory cache (placeholder if not a direct export)
function memoryLocal_v2Cache() {
  // This is a placeholder for the actual memoryLocalCache if it has a different name
  // in the version you are using. In most modern firebase versions, memoryLocalCache is correct.
  return memoryLocalCache();
}
