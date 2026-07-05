/* 

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

firebase.initializeApp(firebaseConfig);

const auth = firebase.auth();
const db = firebase.firestore();*/


// Import the functions you need from the SDKs you need
//import { initializeApp } from "firebase/app";
//import { initializeApp } from "firebase/app";
//const app = initializeApp(firebaseConfig);
//const app = initializeApp(firebaseConfig);
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAyxNPx-DuxFOzCRckaX11bW11P8u2yloQ",
  authDomain: "armitage-hall.firebaseapp.com",
  projectId: "armitage-hall",
  storageBucket: "armitage-hall.firebasestorage.app",
  messagingSenderId: "911365671586",
  appId: "1:911365671586:web:0831ce68f3d9137ab9a5fb"
};
firebase.initializeApp(firebaseConfig);   // note: firebase.initializeApp, not bare initializeApp

const auth = firebase.auth();
const db = firebase.firestore();

// Initialize Firebase

