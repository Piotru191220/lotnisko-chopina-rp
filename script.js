
import {
    db,
    collection,
    addDoc,
    serverTimestamp
} from "./js/firebase.js";

import {
    getDocs,
    query,
    orderBy
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// =====================================
// ROK W STOPCE
// =====================================

const footerYear = document.getElementById("footerYear");

if (footerYear) {
    footerYear.textContent = new Date().getFullYear();
}

// =====================================
// TABLICE LOTÓW
// =====================================

async function pobierzLotyPubliczne() {

    const arrivalFlights = document.getElementById("arrivalFlights");
    const departureFlights = document.getElementById("departureFlights");

    if (!arrivalFlights || !departureFlights) {
        return;
    }

    try {

        const lotyQuery = query(
            collection(db, "flights"),
            orderBy("time")
        );

        const wynik = await getDocs(lotyQuery);

        arrivalFlights.replaceChildren();
        departureFlights.replaceChildren();
        function dodajNaglowek(kontener) {

    const naglowek = document.createElement("div");

    naglowek.style.display = "grid";
    naglowek.style.gridTemplateColumns = "90px 1.5fr 1.2fr 75px 75px 75px 110px";
    naglowek.style.gap = "15px";
    naglowek.style.padding = "12px 18px";
    naglowek.style.fontWeight = "bold";
    naglowek.style.color = "#102d50";
    naglowek.style.borderBottom = "2px solid #d5dce5";

    [
        "LOT",
        "LINIA",
        "KIERUNEK",
        "GODZ.",
        "TERMINAL",
        "BRAMA",
        "STATUS"
    ].forEach((tekst) => {

        const pole = document.createElement("span");
        pole.textContent = tekst;
        naglowek.appendChild(pole);

    });

    kontener.appendChild(naglowek);

}

dodajNaglowek(arrivalFlights);
dodajNaglowek(departureFlights);

        let liczbaPrzylotow = 0;
        let liczbaOdlotow = 0;

        wynik.forEach((lotDoc) => {

            const lot = lotDoc.data();

            const wiersz = document.createElement("div");
wiersz.className = "flight-row";

wiersz.style.display = "grid";
wiersz.style.gridTemplateColumns = "90px 1.5fr 1.2fr 75px 75px 75px 110px";
wiersz.style.gap = "15px";
wiersz.style.alignItems = "center";
wiersz.style.padding = "18px";
wiersz.style.marginBottom = "10px";
wiersz.style.background = "#102d50";
wiersz.style.color = "#ffffff";
wiersz.style.borderRadius = "8px";
wiersz.style.fontSize = "14px";

            const dane = [
                lot.flightNumber || "—",
                lot.airline || "—",
                lot.destination || "—",
                lot.time || "—",
                lot.terminal || "—",
                lot.gate || "—",
                lot.status || "Planowy"
            ];

            dane.forEach((wartosc) => {

                const pole = document.createElement("span");
                pole.textContent = wartosc;
                wiersz.appendChild(pole);

            });

            if (lot.type === "arrival") {
                arrivalFlights.appendChild(wiersz);
                liczbaPrzylotow++;
            }

            if (lot.type === "departure") {
                departureFlights.appendChild(wiersz);
                liczbaOdlotow++;
            }

        });

        if (liczbaPrzylotow === 0) {
            arrivalFlights.textContent = "Brak zaplanowanych przylotów.";
        }

        if (liczbaOdlotow === 0) {
            departureFlights.textContent = "Brak zaplanowanych odlotów.";
        }

    } catch (error) {

        console.error("Błąd pobierania lotów:", error);

        arrivalFlights.textContent = "Nie udało się pobrać przylotów.";
        departureFlights.textContent = "Nie udało się pobrać odlotów.";

    }

}

pobierzLotyPubliczne();

setInterval(() => {
    pobierzLotyPubliczne();
}, 30000);

async function pobierzOgloszeniaPubliczne() {
    const lista = document.getElementById("announcementPublicList");

    if (!lista) return;

    try {
        const ogloszeniaQuery = query(
            collection(db, "announcements"),
            orderBy("createdAt", "desc")
        );

        const wynik = await getDocs(ogloszeniaQuery);
        lista.replaceChildren();

        if (wynik.empty) {
            lista.textContent = "Brak aktualnych ogłoszeń.";
            return;
        }

        wynik.forEach((ogloszenieDoc) => {
            const ogloszenie = ogloszenieDoc.data();

            const karta = document.createElement("article");
            karta.className = "announcement-card";

            const tytul = document.createElement("h3");
            tytul.textContent = ogloszenie.title || "Ogłoszenie";

            const kategoria = document.createElement("p");
            kategoria.textContent = ogloszenie.category || "Informacja";

            const tresc = document.createElement("p");
            tresc.textContent = ogloszenie.content || "";

            karta.append(tytul, kategoria, tresc);
            lista.appendChild(karta);
        });

    } catch (error) {
        console.error("Błąd pobierania ogłoszeń:", error);
        lista.textContent = "Nie udało się pobrać ogłoszeń.";
    }
}

pobierzOgloszeniaPubliczne();

setInterval(() => {
    pobierzOgloszeniaPubliczne();
}, 30000);


// =====================================
// NAWIGACJA
// =====================================

// MENU HAMBURGER

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
    menuToggle.addEventListener("click", () => {
        const otwarte = mainNav.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", otwarte);
        menuToggle.textContent = otwarte ? "✕" : "☰";
    });

    mainNav.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            mainNav.classList.remove("active");
            menuToggle.textContent = "☰";
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });
}


document.querySelectorAll('nav a[href^="#"]').forEach((link) => {

    link.addEventListener("click", (event) => {

        const target = document.querySelector(link.getAttribute("href"));

        if (target) {
            event.preventDefault();
            target.scrollIntoView({ behavior: "smooth" });
        }

    });

});

// =====================================
// FORMULARZ ZGŁASZANIA BŁĘDÓW
// =====================================

const bugReportForm = document.getElementById("bugReportForm");

if (bugReportForm) {
    bugReportForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const subject = document.getElementById("bugSubject").value.trim();
        const description = document.getElementById("bugDescription").value.trim();
        const email = document.getElementById("bugEmail").value.trim();
        const message = document.getElementById("bugReportMessage");
        const button = bugReportForm.querySelector('button[type="submit"]');

        if (!subject || !description) {
            message.textContent = "Uzupełnij wymagane pola.";
            return;
        }

        button.disabled = true;
        button.textContent = "Wysyłanie...";
        message.textContent = "";

        try {
await addDoc(collection(db, "zgloszenia"), {
    subject,
    description,
    ...(email ? { email } : {}),
    status: "oczekuje",
    createdAt: serverTimestamp()
});

            message.textContent = "Dziękujemy! Zgłoszenie zostało wysłane.";
            bugReportForm.reset();

        } catch (error) {
            console.error("Błąd wysyłania zgłoszenia:", error);
            message.textContent = "Nie udało się wysłać zgłoszenia. Spróbuj ponownie.";
        } finally {
            button.disabled = false;
            button.textContent = "Wyślij zgłoszenie";
        }
    });
}



// =====================================
// FORMULARZ ZGŁASZANIA BŁĘDÓW
// =====================================

const bugReportForm = document.getElementById("bugReportForm");
const bugReportMessage = document.getElementById("bugReportMessage");

if (bugReportForm) {
    bugReportForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const subject = document.getElementById("bugSubject").value.trim();
        const description = document.getElementById("bugDescription").value.trim();
        const email = document.getElementById("bugEmail").value.trim();

        if (!subject || !description) {
            bugReportMessage.textContent = "Uzupełnij wymagane pola.";
            return;
        }

        const submitButton = bugReportForm.querySelector('button[type="submit"]');
        submitButton.disabled = true;
        submitButton.textContent = "Wysyłanie...";

        bugReportMessage.textContent = "";

        try {
            await addDoc(collection(db, "zgloszenia"), {
                nazwa: "Użytkownik strony",
                email: email,
                kategoria: subject,
                opis: description,
                status: "nowe",
                data: serverTimestamp()
            });

            bugReportMessage.textContent = "Zgłoszenie zostało wysłane! Dziękujemy.";
            bugReportForm.reset();

        } catch (error) {
            console.error("Błąd wysyłania zgłoszenia:", error);
            bugReportMessage.textContent =
                "Nie udało się wysłać zgłoszenia. Spróbuj ponownie później.";
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Wyślij zgłoszenie";
        }
    });
}
