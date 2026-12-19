// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDFD-vGQm2wmSJvOPtnTxdd3nd2XHjZkh0",
  authDomain: "ministock-sistema-inventario.firebaseapp.com",
  projectId: "ministock-sistema-inventario",
  storageBucket: "ministock-sistema-inventario.firebasestorage.app",
  messagingSenderId: "648620783716",
  appId: "1:648620783716:web:59a3253c1c53f485450771"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db=getFirestore(app);

export {db};