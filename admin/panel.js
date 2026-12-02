
import { auth, db } from "../js/firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const adminStatus = document.getElementById("adminStatus");
const logoutButton = document.getElementById("logoutButton");

const adminUID = "tpBMLNwR86XYpzQSDNRsHlZbBOA3";

// =====================================
// SPRAWDZANIE DOSTĘPU
// =====================================

onAuthStateChanged(auth, async (user) => {

    if (!user) {
        window.location.href = "index.html";
        return;
    }

    if (user.uid !== adminUID) {
        await signOut(auth);
        window.location.href = "index.html";
        return;
    }

    try {

        // Sprawdzenie uprawnień również po stronie Firestore
        await getDoc(doc(db, "staff", "_admin_check"));

        adminStatus.textContent =
            "Zalogowano jako administrator.";

    } catch (error) {

        console.error(error);

        adminStatus.textContent =
            "Brak uprawnień administratora w Firestore.";

    }

});

// =====================================
// WYLOGOWANIE
// =====================================

logoutButton.addEventListener("click", async () => {

    await signOut(auth);

    window.location.href = "index.html";

});

// =====================================
// PRZYCISKI PANELU
// =====================================

document.getElementById("flightsButton").addEventListener("click", () => {
    alert("Moduł zarządzania lotami przygotujemy w następnym etapie.");
});

document.getElementById("staffButton").addEventListener("click", () => {
    alert("Moduł zarządzania pracownikami przygotujemy w następnym etapie.");
});

document.getElementById("announcementsButton").addEventListener("click", () => {
    alert("Moduł ogłoszeń przygotujemy w następnym etapie.");
});
