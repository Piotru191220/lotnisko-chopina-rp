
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
    getDoc,
    updateDoc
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
        flightList.textContent = "Brak uprawnień do zarządzania lotami.";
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
// TWORZENIE POLA FORMULARZA
// =====================================

function dodajPole(formularz, etykieta, wartosc, nazwa, typ = "text") {
    const kontener = document.createElement("label");
    kontener.style.display = "block";
    kontener.style.marginBottom = "12px";

    const opis = document.createElement("span");
    opis.textContent = etykieta;
    opis.style.display = "block";
    opis.style.marginBottom = "5px";

    const pole = document.createElement("input");
    pole.type = typ;
    pole.name = nazwa;
    pole.value = wartosc || "";
    pole.required = true;
    pole.style.width = "100%";
    pole.style.padding = "10px";
    pole.style.boxSizing = "border-box";

    kontener.append(opis, pole);
    formularz.appendChild(kontener);

    return pole;
}

function dodajSelect(formularz, etykieta, nazwa, opcje, wybrana) {
    const kontener = document.createElement("label");
    kontener.style.display = "block";
    kontener.style.marginBottom = "12px";

    const opis = document.createElement("span");
    opis.textContent = etykieta;
    opis.style.display = "block";
    opis.style.marginBottom = "5px";

    const pole = document.createElement("select");
    pole.name = nazwa;
    pole.style.width = "100%";
    pole.style.padding = "10px";

    opcje.forEach((opcja) => {
        const element = document.createElement("option");
        element.value = opcja.value;
        element.textContent = opcja.label;

        if (opcja.value === wybrana) {
            element.selected = true;
        }

        pole.appendChild(element);
    });

    kontener.append(opis, pole);
    formularz.appendChild(kontener);

    return pole;
}

// =====================================
// EDYTOWANIE LOTU
// =====================================

function pokazFormularzEdycji(lotDoc, lot, element) {
    element.replaceChildren();

    const naglowek = document.createElement("h3");
    naglowek.textContent = "Edytuj lot";

    const formularz = document.createElement("form");

    const numer = dodajPole(
        formularz, "Numer lotu", lot.flightNumber, "flightNumber"
    );

    const linia = dodajPole(
        formularz, "Linia lotnicza", lot.airline, "airline"
    );

    const kierunek = dodajPole(
        formularz, "Kierunek", lot.destination, "destination"
    );

    const godzina = dodajPole(
        formularz, "Godzina", lot.time, "time"
    );
    godzina.type = "time";

    const typ = dodajSelect(
        formularz,
        "Rodzaj lotu",
        "type",
        [
            { value: "arrival", label: "Przylot" },
            { value: "departure", label: "Odlot" }
        ],
        lot.type
    );

    const terminal = dodajPole(
        formularz, "Terminal", lot.terminal, "terminal"
    );

    const brama = dodajPole(
        formularz, "Brama", lot.gate || "", "gate"
    );

    const status = dodajSelect(
        formularz,
        "Status lotu",
        "status",
        [
            { value: "Planowy", label: "Planowy" },
            { value: "Odprawa otwarta", label: "Odprawa otwarta" },
            { value: "Boarding rozpoczęty", label: "Boarding rozpoczęty" },
            { value: "Boarding zakończony", label: "Boarding zakończony" },
            { value: "Opóźniony", label: "Opóźniony" },
            { value: "Odwołany", label: "Odwołany" },
            { value: "Wystartował", label: "Wystartował" },
            { value: "Wylądował", label: "Wylądował" }
        ],
        lot.status || "Planowy"
    );

    const zapisz = document.createElement("button");
    zapisz.type = "submit";
    zapisz.className = "button";
    zapisz.textContent = "Zapisz zmiany";

    const anuluj = document.createElement("button");
    anuluj.type = "button";
    anuluj.className = "button";
    anuluj.textContent = "Anuluj";
    anuluj.style.marginLeft = "10px";

    const komunikat = document.createElement("p");

    formularz.append(zapisz, anuluj, komunikat);
    element.append(naglowek, formularz);

    anuluj.addEventListener("click", () => {
        pobierzLoty();
    });

    formularz.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!adminReady) {
            komunikat.textContent = "Brak uprawnień.";
            return;
        }

        zapisz.disabled = true;
        komunikat.textContent = "Zapisywanie zmian...";

        try {
            await updateDoc(doc(db, "flights", lotDoc.id), {
                flightNumber: numer.value.trim(),
                airline: linia.value.trim(),
                destination: kierunek.value.trim(),
                time: godzina.value,
                type: typ.value,
                terminal: terminal.value.trim(),
                gate: brama.value.trim(),
                status: status.value
            });

            await pobierzLoty();

        } catch (error) {
            console.error(error);
            komunikat.textContent = "Nie udało się zapisać zmian.";
            zapisz.disabled = false;
        }
    });
}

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
                `${lot.flightNumber || "—"} | ${lot.airline || "—"} | ` +
                `${lot.destination || "—"} | ${lot.time || "—"} | ` +
                `Terminal ${lot.terminal || "—"} | Brama ${lot.gate || "—"} | ` +
                `${lot.status || "Planowy"}`;

            const edytujButton = document.createElement("button");
            edytujButton.className = "button";
            edytujButton.textContent = "✏️ Edytuj lot";

            edytujButton.addEventListener("click", () => {
                pokazFormularzEdycji(lotDoc, lot, element);
            });

            const usunButton = document.createElement("button");
            usunButton.className = "button";
            usunButton.textContent = "Usuń lot";
            usunButton.style.marginLeft = "10px";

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

            element.append(opis, edytujButton, usunButton);
            flightList.appendChild(element);
        });

    } catch (error) {
        console.error(error);
        flightList.textContent =
            "Nie udało się pobrać lotów z bazy danych.";
    }
}
