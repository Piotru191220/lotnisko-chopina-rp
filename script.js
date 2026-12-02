
import { auth, db } from "./js/firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// =====================================
// LOTNISKO CHOPINA WARSZAWA | RP
// POŁĄCZENIE Z FIREBASE
// =====================================

console.log("LOTNISKO CHOPINA WARSZAWA | RP");

console.log("Firebase został załadowany.");

onAuthStateChanged(auth, (user) => {

    if (user) {
        console.log("Zalogowany użytkownik:", user.email);
    } else {
        console.log("Brak zalogowanego użytkownika.");
    }

});

// Sprawdzenie dostępności połączenia
if (auth && db) {
    console.log("System Firebase jest gotowy.");
}
