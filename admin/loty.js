
import { auth, db } from "../js/firebase.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
    collection,
    addDoc,
    getDocs,
    deleteDoc,
    doc,
    serverTimestamp,
    getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// =====================================
// KONFIGURACJA
// =====================================

const adminUID = "tpBMLNwR86XYpzQSDNRsHlZbBOA3";

const flightForm = document.getElementById("flightForm");
const flightList = document.getElementById("flightList");
const flightMessage = document.getElementById("flightMessage");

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

        await pobierzLoty();

    } catch (error) {

        console.error(error);

        flightList.textContent =
            "Brak uprawnień do zarządzania lotami.";

    }

});

// =====================================
// DODAWANIE LOTU
// =====================================

flightForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!adminReady) {
        flightMessage.textContent = "Brak uprawnień.";
        return;
    }

    const lot = {
        flightNumber: document.getElementById("flightNumber").value.trim(),
        airline: document.getElementById("airline").value.trim(),
        destination: document.getElementById("destination").value.trim(),
        time: document.getElementById("flightTime").value,
        type: document.getElementById("flightType").value,
        terminal: document.getElementById("terminal").value.trim(),
        gate: document.getElementById("gate").value.trim(),
        status: document.getElementById("flightStatus").value,
        createdAt: serverTimestamp()
    };

    try {

        await addDoc(collection(db, "flights"), lot);

        flightMessage.textContent = "Lot został dodany!";

        flightForm.reset();

        await pobierzLoty();

    } catch (error) {

        console.error(error);

        flightMessage.textContent =
            "Nie udało się dodać lotu. Sprawdź uprawnienia Firestore.";

    }

});

// =====================================
// POBIERANIE LOTÓW
// =====================================

async function pobierzLoty() {

    flightList.textContent = "Ładowanie lotów...";

    try {

        const wynik = await getDocs(collection(db, "flights"));

        flightList.replaceChildren();

        if (wynik.empty) {
            flightList.textContent = "Nie dodano jeszcze żadnych lotów.";
            return;
        }

        wynik.forEach((lotDoc) => {

            const lot = lotDoc.data();

            const element = document.createElement("div");
            element.className = "dashboard-card";

            const opis = document.createElement("p");

            opis.textContent =
                `${lot.type === "arrival" ? "PRZYLOT" : "ODLOT"} | ` +
                `${lot.flightNumber} | ${lot.airline} | ` +
                `${lot.destination} | ${lot.time} | ` +
                `Terminal ${lot.terminal} | Brama ${lot.gate || "—"} | ` +
                `${lot.status}`;

            const usunButton = document.createElement("button");

            usunButton.className = "button";
            usunButton.textContent = "Usuń lot";

            usunButton.addEventListener("click", async () => {

                if (!confirm("Czy na pewno chcesz usunąć ten lot?")) {
                    return;
                }

                try {

                    await deleteDoc(doc(db, "flights", lotDoc.id));

                    await pobierzLoty();

                } catch (error) {

                    console.error(error);

                    alert("Nie udało się usunąć lotu.");

                }

            });

            element.append(opis, usunButton);

            flightList.appendChild(element);

        });

    } catch (error) {

        console.error(error);

        flightList.textContent =
            "Nie udało się pobrać lotów z bazy danych.";

    }

}
