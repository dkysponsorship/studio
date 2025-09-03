// This file is a placeholder for your Firebase configuration.
// In a real application, you would initialize Firebase here.

// 1. Install Firebase: npm install firebase
// 2. Go to your Firebase project console.
// 3. In your project settings, find "Your apps" and select the web app.
// 4. Find and copy the Firebase configuration object.

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, initializeFirestore, memoryLocalCache, enableIndexedDbPersistence } from "firebase/firestore";
import { getStorage } from "firebase/storage";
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
const app = initializeApp(firebaseConfig);

// Initialize Firestore with offline persistence
const db = getFirestore(app);
try {
  enableIndexedDbPersistence(db)
    .catch((err) => {
      if (err.code == 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled
        // in one tab at a time.
        console.warn('Firestore persistence failed: multiple tabs open.');
      } else if (err.code == 'unimplemented') {
        // The current browser does not support all of the
        // features required to enable persistence
        console.warn('Firestore persistence not available in this browser.');
      }
    });
} catch (error) {
    console.error("Firebase persistence error", error);
}


// Export Firebase services
export const auth = getAuth(app);
export { db };
export const storage = getStorage(app);
// export const messaging = getMessaging(app);
