
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    getFirestore,
    collection,
    addDoc,
    serverTimestamp,
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyBDv5_de1gWtPGwLeShFOR5HiewIclKDGw",
    authDomain: "lotnisko-chopina-rp.firebaseapp.com",
    projectId: "lotnisko-chopina-rp",
    storageBucket: "lotnisko-chopina-rp.firebasestorage.app",
    messagingSenderId: "332337402665",
    appId: "1:332337402665:web:a318afda979e3d2225dd38"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export {
    collection,
    addDoc,
    serverTimestamp,
    doc,
    getDoc
};

console.log("Firebase połączony!");
