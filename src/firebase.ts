
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyANm_N8ot3egz6ZQXm51zoHlJsnzVBzFyA",
  authDomain: "ministock-762f0.firebaseapp.com",
  projectId: "ministock-762f0",
  storageBucket: "ministock-762f0.firebasestorage.app",
  messagingSenderId: "130346941711",
  appId: "1:130346941711:web:4b33cfb0340a7aba41527a"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
