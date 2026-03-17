"use client";
import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// import { getAuth } from "firebase/auth";

console.log("Firebase client is starting...");
console.log("API KEY:", process.env.NEXT_PUBLIC_FIREBASE_API_KEY);


const config = {
  apiKey: "AIzaSyBUoVTWTV93AaU2o5yzGsJIDxU9Za12YhA",
  authDomain: "butterfly-wall-d3b45.firebaseapp.com",
  projectId: "butterfly-wall-d3b45",
  storageBucket: "butterfly-wall-d3b45.appspot.com",  
  messagingSenderId: "576313395185",
  appId: "1:576313395185:web:8b78a826c9b48f4837e650",
  measurementId: "G-FX2DQ5G8PF"
};

const app = getApps().length ? getApps()[0] : initializeApp(config);

export const db = getFirestore(app);
// export const auth = getAuth(app);
