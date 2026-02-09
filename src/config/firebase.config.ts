// firebase.ts
// import { initializeApp, getApps } from "firebase/app";
import auth from "@react-native-firebase/auth";
// const firebaseConfig = {
//   apiKey: "AIzaSyAhDAnean5TYU5kvwb7cpsNTQ2JabqJ6sI",
//   authDomain: "servicesmith-de08c.firebaseapp.com",
//   projectId: "servicesmith-de08c",
//   storageBucket: "servicesmith-de08c.firebasestorage.app",
//   messagingSenderId: "805365673790",
//   appId: "1:805365673790:android:a95f9d2489fe5525ee066f",
// };

// const app = !getApps().length ? initializeApp(firebaseConfig) : getApps()[0];

export const firebaseAuth = auth();
