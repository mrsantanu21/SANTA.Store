import { initializeApp, getApps, getApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getAnalytics, isSupported } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-analytics.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import { getStorage } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';
import * as firebaseFirestore from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js';
import * as firebaseAuth from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js';
import * as firebaseStorage from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js';

const firebaseConfig = {
  apiKey: 'AIzaSyA4Hqw5EQH2IKV5PVuL1B2XcuiqDZGUGG8',
  authDomain: 'santastore-900df.firebaseapp.com',
  projectId: 'santastore-900df',
  storageBucket: 'santastore-900df.firebasestorage.app',
  messagingSenderId: '447998717773',
  appId: '1:447998717773:web:5d6a2bea42a62afba2d104',
  measurementId: 'G-JP4QDYH3GM'
};

export const OWNER_EMAIL = 'your-owner-email@example.com';
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const analyticsPromise = isSupported().then((ok) => (ok ? getAnalytics(app) : null)).catch(() => null);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export { firebaseFirestore, firebaseAuth, firebaseStorage };
