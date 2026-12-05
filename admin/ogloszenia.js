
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
    addDoc,
    updateDoc,
    deleteDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// =====================================
// KONFIGURACJA
// =====================================

const adminUID = "tpBMLNwR86XYpzQSDNRsHlZbBOA3";

const announcementForm = document.getElementById("announcementForm");
const announcementList = document.getElementById("announcementList");
const announcementMessage = document.getElementById("announcementMessage");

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

        await pobierzOgloszenia();

    } catch (error) {

        console.error(error);

        announcementList.textContent =
            "Brak uprawnień administratora.";

    }

});

// =====================================
// DODAWANIE OGŁOSZENIA
// =====================================

announcementForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!adminReady) {
        announcementMessage.textContent = "Brak uprawnień.";
        return;
    }

    const title = document
        .getElementById("announcementTitle")
        .value.trim();

    const category = document
        .getElementById("announcementCategory")
        .value;

    const content = document
        .getElementById("announcementContent")
        .value.trim();

    if (!title || !content) {
        announcementMessage.textContent =
            "Uzupełnij wszystkie pola.";
        return;
    }

    try {

        await addDoc(collection(db, "announcements"), {
            title,
            category,
            content,
            createdAt: serverTimestamp()
        });

        announcementMessage.textContent =
            "Ogłoszenie zostało opublikowane!";

        announcementForm.reset();

        await pobierzOgloszenia();

    } catch (error) {

        console.error(error);

        announcementMessage.textContent =
            "Nie udało się opublikować ogłoszenia.";

    }

});

// =====================================
// POBIERANIE OGŁOSZEŃ
// =====================================

async function pobierzOgloszenia() {

    announcementList.textContent = "Ładowanie ogłoszeń...";

    try {

        const wynik = await getDocs(
            collection(db, "announcements")
        );

        announcementList.replaceChildren();

        const ogloszenia = wynik.docs.sort((a, b) => {
            const dataA = a.data().createdAt?.toMillis?.() || 0;
            const dataB = b.data().createdAt?.toMillis?.() || 0;
            return dataB - dataA;
        });

        if (ogloszenia.length === 0) {
            announcementList.textContent =
                "Nie opublikowano jeszcze żadnych ogłoszeń.";
            return;
        }

        ogloszenia.forEach((ogloszenieDoc) => {

            const ogloszenie = ogloszenieDoc.data();

            const karta = document.createElement("div");
            karta.className = "dashboard-card";

            const tytul = document.createElement("h3");
            tytul.textContent = ogloszenie.title || "Bez tytułu";

            const kategoria = document.createElement("p");
            kategoria.textContent =
                "Kategoria: " + (ogloszenie.category || "Informacja");

            const tresc = document.createElement("p");
            tresc.textContent = ogloszenie.content || "";

            const edytuj = document.createElement("button");
            edytuj.className = "button";
            edytuj.textContent = "Edytuj";

            edytuj.addEventListener("click", async () => {

                const nowyTytul = prompt(
                    "Nowy tytuł:",
                    ogloszenie.title
                );

                if (nowyTytul === null) return;

                const nowaTresc = prompt(
                    "Nowa treść:",
                    ogloszenie.content
                );

                if (nowaTresc === null) return;

                if (!nowyTytul.trim() || !nowaTresc.trim()) {
                    alert("Tytuł i treść nie mogą być puste.");
                    return;
                }

                try {

                    await updateDoc(
                        doc(db, "announcements", ogloszenieDoc.id),
                        {
                            title: nowyTytul.trim(),
                            content: nowaTresc.trim(),
                            updatedAt: serverTimestamp()
                        }
                    );

                    await pobierzOgloszenia();

                } catch (error) {

                    console.error(error);
                    alert("Nie udało się edytować ogłoszenia.");

                }

            });

            const usun = document.createElement("button");
            usun.className = "button";
            usun.textContent = "Usuń";

            usun.addEventListener("click", async () => {

                if (!confirm("Czy na pewno usunąć to ogłoszenie?")) {
                    return;
                }

                try {

                    await deleteDoc(
                        doc(db, "announcements", ogloszenieDoc.id)
                    );

                    await pobierzOgloszenia();

                } catch (error) {

                    console.error(error);
                    alert("Nie udało się usunąć ogłoszenia.");

                }

            });

            karta.append(tytul, kategoria, tresc, edytuj, usun);

            announcementList.appendChild(karta);

        });

    } catch (error) {

        console.error(error);

        announcementList.textContent =
            "Nie udało się pobrać ogłoszeń.";

    }

}
