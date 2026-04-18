import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  "projectId": "gen-lang-client-0426445111",
  "appId": "1:1004351398853:web:35c8e55addfa47d2fea1ac",
  "apiKey": "AIzaSyBET0a18oRB0yR3B30yVDv69pbALcmZJPA",
  "authDomain": "gen-lang-client-0426445111.firebaseapp.com",
  "firestoreDatabaseId": "ai-studio-919d8d7f-80f1-4977-8a7e-104ee5b34e6d",
  "storageBucket": "gen-lang-client-0426445111.firebasestorage.app",
  "messagingSenderId": "1004351398853",
  "measurementId": ""
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
