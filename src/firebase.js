// firebase.js

// 🔹 Import Firebase functions
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";          // For Authentication
import { getFirestore } from "firebase/firestore"; // For Firestore Database (optional)
import { getStorage } from "firebase/storage";     // For Storage (optional)

// 🔹 Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA0KeTSVxb-2RY7EDecnbFKtnSmoDXTLSs",
  authDomain: "luxrent-77093.firebaseapp.com",
  projectId: "luxrent-77093",
  storageBucket: "luxrent-77093.appspot.com",
  messagingSenderId: "1083389891564",
  appId: "1:1083389891564:web:c5c6e116eb11e4f193a6c9",
  measurementId: "G-L4XG3VQBC3"
};

// 🔹 Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔹 Initialize Firebase services
export const auth = getAuth(app);       // Authentication
export const db = getFirestore(app);    // Firestore Database
export const storage = getStorage(app); // Storage

// 🔹 Default export of Firebase app (optional)
export default app;
