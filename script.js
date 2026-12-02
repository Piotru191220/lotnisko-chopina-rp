
// =====================================
// LOTNISKO CHOPINA WARSZAWA | RP
// GŁÓWNY SKRYPT
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    console.log("Lotnisko Chopina Warszawa | RP");
    console.log("Strona została poprawnie uruchomiona.");

    // Aktualny rok w stopce

    const stopka = document.querySelector("footer p");

    if (stopka) {
        stopka.textContent =
            "© " + new Date().getFullYear() +
            " Lotnisko Chopina Warszawa | RP";
    }

    // Płynne przewijanie strony

    document.querySelectorAll('nav a[href^="#"]').forEach(link => {

        link.addEventListener("click", function (event) {

            const sekcja = document.querySelector(
                this.getAttribute("href")
            );

            if (sekcja) {
                event.preventDefault();

                sekcja.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

        });

    });

});
