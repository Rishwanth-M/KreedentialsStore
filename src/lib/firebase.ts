import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: "AIzaSyAZobP5__AqLGPtMvzaZSCNJhmp5AQTi9M",
  authDomain: "kreedentials-69e43.firebaseapp.com",
  projectId: "kreedentials-69e43",
  storageBucket: "kreedentials-69e43.firebasestorage.app",
  messagingSenderId: "904206212599",
  appId: "1:904206212599:web:f866b534ee3bec86bbe2f2",
  measurementId: "G-8EHD2N0SXQ"
};

const app = initializeApp(firebaseConfig)
export const auth = getAuth(app)
export const db = getFirestore(app)
