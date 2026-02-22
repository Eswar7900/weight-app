import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBHcVI_uc2Qq6SPg6FHH6iX7AIp8AYU5YY",
  authDomain: "weight-app-b1bde.firebaseapp.com",
  projectId: "weight-app-b1bde",
  storageBucket: "weight-app-b1bde.firebasestorage.app",
  messagingSenderId: "155453160231",
  appId: "1:155453160231:web:6d445c70bc612ac0b64702"
};


const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);