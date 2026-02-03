// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyD0_4PmoIwQyryGhmp7rYokESqjsThFA2A",
  authDomain: "memo-app-da5d4.firebaseapp.com",
  projectId: "memo-app-da5d4",
  storageBucket: "memo-app-da5d4.appspot.com",
  messagingSenderId: "832134803827",
  appId: "1:832134803827:web:2cb5c0a100cf42aba85506",
  measurementId: "G-6M3C1TVQCL"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
