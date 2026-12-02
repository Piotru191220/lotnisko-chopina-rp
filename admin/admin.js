
import { auth, db } from "../js/firebase.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

// =====================================
// SPRAWDZANIE ADMINISTRATORA
// =====================================

async function sprawdzAdministratora(user) {

    const adminUID = "tpBMLNwR86XYpzQSDNRsHlZbBOA3";

    if (user.uid !== adminUID) {
        await signOut(auth);
        window.location.href = "../index.html";
        return false;
    }

    return true;
}

// =====================================
// SPRAWDZANIE SESJI
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (user) {
        await sprawdzAdministratora(user);
    }

});

// =====================================
// LOGOWANIE
// =====================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Logowanie...";

    try {

        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        const poprawnyAdmin = await sprawdzAdministratora(result.user);

        if (poprawnyAdmin) {
            window.location.href = "panel.html";
        }

    } catch (error) {

        console.error(error);

        loginMessage.textContent =
            "Nie udało się zalogować. Sprawdź dane logowania.";

    }

});
