
import { auth, db } from "../js/firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    doc,
    getDoc,
    getDocs,
    setDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// =====================================
// KONFIGURACJA
// =====================================

const adminUID = "tpBMLNwR86XYpzQSDNRsHlZbBOA3";

const staffForm = document.getElementById("staffForm");
const staffMessage = document.getElementById("staffMessage");
const staffList = document.getElementById("staffList");

let adminReady = false;

// =====================================
// SPRAWDZANIE ADMINISTRATORA
// =====================================

onAuthStateChanged(auth, async (user) => {

    adminReady = false;

    if (!user || user.uid !== adminUID) {
        await signOut(auth);
        window.location.href = "index.html";
        return;
    }

    try {

        await getDoc(doc(db, "staff", "_admin_check"));

        adminReady = true;

        await pobierzPracownikow();

    } catch (error) {

        console.error(error);

        staffList.textContent =
            "Brak uprawnień administratora.";

    }

});

// =====================================
// DODAWANIE PRACOWNIKA
// =====================================

staffForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!adminReady) {
        staffMessage.textContent = "Brak uprawnień.";
        return;
    }

    const name = document.getElementById("employeeName").value.trim();
    const email = document.getElementById("employeeEmail").value.trim();
    const uid = document.getElementById("employeeUID").value.trim();

    if (!name || !email || !uid) {
        staffMessage.textContent = "Uzupełnij wszystkie pola.";
        return;
    }

    if (uid === adminUID) {
        staffMessage.textContent =
            "Nie można dodać administratora jako pracownika.";
        return;
    }

    try {

        await setDoc(doc(db, "staff", uid), {
            name: name,
            email: email,
            role: "employee",
            createdAt: serverTimestamp()
        });

        staffMessage.textContent =
            "Pracownik został dodany!";

        staffForm.reset();

        await pobierzPracownikow();

    } catch (error) {

        console.error(error);

        staffMessage.textContent =
            "Nie udało się dodać pracownika. Sprawdź UID i uprawnienia.";

    }

});

// =====================================
// LISTA PRACOWNIKÓW
// =====================================

async function pobierzPracownikow() {

    staffList.textContent = "Ładowanie pracowników...";

    try {

        const wynik = await getDocs(collection(db, "staff"));

        staffList.replaceChildren();

        let liczba = 0;

        wynik.forEach((pracownikDoc) => {

            const pracownik = pracownikDoc.data();

            // Pomijamy techniczny dokument kontrolny
            if (pracownikDoc.id === "_admin_check") {
                return;
            }

            liczba++;

            const karta = document.createElement("div");
            karta.className = "dashboard-card";

            const opis = document.createElement("p");

            opis.textContent =
                `${pracownik.name || "Bez nazwy"} | ` +
                `${pracownik.email || "Brak e-maila"} | ` +
                `Rola: ${pracownik.role || "Brak roli"} | ` +
                `UID: ${pracownikDoc.id}`;

            const usunButton = document.createElement("button");

            usunButton.className = "button";
            usunButton.textContent = "Usuń uprawnienia";

            usunButton.addEventListener("click", async () => {

                if (!confirm(
                    `Czy odebrać uprawnienia pracownikowi ${pracownik.name || ""}?`
                )) {
                    return;
                }

                try {

                    await deleteDoc(
                        doc(db, "staff", pracownikDoc.id)
                    );

                    await pobierzPracownikow();

                } catch (error) {

                    console.error(error);

                    alert("Nie udało się usunąć uprawnień.");

                }

            });

            karta.append(opis, usunButton);
            staffList.appendChild(karta);

        });

        if (liczba === 0) {
            staffList.textContent = "Nie dodano jeszcze pracowników.";
        }

    } catch (error) {

        console.error(error);

        staffList.textContent =
            "Nie udało się pobrać listy pracowników.";

    }

}
