// Import Firebase modules
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyD4fb4F95l38l5XZ5c3wVvA_70win1q9aE",
  authDomain: "estimate-50952.firebaseapp.com",
  projectId: "estimate-50952",
  storageBucket: "estimate-50952.firebasestorage.app",
  messagingSenderId: "295514973216",
  appId: "1:295514973216:web:f1a2b725d289389ef58845",
  measurementId: "G-2KNZ4YFCPE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore database
const db = getFirestore(app);

// Export agar bisa dipakai modul lain
export { db };