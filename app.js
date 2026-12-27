const wynik = document.getElementById("wynik");
const video = document.getElementById("video");
const przycisk = document.getElementById("skanuj");
const wlaczDzwiek = document.getElementById("wlacz-dzwiek");
// ELEMENTY LOSOWANIA PRZEDMIOTÓW

const ekranPrzedmiotow = document.getElementById("ekran-przedmiotow");
const obrazLosowania = document.getElementById("obraz-losowania");
const nazwaPrzedmiotu = document.getElementById("nazwa-przedmiotu");

const przyciskDostepny = document.getElementById("przedmiot-dostepny");
const przyciskBrak = document.getElementById("przedmiot-brak");
const przyciskPowrotLosowania = document.getElementById("powrot-losowania");

// PAMIĘĆ WIZYT U CZAROWNICY

const kluczWizytCzarownicy = "wieza_wizyty_czarownicy";

let wizytyCzarownicy = {};
let wybranyRycerzCzarownicy = null;
let losowanieCzarownicyTrwa = false;
let bladPamieciCzarownicy = false;

// KONTROLA POPRAWNOŚCI WIZYT CZAROWNICY

function sprawdzWizytyCzarownicy(dane) {

    const kolory = [
        "niebieski",
        "czerwony",
        "zloty",
        "srebrny"
    ];

    if (
        !dane ||
        typeof dane !== "object" ||
        Array.isArray(dane)
    ) {
        return false;
    }

    return Object.entries(dane).every(([kolor, wizyta]) => {

        if (
            !kolory.includes(kolor) ||
            !wizyta ||
            typeof wizyta !== "object" ||
            !Array.isArray(wizyta.wyniki)
        ) {
            return false;
        }

        const wyniki = wizyta.wyniki;

        // KONTROLA ODBIORU ELIKSIRU

if (
    typeof wizyta.eliksirOdebrany !== "boolean"
) {
    return false;
}

if (
    wizyta.eliksirOdebrany &&
    !wyniki.includes(true)
) {
    return false;
}
        return (
            wyniki.length >= 1 &&
            wyniki.length <= 2 &&
            wyniki.every(wynik => typeof wynik === "boolean") &&
            !(wyniki.length === 2 && wyniki[0] === true)
        );

    });

}

// ODCZYT ZAPISANYCH WIZYT

try {

    const zapis = localStorage.getItem(kluczWizytCzarownicy);

    if (zapis !== null) {

        const dane = JSON.parse(zapis);

        if (!sprawdzWizytyCzarownicy(dane)) {
    throw new Error("Nieprawidłowy zapis wizyt");
}

        wizytyCzarownicy = dane;

    }

} catch (error) {

    bladPamieciCzarownicy = true;

    console.log("Błąd odczytu wizyt czarownicy:", error);

}

// BEZPIECZNY ZAPIS WIZYT U CZAROWNICY

function zapiszWizyteCzarownicy(kolor, wizyta) {

    if (
        bladPamieciCzarownicy ||
        !wybraniRycerze.includes(kolor)
    ) {
        return false;
    }

    const noweWizyty = {
    ...wizytyCzarownicy,
    [kolor]: wizyta
};

// KONTROLA DANYCH PRZED ZAPISEM

if (!sprawdzWizytyCzarownicy(noweWizyty)) {

    console.error("Nieprawidłowe dane wizyty czarownicy");

    return false;

}

// KONTROLA DOSTĘPNOŚCI KOLEJNEJ PRÓBY

const poprzednieWyniki =
    wizytyCzarownicy[kolor]?.wyniki || [];

if (
    poprzednieWyniki.includes(true) ||
    poprzednieWyniki.length >= 2 ||
    wizyta.wyniki.length !== poprzednieWyniki.length + 1 ||
    !poprzednieWyniki.every(
        (wynik, indeks) => wynik === wizyta.wyniki[indeks]
    )
) {
    return false;
}

try {

        localStorage.setItem(
            kluczWizytCzarownicy,
            JSON.stringify(noweWizyty)
        );

        wizytyCzarownicy = noweWizyty;

        return true;

    } catch (error) {

        console.log("Błąd zapisu wizyty czarownicy:", error);

        alert(
            "Nie udało się zapisać wizyty u czarownicy. " +
            "Spróbuj ponownie."
        );

        return false;

    }
}

// BEZPIECZNE POTWIERDZENIE ODBIORU ELIKSIRU

function potwierdzOdbiorEliksiru(kolor) {

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladPamieciCzarownicy ||
        !wybraniRycerze.includes(kolor) ||
        stanWizytyCzarownicy(kolor) !== "do_odebrania"
    ) {
        return false;
    }

    const noweWizyty = {
        ...wizytyCzarownicy,

        [kolor]: {
            ...wizytyCzarownicy[kolor],
            eliksirOdebrany: true
        }
    };

    if (!sprawdzWizytyCzarownicy(noweWizyty)) {
        return false;
    }

    try {

        localStorage.setItem(
            kluczWizytCzarownicy,
            JSON.stringify(noweWizyty)
        );

        wizytyCzarownicy = noweWizyty;

        return true;

    } catch (error) {

        console.log("Błąd zapisu odbioru eliksiru:", error);

        alert(
            "Nie udało się zapisać odbioru eliksiru. " +
            "Spróbuj ponownie."
        );

        return false;

    }

}

// SPRAWDZANIE STANU WIZYTY U CZAROWNICY

function stanWizytyCzarownicy(kolor) {

    const wizyta = wizytyCzarownicy[kolor];

    if (!wizyta) {
        return "dostepna";
    }

    const wyniki = wizyta.wyniki;

    // ELIKSIR OCZEKUJE NA ODBIÓR

    if (
        wyniki.includes(true) &&
        !wizyta.eliksirOdebrany
    ) {
        return "do_odebrania";
    }

    // WIZYTA ZAKOŃCZONA

    if (
        wyniki.includes(true) ||
        wyniki.length >= 2
    ) {
        return "zakonczona";
    }

    // DRUGA PRÓBA DOSTĘPNA

    if (wyniki.length === 1) {
        return "rozpoczeta";
    }

    return "dostepna";

}

// SPRAWDZANIE POSIADANIA ELIKSIRU

function czyRycerzMaEliksir(kolor) {

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladPamieciCzarownicy ||
        !wybraniRycerze.includes(kolor)
    ) {
        return false;
    }

    const wizyta = wizytyCzarownicy[kolor];

    return (
        !!wizyta &&
        wizyta.wyniki.includes(true) &&
        wizyta.eliksirOdebrany === true
    );

}

// GENEROWANIE PRZYCISKÓW RYCERZY U CZAROWNICY

function pokazWyborRycerzaCzarownicy() {

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        losowanieCzarownicyTrwa
    ) {
        return;
    }

    if (bladPamieciCzarownicy) {

        alert(
            "Nie można odczytać zapisanych wizyt czarownicy."
        );

        return;
    }

    const kontener = document.getElementById(
        "wybor-rycerza-czarownicy"
    );
    
    kontener.innerHTML = "";

    wybranyRycerzCzarownicy = null;

    const kolory = {
        niebieski: "#659aff",
        czerwony: "#ef6666",
        zloty: "#e6c46e",
        srebrny: "#c4cad4"
    };

    const nazwy = {
        niebieski: "NIEBIESKI",
        czerwony: "CZERWONY",
        zloty: "ZŁOTY",
        srebrny: "SREBRNY"
    };

    wybraniRycerze.forEach(kolor => {

        const stan = stanWizytyCzarownicy(kolor);

        const przycisk = document.createElement("button");

        przycisk.className =
            "przycisk-rycerza-czarownicy";

        przycisk.dataset.kolor = kolor;
        przycisk.style.color = kolory[kolor];

        let opis = "✓ Wizyta dostępna";

        if (stan === "rozpoczeta") {

            opis = "⏳ Kontynuuj rozpoczętą wizytę";

            przycisk.classList.add("rozpoczeta");

        }
        
// ELIKSIR OCZEKUJE NA ODBIÓR

if (stan === "do_odebrania") {

    opis = "✨ Eliksir do odebrania";

    przycisk.classList.add("rozpoczeta");

}
        if (stan === "zakonczona") {

            opis = "🔒 Wizyta wykorzystana";

            przycisk.disabled = true;

        }

        przycisk.innerHTML =
            "<span>🛡️ " + nazwy[kolor] + " RYCERZ</span>" +
            "<small>" + opis + "</small>";
// OBSŁUGA WYBORU RYCERZA

przycisk.addEventListener("click", () => {

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladPamieciCzarownicy ||
        losowanieCzarownicyTrwa ||
        !wybraniRycerze.includes(kolor) ||
        stanWizytyCzarownicy(kolor) === "zakonczona" ||
        !document.getElementById("ekran-wyboru-czarownicy")
            .classList.contains("aktywny")
    ) {
        return;
    }

    wybranyRycerzCzarownicy = kolor;

    rozpocznijWizyteCzarownicy();

});
        kontener.appendChild(przycisk);

    });

    const wszystkieZakonczone =
        wybraniRycerze.every(kolor =>
            stanWizytyCzarownicy(kolor) === "zakonczona"
        );

    document.getElementById(
        "komunikat-wizyty-czarownicy"
    ).textContent = wszystkieZakonczone
        ? "Wszyscy rycerze wykorzystali już swoje wizyty."
        : "";

    pokazEkran("ekran-wyboru-czarownicy");

}

// POWRÓT Z EKRANU WYBORU RYCERZA U CZAROWNICY

document.getElementById("powrot-z-wyboru-czarownicy")
    .addEventListener("click", () => {

        if (
            losowanieCzarownicyTrwa ||
            !document.getElementById("ekran-wyboru-czarownicy")
                .classList.contains("aktywny")
        ) {
            return;
        }

        wybranyRycerzCzarownicy = null;

        pokazEkran("ekran-gry");

        wynik.textContent =
            "🟢 NFC aktywne — przyłóż kolejny tag.";

    });

// ROZPOCZĘCIE I KONTYNUACJA WIZYTY U CZAROWNICY

function rozpocznijWizyteCzarownicy() {

    const kolor = wybranyRycerzCzarownicy;

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladPamieciCzarownicy ||
        losowanieCzarownicyTrwa ||
        !wybraniRycerze.includes(kolor)
    ) {
        return;
    }

    const stan = stanWizytyCzarownicy(kolor);

    if (stan === "zakonczona") {
        return;
    }

    document.getElementById("ponow-losowanie-czarownicy")
        .style.display = "none";

    przyciskPowrotCzarownicy.style.display = "none";

    // ODZYSKIWANIE NIEODEBRANEGO ELIKSIRU

if (stan === "do_odebrania") {

    const numerProby =
        wizytyCzarownicy[kolor].wyniki.length;

    pokazEkran("ekran-czarownicy");

    pokazWynikCzarownicy(true, numerProby);

    return;

}
    
    // PIERWSZA WIZYTA

    if (stan === "dostepna") {

        losujCzarownice();

        return;

    }

    // KONTYNUACJA NIEDOKOŃCZONEJ WIZYTY

    if (stan === "rozpoczeta") {

        pokazEkran("ekran-czarownicy");

        pokazWynikCzarownicy(false, 1);

    }

}

// ELEMENTY LOSOWANIA CZAROWNICY

const ekranCzarownicy = document.getElementById("ekran-czarownicy");
const obrazCzarownicy = document.getElementById("obraz-czarownicy");
const nazwaCzarownicy = document.getElementById("nazwa-czarownicy");
const przyciskPowrotCzarownicy = document.getElementById("powrot-czarownicy");

// PULA 12 ZWYKŁYCH PRZEDMIOTÓW I 2 SPECJALNYCH

const przedmioty = [
    { id: "miecz1", kategoria: "atak", nazwa: "Miecz 1", obraz: "miecz1.jpg", dzwiek: "atak1.mp3" },
    { id: "miecz2", kategoria: "atak", nazwa: "Miecz 2", obraz: "miecz2.jpg", dzwiek: "atak2.mp3" },
    { id: "miecz3", kategoria: "atak", nazwa: "Miecz 3", obraz: "miecz3.jpg", dzwiek: "atak3.mp3" },
    { id: "miecz4", kategoria: "atak", nazwa: "Miecz 4", obraz: "miecz4.jpg", dzwiek: "atak4.mp3" },
    { id: "miecz5", kategoria: "atak", nazwa: "Miecz 5", obraz: "miecz5.jpg", dzwiek: "atak5.mp3" },

    { id: "tarcza1", kategoria: "obrona", nazwa: "Tarcza 1", obraz: "tarcza1.jpg", dzwiek: "obrona1.mp3" },
    { id: "tarcza2", kategoria: "obrona", nazwa: "Tarcza 2", obraz: "tarcza2.jpg", dzwiek: "obrona2.mp3" },
    { id: "tarcza3", kategoria: "obrona", nazwa: "Tarcza 3", obraz: "tarcza3.jpg", dzwiek: "obrona3.mp3" },
    { id: "tarcza4", kategoria: "obrona", nazwa: "Tarcza 4", obraz: "tarcza4.jpg", dzwiek: "obrona4.mp3" },
    { id: "tarcza5", kategoria: "obrona", nazwa: "Tarcza 5", obraz: "tarcza5.jpg", dzwiek: "obrona5.mp3" },

    { id: "lina", kategoria: "lina", nazwa: "Lina", obraz: "lina1.jpg", dzwiek: "Lina.mp3" },
    { id: "drabina", kategoria: "drabina", nazwa: "Drabina", obraz: "drabina1.jpg", dzwiek: "Drabina.mp3" },

    { id: "atak_plus4", kategoria: "atak_plus4", nazwa: "Atak specjalny +4", obraz: "atak_plus4.jpg", dzwiek: "atak_plus4.mp3", specjalny: "atak" },
    { id: "obrona_plus4", kategoria: "obrona_plus4", nazwa: "Obrona specjalna +4", obraz: "obrona_plus4.jpg", dzwiek: "obrona_plus4.mp3", specjalny: "obrona" }
];

// CYFROWY BANK PRZEDMIOTÓW

const bankPoczatkowy = Object.freeze({
    miecz1: 2,
    miecz2: 2,
    miecz3: 2,
    miecz4: 2,
    miecz5: 2,

    tarcza1: 2,
    tarcza2: 2,
    tarcza3: 2,
    tarcza4: 2,
    tarcza5: 2,

    lina: 6,
    drabina: 6,

    atak_plus4: 4,
    obrona_plus4: 4
});

// KONTROLA ZGODNOŚCI EKWIPUNKÓW Z BANKIEM

function czyEkwipunkiSpojneZBankiem(bank, ekwipunki, kolejnosc) {

    const kolory = [
        "niebieski",
        "czerwony",
        "zloty",
        "srebrny"
    ];

    if (!ekwipunki || typeof ekwipunki !== "object") {
        return false;
    }

    for (const kolor of kolory) {

        const ekwipunek = ekwipunki[kolor];

        if (
            !ekwipunek ||
            typeof ekwipunek !== "object" ||
            Array.isArray(ekwipunek)
        ) {
            return false;
        }

        for (const [id, liczba] of Object.entries(ekwipunek)) {

            if (
                !Object.hasOwn(bankPoczatkowy, id) ||
                !Number.isInteger(liczba) ||
                liczba < 0 ||
                liczba > bankPoczatkowy[id] ||
                (!kolejnosc.includes(kolor) && liczba > 0)
            ) {
                return false;
            }
        }
    }

    return Object.keys(bankPoczatkowy).every(id => {

        const sumaEkwipunkow = kolory.reduce(
            (suma, kolor) =>
                suma + (ekwipunki[kolor][id] || 0),
            0
        );

        return bank[id] + sumaEkwipunkow === bankPoczatkowy[id];

    });
}

// ODZYSKIWANIE NIEDOKOŃCZONEJ TRANSAKCJI STARTOWEJ

function odzyskajTransakcjeStartowa() {

    const zapis = localStorage.getItem(
        "wieza_transakcja_startowa"
    );

    if (!zapis) {
        return;
    }

const transakcja = JSON.parse(zapis);

if (
    !transakcja ||
    !transakcja.bank ||
    !transakcja.stanGraczy
) {
    throw new Error(
        "Nieprawidłowy zapis transakcji startowej."
    );
}

// WALIDACJA CYFROWEGO BANKU

const poprawnyBank = Object.keys(bankPoczatkowy)
    .every(id => {

        const liczba = transakcja.bank[id];

        return (
            Number.isInteger(liczba) &&
            liczba >= 0 &&
            liczba <= bankPoczatkowy[id]
        );
    });

if (!poprawnyBank) {

    throw new Error(
        "Nieprawidłowy stan cyfrowego banku."
    );
}

// WALIDACJA STANU RYCERZY

const stan = transakcja.stanGraczy;

const poprawnaKolejnosc =
    Array.isArray(stan.kolejnoscGraczy) &&
    stan.kolejnoscGraczy.length >= 2 &&
    stan.kolejnoscGraczy.length <= 4 &&
    new Set(stan.kolejnoscGraczy).size ===
        stan.kolejnoscGraczy.length &&
    stan.kolejnoscGraczy.every(kolor =>
        ["niebieski", "czerwony", "zloty", "srebrny"]
            .includes(kolor)
    );

if (!poprawnaKolejnosc) {

    throw new Error(
        "Nieprawidłowa kolejność rycerzy."
    );
}

// WALIDACJA POSTĘPU WYPOSAŻENIA

const indeks = stan.indeksWyposazeniaStartowego;

if (
    !Number.isInteger(indeks) ||
    indeks < 1 ||
    indeks > stan.kolejnoscGraczy.length ||
    stan.wyposazenieStartoweZakonczone !==
        (indeks === stan.kolejnoscGraczy.length) ||
    stan.oczekujacyPrzedmiotStartowy !== null ||
    typeof stan.przygodaRozpoczeta !== "boolean"
) {
    throw new Error(
        "Nieprawidłowy postęp wyposażenia startowego."
    );
}

// WALIDACJA TRWAJĄCEJ ROZGRYWKI

if (stan.przygodaRozpoczeta) {

    if (
        !stan.wyposazenieStartoweZakonczone ||
        stan.systemTurAktywny !== true ||
        !Number.isSafeInteger(stan.numerRundyGry) ||
        stan.numerRundyGry < 1 ||
        !Number.isInteger(stan.indeksAktualnegoRycerza) ||
        stan.indeksAktualnegoRycerza < 0 ||
        stan.indeksAktualnegoRycerza >= stan.kolejnoscGraczy.length ||
        !stan.ekwipunkiRycerzy
    ) {
        throw new Error(
            "Nieprawidłowy stan trwającej rozgrywki."
        );
    }
}

// WALIDACJA EKWIPUNKÓW RYCERZY

if (Object.hasOwn(stan, "ekwipunkiRycerzy")) {

    if (!czyEkwipunkiSpojneZBankiem(
        transakcja.bank,
        stan.ekwipunkiRycerzy,
        stan.kolejnoscGraczy
    )) {
        throw new Error(
            "Niezgodność ekwipunków rycerzy z bankiem."
        );
    }
}

    localStorage.setItem(
        "wieza_bank",
        JSON.stringify(transakcja.bank)
    );

    localStorage.setItem(
        "wieza_stan_graczy",
        JSON.stringify(transakcja.stanGraczy)
    );

    localStorage.removeItem(
        "wieza_transakcja_startowa"
    );

    console.log(
        "Odzyskano niedokończoną transakcję startową."
    );
}

// ODZYSKANIE TRANSAKCJI PRZED ODCZYTEM BANKU

let bladOdzyskiwaniaTransakcji = false;

try {

    odzyskajTransakcjeStartowa();

} catch (error) {

    bladOdzyskiwaniaTransakcji = true;

    console.log(
        "Błąd odzyskiwania transakcji startowej:",
        error
    );
}

let bankPrzedmiotow = { ...bankPoczatkowy };

// ODCZYT ZAPISANEGO BANKU

try {
    const zapisanyBank = JSON.parse(
        localStorage.getItem("wieza_bank") || "null"
    );

    if (zapisanyBank) {
        for (const id of Object.keys(bankPoczatkowy)) {
            const liczba = zapisanyBank[id];

            if (Number.isInteger(liczba)) {
                bankPrzedmiotow[id] = Math.max(
                    0,
                    Math.min(liczba, bankPoczatkowy[id])
                );
            }
        }
    }
} catch (error) {
    console.log("Błąd odczytu banku:", error);
}

// ZAPIS BANKU PRZEDMIOTÓW

function zapiszBank() {
    localStorage.setItem(
        "wieza_bank",
        JSON.stringify(bankPrzedmiotow)
    );
}

// SPRAWDZANIE DOSTĘPNOŚCI ŻETONU

function czyZetonDostepny(id) {
    return (bankPrzedmiotow[id] || 0) > 0;
}

// ZMIANA EKWIPUNKU WYBRANEGO RYCERZA

function zmienEkwipunekRycerza(
    kolor,
    id,
    zmiana,
    odbiorLosowania = false,
    rozliczeniePulapki = false
) {

    if (
        !systemTurAktywny ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        !kolejnoscGraczy.includes(kolor) ||
        !Object.hasOwn(bankPoczatkowy, id) ||
        ![1, -1].includes(zmiana)
    ) {
        return false;
    }

    // KONTROLA ROZLICZENIA PUŁAPKI

    if (rozliczeniePulapki) {

        if (
            etapPulapkiTury !== "wybor" ||
            kolor !== pobierzAktualnegoRycerza() ||
            zmiana !== -1 ||
            !["lina", "drabina"].includes(id) ||
            odbiorLosowania ||
            oczekujacyPrzedmiotGry
        ) {
            return false;
        }

    } else if (etapPulapkiTury !== null) {

        return false;

    }

    // KONTROLA ODBIORU WYLOSOWANEGO PRZEDMIOTU

    if (odbiorLosowania) {

        if (
            zmiana !== 1 ||
            !oczekujacyPrzedmiotGry ||
            oczekujacyPrzedmiotGry.kolor !== kolor ||
            oczekujacyPrzedmiotGry.id !== id ||
            kolor !== pobierzAktualnegoRycerza()
        ) {
            return false;
        }

    } else if (oczekujacyPrzedmiotGry) {

        return false;

    }

    const nowyBank = { ...bankPrzedmiotow };

    const noweEkwipunki = {

        ...ekwipunkiRycerzy,

        [kolor]: {
            ...ekwipunkiRycerzy[kolor]
        }

    };

    const posiadane =
        noweEkwipunki[kolor][id] || 0;

    // SPRAWDZENIE DOSTĘPNOŚCI

    if (zmiana === 1 && nowyBank[id] <= 0) {
        return false;
    }

    if (zmiana === -1 && posiadane <= 0) {
        return false;
    }

    // PRZENIESIENIE ŻETONU

    nowyBank[id] -= zmiana;

    noweEkwipunki[kolor][id] = posiadane + zmiana;

    if (noweEkwipunki[kolor][id] === 0) {

        delete noweEkwipunki[kolor][id];

    }

    // KONTROLA ZGODNOŚCI BANKU

    if (!czyEkwipunkiSpojneZBankiem(
        nowyBank,
        noweEkwipunki,
        kolejnoscGraczy
    )) {

        alert("Wykryto niezgodność banku z ekwipunkiem.");

        return false;
    }

    // BEZPIECZNY ZAPIS TRANSAKCJI

    try {

        const nowyStan = utworzStanGraczy({

            ekwipunkiRycerzy: noweEkwipunki,

            oczekujacyPrzedmiotGry:
                odbiorLosowania
                    ? null
                    : oczekujacyPrzedmiotGry,

            etapPulapkiTury:
                rozliczeniePulapki
                    ? "rozliczona"
                    : etapPulapkiTury

        });

        zapiszTransakcjeStartowa(nowyBank, nowyStan);

    } catch (error) {

        bladOdzyskiwaniaTransakcji = true;

        console.error("Błąd zapisu ekwipunku:", error);

        alert(
            "Błąd zapisu. Uruchom ponownie aplikację, " +
            "aby odzyskać stan gry."
        );

        return false;
    }

    bankPrzedmiotow = nowyBank;
    ekwipunkiRycerzy = noweEkwipunki;

    if (odbiorLosowania) {

        oczekujacyPrzedmiotGry = null;

    }

    if (rozliczeniePulapki) {

        etapPulapkiTury = "rozliczona";

    }

    return true;
}

// POBIERANIE ŻETONU Z BANKU

function pobierzZeton(id) {

    if (
        !Object.hasOwn(bankPoczatkowy, id) ||
        !czyZetonDostepny(id)
    ) {
        return false;
    }

    const poprzedniStan = bankPrzedmiotow[id];

    bankPrzedmiotow[id]--;

    try {

        zapiszBank();

    } catch (error) {

        bankPrzedmiotow[id] = poprzedniStan;

        console.log(
            "Błąd zapisu pobrania żetonu:",
            id,
            error
        );

        alert(
            "Nie udało się zapisać stanu banku. " +
            "Nie pobieraj fizycznego żetonu. " +
            "Spróbuj ponownie."
        );

        return false;
    }

    return true;
}

// ZWRACANIE ŻETONU DO BANKU

function zwrocZeton(id) {

    if (!Object.hasOwn(bankPoczatkowy, id)) {
        return false;
    }

    if (bankPrzedmiotow[id] >= bankPoczatkowy[id]) {
        return false;
    }

    const poprzedniStan = bankPrzedmiotow[id];

    bankPrzedmiotow[id]++;

    try {

        zapiszBank();

    } catch (error) {

        bankPrzedmiotow[id] = poprzedniStan;

        console.log(
            "Błąd zapisu zwrotu żetonu:",
            id,
            error
        );

        alert(
            "Nie udało się zapisać zwrotu żetonu. " +
            "Sprawdź stan cyfrowego banku przedmiotów."
        );

        return false;
    }

    return true;
}

// KATEGORIE CYFROWEGO BANKU PRZEDMIOTÓW

const kategorieBanku = {
    "bank-atak": [
        ["miecz1", "Miecz 1"],
        ["miecz2", "Miecz 2"],
        ["miecz3", "Miecz 3"],
        ["miecz4", "Miecz 4"],
        ["miecz5", "Miecz 5"]
    ],

    "bank-obrona": [
        ["tarcza1", "Tarcza 1"],
        ["tarcza2", "Tarcza 2"],
        ["tarcza3", "Tarcza 3"],
        ["tarcza4", "Tarcza 4"],
        ["tarcza5", "Tarcza 5"]
    ],

    "bank-wyposazenie": [
        ["lina", "Lina"],
        ["drabina", "Drabina"]
    ],

    "bank-specjalne": [
        ["atak_plus4", "Atak +4"],
        ["obrona_plus4", "Obrona +4"]
    ]
};

// WYBRANY RYCERZ DO KOREKTY EKWIPUNKU

let wybranyRycerzBanku = null;

// WYŚWIETLANIE RYCERZY W BANKU

function pokazRycerzyBanku() {

    const kontener = document.getElementById(
        "wybor-rycerza-banku"
    );

    const informacja = document.getElementById(
        "informacja-rycerza-banku"
    );

    kontener.innerHTML = "";

    // DOMYŚLNY WYBÓR AKTUALNEGO RYCERZA

    if (!kolejnoscGraczy.includes(wybranyRycerzBanku)) {

        wybranyRycerzBanku = pobierzAktualnegoRycerza();

    }

    // TWORZENIE PRZYCISKÓW UCZESTNIKÓW GRY

    kolejnoscGraczy.forEach(kolor => {

        const rycerz = dostepniRycerze[kolor];

        const przycisk = document.createElement("button");

        przycisk.className = "rycerz-banku";

        przycisk.textContent =
            "🛡️ " + rycerz.nazwa;

        przycisk.style.setProperty(
            "--kolor-rycerza",
            rycerz.kolor
        );

        przycisk.classList.toggle(
            "wybrany",
            kolor === wybranyRycerzBanku
        );

        przycisk.addEventListener("click", () => {

            wybranyRycerzBanku = kolor;

            pokazBankPrzedmiotow();

        });

        kontener.appendChild(przycisk);

    });

    // INFORMACJA O WYBRANYM RYCERZU

    if (wybranyRycerzBanku) {

        informacja.textContent =
            "Ekwipunek: " +
            dostepniRycerze[wybranyRycerzBanku].nazwa +
            " rycerz";

    } else {

        informacja.textContent =
            "Brak aktywnego rycerza.";

    }
}

// WYŚWIETLANIE CYFROWEGO BANKU

function pokazBankPrzedmiotow() {

    const suma = Object.values(bankPrzedmiotow)
        .reduce((a, b) => a + b, 0);

    const maksimum = Object.values(bankPoczatkowy)
        .reduce((a, b) => a + b, 0);

    document.getElementById("bank-licznik").textContent =
        suma + " / " + maksimum;

    document.getElementById("bank-zapelnienie").style.width =
        (suma / maksimum * 100) + "%";
  
    pokazRycerzyBanku();
    
for (const [kategoria, przedmiotyBanku] of Object.entries(kategorieBanku)) {

    const kontener = document.getElementById(kategoria);

    kontener.innerHTML = "";

    przedmiotyBanku.forEach(([id, nazwa]) => {

        const stan = bankPrzedmiotow[id];
        const maks = bankPoczatkowy[id];

        const kolor = wybranyRycerzBanku;

        const posiadane =
            ekwipunkiRycerzy[kolor]?.[id] || 0;

        const moznaKorygowac =
            systemTurAktywny &&
            !graZakonczona &&
            !bladOdzyskiwaniaTransakcji &&
            kolejnoscGraczy.includes(kolor) &&
            !oczekujacyPrzedmiotGry &&
            !losowanieTrwa &&
            etapPulapkiTury === null;

        const wiersz = document.createElement("div");
        wiersz.className = "bank-wiersz";

        const etykieta = document.createElement("span");
        etykieta.className = "bank-nazwa";
        etykieta.textContent = nazwa;

        // WYPOSAŻENIE WYBRANEGO RYCERZA

        const ekwipunek = document.createElement("span");
        ekwipunek.className = "bank-posiadane";

        ekwipunek.textContent =
            "Rycerz posiada: " + posiadane;

        etykieta.appendChild(ekwipunek);

        // POBRANIE ŻETONU Z BANKU

        const minus = document.createElement("button");
        minus.className = "bank-przycisk";
        minus.textContent = "−";

        minus.disabled =
            !moznaKorygowac || stan <= 0;

        // LICZNIK BANKU

        const licznik = document.createElement("span");
        licznik.className = "bank-stan";
        licznik.textContent = stan + "/" + maks;

        if (stan === 0) {
            licznik.classList.add("pusty");
        }

        // ZWROT ŻETONU DO BANKU

        const plus = document.createElement("button");
        plus.className = "bank-przycisk";
        plus.textContent = "+";

        plus.disabled =
            !moznaKorygowac ||
            stan >= maks ||
            posiadane <= 0;

        // POTWIERDZENIE RĘCZNEJ KOREKTY

        function wykonajKorekte(zmiana) {

            const rycerz = dostepniRycerze[kolor].nazwa;

            const komunikat = zmiana === 1
                ? "Pobierz żeton z banku: "
                : "Zwróć żeton do banku: ";

            const potwierdzenie = confirm(
                komunikat + nazwa +
                "\nRycerz: " + rycerz +
                "\n\nPotwierdzasz korektę ekwipunku?"
            );

            if (!potwierdzenie) {
                return;
            }

            zmienEkwipunekRycerza(kolor, id, zmiana);

            pokazBankPrzedmiotow();
        }

        minus.addEventListener("click", () => {

            wykonajKorekte(1);

        });

        plus.addEventListener("click", () => {

            wykonajKorekte(-1);

        });

        wiersz.append(etykieta, minus, licznik, plus);

        kontener.appendChild(wiersz);

    });
}
}

// OBSŁUGA PUŁAPEK

let pulapkaRozliczona = false;

// OTWIERANIE EKRANU PUŁAPKI
// KONTROLA EKWIPUNKU RYCERZA W PUŁAPCE

function aktualizujWyborPulapki(odblokuj = false) {

    const kolor = pobierzAktualnegoRycerza();

    const ekwipunek = ekwipunkiRycerzy[kolor] || {};

    const liczbaLin = ekwipunek.lina || 0;
    const liczbaDrabin = ekwipunek.drabina || 0;

    const lina = document.getElementById("pulapka-lina");
    const drabina = document.getElementById("pulapka-drabina");
    const kostka = document.getElementById("pulapka-kostka");

    lina.querySelector("span").textContent =
        "LINA (" + liczbaLin + ")";

    drabina.querySelector("span").textContent =
        "DRABINA (" + liczbaDrabin + ")";

    lina.disabled =
        !odblokuj || !kolor || liczbaLin === 0;

    drabina.disabled =
        !odblokuj || !kolor || liczbaDrabin === 0;

    kostka.disabled = !odblokuj || !kolor;
}
// OTWIERANIE EKRANU PUŁAPKI

function otworzEkranPulapki(wznowienie = false) {

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladOdzyskiwaniaTransakcji ||
        !pobierzAktualnegoRycerza() ||
        oczekujacyPrzedmiotGry ||
        losowanieTrwa ||
        video.classList.contains("odtwarzanie")
    ) {
        return;
    }

    // ZABEZPIECZENIE PRZED PONOWNYM WEJŚCIEM

    if (wznowienie) {

        if (etapPulapkiTury !== "wybor") {
            return;
        }

    } else {

        if (etapPulapkiTury !== null) {
            return;
        }

        etapPulapkiTury = "wybor";

        try {

            zapiszStanGraczy();

        } catch (error) {

            etapPulapkiTury = null;

            alert("Nie udało się zapisać pułapki.");

            return;
        }
    }

    pulapkaRozliczona = false;

    document.getElementById("opis-pulapki")
        .textContent =
            "Dzielny rycerzu, wpadłeś w pułapkę! " +
            "Wybierz sposób, w jaki chcesz się z niej wydostać.";

    document.getElementById("wynik-pulapki")
        .textContent = "";

    document.getElementById("wynik-kostki-pulapki")
        .style.display = "none";

    document.getElementById("wybor-wyjscia-z-pulapki")
        .style.display = "grid";

    document.getElementById("powrot-z-pulapki")
        .style.display = "none";

    document.getElementById("powrot-z-pulapki")
        .disabled = true;

    pokazEkran("ekran-pulapki");

    aktualizujWyborPulapki(false);

    // NARRACJA OTWIERAJĄCA PUŁAPKĘ

    odtworzGlosPulapki("pulapka_start.mp3", () => {

        aktualizujWyborPulapki(true);

    });
}

// OBSŁUGA PRZYCISKU PUŁAPKI

document.getElementById("otworz-pulapke")
    .addEventListener("click", () => {

        otworzEkranPulapki();

    });

// POWRÓT Z EKRANU PUŁAPKI

function powrotZPulapki() {

    // BLOKADA POWROTU PRZED ROZLICZENIEM PUŁAPKI

    if (etapPulapkiTury !== "rozliczona") {
        return;
    }

    document.getElementById("wynik-kostki-pulapki")
        .style.display = "none";

    pokazEkran("ekran-gry");

    wynik.textContent =
        "⊗ Pułapka rozliczona — zakończ turę rycerza.";

}

// WYJŚCIE Z PUŁAPKI ZA POMOCĄ PRZEDMIOTU

function uzyjPrzedmiotuWPulapce(id) {

    if (
        pulapkaRozliczona ||
        graZakonczona ||
        !przygodaRozpoczeta ||
        !document.getElementById("ekran-pulapki")
            .classList.contains("aktywny")
    ) {
        return;
    }

    if (id !== "lina" && id !== "drabina") {
        return;
    }

    // ROZPOZNANIE RYCERZA W PUŁAPCE

    const kolor = pobierzAktualnegoRycerza();

    if (!kolor) {
        return;
    }

    if (document.getElementById("pulapka-" + id).disabled) {
        return;
    }

    // KONTROLA EKWIPUNKU RYCERZA

    if (!(ekwipunkiRycerzy[kolor][id] > 0)) {

        alert(
            "Ten rycerz nie posiada wybranego przedmiotu."
        );

        aktualizujWyborPulapki(true);

        return;
    }

    // BEZPIECZNY ZWROT PRZEDMIOTU Z EKWIPUNKU

    if (!zmienEkwipunekRycerza(kolor, id, -1, false, true)) {

        if (bladOdzyskiwaniaTransakcji) {

            aktualizujWyborPulapki(false);

            document.getElementById("powrot-z-pulapki")
                .disabled = true;

        }

        return;
    }

    pulapkaRozliczona = true;

    // BLOKADA PONOWNEGO WYBORU

    document.querySelectorAll(".przycisk-pulapki")
        .forEach(przycisk => {
            przycisk.disabled = true;
        });

    document.getElementById("powrot-z-pulapki")
        .disabled = true;

    // WYŚWIETLENIE WYNIKU

    document.getElementById("opis-pulapki")
        .textContent =
            "Udało ci się wydostać z pułapki!";

    const nazwa = id === "lina" ? "liny" : "drabiny";

    document.getElementById("wynik-pulapki")
        .innerHTML =
            "<h2>✅ JESTEŚ WOLNY!</h2>" +
            "<p>Oddaj żeton " + nazwa + " do banku.</p>" +
            "<p>Swoją przygodę kontynuujesz " +
            "w następnej kolejce.</p>" +
            "<p style='color:#72d99a'>" +
            "Cyfrowy bank został zaktualizowany.</p>";

    // NARRACJA PO WYKORZYSTANIU PRZEDMIOTU

const plikNarracji = id === "lina"
    ? "pulapka_lina.mp3"
    : "pulapka_drabina.mp3";

odtworzGlosPulapki(plikNarracji, () => {

    powrotZPulapki();

});
}

// WYBÓR LINY

document.getElementById("pulapka-lina")
    .addEventListener("click", () => {

        uzyjPrzedmiotuWPulapce("lina");

    });

// WYBÓR DRABINY

document.getElementById("pulapka-drabina")
    .addEventListener("click", () => {

        uzyjPrzedmiotuWPulapce("drabina");

    });

// WYJŚCIE Z PUŁAPKI ZA POMOCĄ KOSTKI

function pokazRzutyWPulapce(wznowienie = false) {

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladOdzyskiwaniaTransakcji ||
        !pobierzAktualnegoRycerza()
    ) {
        return;
    }

    if (wznowienie) {

        if (etapPulapkiTury !== "kostka") {
            return;
        }

    } else {

        if (
            etapPulapkiTury !== "wybor" ||
            document.getElementById("pulapka-kostka").disabled ||
            !document.getElementById("ekran-pulapki")
                .classList.contains("aktywny")
        ) {
            return;
        }

        etapPulapkiTury = "kostka";

        try {

            zapiszStanGraczy();

        } catch (error) {

            etapPulapkiTury = "wybor";

            alert("Nie udało się zapisać wyboru kostki.");

            return;
        }
    }

    pulapkaRozliczona = false;

    pokazEkran("ekran-pulapki");

    document.getElementById("wybor-wyjscia-z-pulapki")
        .style.display = "none";

    document.getElementById("powrot-z-pulapki")
        .style.display = "none";

    document.getElementById("powrot-z-pulapki")
        .disabled = true;

    document.getElementById("wynik-kostki-pulapki")
        .style.display = "none";

    // INSTRUKCJA RZUTÓW

    document.getElementById("opis-pulapki")
        .textContent =
            "Masz trzy szanse na wydostanie się z pułapki!";

    document.getElementById("wynik-pulapki")
        .innerHTML =
            "<h2>🎲 RZUĆ KOSTKĄ!</h2>" +
            "<p>Masz maksymalnie trzy próby.</p>" +
            "<p>Wyrzuć 4 lub 5 oczek.</p>" +
            "<p>Jeśli ci się uda, ruszysz w następnej kolejce.</p>" +
            "<p>Jeśli nie, tracisz następną kolejkę.</p>";

    function pokazPrzyciskiWyniku() {

        if (etapPulapkiTury !== "kostka") {
            return;
        }

        document.getElementById("wynik-kostki-pulapki")
            .style.display = "block";

    }

    if (wznowienie) {

        pokazPrzyciskiWyniku();

    } else {

        odtworzGlosPulapki(
            "pulapka_kostka.mp3",
            pokazPrzyciskiWyniku
        );

    }
}

// WYBÓR KOSTKI

document.getElementById("pulapka-kostka")
    .addEventListener("click", () => {

        pokazRzutyWPulapce();

    });

// ROZLICZENIE WYNIKU KOSTKI W PUŁAPCE

function rozliczKostkePulapki(sukces) {

    if (
        pulapkaRozliczona ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        etapPulapkiTury !== "kostka" ||
        !document.getElementById("ekran-pulapki")
            .classList.contains("aktywny")
    ) {
        return;
    }

    const kolor = pobierzAktualnegoRycerza();

    if (!kolor) {
        return;
    }

    const poprzedniaKara = utraconeTuryRycerzy[kolor];

    // ZAPIS KARY PO NIEUDANYCH RZUTACH

    if (!sukces) {

        utraconeTuryRycerzy[kolor] = 1;

    }

    etapPulapkiTury = "rozliczona";

    // BEZPIECZNY ZAPIS WYNIKU PUŁAPKI

    try {

        zapiszStanGraczy();

    } catch (error) {

        utraconeTuryRycerzy[kolor] = poprzedniaKara;

        etapPulapkiTury = "kostka";

        alert("Nie udało się zapisać wyniku. Spróbuj ponownie.");

        return;
    }

    pulapkaRozliczona = true;

    document.getElementById("wynik-kostki-pulapki")
        .style.display = "none";

    powrotZPulapki();

    // KOMUNIKAT O WYNIKU

    if (sukces) {

        wynik.textContent =
            "✅ Rycerz wydostał się z pułapki! Zakończ turę.";

    } else {

        wynik.textContent =
            "⊗ Rycerz traci następną kolejkę. Zakończ turę.";

    }
}

// UDANE WYJŚCIE Z PUŁAPKI

document.getElementById("pulapka-kostka-sukces")
    .addEventListener("click", () => {

        rozliczKostkePulapki(true);

    });

// NIEUDANE WYJŚCIE Z PUŁAPKI

document.getElementById("pulapka-kostka-porazka")
    .addEventListener("click", () => {

        rozliczKostkePulapki(false);

    });

// OBSŁUGA NARRACJI PUŁAPEK

let glosPulapki = null;

function odtworzGlosPulapki(plik, poZakonczeniu) {

    if (glosPulapki) {
        return;
    }

    const audio = new Audio(adresDzwieku(plik));

    glosPulapki = audio;

    let zakonczono = false;
    let limitCzasu;

    function zakonczNarracje() {

        if (zakonczono) {
            return;
        }

        zakonczono = true;

        clearTimeout(limitCzasu);

        audio.onended = null;
        audio.onerror = null;

        audio.pause();

        if (glosPulapki !== audio) {
            return;
        }

        glosPulapki = null;

        if (
            document.getElementById("ekran-pulapki")
                .classList.contains("aktywny") &&
            typeof poZakonczeniu === "function"
        ) {
            poZakonczeniu();
        }

    }

    audio.onended = zakonczNarracje;
    audio.onerror = zakonczNarracje;

    limitCzasu = setTimeout(zakonczNarracje, 30000);

    audio.play().catch(error => {

        console.log("Błąd narracji pułapki:", error);

        zakonczNarracje();

    });

}

// OTWIERANIE CYFROWEGO BANKU

document.getElementById("otworz-bank")
    .addEventListener("click", () => {

        wybranyRycerzBanku = pobierzAktualnegoRycerza();

        pokazBankPrzedmiotow();
        pokazEkran("ekran-banku");

    });

// POWRÓT Z BANKU DO ROZGRYWKI

document.getElementById("powrot-z-banku")
    .addEventListener("click", () => {

        pokazEkran("ekran-gry");

    });

// WSPÓLNE ROZLICZANIE EKWIPUNKÓW RYCERZY

function rozliczZetonyRycerzy(
    uczestnicy,
    wynikPojedynku = null
) {

    if (
        !systemTurAktywny ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        oczekujacyPrzedmiotGry ||
        etapPulapkiTury !== null ||
        wynikPojedynkuDoPotwierdzenia !== null
    ) {
        return false;
    }

    const nowyBank = { ...bankPrzedmiotow };

    const noweEkwipunki = { ...ekwipunkiRycerzy };

    const rozliczeniRycerze = new Set();

    // KONTROLA WYPOSAŻENIA UCZESTNIKÓW WALKI

    for (const uczestnik of uczestnicy) {

        const kolor = uczestnik.kolor;
        const zetony = uczestnik.zetony;

        if (
            !kolejnoscGraczy.includes(kolor) ||
            rozliczeniRycerze.has(kolor) ||
            !Array.isArray(zetony)
        ) {
            return false;
        }

        rozliczeniRycerze.add(kolor);

        noweEkwipunki[kolor] = {
            ...ekwipunkiRycerzy[kolor]
        };

        // ZWROT WYKORZYSTANYCH ŻETONÓW

        for (const zeton of zetony) {

            const id = pobierzIdZetonu(
                zeton.typ,
                zeton.wartosc
            );

            if (
                !id ||
                !Object.hasOwn(bankPoczatkowy, id) ||
                (noweEkwipunki[kolor][id] || 0) <= 0 ||
                nowyBank[id] >= bankPoczatkowy[id]
            ) {

                alert(
                    "Rycerz nie posiada wybranego żetonu " +
                    "lub wykryto niezgodność banku."
                );

                return false;
            }

            noweEkwipunki[kolor][id]--;

            nowyBank[id]++;

            if (noweEkwipunki[kolor][id] === 0) {

                delete noweEkwipunki[kolor][id];

            }
        }
    }

    // KONTROLA SPÓJNOŚCI WSZYSTKICH EKWIPUNKÓW

    if (!czyEkwipunkiSpojneZBankiem(
        nowyBank,
        noweEkwipunki,
        kolejnoscGraczy
    )) {

        alert("Wykryto niezgodność banku z ekwipunkami.");

        return false;
    }

    // ZAPIS WSPÓLNEJ TRANSAKCJI

    try {

        const nowyStan = utworzStanGraczy({

    ekwipunkiRycerzy: noweEkwipunki,

    wynikPojedynkuDoPotwierdzenia:
        wynikPojedynku

});

        zapiszTransakcjeStartowa(nowyBank, nowyStan);

    } catch (error) {

        bladOdzyskiwaniaTransakcji = true;

        console.error("Błąd rozliczenia żetonów:", error);

        alert(
            "Nie udało się rozliczyć wyposażenia. " +
            "Uruchom ponownie aplikację."
        );

        return false;
    }

    // AKTUALIZACJA DANYCH W PAMIĘCI

    bankPrzedmiotow = nowyBank;

    ekwipunkiRycerzy = noweEkwipunki;

wynikPojedynkuDoPotwierdzenia = wynikPojedynku;

return true;
}

// AUTOMATYCZNY ZWROT WYKORZYSTANYCH ŻETONÓW

function zwrocWykorzystaneZetony(zetony) {

    const poprzedniBank = { ...bankPrzedmiotow };
    const nowyBank = { ...bankPrzedmiotow };

    for (const zeton of zetony) {

        let id = null;

        if (zeton.typ === "atak") {

            id = "miecz" + zeton.wartosc;

        } else if (zeton.typ === "obrona") {

            id = "tarcza" + zeton.wartosc;

        } else if (zeton.typ === "atak_x2") {

            id = "atak_plus4";

        } else if (zeton.typ === "obrona_x2") {

            id = "obrona_plus4";

        }

        if (
            id !== null &&
            Object.hasOwn(bankPoczatkowy, id) &&
            nowyBank[id] < bankPoczatkowy[id]
        ) {
            nowyBank[id]++;
        }

    }

    bankPrzedmiotow = nowyBank;

    try {

        zapiszBank();

        return true;

    } catch (error) {

        bankPrzedmiotow = poprzedniBank;

        console.log(
            "Błąd zwrotu wykorzystanych żetonów:",
            error
        );

        alert(
            "Nie udało się zapisać zwrotu żetonów. " +
            "Spróbuj ponownie zatwierdzić wynik walki."
        );

        return false;

    }

}

// PRAWDOPODOBIEŃSTWO LOSOWANIA PRZEDMIOTÓW

const wagiLosowania = {
    atak: 35,
    obrona: 35,
    lina: 10,
    drabina: 10,
    atak_plus4: 5,
    obrona_plus4: 5
};

const wagiStartowe = {
    atak: 40,
    obrona: 40,
    lina: 10,
    drabina: 10,
    atak_plus4: 0,
    obrona_plus4: 0
};

// LOSOWANIE Z CYFROWEGO BANKU

function wylosujZBanku(startowe = false) {
    const wagi = startowe
        ? wagiStartowe
        : wagiLosowania;

    const kategorie = Object.entries(wagi)
        .filter(([kategoria, waga]) =>
            waga > 0 &&
            przedmioty.some(p =>
                p.kategoria === kategoria &&
                czyZetonDostepny(p.id)
            )
        );

    if (kategorie.length === 0) {
        return null;
    }

    const sumaWag = kategorie.reduce(
        (suma, [, waga]) => suma + waga, 0
    );

    let los = Math.random() * sumaWag;

    for (const [kategoria, waga] of kategorie) {
        los -= waga;

        if (los < 0) {
            const dostepne = przedmioty.filter(p =>
                p.kategoria === kategoria &&
                czyZetonDostepny(p.id)
            );

            return dostepne[
                Math.floor(Math.random() * dostepne.length)
            ];
        }
    }

    return null;
}

// WERSJONOWANIE PLIKÓW DŹWIĘKOWYCH

const wersjaDzwiekow = 2;

const adresDzwieku = nazwa =>
    "https://wieza.bajkodruk3d-gry.pl/dzwieki/" +
    nazwa + "?v=" + wersjaDzwiekow;

// RESETOWANIE GRY

function resetujGre(automatyczny = false) {

    if (!automatyczny) {
        const potwierdzenie = confirm(
            "Czy na pewno chcesz rozpocząć nową grę? Cyfrowy bank przedmiotów zostanie uzupełniony. Pamiętaj, aby zwrócić wszystkie fizyczne żetony do banku."
        );

        if (!potwierdzenie) {
            return;
        }
    }

// BEZPIECZNY RESET PAMIĘCI GRY

try {

    localStorage.setItem(
        "wieza_bank",
        JSON.stringify(bankPoczatkowy)
    );

    localStorage.removeItem("wieza_transakcja_startowa");
    localStorage.removeItem(kluczWizytCzarownicy);
    localStorage.removeItem("wieza_stan_graczy");
    localStorage.removeItem("wieza_specjalne");
    localStorage.removeItem("wieza_gra_zakonczona");

} catch (error) {

    bladOdzyskiwaniaTransakcji = true;

    console.error("Błąd resetowania gry:", error);

    alert(
        "Nie udało się całkowicie zresetować gry. " +
        "Spróbuj ponownie wykonać reset."
    );

    return false;

}

// RESET PAMIĘCI WIZYT U CZAROWNICY

wizytyCzarownicy = {};
wybranyRycerzCzarownicy = null;
losowanieCzarownicyTrwa = false;
bladPamieciCzarownicy = false;

// RESET CYFROWEGO BANKU PRZEDMIOTÓW

bankPrzedmiotow = { ...bankPoczatkowy };
  
    // RESET INDYWIDUALNYCH EKWIPUNKÓW RYCERZY

ekwipunkiRycerzy = {
    niebieski: {},
    czerwony: {},
    zloty: {},
    srebrny: {}
};
    
// RESET UCZESTNIKÓW I WYPOSAŻENIA STARTOWEGO

wybraniRycerze = [];
kolejnoscGraczy = [];

indeksWyposazeniaStartowego = 0;
wyposazenieStartoweZakonczone = false;
przygodaRozpoczeta = false;
trybLosowaniaStartowego = false;
oczekujacyPrzedmiotStartowy = null;
oczekujacyPrzedmiotGry = null;

    // RESET PAMIĘCI PUŁAPEK I UTRACONYCH TUR

utraconeTuryRycerzy = {
    niebieski: 0,
    czerwony: 0,
    zloty: 0,
    srebrny: 0
};

etapPulapkiTury = null;
wynikPojedynkuDoPotwierdzenia = null;
stanFinaluDoWznowienia = null;
narracjaStartowaOdtworzona = false;

// RESET SYSTEMU RUND I TUR GRACZY

numerRundyGry = 1;
indeksAktualnegoRycerza = 0;
systemTurAktywny = false;
ostatnieZakonczenieTury = -Infinity;

aktualizujPanelTury();

// ZATRZYMANIE NARRACJI STARTOWEJ

if (glosWyposazeniaStartowego) {

    glosWyposazeniaStartowego.onended = null;
    glosWyposazeniaStartowego.onerror = null;

    glosWyposazeniaStartowego.pause();

    glosWyposazeniaStartowego = null;
}

// USUNIĘCIE ZAPISANEGO STANU GRACZY

aktualizujWyborRycerzy();
    
    // USUNIĘCIE STAREJ PAMIĘCI ŻETONÓW

    // ODBLOKOWANIE NOWEJ ROZGRYWKI

    graZakonczona = false;

    // RESET WYNIKÓW WALKI ZE SMOKIEM

    punktyRycerzaFinal = 0;
    punktySmokaFinal = 0;
    numerRundyFinal = 1;

    silaSmoka = 0;
    silaRycerzaFinal = 0;
    ogienSmoka = 0;

    wybranyKolorRycerza = null;

    // PRZYWRÓCENIE PUNKTACJI NA EKRANIE FINAŁU

    document.getElementById("punkty-rycerza").textContent = "0";
    document.getElementById("punkty-smoka").textContent = "0";
    document.getElementById("numer-rundy").textContent = "1";

    // UKRYCIE ZAKOŃCZENIA POPRZEDNIEJ GRY

    document.getElementById("zakonczenie-gry-finalu").style.display = "none";
    document.getElementById("zakonczenie-gry-eliksir").style.display = "none";

    // PRZYWRÓCENIE WYBORU KOLORU RYCERZA

    document.getElementById("wybor-koloru-rycerza").style.display = "block";

    document.querySelectorAll("[data-rycerz]").forEach(przycisk => {
        przycisk.classList.remove("wybrany-rycerz");
    });

    document.getElementById("rozpocznij-walke-smokiem").style.display = "none";

    // UKRYCIE PRZYCISKÓW POPRZEDNIEJ WALKI

    document.getElementById("losuj-sile-smoka").style.display = "none";
    document.getElementById("losuj-sile-rycerza-final").style.display = "none";
    document.getElementById("losuj-ogien-smoka").style.display = "none";
    document.getElementById("przejdz-do-zetonow-finalu").style.display = "none";
    document.getElementById("nastepna-runda-finalu").style.display = "none";
    document.getElementById("zakoncz-przegrana-finalu").style.display = "none";

    // PRZYWRÓCENIE PRZYCISKU POWROTU

    const powrotFinalu = document.getElementById("powrot-finalu");

    powrotFinalu.style.display = "block";
    powrotFinalu.disabled = false;
    powrotFinalu.style.opacity = "1";
    powrotFinalu.style.cursor = "pointer";

    // PRZYWRÓCENIE KOMUNIKATU POCZĄTKOWEGO

    document.getElementById("wynik-finalu").textContent =
        "Wybierz kolor swojego rycerza.";

    // USUNIĘCIE BLOKADY PO PRAWIDŁOWYM RESECIE

bladOdzyskiwaniaTransakcji = false;
    
    // KOMUNIKAT TYLKO PRZY RĘCZNYM RESETOWANIU

    if (!automatyczny) {
        alert("Gra została zresetowana! Cyfrowy bank przedmiotów jest pełny. Można rozpocząć nową rozgrywkę.");
    }
return true;
}

// AKTUALNIE WYLOSOWANY PRZEDMIOT

let aktualnyPrzedmiot = null;
let losowanieTrwa = false;
let dzwiekPrzedmiotu = null;

// POWRÓT DO GŁÓWNEGO LOSOWANIA

function powrotDoLosowania() {

    // ZABEZPIECZENIE NIEODEBRANEGO PRZEDMIOTU

    if (
        oczekujacyPrzedmiotGry ||
        oczekujacyPrzedmiotStartowy
    ) {

        alert("Najpierw odbierz wylosowany przedmiot.");

        return;
    }

    if (dzwiekPrzedmiotu) {
        dzwiekPrzedmiotu.pause();
        dzwiekPrzedmiotu = null;
    }

    obrazLosowania.src = "";

    przyciskDostepny.style.display = "none";
    przyciskBrak.style.display = "none";
    przyciskPowrotLosowania.style.display = "none";

    nazwaPrzedmiotu.textContent =
        "Przyłóż tag NFC, aby losować.";

    pokazEkran("ekran-gry");

    // AKTUALNY STAN NFC

    wynik.textContent = nfcAktywne
        ? "🟢 NFC aktywne — przyłóż tag."
        : "📡 Aktywuj NFC, aby kontynuować grę.";
}
// WYŚWIETLENIE WYLOSOWANEGO PRZEDMIOTU

function pokazWylosowanyPrzedmiot(przedmiot) {

    aktualnyPrzedmiot = przedmiot;

    obrazLosowania.src =
        "https://wieza.bajkodruk3d-gry.pl/grafiki/" +
        przedmiot.obraz;

    nazwaPrzedmiotu.textContent = przedmiot.nazwa;
  
    // PRZYCISK ODBIORU WYLOSOWANEGO PRZEDMIOTU

    przyciskDostepny.style.display = "block";

    przyciskDostepny.textContent =
        "✅ ODBIERZ PRZEDMIOT";

    przyciskBrak.style.display = "none";

    przyciskPowrotLosowania.style.display = "none";
    
    // ODTWARZANIE DŹWIĘKU PRZEDMIOTU

    if (dzwiekPrzedmiotu) {
        dzwiekPrzedmiotu.pause();
    }

    dzwiekPrzedmiotu = new Audio(
        adresDzwieku(przedmiot.dzwiek)
    );

    // BLOKADA ODBIORU PODCZAS NARRACJI

przyciskDostepny.disabled = trybLosowaniaStartowego;

const audioPrzedmiotu = dzwiekPrzedmiotu;

function odblokujOdbior() {

    clearTimeout(limitNarracjiPrzedmiotu);

    if (dzwiekPrzedmiotu !== audioPrzedmiotu) {
        return;
    }

    audioPrzedmiotu.pause();

    przyciskDostepny.disabled = false;
}
// AWARYJNY LIMIT NARRACJI PRZEDMIOTU

const limitNarracjiPrzedmiotu = setTimeout(() => {

    console.log(
        "Przekroczono czas narracji przedmiotu."
    );

    odblokujOdbior();

}, 30000);
audioPrzedmiotu.onended = odblokujOdbior;

audioPrzedmiotu.onerror = odblokujOdbior;

audioPrzedmiotu.play().catch(error => {

    console.log(
        "Nie udało się odtworzyć dźwięku:",
        error
    );

    odblokujOdbior();

});
}

// LOSOWANIE Z ANIMACJĄ
// OBSŁUGA NARRACJI CZAROWNICY

let glosCzarownicy = null;

function odtworzGlosCzarownicy(plik, poZakonczeniu) {

    if (glosCzarownicy) {
        return;
    }

    const audio = new Audio(adresDzwieku(plik));

    glosCzarownicy = audio;

    let zakonczono = false;
    let limitCzasu;

    function zakonczNarracje() {

        if (zakonczono) {
            return;
        }

        zakonczono = true;

        clearTimeout(limitCzasu);

        audio.onended = null;
        audio.onerror = null;

        audio.pause();

        if (glosCzarownicy !== audio) {
            return;
        }

        glosCzarownicy = null;

        if (
            ekranCzarownicy.classList.contains("aktywny") &&
            typeof poZakonczeniu === "function"
        ) {
            poZakonczeniu();
        }

    }

    audio.onended = zakonczNarracje;
    audio.onerror = zakonczNarracje;

    limitCzasu = setTimeout(zakonczNarracje, 30000);

    audio.play().catch(error => {

        console.log("Błąd narracji czarownicy:", error);

        zakonczNarracje();

    });

}

// WYŚWIETLANIE WYNIKU LOSOWANIA U CZAROWNICY

function pokazWynikCzarownicy(sukces, numerProby) {

    // ZAPEWNIENIE WIDOCZNOŚCI PANELU CZAROWNICY

const panelCzarownicy =
    ekranCzarownicy.querySelector(".panel");

panelCzarownicy.classList.add("magiczne-wejscie");
    const przyciskPonow = document.getElementById(
        "ponow-losowanie-czarownicy"
    );

    przyciskPonow.style.display = "none";
    przyciskPowrotCzarownicy.style.display = "none";
    document.getElementById("odbierz-eliksir-czarownicy")
    .style.display = "none";
    obrazCzarownicy.style.display = "block";

    losowanieCzarownicyTrwa = true;

    // ZDOBYCIE ELIKSIRU

    if (sukces) {

        obrazCzarownicy.src =
            "https://wieza.bajkodruk3d-gry.pl/czarownica/eliksir.jpg";

        nazwaCzarownicy.textContent =
            "✨ ELIKSIR NIEWIDZIALNOŚCI!";

        odtworzGlosCzarownicy(
    "czarownica_eliksir.mp3",
    () => {

        losowanieCzarownicyTrwa = false;

        nazwaCzarownicy.textContent =
            "✨ ELIKSIR NIEWIDZIALNOŚCI! " +
            "Pobierz żeton i potwierdź jego odbiór.";

        document.getElementById("odbierz-eliksir-czarownicy")
            .style.display = "block";

    }
);

        return;

    }

    // NIEUDANE LOSOWANIE

    obrazCzarownicy.src =
        "https://wieza.bajkodruk3d-gry.pl/czarownica/pudlo.jpg";

    // PIERWSZA NIEUDANA PRÓBA

    if (numerProby === 1) {

        nazwaCzarownicy.textContent =
            "🧙‍♀️ Nie tym razem! Masz jeszcze jedną szansę!";

        odtworzGlosCzarownicy(
            "czarownica_pudlo1.mp3",
            () => {

                losowanieCzarownicyTrwa = false;

                przyciskPonow.style.display = "block";

            }
        );

        return;

    }

    // DRUGA NIEUDANA PRÓBA

    nazwaCzarownicy.textContent =
        "💀 Niestety, magia czarownicy dziś zawiodła!";

    odtworzGlosCzarownicy(
        "czarownica_pudlo2.mp3",
        () => {

            losowanieCzarownicyTrwa = false;

            przyciskPowrotCzarownicy.style.display = "block";

        }
    );
}

// OBSŁUGA PRZYCISKU ODBIORU ELIKSIRU

document.getElementById("odbierz-eliksir-czarownicy")
    .addEventListener("click", () => {

        if (
            losowanieCzarownicyTrwa ||
            glosCzarownicy ||
            !ekranCzarownicy.classList.contains("aktywny")
        ) {
            return;
        }

        const kolor = wybranyRycerzCzarownicy;

        if (!potwierdzOdbiorEliksiru(kolor)) {
            return;
        }

        document.getElementById("odbierz-eliksir-czarownicy")
            .style.display = "none";

        nazwaCzarownicy.textContent =
            "✨ Eliksir odebrany! Ruszaj dalej, dzielny rycerzu!";

        przyciskPowrotCzarownicy.style.display = "block";

    });

// DRUGIE LOSOWANIE U CZAROWNICY

document.getElementById("ponow-losowanie-czarownicy")
    .addEventListener("click", () => {

        const kolor = wybranyRycerzCzarownicy;

        if (
            graZakonczona ||
            !przygodaRozpoczeta ||
            bladPamieciCzarownicy ||
            losowanieCzarownicyTrwa ||
            !wybraniRycerze.includes(kolor) ||
            !ekranCzarownicy.classList.contains("aktywny")
        ) {
            return;
        }

        if (stanWizytyCzarownicy(kolor) !== "rozpoczeta") {
            return;
        }

        losujCzarownice();

    });

// LOSOWANIE U CZAROWNICY Z FILMEM

function losujCzarownice() {

    const kolor = wybranyRycerzCzarownicy;

    if (
        graZakonczona ||
        !przygodaRozpoczeta ||
        bladPamieciCzarownicy ||
        losowanieCzarownicyTrwa ||
        !wybraniRycerze.includes(kolor) ||
        !["dostepna", "rozpoczeta"].includes(
    stanWizytyCzarownicy(kolor)
)
    ) {
        return;
    }

    const poprzednieWyniki =
        wizytyCzarownicy[kolor]?.wyniki || [];

    const numerProby = poprzednieWyniki.length + 1;

    // LOSOWANIE – 20% SZANS NA ELIKSIR

    const sukces = Math.random() < 0.2;

    const wizyta = {
    wyniki: [...poprzednieWyniki, sukces],
    eliksirOdebrany: false
};

    // ZAPIS WYNIKU PRZED ODTWORZENIEM FILMU

    if (!zapiszWizyteCzarownicy(kolor, wizyta)) {
        return;
    }

    losowanieCzarownicyTrwa = true;

    pokazEkran("ekran-czarownicy");

    document.getElementById("ponow-losowanie-czarownicy")
        .style.display = "none";

    przyciskPowrotCzarownicy.style.display = "none";

    const panelCzarownicy =
        ekranCzarownicy.querySelector(".panel");

    panelCzarownicy.classList.remove("magiczne-wejscie");

    nazwaCzarownicy.textContent =
        "🧙‍♀️ Czarownica warzy eliksir... " +
        "Próba " + numerProby + " z 2";

    obrazCzarownicy.style.display = "none";

    // ODTWARZANIE FILMU

    zatrzymajVideo();

    video.src =
        "https://wieza.bajkodruk3d-gry.pl/czarownica/czarownica_czaruje.mp4";

    video.loop = false;
    video.controls = false;
    video.muted = false;

    video.classList.add("odtwarzanie");

    let zakonczono = false;
    let limitCzasu;

    function zakonczFilmCzarownicy() {

        if (zakonczono) {
            return;
        }

        zakonczono = true;

        clearTimeout(limitCzasu);

        if (video.onended !== zakonczFilmCzarownicy) {
            return;
        }

        zatrzymajVideo();

        void panelCzarownicy.offsetWidth;

        panelCzarownicy.classList.add("magiczne-wejscie");

        losowanieCzarownicyTrwa = false;

        pokazWynikCzarownicy(sukces, numerProby);

    }

    video.onended = zakonczFilmCzarownicy;
    video.onerror = zakonczFilmCzarownicy;

    limitCzasu = setTimeout(
        zakonczFilmCzarownicy,
        30000
    );

    video.play().catch(error => {

        console.log("Błąd filmu czarownicy:", error);

        zakonczFilmCzarownicy();

    });

}

// POWRÓT PO ZAKOŃCZENIU WIZYTY U CZAROWNICY

przyciskPowrotCzarownicy.addEventListener("click", () => {

    if (
        losowanieCzarownicyTrwa ||
        glosCzarownicy ||
        bladPamieciCzarownicy ||
        !wybraniRycerze.includes(wybranyRycerzCzarownicy) ||
        !ekranCzarownicy.classList.contains("aktywny")
    ) {
        return;
    }

    if (
        stanWizytyCzarownicy(wybranyRycerzCzarownicy)
            !== "zakonczona"
    ) {
        return;
    }

    zatrzymajVideo();

    wybranyRycerzCzarownicy = null;

    pokazEkran("ekran-gry");

    wynik.textContent =
        "🟢 NFC aktywne — przyłóż kolejny tag.";

});

function losujPrzedmiot(startowe = false) {

    if (
    losowanieTrwa ||
    bladOdzyskiwaniaTransakcji ||
    graZakonczona ||
    (startowe !== true && !pobierzAktualnegoRycerza())
) {
    return;
    }

    trybLosowaniaStartowego = startowe === true;

    if (dzwiekPrzedmiotu) {
        dzwiekPrzedmiotu.pause();
        dzwiekPrzedmiotu.currentTime = 0;
        dzwiekPrzedmiotu = null;
    }

    // WYBÓR DOSTĘPNYCH PRZEDMIOTÓW

    const dostepne = przedmioty.filter(p =>
        czyZetonDostepny(p.id) &&
        (
            !trybLosowaniaStartowego ||
            wagiStartowe[p.kategoria] > 0
        )
    );

    if (dostepne.length === 0) {

        alert("Brak dostępnych przedmiotów w banku.");

        return;
    }

    // WYBÓR WYNIKU LOSOWANIA

    let wynikLosowania = null;
    
// PRZYWRÓCENIE NIEODEBRANEGO PRZEDMIOTU Z GRY

if (!trybLosowaniaStartowego && oczekujacyPrzedmiotGry) {

    wynikLosowania = dostepne.find(p =>
        p.id === oczekujacyPrzedmiotGry.id
    );

    if (
        !wynikLosowania ||
        oczekujacyPrzedmiotGry.kolor !==
            pobierzAktualnegoRycerza()
    ) {

        alert("Nieprawidłowy stan oczekującego przedmiotu.");

        return;
    }

    pokazEkran("ekran-przedmiotow");

    pokazWylosowanyPrzedmiot(wynikLosowania);

    return;
}
    if (
        trybLosowaniaStartowego &&
        oczekujacyPrzedmiotStartowy
    ) {

        wynikLosowania = dostepne.find(p =>
            p.id === oczekujacyPrzedmiotStartowy
        );

        if (!wynikLosowania) {
            alert("Zapisany przedmiot nie jest dostępny w banku.");
            return;
        }

        pokazEkran("ekran-przedmiotow");

        pokazWylosowanyPrzedmiot(wynikLosowania);

        return;
    }

    wynikLosowania = wylosujZBanku(
        trybLosowaniaStartowego
    );

    if (!wynikLosowania) {
        alert("Nie udało się wylosować przedmiotu.");
        return;
    }

    // ZAPIS WYNIKU LOSOWANIA STARTOWEGO

    if (trybLosowaniaStartowego) {

    oczekujacyPrzedmiotStartowy =
        wynikLosowania.id;

    try {

        zapiszStanGraczy();

    } catch (error) {

        oczekujacyPrzedmiotStartowy = null;

        console.log(
            "Błąd zapisu losowania startowego:",
            error
        );

        alert(
            "Nie udało się zapisać wyniku losowania. " +
            "Nie pobieraj przedmiotu z banku. " +
            "Spróbuj ponownie."
        );

        return;
    }
}
    
// ZAPIS WYNIKU ZWYKŁEGO LOSOWANIA

if (!trybLosowaniaStartowego) {

    oczekujacyPrzedmiotGry = {

        kolor: pobierzAktualnegoRycerza(),

        id: wynikLosowania.id

    };

    try {

        zapiszStanGraczy();

    } catch (error) {

        oczekujacyPrzedmiotGry = null;

        console.error(
            "Błąd zapisu wyniku losowania:",
            error
        );

        alert(
            "Nie udało się zapisać wyniku. Spróbuj ponownie."
        );

        return;
    }
}
    
    // ROZPOCZĘCIE ANIMACJI

    losowanieTrwa = true;

    const dzwiekLosowania = new Audio(
        adresDzwieku("losowanie_tajemnicze.mp3")
    );

    dzwiekLosowania.volume = 0.3;

    dzwiekLosowania.play().catch(error => {
        console.log(
            "Nie udało się odtworzyć dźwięku losowania:",
            error
        );
    });

    pokazEkran("ekran-przedmiotow");

    przyciskDostepny.style.display = "none";
    przyciskBrak.style.display = "none";
    przyciskPowrotLosowania.style.display = "none";

    nazwaPrzedmiotu.textContent = "🎲 Losowanie...";

    let opoznienie = 60;
    const czasCalkowity = 5000;
    const czasStartu = performance.now();

    function zmienObraz() {

        if (
            performance.now() - czasStartu >=
            czasCalkowity
        ) {

            losowanieTrwa = false;

            dzwiekLosowania.pause();

            pokazWylosowanyPrzedmiot(wynikLosowania);

            return;
        }

        const przedmiot = dostepne[
            Math.floor(Math.random() * dostepne.length)
        ];

        obrazLosowania.src =
            "https://wieza.bajkodruk3d-gry.pl/grafiki/" +
            przedmiot.obraz;

        opoznienie *= 1.18;

        const pozostalyCzas =
            czasCalkowity -
            (performance.now() - czasStartu);

        setTimeout(
            zmienObraz,
            Math.max(0, Math.min(opoznienie, pozostalyCzas))
        );
    }

    zmienObraz();
}
const adresIntro =
"https://wieza.bajkodruk3d-gry.pl/intro_wp.mp4";

// FILMY ZAKOŃCZENIOWE - ZWYCIĘSTWO NAD SMOKIEM

const filmyZwyciestwaSmok = {
        niebieski: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/FinalBlueWP.mp4",
    czerwony: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/FinalRedWP.mp4",
    zloty: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/FinalGoldWP.mp4",
    srebrny: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/FinalSilverWP.mp4"
};
// FILMY ZAKOŃCZENIOWE - ELIKSIR NIEWIDZIALNOŚCI

const filmyZwyciestwaEliksir = {
    niebieski: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/final_eliksir_blue.mp4",
    czerwony: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/final_eliksir_red.mp4",
    zloty: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/final_eliksir_gold.mp4",
    srebrny: "https://wieza.bajkodruk3d-gry.pl/zakonczenia/final_eliksir_silver.mp4"
};
const filmy = {
    las: Array.from({ length: 18 }, (_, i) =>
        `https://wieza.bajkodruk3d-gry.pl/las/las${String(i + 1).padStart(2, "0")}.mp4`
    ),

    gory: Array.from({ length: 18 }, (_, i) =>
        `https://wieza.bajkodruk3d-gry.pl/gory/gory${String(i + 1).padStart(2, "0")}.mp4`
    ),

    miasto: Array.from({ length: 19 }, (_, i) =>
        `https://wieza.bajkodruk3d-gry.pl/miasto/miasto${String(i + 1).padStart(2, "0")}.mp4`
    ),

    pola: Array.from({ length: 18 }, (_, i) =>
        `https://wieza.bajkodruk3d-gry.pl/pola/pole${String(i + 1).padStart(2, "0")}.mp4`
    )
};

const ekrany = document.querySelectorAll(".ekran");

function pokazEkran(id) {

    ekrany.forEach(ekran =>
        ekran.classList.remove("aktywny")
    );

    document.getElementById(id)
        .classList.add("aktywny");

    // AUTOMATYCZNA AKTUALIZACJA PANELU TURY

    if (id === "ekran-gry") {

        aktualizujPanelTury();

    }
}

// OBSŁUGA EKRANU STARTOWEGO

const videoStartowe = document.getElementById("video-startowe");
const przyciskStart = document.getElementById("przycisk-start");

// BEZPIECZNE ODBLOKOWANIE EKRANU STARTOWEGO

function odblokujEkranStartowy() {

    clearTimeout(limitFilmuStartowego);

    videoStartowe.pause();
    videoStartowe.style.display = "none";

    przyciskStart.style.display = "block";

    // KOMUNIKAT O POZIOMYM USTAWIENIU TELEFONU

    const komunikatOrientacji = document.getElementById(
        "komunikat-orientacji-start"
    );

    let pierwszeUruchomienie = false;

    try {
        pierwszeUruchomienie =
            localStorage.getItem("wieza_intro_pokazane") !== "tak";
    } catch (error) {
        console.log("Brak dostępu do pamięci Intro:", error);
    }

    if (komunikatOrientacji) {
        komunikatOrientacji.style.display =
            pierwszeUruchomienie ? "block" : "none";
    }
}

// MAKSYMALNY CZAS OCZEKIWANIA NA FILM

const limitFilmuStartowego = setTimeout(
    odblokujEkranStartowy,
    30000
);

// NORMALNE ZAKOŃCZENIE FILMU

videoStartowe.addEventListener(
    "ended",
    odblokujEkranStartowy
);

// AWARYJNE ODBLOKOWANIE STARTU

videoStartowe.addEventListener(
    "error",
    odblokujEkranStartowy
);

if (videoStartowe.error || videoStartowe.ended) {
    odblokujEkranStartowy();
}

// Kliknięcie START otwiera menu i uruchamia muzykę
// START - SPRAWDZENIE PIERWSZEGO URUCHOMIENIA

const muzykaMenu = document.getElementById("muzyka-menu");
// INFORMACJA O ZAKOŃCZENIU ROZGRYWKI

let graZakonczona =
    localStorage.getItem("wieza_gra_zakonczona") === "tak";
przyciskStart.addEventListener("click", () => {

    let introPokazane = true;

    try {
        introPokazane =
            localStorage.getItem("wieza_intro_pokazane") === "tak";
    } catch (error) {
        console.log("Brak dostępu do zapisu Intro:", error);
    }

    // Pierwsze uruchomienie - odtwarzamy Intro
    if (!introPokazane) {

        try {
            localStorage.setItem("wieza_intro_pokazane", "tak");
        
        } catch (error) {
            console.log("Nie udało się zapisać Intro:", error);
        }

        odtworzIntro(false);
        return;
    }

    // Kolejne uruchomienia - otwieramy menu
    pokazEkran("menu");

    muzykaMenu.volume = 0.35;

    muzykaMenu.play().catch(error => {
        console.log("Nie udało się uruchomić muzyki:", error);
    });

});

function zatrzymajVideo() {

    // USUNIĘCIE ZDARZEŃ POPRZEDNIEGO FILMU

    video.onended = null;
    video.onerror = null;

    // ZATRZYMANIE I WYCZYSZCZENIE FILMU

    video.pause();

    video.classList.remove("odtwarzanie");

    video.removeAttribute("src");

    video.load();

    video.muted = false;

    wlaczDzwiek.style.display = "none";
}

function powrotDoMenu() {
    zatrzymajVideo();
    pokazEkran("menu");
    // Ponowne uruchomienie muzyki menu
muzykaMenu.volume = 0.15;

muzykaMenu.play().catch(error => {
    console.log("Nie udało się wznowić muzyki:", error);
});
}

function odtworzFilm(adres, typ, wyciszony = false) {

    zatrzymajVideo();

    let filmZakonczony = false;
    let ostatniCzasFilmu = 0;
    let ostatniPostep = Date.now();

    const czyZakonczenie =
        typ === "zakonczenie-smok" ||
        typ === "zakonczenie-eliksir";

    // BEZPIECZNE ZAKOŃCZENIE FILMU

    function zakonczFilm(awaria = false) {

        if (filmZakonczony) {
            return;
        }

        filmZakonczony = true;

        clearInterval(kontrolaFilmu);

        if (video.onended !== koniecFilmu) {
            return;
        }

        zatrzymajVideo();

        if (awaria) {
            console.log("Awaria odtwarzania filmu:", adres);
        }

        // POWRÓT DO MENU PO ZAKOŃCZENIU GRY LUB INTRO

        if (czyZakonczenie || typ === "intro") {

            pokazEkran("menu");

            muzykaMenu.volume =
                czyZakonczenie ? 0.35 : 0.15;

            if (czyZakonczenie) {
                muzykaMenu.currentTime = 0;
            }

            muzykaMenu.play().catch(error => {
                console.log("Błąd muzyki menu:", error);
            });

            if (awaria) {

                if (czyZakonczenie) {
                    alert(
                        "Nie udało się odtworzyć filmu końcowego. Zwycięstwo rycerza zostało zachowane!"
                    );
                } else {
                    alert(
                        "Nie udało się odtworzyć filmu intro."
                    );
                }
            }

        } else {

            // POWRÓT DO SKANOWANIA NFC

            pokazEkran("ekran-gry");

            wynik.textContent = awaria
                ? "⚠️ Film niedostępny. Możesz kontynuować grę."
                : "🟢 Przyłóż kolejny tag NFC";
        }
    }

    function koniecFilmu() {
        zakonczFilm(false);
    }

    // KONTROLA POSTĘPU ODTWARZANIA

    const kontrolaFilmu = setInterval(() => {

        if (video.onended !== koniecFilmu) {
            clearInterval(kontrolaFilmu);
            return;
        }

        if (video.currentTime !== ostatniCzasFilmu) {

            ostatniCzasFilmu = video.currentTime;
            ostatniPostep = Date.now();
        }

        if (Date.now() - ostatniPostep >= 30000) {

            console.log(
                "Brak postępu odtwarzania przez 30 sekund."
            );

            zakonczFilm(true);
        }

    }, 1000);

    // PRZYGOTOWANIE FILMU

    video.onended = koniecFilmu;

    video.onerror = () => {
        zakonczFilm(true);
    };

    video.src = adres;
    video.loop = false;
    video.muted = wyciszony;
    video.controls = true;

    video.classList.add("odtwarzanie");

    if (wyciszony) {
        wlaczDzwiek.style.display = "block";
    }

    video.play().catch(error => {

        console.log("Błąd uruchomienia filmu:", error);

        if (error.name !== "NotAllowedError") {
            zakonczFilm(true);
        }
    });
}

function odtworzIntro(pierwszeUruchomienie = false) {
        // Zatrzymanie muzyki menu na czas Intro
    muzykaMenu.pause();
    if (pierwszeUruchomienie) {
        odtworzFilm(adresIntro, "intro", true);
    } else {
        odtworzFilm(adresIntro, "intro", false);
    }
}

wlaczDzwiek.addEventListener("click", () => {
    video.muted = false;
    video.play();
    wlaczDzwiek.style.display = "none";
});

// MENU

document.getElementById("rozpocznij").addEventListener("click", () => {
   
    // BLOKADA GRY PRZY USZKODZONYM ZAPISIE

    if (bladOdzyskiwaniaTransakcji) {

        alert(
            "Nie udało się odzyskać zapisanego stanu gry. " +
            "Uruchom ponownie aplikację. " +
            "Jeśli problem nadal występuje, " +
            "zresetuj grę w ustawieniach."
        );

        return;
    }
    
    // BLOKADA ROZPOCZĘCIA ZAKOŃCZONEJ GRY

// NOWA GRA PO ZAKOŃCZONEJ ROZGRYWCE

if (graZakonczona) {

    const nowaGra = confirm(
        "🏆 Poprzednia rozgrywka została zakończona!\n\n" +
        "Czy chcesz rozpocząć nową grę?"
    );

    if (!nowaGra) {
        return;
    }
if (!resetujGre(true)) {
    return;
}
}

    // Zatrzymanie muzyki menu
    muzykaMenu.pause();
    muzykaMenu.currentTime = 0;

    pokazEkran("ekran-przygotowania-nfc");
    odblokujDzwiek();
    odtworzInstrukcjeNFC();
});

document.getElementById("pokaz-intro").addEventListener("click", () => {
    odtworzIntro(false);
});

document.getElementById("pokaz-instrukcje").addEventListener("click", () => {
    pokazEkran("widok-instrukcji");
});

document.getElementById("pokaz-o-grze").addEventListener("click", () => {
    pokazEkran("widok-ogra");
});

document.getElementById("pokaz-ustawienia").addEventListener("click", () => {
    pokazEkran("widok-ustawien");
});

document.getElementById("powrot-instrukcja").addEventListener("click", powrotDoMenu);
document.getElementById("powrot-o-grze").addEventListener("click", powrotDoMenu);
document.getElementById("powrot-ustawienia").addEventListener("click", powrotDoMenu);
document.getElementById("powrot-menu").addEventListener("click", powrotDoMenu);

// LOSOWANIE FILMU Z KRAINY

function losujFilm(kraina) {
    const lista = filmy[kraina];

    if (!lista || lista.length === 0) {
        wynik.textContent = "Brak filmów dla tej krainy.";
        return;
    }

    const wylosowany = lista[
        Math.floor(Math.random() * lista.length)
    ];

    wynik.textContent = "🎬 Wylosowano film dla krainy: " + kraina;

    odtworzFilm(wylosowany, "kraina", false);
}
// OBSŁUGA PRZYCISKÓW LOSOWANIA
// POTWIERDZENIE ODBIORU PRZEDMIOTU

przyciskDostepny.addEventListener("click", () => {

    if (
        !aktualnyPrzedmiot ||
        losowanieTrwa ||
        przyciskDostepny.disabled
    ) {
        return;
    }

    // ODBIÓR WYPOSAŻENIA STARTOWEGO

    if (trybLosowaniaStartowego) {

        if (!odbierzPrzedmiotStartowy()) {
            return;
        }

        if (dzwiekPrzedmiotu) {
            dzwiekPrzedmiotu.pause();
            dzwiekPrzedmiotu = null;
        }

        if (wyposazenieStartoweZakonczone) {

    pokazRozpoczeciePrzygody();

} else {

    pokazWyposazenieStartowe();

}

        return;
    }

        // ZWYKŁY ODBIÓR PRZEDMIOTU NFC

    const kolor = pobierzAktualnegoRycerza();

    if (!kolor) {

        alert("Nie rozpoznano aktualnego rycerza.");

        return;
    }

    // SPRAWDZENIE DOSTĘPNOŚCI PRZEDMIOTU

    if (!czyZetonDostepny(aktualnyPrzedmiot.id)) {

        alert("Tego żetonu nie ma już w banku.");

        return;
    }

    // PRZYPISANIE PRZEDMIOTU DO EKWIPUNKU

    if (!zmienEkwipunekRycerza(
    kolor,
    aktualnyPrzedmiot.id,
    1,
    true
)) {

        if (bladOdzyskiwaniaTransakcji) {
            przyciskDostepny.disabled = true;
        }

        return;
    }

    aktualnyPrzedmiot = null;

    powrotDoLosowania();

});

// Przedmiotu nie ma w banku – losujemy ponownie
przyciskBrak.addEventListener("click", () => {
    losujPrzedmiot();
});

// Powrót do oczekiwania na kolejne losowanie
przyciskPowrotLosowania.addEventListener("click", () => {
    powrotDoLosowania();
});

// NFC

let nfcAktywne = false;
// OBSŁUGA DŹWIĘKU W PRZEGLĄDARCE
let kontekstAudio = null;
function odblokujDzwiek() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!AudioContext) return;

    if (!kontekstAudio) {
        kontekstAudio = new AudioContext();
    }

    if (kontekstAudio.state === "suspended") {
        kontekstAudio.resume();
    }

    const bufor = kontekstAudio.createBuffer(1, 1, 22050);
    const zrodlo = kontekstAudio.createBufferSource();

    zrodlo.buffer = bufor;
    zrodlo.connect(kontekstAudio.destination);
    zrodlo.start(0);
}
    
// BLOKADA WIELOKROTNEJ AKTYWACJI NFC

let nfcUruchamianie = false;
  
    // NARRACJA GŁOSOWA NFC

let glosNFC = null;

let instrukcjaNFCOdtworzona =
    localStorage.getItem("wieza_nfc_instrukcja") === "1"; 

    // ODTWARZANIE NARRACJI NFC

function odtworzGlosNFC(plik, poZakonczeniu = () => {}) {

    if (glosNFC) {
        glosNFC.pause();
        glosNFC.onended = null;
        glosNFC.onerror = null;
    }

    const audio = new Audio(adresDzwieku(plik));

    glosNFC = audio;

    let zakonczono = false;

    function zakonczNarracje(sukces) {

        if (zakonczono || glosNFC !== audio) {
            return;
        }

         zakonczono = true;

clearTimeout(limitCzasu);

audio.pause();

glosNFC = null;
        poZakonczeniu(sukces);
    }
// AWARYJNY LIMIT CZASU NARRACJI NFC

const limitCzasu = setTimeout(() => {

    console.log(
        "Przekroczono czas narracji NFC:", plik
    );

    zakonczNarracje(false);

}, 30000);
    
    audio.onended = () => zakonczNarracje(true);

    audio.onerror = () => zakonczNarracje(false);

    audio.play().catch(error => {

        console.log("Błąd narracji NFC:", error);

        zakonczNarracje(false);

    });
}
    
    // JEDNORAZOWA NARRACJA PRZYGOTOWANIA TELEFONU

function odtworzInstrukcjeNFC() {

    if (instrukcjaNFCOdtworzona) {
        return;
    }

    const dalej =
        document.getElementById("nfc-gotowe");

    const powrot =
        document.getElementById("powrot-z-przygotowania");

    dalej.disabled = true;
    dalej.style.opacity = "0.5";

    powrot.disabled = true;
    powrot.style.opacity = "0.5";

    odtworzGlosNFC("nfc_przygotowanie.mp3", sukces => {

        if (sukces) {

            instrukcjaNFCOdtworzona = true;

            localStorage.setItem(
                "wieza_nfc_instrukcja", "1"
            );
        }

        dalej.disabled = false;
        dalej.style.opacity = "1";

        powrot.disabled = false;
        powrot.style.opacity = "1";

    });
}
    
    // STAN TESTU ANTENY NFC

let testNFCZaliczony = false;

    // TRYB URUCHOMIENIA TESTU NFC

let testNFCZUstawien = false;
    
// PAMIĘĆ PIERWSZEGO TESTU ANTENY NFC

let antenaNFCZapamietana =
    localStorage.getItem("wieza_nfc_test") === "1";

    // PRZYGOTOWANIE EKRANU TESTOWEGO

function przygotujTestNFC() {

    testNFCZaliczony = false;

    const symbol =
        document.getElementById("symbol-testu-nfc");

    symbol.textContent = "📡";
    symbol.classList.remove("nfc-znalezione");

    document.getElementById("status-testu-nfc").innerHTML =
        "<p>Weź białą kartę testową i powoli " +
        "przesuwaj ją przy tylnej części telefonu.</p>" +
        "<p>W ten sposób odnajdziesz antenę NFC.</p>";

    document.getElementById("zakoncz-test-nfc")
        .style.display = "none";
    
// DOSTOSOWANIE PRZYCISKU DO TRYBU TESTU

document.getElementById("zakoncz-test-nfc").textContent =
    testNFCZUstawien
        ? "⚙️ WRÓĆ DO USTAWIEŃ"
        : "⚔️ ROZPOCZNIJ GRĘ";
    pokazEkran("ekran-testu-nfc");
    
// NARRACJA SZUKANIA ANTENY NFC

const powrot =
    document.getElementById("powrot-z-testu-nfc");

powrot.disabled = true;
powrot.style.opacity = "0.5";

odtworzGlosNFC("nfc_test.mp3", () => {

    powrot.disabled = false;
    powrot.style.opacity = "1";

});
}
    
  // POTWIERDZENIE ZNALEZIENIA ANTENY NFC

function zaliczTestNFC() {

    if (testNFCZaliczony) {
        return;
    }

    testNFCZaliczony = true;
    antenaNFCZapamietana = true;

    localStorage.setItem("wieza_nfc_test", "1");

    const symbol =
        document.getElementById("symbol-testu-nfc");

    symbol.textContent = "✅";
    symbol.classList.add("nfc-znalezione");

    document.getElementById("status-testu-nfc").innerHTML =
        "<h2>ANTENA ZNALEZIONA!</h2>" +
        "<p>Doskonale! Wszystko gotowe do " +
        "rozpoczęcia przygody!</p>";

    // NARRACJA POTWIERDZAJĄCA ZNALEZIENIE ANTENY

const dalej =
    document.getElementById("zakoncz-test-nfc");

const powrot =
    document.getElementById("powrot-z-testu-nfc");

dalej.style.display = "block";
dalej.disabled = true;
dalej.style.opacity = "0.5";

powrot.disabled = true;
powrot.style.opacity = "0.5";

odtworzGlosNFC("nfc_znaleziono.mp3", () => {

    dalej.disabled = false;
    dalej.style.opacity = "1";

    powrot.disabled = false;
    powrot.style.opacity = "1";

});
}
   // DOSTĘPNI RYCERZE

const dostepniRycerze = {
    niebieski: {
        nazwa: "Niebieski",
        kolor: "#3984ec"
    },

    czerwony: {
        nazwa: "Czerwony",
        kolor: "#e34b4b"
    },

    zloty: {
        nazwa: "Złoty",
        kolor: "#dcb54d"
    },

    srebrny: {
        nazwa: "Srebrny",
        kolor: "#c4cad4"
    }
};

// STAN UCZESTNIKÓW ROZGRYWKI

let wybraniRycerze = [];

let kolejnoscGraczy = [];

let indeksWyposazeniaStartowego = 0;

// SYSTEM RUND I TUR GRACZY

let numerRundyGry = 1;
let indeksAktualnegoRycerza = 0;
let systemTurAktywny = false;

// OCZEKUJĄCY PRZEDMIOT Z LOSOWANIA NFC

let oczekujacyPrzedmiotGry = null;
// PAMIĘĆ UTRACONYCH TUR RYCERZY

let utraconeTuryRycerzy = {
    niebieski: 0,
    czerwony: 0,
    zloty: 0,
    srebrny: 0
};

// STAN PUŁAPKI W AKTUALNEJ TURZE

let etapPulapkiTury = null;

// PAMIĘĆ WYNIKU ROZLICZONEGO POJEDYNKU

let wynikPojedynkuDoPotwierdzenia = null;

// PAMIĘĆ PRZEBIEGU WALKI ZE SMOKIEM

let stanFinaluDoWznowienia = null;
// INDYWIDUALNY EKWIPUNEK RYCERZY

let ekwipunkiRycerzy = {
    niebieski: {},
    czerwony: {},
    zloty: {},
    srebrny: {}
};

// ROZPOZNAWANIE AKTUALNEGO RYCERZA

function pobierzAktualnegoRycerza() {

    if (!systemTurAktywny || kolejnoscGraczy.length < 2) {
        return null;
    }

    return kolejnoscGraczy[indeksAktualnegoRycerza] || null;
}

// ROZPOZNAWANIE NASTĘPNEGO RYCERZA

function pobierzNastepnegoRycerza() {

    if (!systemTurAktywny || kolejnoscGraczy.length < 2) {
        return null;
    }

    let indeks = indeksAktualnegoRycerza;

    const kary = { ...utraconeTuryRycerzy };

    // WYSZUKIWANIE NASTĘPNEGO UPRAWNIONEGO RYCERZA

    for (let i = 0; i <= kolejnoscGraczy.length * 2; i++) {

        indeks = (indeks + 1) % kolejnoscGraczy.length;

        const kolor = kolejnoscGraczy[indeks];

        if (kary[kolor] > 0) {

            kary[kolor]--;

        } else {

            return kolor;

        }
    }

    return null;
}

// WYŚWIETLANIE AKTUALNEJ TURY

function aktualizujPanelTury() {

    const panel = document.getElementById("panel-aktualnej-tury");
    const numer = document.getElementById("numer-rundy-gry");
    const aktualny = document.getElementById("aktualny-rycerz-gry");
    const nastepny = document.getElementById("nastepny-rycerz-gry");
    const przycisk = document.getElementById("zakoncz-ture");

    const przyciskPulapki =
        document.getElementById("otworz-pulapke");

    const kolorAktualnego = pobierzAktualnegoRycerza();
    const kolorNastepnego = pobierzNastepnegoRycerza();

    numer.textContent = "RUNDA " + numerRundyGry;

    if (!kolorAktualnego || !kolorNastepnego) {

        aktualny.textContent = "Oczekiwanie na rozpoczęcie gry";
        nastepny.textContent = "";
        przycisk.disabled = true;
        przyciskPulapki.disabled = true;

        panel.style.setProperty("--kolor-tury", "#d8b565");

        return;
    }

    const rycerz = dostepniRycerze[kolorAktualnego];
    const kolejnyRycerz = dostepniRycerze[kolorNastepnego];

    panel.style.setProperty("--kolor-tury", rycerz.kolor);

    aktualny.textContent =
        "🛡️ " + rycerz.nazwa.toUpperCase() + " RYCERZ";

    nastepny.textContent =
        "Następny: " + kolejnyRycerz.nazwa + " rycerz";

    // BLOKADA ZAKOŃCZENIA NIEDOKOŃCZONEJ TURY

    przycisk.disabled =
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        etapPulapkiTury === "wybor" ||
        etapPulapkiTury === "kostka";

    // BLOKADA PONOWNEGO WEJŚCIA DO PUŁAPKI

    przyciskPulapki.disabled =
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        etapPulapkiTury !== null;

    // KOMUNIKAT PO ROZLICZENIU PUŁAPKI

    if (etapPulapkiTury === "rozliczona") {

        wynik.textContent =
            "⊗ Pułapka rozliczona — zakończ turę rycerza.";

    }
}
    
// ZABEZPIECZENIE PRZED PODWÓJNYM ZAKOŃCZENIEM TURY

let ostatnieZakonczenieTury = -Infinity;

// PRZEJŚCIE DO NASTĘPNEGO RYCERZA

function zakonczTureRycerza() {

    if (
        !systemTurAktywny ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji
    ) {
        return;
    }

    if (oczekujacyPrzedmiotGry || losowanieTrwa) {

        alert("Najpierw odbierz wylosowany przedmiot.");

        return;
    }

    // BLOKADA NIEDOKOŃCZONEJ PUŁAPKI

    if (
        etapPulapkiTury === "wybor" ||
        etapPulapkiTury === "kostka"
    ) {

        alert("Najpierw rozstrzygnij pułapkę.");

        return;
    }

    if (kolejnoscGraczy.length < 2) {
        return;
    }

    if (!document.getElementById("ekran-gry")
        .classList.contains("aktywny")) {
        return;
    }

    if (video.classList.contains("odtwarzanie")) {
        return;
    }

    const teraz = performance.now();

    if (teraz - ostatnieZakonczenieTury < 1000) {
        return;
    }

    ostatnieZakonczenieTury = teraz;

    // ZABEZPIECZENIE POPRZEDNIEGO STANU

    const poprzedniIndeks = indeksAktualnegoRycerza;
    const poprzedniaRunda = numerRundyGry;

    const poprzednieKary = {
        ...utraconeTuryRycerzy
    };

    const poprzedniEtapPulapki = etapPulapkiTury;

    const pominieciRycerze = [];

    // WYZNACZENIE NASTĘPNEGO RYCERZA

    do {

        indeksAktualnegoRycerza++;

        if (
            indeksAktualnegoRycerza >=
            kolejnoscGraczy.length
        ) {

            indeksAktualnegoRycerza = 0;
            numerRundyGry++;

        }

        const kolor =
            kolejnoscGraczy[indeksAktualnegoRycerza];

        // POMINIĘCIE RYCERZA Z KARĄ

        if (utraconeTuryRycerzy[kolor] > 0) {

            utraconeTuryRycerzy[kolor]--;

            pominieciRycerze.push(
                dostepniRycerze[kolor].nazwa
            );

        } else {

            break;

        }

    } while (true);

    // NOWA TURA BEZ AKTYWNEJ PUŁAPKI

    etapPulapkiTury = null;

    // ZAPIS STANU ROZGRYWKI

    try {

        zapiszStanGraczy();

    } catch (error) {

        indeksAktualnegoRycerza = poprzedniIndeks;
        numerRundyGry = poprzedniaRunda;
        utraconeTuryRycerzy = poprzednieKary;
        etapPulapkiTury = poprzedniEtapPulapki;

        ostatnieZakonczenieTury = -Infinity;

        aktualizujPanelTury();

        console.log("Błąd zapisu tury:", error);

        alert(
            "Nie udało się zapisać tury. Spróbuj ponownie."
        );

        return;
    }

    aktualizujPanelTury();
                
// PRZYWRÓCENIE STATUSU NFC DLA NOWEJ TURY

wynik.textContent = nfcAktywne
    ? "🟢 NFC aktywne — przyłóż tag."
    : "📡 Aktywuj NFC, aby kontynuować grę.";
                
    // INFORMACJA O POMINIĘTYCH RYCERZACH

    if (pominieciRycerze.length > 0) {

        alert(
            "⊗ KARA ZA PUŁAPKĘ\n\n" +
            pominieciRycerze.map(nazwa =>
                nazwa + " rycerz traci kolejkę."
            ).join("\n") +
            "\n\nRozgrywka trwa dalej!"
        );

    }
}

// OBSŁUGA PRZYCISKU ZAKOŃCZENIA TURY

document.getElementById("zakoncz-ture")
    .addEventListener("click", zakonczTureRycerza);

// AKTUALIZACJA WYBORU RYCERZY

function aktualizujWyborRycerzy() {

    document.querySelectorAll("#wybor-rycerzy-start .rycerz-start")
        .forEach(przycisk => {

            const kolor = przycisk.dataset.kolor;

            const wybrany = wybraniRycerze.includes(kolor);

            przycisk.classList.toggle("wybrany", wybrany);

            przycisk.querySelector(".status-rycerza")
                .textContent = wybrany ? "✔" : "○";

        });

    document.getElementById("licznik-rycerzy").textContent =
        "Wybrani rycerze: " + wybraniRycerze.length + "/4";

    document.getElementById("losuj-kolejnosc-graczy")
        .disabled = wybraniRycerze.length < 2;
}

// ZAZNACZANIE I ODZNACZANIE RYCERZY

document.querySelectorAll("#wybor-rycerzy-start .rycerz-start")
    .forEach(przycisk => {

        przycisk.addEventListener("click", () => {

            const kolor = przycisk.dataset.kolor;

            if (wybraniRycerze.includes(kolor)) {

                wybraniRycerze = wybraniRycerze.filter(
                    rycerz => rycerz !== kolor
                );

            } else {

                wybraniRycerze.push(kolor);

            }

            aktualizujWyborRycerzy();

        });

    });
let wyposazenieStartoweZakonczone = false;
   let przygodaRozpoczeta = false;

// OBSŁUGA LOSOWANIA STARTOWEGO

let trybLosowaniaStartowego = false;

let oczekujacyPrzedmiotStartowy = null;

let narracjaStartowaOdtworzona = false;

let glosWyposazeniaStartowego = null; 

// BEZPIECZNY ZAPIS TRANSAKCJI WYPOSAŻENIA

function zapiszTransakcjeStartowa(nowyBank, nowyStan) {

    const transakcja = {
        bank: nowyBank,
        stanGraczy: nowyStan
    };

    // ZAPIS KOMPLETNEJ TRANSAKCJI

    localStorage.setItem(
        "wieza_transakcja_startowa",
        JSON.stringify(transakcja)
    );

    // ZAPIS NOWEGO STANU BANKU

    localStorage.setItem(
        "wieza_bank",
        JSON.stringify(nowyBank)
    );

    // ZAPIS NOWEGO STANU GRACZY

    localStorage.setItem(
        "wieza_stan_graczy",
        JSON.stringify(nowyStan)
    );

    // USUNIĘCIE ZAKOŃCZONEJ TRANSAKCJI

    localStorage.removeItem(
        "wieza_transakcja_startowa"
    );
}

// ZAPIS STANU UCZESTNIKÓW ROZGRYWKI

// TWORZENIE KOMPLETNEGO STANU GRACZY

function utworzStanGraczy(zmiany = {}) {

    return {

        wybraniRycerze: [...wybraniRycerze],

        kolejnoscGraczy: [...kolejnoscGraczy],

        indeksWyposazeniaStartowego:
            indeksWyposazeniaStartowego,

        wyposazenieStartoweZakonczone:
            wyposazenieStartoweZakonczone,

        przygodaRozpoczeta: przygodaRozpoczeta,

        oczekujacyPrzedmiotStartowy:
            oczekujacyPrzedmiotStartowy,

        narracjaStartowaOdtworzona:
            narracjaStartowaOdtworzona,

        numerRundyGry: numerRundyGry,

        indeksAktualnegoRycerza:
            indeksAktualnegoRycerza,

        systemTurAktywny: systemTurAktywny,

        ekwipunkiRycerzy: ekwipunkiRycerzy,

        oczekujacyPrzedmiotGry: oczekujacyPrzedmiotGry,

utraconeTuryRycerzy: utraconeTuryRycerzy,

etapPulapkiTury: etapPulapkiTury,
wynikPojedynkuDoPotwierdzenia:
    wynikPojedynkuDoPotwierdzenia,
stanFinaluDoWznowienia:
    stanFinaluDoWznowienia,
        ...zmiany

    };
}

// ZAPIS KOMPLETNEGO STANU GRACZY

function zapiszStanGraczy() {

    localStorage.setItem(
        "wieza_stan_graczy",
        JSON.stringify(utworzStanGraczy())
    );
}

  // ODCZYT ZAPISANEGO STANU GRACZY

function odczytajStanGraczy() {

    try {

        const zapis = JSON.parse(
            localStorage.getItem("wieza_stan_graczy")
            || "null"
        );

        if (!zapis) {
            return;
        }

        if (!Array.isArray(zapis.kolejnoscGraczy)) {
            return;
        }

        const kolejnosc = zapis.kolejnoscGraczy;

        if (
            kolejnosc.length < 2 ||
            kolejnosc.length > 4 ||
            new Set(kolejnosc).size !== kolejnosc.length ||
            !kolejnosc.every(kolor =>
                Object.hasOwn(dostepniRycerze, kolor)
            )
        ) {
            return;
        }

        kolejnoscGraczy = [...kolejnosc];

        wybraniRycerze = [...kolejnosc];

        const indeks = zapis.indeksWyposazeniaStartowego;

        indeksWyposazeniaStartowego =
            Number.isInteger(indeks)
                ? Math.max(0, Math.min(indeks, kolejnosc.length))
                : 0;

        wyposazenieStartoweZakonczone =
            indeksWyposazeniaStartowego === kolejnosc.length &&
            zapis.wyposazenieStartoweZakonczone === true;

        // ODZYSKANIE STANU ROZPOCZĘCIA PRZYGODY

przygodaRozpoczeta =
    wyposazenieStartoweZakonczone &&
    zapis.przygodaRozpoczeta === true;
       
        // ODZYSKANIE OCZEKUJĄCEGO PRZEDMIOTU STARTOWEGO

oczekujacyPrzedmiotStartowy = null;

if (
    !wyposazenieStartoweZakonczone &&
    indeksWyposazeniaStartowego < kolejnoscGraczy.length
) {

    const zapisanyPrzedmiot = przedmioty.find(p =>
        p.id === zapis.oczekujacyPrzedmiotStartowy &&
        wagiStartowe[p.kategoria] > 0 &&
        czyZetonDostepny(p.id)
    );

    if (zapisanyPrzedmiot) {

        oczekujacyPrzedmiotStartowy =
            zapisanyPrzedmiot.id;

    }
}

// ODZYSKANIE STANU NARRACJI WPROWADZAJĄCEJ

narracjaStartowaOdtworzona =
    zapis.narracjaStartowaOdtworzona === true;
     
        // ODZYSKANIE EKWIPUNKÓW RYCERZY

if (Object.hasOwn(zapis, "ekwipunkiRycerzy")) {

    if (!czyEkwipunkiSpojneZBankiem(
        bankPrzedmiotow,
        zapis.ekwipunkiRycerzy,
        kolejnoscGraczy
    )) {

        bladOdzyskiwaniaTransakcji = true;

        console.error(
            "Niezgodność zapisanych ekwipunków z bankiem."
        );

        return;
    }

    ekwipunkiRycerzy = zapis.ekwipunkiRycerzy;

} else {

    // ZABEZPIECZENIE STARSZYCH ZAPISÓW GRY

    if (
        indeksWyposazeniaStartowego > 0 ||
        przygodaRozpoczeta ||
        Object.keys(bankPoczatkowy).some(id =>
            bankPrzedmiotow[id] !== bankPoczatkowy[id]
        )
    ) {

        bladOdzyskiwaniaTransakcji = true;

        console.warn(
            "Starszy zapis gry bez ekwipunków. Wymagany reset."
        );

        return;
    }
}
        
        // ODZYSKANIE STANU RUND I TUR GRACZY

numerRundyGry = 1;
indeksAktualnegoRycerza = 0;
systemTurAktywny = przygodaRozpoczeta;
ostatnieZakonczenieTury = -Infinity;

if (systemTurAktywny) {

    if (
        Number.isSafeInteger(zapis.numerRundyGry) &&
        zapis.numerRundyGry >= 1 &&
        Number.isInteger(zapis.indeksAktualnegoRycerza) &&
        zapis.indeksAktualnegoRycerza >= 0 &&
        zapis.indeksAktualnegoRycerza < kolejnoscGraczy.length
    ) {

        numerRundyGry = zapis.numerRundyGry;

        indeksAktualnegoRycerza =
            zapis.indeksAktualnegoRycerza;

    }
}
       // ODZYSKANIE OCZEKUJĄCEGO PRZEDMIOTU Z GRY

oczekujacyPrzedmiotGry = null;

if (zapis.oczekujacyPrzedmiotGry != null) {

    const oczekujacy = zapis.oczekujacyPrzedmiotGry;

    if (
        !systemTurAktywny ||
        oczekujacy.kolor !== pobierzAktualnegoRycerza() ||
        !Object.hasOwn(bankPoczatkowy, oczekujacy.id) ||
        !czyZetonDostepny(oczekujacy.id) ||
        !przedmioty.some(p => p.id === oczekujacy.id)
    ) {

        bladOdzyskiwaniaTransakcji = true;
        systemTurAktywny = false;

        console.error(
            "Nieprawidłowy zapis oczekującego przedmiotu."
        );

        return;
    }

    oczekujacyPrzedmiotGry = {
        kolor: oczekujacy.kolor,
        id: oczekujacy.id
    };
}
     // ODZYSKANIE UTRACONYCH TUR RYCERZY

utraconeTuryRycerzy = {
    niebieski: 0,
    czerwony: 0,
    zloty: 0,
    srebrny: 0
};

for (const kolor of kolejnoscGraczy) {

    if (zapis.utraconeTuryRycerzy?.[kolor] === 1) {

        utraconeTuryRycerzy[kolor] = 1;

    }
}

// ODZYSKANIE ETAPU OBSŁUGI PUŁAPKI

const zapisanyEtapPulapki = zapis.etapPulapkiTury;

etapPulapkiTury = (
    systemTurAktywny &&
    przygodaRozpoczeta &&
    ["wybor", "kostka", "rozliczona"]
        .includes(zapisanyEtapPulapki)
) ? zapisanyEtapPulapki : null;  
       
        // ODZYSKANIE ROZLICZONEGO WYNIKU POJEDYNKU

wynikPojedynkuDoPotwierdzenia = null;

const zapisanyPojedynek =
    zapis.wynikPojedynkuDoPotwierdzenia;

if (zapisanyPojedynek != null) {

    const poprawnyPojedynek =
        systemTurAktywny &&
        przygodaRozpoczeta &&
        etapPulapkiTury === null &&
        !oczekujacyPrzedmiotGry &&

        zapisanyPojedynek.runda === numerRundyGry &&

        zapisanyPojedynek.atakujacy ===
            kolejnoscGraczy[indeksAktualnegoRycerza] &&

        kolejnoscGraczy.includes(zapisanyPojedynek.broniacy) &&

        zapisanyPojedynek.atakujacy !==
            zapisanyPojedynek.broniacy &&

        [1, 2, 3, 4, 5].includes(
            zapisanyPojedynek.silaAtakujacego
        ) &&

        [1, 2, 3, 4, 5].includes(
            zapisanyPojedynek.silaBroniacego
        ) &&

        Array.isArray(zapisanyPojedynek.zetonyAtakujacego) &&
        Array.isArray(zapisanyPojedynek.zetonyBroniacego) &&

        Number.isInteger(zapisanyPojedynek.wynikAtakujacego) &&
        Number.isInteger(zapisanyPojedynek.wynikBroniacego);

    if (!poprawnyPojedynek) {

        bladOdzyskiwaniaTransakcji = true;

        console.error("Nieprawidłowy zapis pojedynku.");

        return;
    }

    wynikPojedynkuDoPotwierdzenia = zapisanyPojedynek;
}
        console.log("Odzyskano stan graczy:", zapis);

    } catch (error) {
       
        console.log("Błąd odczytu stanu graczy:", error);

    }
}

// ODCZYT DANYCH PO URUCHOMIENIU APLIKACJI

odczytajStanGraczy();
    
    // LOSOWANIE KOLEJNOŚCI RYCERZY

function wylosujKolejnoscGraczy() {

    if (wybraniRycerze.length < 2) {
        return;
    }

    kolejnoscGraczy = [...wybraniRycerze];

    for (let i = kolejnoscGraczy.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [kolejnoscGraczy[i], kolejnoscGraczy[j]] =
            [kolejnoscGraczy[j], kolejnoscGraczy[i]];

    }

    console.log("Wylosowana kolejność:", kolejnoscGraczy);
}
    
  // WYŚWIETLANIE KOLEJNOŚCI RYCERZY

function pokazKolejnoscGraczy(podglad = false) {

    if (kolejnoscGraczy.length < 2) {
        return;
    }

    const lista =
        document.getElementById("lista-kolejnosci-graczy");

    lista.innerHTML = "";

    kolejnoscGraczy.forEach((kolor, indeks) => {

        const rycerz = dostepniRycerze[kolor];

        const wiersz = document.createElement("div");

        wiersz.className = "kolejnosc-rycerza";

        wiersz.style.setProperty(
            "--kolor-rycerza", rycerz.kolor
        );

        wiersz.innerHTML =
            '<span class="numer-kolejnosci">' +
                (indeks + 1) + '.</span>' +

            '<span class="symbol-rycerza-kolejnosc">' +
                '🛡️</span>' +

            '<div class="nazwa-rycerza-kolejnosc">' +
                rycerz.nazwa + ' rycerz' +

                (indeks === 0
                    ? '<span class="opis-pierwszego-rycerza">' +
                      'Rozpoczyna rozgrywkę</span>'
                    : '') +

            '</div>';

        lista.appendChild(wiersz);

    });

    const pierwszy =
        dostepniRycerze[kolejnoscGraczy[0]];

    const polePierwszego =
        document.getElementById("pierwszy-rycerz");

    polePierwszego.style.setProperty(
        "--kolor-rycerza", pierwszy.kolor
    );

    polePierwszego.innerHTML =
        '<div class="korona-pierwszego-rycerza">👑</div>' +
        '<div>Przygodę rozpoczyna</div>' +
        '<h2>' + pierwszy.nazwa.toUpperCase() +
        ' RYCERZ</h2>';

    // DOSTOSOWANIE EKRANU DO TRYBU WYŚWIETLANIA

const przyciskWyposazenia = document.getElementById(
    "rozpocznij-wyposazenie"
);

const przyciskPowrotu = document.getElementById(
    "powrot-z-kolejnosci-graczy"
);

const trybPodgladu = podglad || przygodaRozpoczeta;

if (trybPodgladu) {

    przyciskWyposazenia.style.display = "none";

    przyciskPowrotu.style.display = "block";

} else {

    przyciskWyposazenia.style.display = "block";

    przyciskPowrotu.style.display = "none";

}

pokazEkran("ekran-kolejnosci-graczy");
}
    
    // ZATWIERDZENIE RYCERZY I LOSOWANIE KOLEJNOŚCI

document.getElementById("losuj-kolejnosc-graczy")
    .addEventListener("click", () => {

        if (wybraniRycerze.length < 2) {
            return;
        }

        // ZABEZPIECZENIE PRZED PONOWNYM LOSOWANIEM

        if (kolejnoscGraczy.length >= 2) {

            pokazKolejnoscGraczy();

            return;
        }

        wylosujKolejnoscGraczy();

try {

    zapiszStanGraczy();

} catch (error) {

    kolejnoscGraczy = [];

    console.log(
        "Błąd zapisu kolejności rycerzy:",
        error
    );

    alert(
        "Nie udało się zapisać kolejności rycerzy. " +
        "Spróbuj ponownie."
    );

    return;
}

pokazKolejnoscGraczy();

    });

    // POWRÓT Z WYBORU RYCERZY DO MENU

document.getElementById("powrot-z-wyboru-rycerzy")
    .addEventListener("click", () => {

        wybraniRycerze = [];

        aktualizujWyborRycerzy();

        pokazEkran("menu");

        muzykaMenu.play().catch(() => {});

    });

// NARRACJA WYPOSAŻENIA STARTOWEGO

function odtworzGlosStartowy(
    plik,
    poZakonczeniu = () => {},
    idPrzycisku = "losuj-przedmiot-startowy"
) {

    if (glosWyposazeniaStartowego) {

        glosWyposazeniaStartowego.onended = null;
        glosWyposazeniaStartowego.onerror = null;
        glosWyposazeniaStartowego.pause();

    }

    const audio = new Audio(adresDzwieku(plik));

    glosWyposazeniaStartowego = audio;

    let zakonczono = false;

    const przyciskNarracji =
        document.getElementById(idPrzycisku);

    if (przyciskNarracji) {
        przyciskNarracji.disabled = true;
    }

    function zakonczNarracje(sukces) {

        if (
            zakonczono ||
            glosWyposazeniaStartowego !== audio
        ) {
            return;
        }

zakonczono = true;

clearTimeout(limitCzasu);

audio.pause();

glosWyposazeniaStartowego = null;

        if (przyciskNarracji) {
            przyciskNarracji.disabled = false;
        }

        poZakonczeniu(sukces);
    }
// AWARYJNY LIMIT CZASU NARRACJI

const limitCzasu = setTimeout(() => {

    console.log(
        "Przekroczono czas narracji:", plik
    );

    zakonczNarracje(false);

}, 30000);
    audio.onended = () => zakonczNarracje(true);

    audio.onerror = () => zakonczNarracje(false);

    audio.play().catch(error => {

        console.log(
            "Błąd narracji startowej:", error
        );

        zakonczNarracje(false);

    });
}

// NARRACJA POSZCZEGÓLNYCH RYCERZY

const narracjeRycerzyStartowych = {

    niebieski: {
        plik: "start_niebieski.mp3",
        tekst: "Niebieski rycerzu! Czas odkryć twój pierwszy skarb!"
    },

    czerwony: {
        plik: "start_czerwony.mp3",
        tekst: "Czerwony rycerzu! Teraz twoja kolej. Niech szczęście ci sprzyja!"
    },

    zloty: {
        plik: "start_zloty.mp3",
        tekst: "Złoty rycerzu! Przekonajmy się, jaki skarb przygotował dla ciebie los!"
    },

    srebrny: {
        plik: "start_srebrny.mp3",
        tekst: "Srebrny rycerzu! Odkryj swój pierwszy przedmiot!"
    }

};

// WYŚWIETLANIE WYPOSAŻENIA STARTOWEGO
function pokazWyposazenieStartowe() {

    const liczbaGraczy = kolejnoscGraczy.length;

    if (liczbaGraczy < 2) {
        return;
    }

    if (indeksWyposazeniaStartowego >= liczbaGraczy) {
        return;
    }

    const kolor =
        kolejnoscGraczy[indeksWyposazeniaStartowego];

    const rycerz = dostepniRycerze[kolor];

    // AKTUALNY POSTĘP

    document.getElementById(
        "postep-wyposazenia-startowego"
    ).textContent =
        "Rycerz " +
        (indeksWyposazeniaStartowego + 1) +
        " z " + liczbaGraczy +
        " • Odebrano " +
        indeksWyposazeniaStartowego +
        "/" + liczbaGraczy;

    // PASEK POSTĘPU

    const procent =
        (indeksWyposazeniaStartowego / liczbaGraczy) * 100;

    document.getElementById(
        "wypelnienie-paska-startowego"
    ).style.width = procent + "%";

    // PANEL AKTUALNEGO RYCERZA

    const panelRycerza = document.getElementById(
        "rycerz-wyposazenia-startowego"
    );

    panelRycerza.style.setProperty(
        "--kolor-rycerza", rycerz.kolor
    );

    panelRycerza.innerHTML =
        '<div class="symbol-rycerza-startowego">🛡️</div>' +
        '<div class="nazwa-rycerza-startowego">' +
        rycerz.nazwa + ' rycerz</div>';

    // NARRACJA AKTUALNEGO RYCERZA

    const narracja = narracjeRycerzyStartowych[kolor];

const poleOpisu = document.getElementById(
    "opis-wyposazenia-startowego"
);

pokazEkran("ekran-wyposazenia-startowego");

// NARRACJA WPROWADZAJĄCA

if (!narracjaStartowaOdtworzona) {

    poleOpisu.textContent =
        "Dzielni rycerze! Przed wami niezwykła przygoda pełna niebezpieczeństw i tajemnic. Żaden rycerz nie powinien jednak wyruszać w drogę z pustymi rękami. Niech każdy z was wylosuje swój pierwszy przedmiot!";

    odtworzGlosStartowy(
        "wyposazenie_startowe.mp3",
        sukces => {

           narracjaStartowaOdtworzona = sukces;

try {

    zapiszStanGraczy();

} catch (error) {

    console.log(
        "Błąd zapisu stanu narracji startowej:",
        error
    );
}

poleOpisu.textContent = narracja.tekst;

odtworzGlosStartowy(narracja.plik);
        }
    );

} else {

    poleOpisu.textContent = narracja.tekst;

    odtworzGlosStartowy(narracja.plik);
}
}

// ROZPOCZĘCIE WYPOSAŻENIA STARTOWEGO

document.getElementById("rozpocznij-wyposazenie")
    .addEventListener("click", () => {

        if (kolejnoscGraczy.length < 2) {
            return;
        }

        if (wyposazenieStartoweZakonczone) {
            return;
        }

        pokazWyposazenieStartowe();

    });

// LOSOWANIE PRZEDMIOTU STARTOWEGO

document.getElementById("losuj-przedmiot-startowy")
    .addEventListener("click", () => {

        if (
            losowanieTrwa ||
            glosWyposazeniaStartowego ||
            wyposazenieStartoweZakonczone ||
            przygodaRozpoczeta ||
            kolejnoscGraczy.length < 2 ||
            indeksWyposazeniaStartowego >= kolejnoscGraczy.length
        ) {
            return;
        }

        losujPrzedmiot(true);

    });

// BEZPIECZNY ODBIÓR PRZEDMIOTU STARTOWEGO

function odbierzPrzedmiotStartowy() {

    if (
        !trybLosowaniaStartowego ||
        !aktualnyPrzedmiot ||
        losowanieTrwa ||
        przyciskDostepny.disabled ||
        wyposazenieStartoweZakonczone ||
        indeksWyposazeniaStartowego >= kolejnoscGraczy.length
    ) {
        return false;
    }

    const id = aktualnyPrzedmiot.id;

    if (
        id !== oczekujacyPrzedmiotStartowy ||
        !czyZetonDostepny(id) ||
        !(wagiStartowe[aktualnyPrzedmiot.kategoria] > 0)
    ) {
        alert("Nie można zatwierdzić tego przedmiotu.");
        return false;
    }

    przyciskDostepny.disabled = true;

    // PRZYGOTOWANIE NOWEGO STANU BANKU

    const nowyBank = { ...bankPrzedmiotow };

    nowyBank[id]--;

    // PRZYGOTOWANIE NOWEGO STANU GRACZY

    const nowyIndeks =
        indeksWyposazeniaStartowego + 1;

    const zakonczone =
        nowyIndeks >= kolejnoscGraczy.length;

        // PRZYPISANIE PRZEDMIOTU DO RYCERZA

    const kolor =
        kolejnoscGraczy[indeksWyposazeniaStartowego];

    const noweEkwipunki = {

        ...ekwipunkiRycerzy,

        [kolor]: {
            ...ekwipunkiRycerzy[kolor]
        }

    };

    noweEkwipunki[kolor][id] =
        (noweEkwipunki[kolor][id] || 0) + 1;

    // TWORZENIE NOWEGO STANU GRACZY

    const nowyStan = utworzStanGraczy({

        indeksWyposazeniaStartowego: nowyIndeks,

        wyposazenieStartoweZakonczone: zakonczone,

        przygodaRozpoczeta: false,

        oczekujacyPrzedmiotStartowy: null,

        ekwipunkiRycerzy: noweEkwipunki

    });

    // KONTROLA ZGODNOŚCI PRZEDMIOTÓW

    if (!czyEkwipunkiSpojneZBankiem(
        nowyBank,
        noweEkwipunki,
        kolejnoscGraczy
    )) {

        przyciskDostepny.disabled = false;

        alert(
            "Wykryto niezgodność banku z ekwipunkiem rycerzy."
        );

        return false;
    }

    // BEZPIECZNY ZAPIS TRANSAKCJI

    try {

        zapiszTransakcjeStartowa(nowyBank, nowyStan);

    } catch (error) {

        console.log("Błąd zapisu wyposażenia:", error);

        alert(
            "Nie udało się zakończyć zapisu. Uruchom ponownie aplikację, aby odzyskać stan gry."
        );

        return false;
    }

    // AKTUALIZACJA DANYCH W PAMIĘCI APLIKACJI

    bankPrzedmiotow = nowyBank;

    ekwipunkiRycerzy = noweEkwipunki;
    
    indeksWyposazeniaStartowego = nowyIndeks;

    wyposazenieStartoweZakonczone = zakonczone;

    oczekujacyPrzedmiotStartowy = null;

    aktualnyPrzedmiot = null;

    trybLosowaniaStartowego = false;

    return true;
}

// NARRACJA ROZPOCZĘCIA PRZYGODY

function odtworzNarracjePrzygody() {

    const przyciskPrzygody = document.getElementById(
        "rozpocznij-przygode"
    );

    const pierwszyKolor = kolejnoscGraczy[0];

    przyciskPrzygody.disabled = true;

    odtworzGlosStartowy(
        "start_przygody.mp3",
        () => {

            odtworzGlosStartowy(
                "kolejnosc_" + pierwszyKolor + ".mp3",
                () => {

                    przyciskPrzygody.disabled = false;

                },
                "rozpocznij-przygode"
            );

        },
        "rozpocznij-przygode"
    );
}

// EKRAN ROZPOCZĘCIA WIELKIEJ PRZYGODY

function pokazRozpoczeciePrzygody() {

    if (
        !wyposazenieStartoweZakonczone ||
        kolejnoscGraczy.length < 2
    ) {
        return;
    }

    const lista = document.getElementById(
        "lista-kolejnosci-przygody"
    );

    lista.innerHTML = "";

    // WYŚWIETLENIE KOLEJNOŚCI RYCERZY

    kolejnoscGraczy.forEach((kolor, indeks) => {

        const rycerz = dostepniRycerze[kolor];

        const wiersz = document.createElement("div");

        wiersz.className = "kolejnosc-rycerza";

        wiersz.style.setProperty(
            "--kolor-rycerza", rycerz.kolor
        );

        wiersz.innerHTML =
            '<span class="numer-kolejnosci">' +
            (indeks + 1) + '.</span>' +

            '<span class="symbol-rycerza-kolejnosc">' +
            '🛡️</span>' +

            '<div class="nazwa-rycerza-kolejnosc">' +
            rycerz.nazwa + ' rycerz</div>' +

            '<span style="color:#72d99a">✔</span>';

        lista.appendChild(wiersz);

    });

    // WYRÓŻNIENIE PIERWSZEGO RYCERZA

    const pierwszy =
        dostepniRycerze[kolejnoscGraczy[0]];

    const panelPierwszego = document.getElementById(
        "rycerz-rozpoczynajacy-przygode"
    );

    panelPierwszego.style.setProperty(
        "--kolor-rycerza", pierwszy.kolor
    );

    panelPierwszego.innerHTML =
        '<div class="korona-pierwszego-rycerza">👑</div>' +
        '<div>Grę rozpoczyna</div>' +
        '<h2>' + pierwszy.nazwa.toUpperCase() +
        ' RYCERZ</h2>';

    // PODSUMOWANIE WYPOSAŻENIA

    document.getElementById(
        "opis-rozpoczecia-przygody"
    ).textContent =
        "Wszyscy rycerze są już wyposażeni! (" +
        kolejnoscGraczy.length + "/" +
        kolejnoscGraczy.length +
        "). Przygotujcie kostkę i wyruszajcie w drogę!";

    // BLOKADA PRZYCISKU PRZED NARRACJĄ

    document.getElementById(
        "rozpocznij-przygode"
    ).disabled = true;

    pokazEkran("ekran-rozpoczecia-przygody");
    odtworzNarracjePrzygody();
}

// ROZPOCZĘCIE WŁAŚCIWEJ PRZYGODY

document.getElementById("rozpocznij-przygode")
    .addEventListener("click", () => {

        if (
            !wyposazenieStartoweZakonczone ||
            przygodaRozpoczeta ||
            glosWyposazeniaStartowego
        ) {
            return;
        }

                // ZAPIS ROZPOCZĘCIA PRZYGODY

        przygodaRozpoczeta = true;

        // URUCHOMIENIE SYSTEMU TUR

        numerRundyGry = 1;
        indeksAktualnegoRycerza = 0;
        systemTurAktywny = true;
        ostatnieZakonczenieTury = -Infinity;

        try {

            zapiszStanGraczy();

        } catch (error) {

            przygodaRozpoczeta = false;
            systemTurAktywny = false;

            console.log(
                "Błąd zapisu rozpoczęcia przygody:",
                error
            );

            alert(
                "Nie udało się zapisać stanu gry. Spróbuj ponownie."
            );

            return;
        }

        trybLosowaniaStartowego = false;

        aktualizujPanelTury();

        pokazEkran("ekran-gry");

        wynik.textContent =
            "🟢 NFC aktywne — przyłóż tag.";

    });

// PODGLĄD KOLEJNOŚCI PODCZAS ROZGRYWKI

document.getElementById("sprawdz-kolejnosc-graczy")
    .addEventListener("click", () => {

        if (
            !przygodaRozpoczeta ||
            kolejnoscGraczy.length < 2 ||
            video.classList.contains("odtwarzanie")
        ) {
            return;
        }

        pokazKolejnoscGraczy(true);

    });

// POWRÓT Z PODGLĄDU KOLEJNOŚCI

document.getElementById("powrot-z-kolejnosci-graczy")
    .addEventListener("click", () => {

        if (!przygodaRozpoczeta) {
            return;
        }

        pokazEkran("ekran-gry");

        wynik.textContent =
            "🟢 NFC aktywne — przyłóż tag.";

    });

   // PRZEJŚCIE DO ROZPOCZĘCIA ROZGRYWKI

function przejdzDoRozpoczeciaGry() {

    // WZNOWIENIE WŁAŚCIWEJ ROZGRYWKI

    if (przygodaRozpoczeta) {

        trybLosowaniaStartowego = false;

        pokazEkran("ekran-gry");

        wynik.textContent =
            "🟢 NFC aktywne — przyłóż tag.";

        return;
    }

    // WYPOSAŻENIE ZAKOŃCZONE, PRZYGODA NIEROZPOCZĘTA

    if (wyposazenieStartoweZakonczone) {

        pokazRozpoczeciePrzygody();

        return;
    }

    // ODZYSKANIE OCZEKUJĄCEGO PRZEDMIOTU

    if (
        kolejnoscGraczy.length >= 2 &&
        oczekujacyPrzedmiotStartowy
    ) {

        losujPrzedmiot(true);

        return;
    }

    // WZNOWIENIE ROZDAWANIA WYPOSAŻENIA

if (
    kolejnoscGraczy.length >= 2 &&
    (
        indeksWyposazeniaStartowego > 0 ||
        narracjaStartowaOdtworzona
    )
) {

    pokazWyposazenieStartowe();

    return;
}

    // ODZYSKANIE WYLOSOWANEJ KOLEJNOŚCI

    if (kolejnoscGraczy.length >= 2) {

        pokazKolejnoscGraczy();

        return;
    }

    // ROZPOCZĘCIE NOWEJ ROZGRYWKI

    aktualizujWyborRycerzy();

    pokazEkran("ekran-wyboru-rycerzy");
}

// ZAKOŃCZENIE TESTU ANTENY NFC

document.getElementById("zakoncz-test-nfc")
    .addEventListener("click", () => {

        if (!testNFCZaliczony) {
            return;
        }

        if (testNFCZUstawien) {

            testNFCZUstawien = false;

            pokazEkran("widok-ustawien");

        } else {

            przejdzDoRozpoczeciaGry();

        }

    });
    
    // POWRÓT Z PRZYGOTOWANIA NFC DO MENU

document.getElementById("powrot-z-przygotowania")
    .addEventListener("click", () => {

        pokazEkran("menu");

        muzykaMenu.play().catch(() => {});

    });

// POWRÓT Z TESTU ANTENY NFC

document.getElementById("powrot-z-testu-nfc")
    .addEventListener("click", () => {

        if (testNFCZUstawien) {

            testNFCZUstawien = false;

            pokazEkran("widok-ustawien");

        } else {

            pokazEkran("ekran-przygotowania-nfc");

        }

    });
    
// WSPÓLNA FUNKCJA AKTYWACJI NFC

async function aktywujNFC() {
        odblokujDzwiek();
    if (nfcUruchamianie) {
    return false;
    }
    if (nfcAktywne) {
        wynik.textContent = "🟢 NFC jest już aktywne — przyłóż tag.";
        return true;
    }

    if (!("NDEFReader" in window)) {
        wynik.textContent = "Ta przeglądarka nie obsługuje NFC.";
        return false;
    }

    nfcUruchamianie = true;

try {
    const ndef = new NDEFReader();

        ndef.addEventListener("reading", ({ message }) => {

    // BLOKADA NFC PODCZAS OBSŁUGI PUŁAPKI

    if (
        document.getElementById("ekran-pulapki")
            .classList.contains("aktywny")
    ) {
        return;
    }
            
// BLOKADA NFC PODCZAS WIZYTY U CZAROWNICY

if (
    losowanieCzarownicyTrwa ||
    document.getElementById("ekran-wyboru-czarownicy")
        .classList.contains("aktywny") ||
    document.getElementById("ekran-czarownicy")
        .classList.contains("aktywny")
) {
    return;
}
            
    // OBSŁUGA BIAŁEJ KARTY TESTOWEJ NFC
            
if (document.getElementById("ekran-testu-nfc")
    .classList.contains("aktywny")) {

    if (testNFCZaliczony) {
        return;
    }

    for (const record of message.records) {

        if (record.recordType === "text") {

            const decoder = new TextDecoder(record.encoding);

            const tekst = decoder
                .decode(record.data)
                .trim()
                .toLowerCase();

            if (tekst === "test") {

                const dzwiekNFC = new Audio("dzwieki/nfc.wav");

                dzwiekNFC.play().catch(() => {});

                zaliczTestNFC();

                return;
            }
        }
    }

    return;
}
            
            // BLOKADA NFC POZA EKRANEM ROZGRYWKI

if (!document.getElementById("ekran-gry")
    .classList.contains("aktywny")) {
    return;
}

// BLOKADA NFC PODCZAS ODTWARZANIA FILMU

if (video.classList.contains("odtwarzanie")) {
    return;
}
            
// BLOKADA NFC PODCZAS OBSŁUGI PUŁAPKI

if (etapPulapkiTury !== null) {

    wynik.textContent =
        etapPulapkiTury === "rozliczona"
            ? "⊗ Pułapka rozliczona — zakończ turę rycerza."
            : "⊗ Najpierw rozstrzygnij pułapkę.";

    return;
}
for (const record of message.records) {
    if (record.recordType === "text") {
        const decoder = new TextDecoder(record.encoding);

        const tekst = decoder
            .decode(record.data)
            .trim()
            .toLowerCase();

        // IGNOROWANIE KARTY TESTOWEJ PODCZAS GRY

        if (tekst === "test") {
            return;
        }

        const dzwiekNFC = new Audio("dzwieki/nfc.wav");
        dzwiekNFC.play().catch(() => {});

        if (filmy[tekst]) {
            pokazEkran("ekran-gry");
            losujFilm(tekst);

} else if (tekst === "przedmiot") {
    losujPrzedmiot();

} else if (tekst === "czarownica") {
    pokazWyborRycerzaCzarownicy();

} else if (tekst === "walka") {

    const dostepnyEliksir =
        wybraniRycerze.some(kolor =>
            czyRycerzMaEliksir(kolor)
        );

    const przyciskEliksiru =
        document.getElementById("mam-eliksir");

    przyciskEliksiru.disabled = !dostepnyEliksir;

    przyciskEliksiru.style.opacity =
        dostepnyEliksir ? "1" : "0.4";

    pokazEkran("ekran-wyboru-walki");

    wynik.textContent =
        "Wybierz, jaką walkę teraz stoczysz.";

    const przyciskiWalki = [
        "wybierz-walke-rycerzy",
        "wybierz-final-smok",
        "powrot-z-walki"
    ];

    if (dostepnyEliksir) {
        przyciskiWalki.push("mam-eliksir");
    }

    odtworzGlosPojedynku(
        "wybor_walki",
        przyciskiWalki
    );

} else {
    wynik.textContent = "Nieznany tag: " + tekst;
}
                }
            }
        });

        await ndef.scan();

        nfcAktywne = true;
        wynik.textContent = "🟢 NFC aktywne — przyłóż tag.";
        return true;
        } catch (error) {
    wynik.textContent = "Błąd NFC: " + error.message;
} finally {
    nfcUruchamianie = false;
}
}

// AKTYWACJA NFC Z EKRANU ROZGRYWKI

przycisk.addEventListener("click", aktywujNFC);

    // URUCHAMIANIE TESTU NFC Z USTAWIEŃ

document.getElementById("ponowny-test-nfc")
    .addEventListener("click", async () => {

        const przyciskTestu =
            document.getElementById("ponowny-test-nfc");

        const przyciskPowrotu =
            document.getElementById("powrot-ustawienia");

        przyciskTestu.disabled = true;
        przyciskPowrotu.disabled = true;

        przyciskTestu.textContent =
            "⏳ URUCHAMIANIE NFC...";

        try {

            const sukces = await aktywujNFC();

            if (sukces) {

                testNFCZUstawien = true;

                przygotujTestNFC();

            } else {

                alert(wynik.textContent);

            }

        } finally {

            przyciskTestu.disabled = false;
            przyciskPowrotu.disabled = false;

            przyciskTestu.textContent =
                "📡 TEST ANTENY NFC";

        }

    });
    
// AKTYWACJA NFC Z EKRANU PRZYGOTOWANIA

document.getElementById("nfc-gotowe")
    .addEventListener("click", async () => {

        const przyciskNFC =
            document.getElementById("nfc-gotowe");

        const przyciskPowrotu =
            document.getElementById("powrot-z-przygotowania");

        przyciskNFC.disabled = true;
        przyciskPowrotu.disabled = true;

        przyciskNFC.textContent = "⏳ URUCHAMIANIE NFC...";

        try {

            const sukces = await aktywujNFC();

            if (sukces) {

    if (antenaNFCZapamietana) {

        przejdzDoRozpoczeciaGry();

    } else {

        przygotujTestNFC();

    }

} else {

    alert(wynik.textContent);

            }

        } finally {

            przyciskNFC.disabled = false;
            przyciskPowrotu.disabled = false;

            przyciskNFC.textContent =
                "📡 NFC WŁĄCZONE – DALEJ";

        }
    });
    
// NARRACJA GŁOSOWA POJEDYNKU RYCERZY

const ostatnieGlosyPojedynku = {};
let glosPojedynku = null;

function odtworzGlosPojedynku(typ, przyciski = []) {

    let nazwaPliku;

    if (typ === "wybor_walki") {
        nazwaPliku = "wybor_walki.mp3";
    } else {
        const dostepne = [1, 2, 3, 4].filter(
            numer => numer !== ostatnieGlosyPojedynku[typ]
        );

        const numer = dostepne[
            Math.floor(Math.random() * dostepne.length)
        ];

        ostatnieGlosyPojedynku[typ] = numer;

        nazwaPliku = "pojedynek_" + typ + numer + ".mp3";
    }

    return new Promise(resolve => {

        const audio = new Audio(
            adresDzwieku("pojedynek/" + nazwaPliku)
        );

        glosPojedynku = audio;

        const zablokowane = przyciski
            .map(id => document.getElementById(id))
            .filter(el => el && !el.disabled);

        zablokowane.forEach(el => {
            el.disabled = true;
            el.style.opacity = "0.4";
        });

        let zakonczono = false;

        function zakoncz() {
            if (zakonczono) return;
            zakonczono = true;

            clearTimeout(limitCzasu);

            audio.pause();

            zablokowane.forEach(el => {
                el.disabled = false;
                el.style.opacity = "1";
            });

            if (glosPojedynku === audio) {
                glosPojedynku = null;
            }

            resolve();
        }

        const limitCzasu = setTimeout(zakoncz, 20000);

        audio.onended = zakoncz;
        audio.onerror = zakoncz;

        audio.play().catch(zakoncz);
    });
}

// WYBORY ŻETONÓW OBU RYCERZY

let wyborPierwszegoRycerza = [];
let wyborDrugiegoRycerza = [];

let aktualnyWyborRycerza = 1;
// TWORZENIE PRZYCISKÓW ŻETONÓW POJEDYNKU

function pokazZetonyPojedynku() {

    const kolor = aktualnyWyborRycerza === 1
        ? kolorAtakujacegoPojedynek
        : kolorBroniacegoPojedynek;

    const atak = document.getElementById("atak-pojedynku");
    const obrona = document.getElementById("obrona-pojedynku");
    const specjalne = document.getElementById("specjalne-pojedynku");

    atak.classList.add("zetony-wyboru");
    obrona.classList.add("zetony-wyboru");
    specjalne.classList.add("zetony-wyboru");

    atak.innerHTML = "";
    obrona.innerHTML = "";
    specjalne.innerHTML = "";

    for (let i = 1; i <= 5; i++) {

        dodajZeton(atak, "miecz" + i + ".jpg", "atak", i, kolor || "");

        dodajZeton(obrona, "tarcza" + i + ".jpg", "obrona", i, kolor || "");

    }

    dodajZeton(
        specjalne,
        "atak_plus4.jpg",
        "atak_x2",
        4,
        kolor || ""
    );

    dodajZeton(
        specjalne,
        "obrona_plus4.jpg",
        "obrona_x2",
        4,
        kolor || ""
    );
}

// WYŚWIETLANIE ŻETONÓW W WALCE ZE SMOKIEM

function pokazZetonyFinalu() {

    const kolor = wybranyKolorRycerza || "";

    const atak = document.getElementById("zetony-ataku");
    const obrona = document.getElementById("zetony-obrony");
    const specjalne = document.getElementById("zetony-specjalne");

    atak.classList.add("zetony-wyboru");
    obrona.classList.add("zetony-wyboru");
    specjalne.classList.add("zetony-wyboru");

    atak.innerHTML = "";
    obrona.innerHTML = "";
    specjalne.innerHTML = "";

    for (let i = 1; i <= 5; i++) {

        dodajZeton(
            atak,
            "miecz" + i + ".jpg",
            "atak",
            i,
            kolor
        );

        dodajZeton(
            obrona,
            "tarcza" + i + ".jpg",
            "obrona",
            i,
            kolor
        );

    }

    dodajZeton(
        specjalne,
        "atak_plus4.jpg",
        "atak_x2",
        4,
        kolor
    );

    dodajZeton(
        specjalne,
        "obrona_plus4.jpg",
        "obrona_x2",
        4,
        kolor
    );
}
            // IDENTYFIKACJA ŻETONU W BANKU I EKWIPUNKU

function pobierzIdZetonu(typ, wartosc) {

    if (typ === "atak") {
        return "miecz" + wartosc;
    }

    if (typ === "obrona") {
        return "tarcza" + wartosc;
    }

    if (typ === "atak_x2") {
        return "atak_plus4";
    }

    if (typ === "obrona_x2") {
        return "obrona_plus4";
    }

    return null;
}
            
function dodajZeton(kontener, plik, typ, wartosc, kolor = null) {
    const przycisk = document.createElement("button");
    przycisk.className = "zeton-wyboru";
    przycisk.dataset.typ = typ;
    przycisk.dataset.wartosc = wartosc;

    // KONTROLA WYPOSAŻENIA RYCERZA

if (kolor !== null) {

    const id = pobierzIdZetonu(typ, wartosc);

    const posiadane =
        ekwipunkiRycerzy[kolor]?.[id] || 0;

    przycisk.disabled = posiadane <= 0;

    if (posiadane <= 0) {

        przycisk.style.opacity = "0.25";
        przycisk.style.cursor = "not-allowed";

    }
}
    if (typ === "atak" || typ === "obrona") {
        przycisk.textContent = wartosc;
    } else {
        const obraz = document.createElement("img");
        obraz.src = "https://wieza.bajkodruk3d-gry.pl/grafiki/" + plik;
        obraz.alt = plik;
        przycisk.appendChild(obraz);
    }

przycisk.addEventListener("click", () => {

    const ekran = przycisk.closest(".ekran");

    const wybrane = ekran.querySelectorAll(".wybrany");
    
    const zwykly = Array.from(wybrane).find(el =>
    el.dataset.typ === "atak" ||
    el.dataset.typ === "obrona"
);
        const specjalny = Array.from(wybrane).find(el =>
            el.dataset.typ === "atak_x2" ||
            el.dataset.typ === "obrona_x2"
        );

        if (przycisk.classList.contains("wybrany")) {
            przycisk.classList.remove("wybrany");
            return;
        }

        if (typ === "atak" || typ === "obrona") {
            if (zwykly) {
                zwykly.classList.remove("wybrany");
            }

            if (specjalny &&
                !(
                    (typ === "atak" && specjalny.dataset.typ === "atak_x2") ||
                    (typ === "obrona" && specjalny.dataset.typ === "obrona_x2")
                )
            ) {
                specjalny.classList.remove("wybrany");
            }

        } else {
            if (specjalny) {
                specjalny.classList.remove("wybrany");
            }

            if (zwykly) {
                const zgodny =
                    (typ === "atak_x2" && zwykly.dataset.typ === "atak") ||
                    (typ === "obrona_x2" && zwykly.dataset.typ === "obrona");

                if (!zgodny) {
                    return;
                }
            }
        }

        przycisk.classList.add("wybrany");
    });

    kontener.appendChild(przycisk);
}
// FILMY LOSUJĄCE SIŁĘ ATAKU

const filmySilyAtaku = [
    "https://wieza.bajkodruk3d-gry.pl/walka/sila_ataku1.mp4",
    "https://wieza.bajkodruk3d-gry.pl/walka/sila_ataku2.mp4",
    "https://wieza.bajkodruk3d-gry.pl/walka/sila_ataku3.mp4",
    "https://wieza.bajkodruk3d-gry.pl/walka/sila_ataku4.mp4",
    "https://wieza.bajkodruk3d-gry.pl/walka/sila_ataku5.mp4"
];

// FILMY OGNIA SMOKA W FINALE

const filmyOgniaSmoka = [
    "https://wieza.bajkodruk3d-gry.pl/smok/Ogien0.mp4",
    "https://wieza.bajkodruk3d-gry.pl/smok/ogien1.mp4",
    "https://wieza.bajkodruk3d-gry.pl/smok/ogien2.mp4"
];

// WYNIKI SIŁY ATAKU RYCERZY

let silaPierwszegoRycerza = 0;
let silaDrugiegoRycerza = 0;

function losujSileAtaku(numerRycerza) {

    const sila = Math.floor(Math.random() * 5) + 1;
    const adres = filmySilyAtaku[sila - 1];

    video.pause();
    video.onended = null;
    video.onerror = null;

    video.src = adres;
    video.loop = false;
    video.controls = false;
    video.muted = false;
    video.classList.add("odtwarzanie");
    document.getElementById("powrot-pojedynku").style.display = "none";
    // BEZPIECZNE ZAKOŃCZENIE FILMU POJEDYNKU

let filmPojedynkuZakonczony = false;

function zakonczFilmPojedynku() {

    if (filmPojedynkuZakonczony) {
        return;
    }

    filmPojedynkuZakonczony = true;

    clearTimeout(limitFilmuPojedynku);

    if (video.onended !== zakonczFilmPojedynku) {
        return;
    }

    video.onended = null;
    video.onerror = null;

    zatrzymajVideo();

    document.getElementById("powrot-pojedynku")
        .style.display = "block";

        if (numerRycerza === 1) {
    silaPierwszegoRycerza = sila;

    document.getElementById("wynik-pojedynku").innerHTML =
        "<h2>SIŁA RYCERZA ATAKUJĄCEGO: " + sila + "</h2>" +
        "<hr>" +
        "<h2>TERAZ PORA NA RYCERZA BRONIĄCEGO SIĘ!</h2>" +
        "<p>Teraz kolej rycerza broniącego się.</p>" +
        "<p>Niech wylosuje swoją siłę.</p>";

    document.getElementById("kolej-przeciwnika").textContent =
        "⚔️ RYCERZ BRONIĄCY SIĘ — LOSUJ SIŁĘ";

        document.getElementById("kolej-przeciwnika").style.display =
        "block";

    odtworzGlosPojedynku("obrona", [
        "kolej-przeciwnika",
        "powrot-pojedynku"
    ]);

        } else {
    silaDrugiegoRycerza = sila;

    document.getElementById("wynik-pojedynku").innerHTML =
        "<h2>WYNIKI LOSOWANIA SIŁY</h2>" +
        "<p>RYCERZ ATAKUJĄCY: " +
        silaPierwszegoRycerza + "</p>" +
        "<p>RYCERZ BRONIĄCY SIĘ: " +
        silaDrugiegoRycerza + "</p>" +
        "<hr>" +
        "<p>Obaj rycerze wylosowali już swoją siłę!</p>" +
        "<p>Teraz przechodzimy do wyboru żetonów.</p>";

    document.getElementById("kolej-przeciwnika").style.display =
        "none";

    document.getElementById("oblicz-pojedynek").style.display =
        "none";
document.getElementById("powrot-pojedynku").style.display = "none";
    setTimeout(() => {
        rozpocznijWyborZetonow();
    }, 1500);
        }
}

// AWARYJNY LIMIT FILMU POJEDYNKU

const limitFilmuPojedynku = setTimeout(() => {

    console.log("Przekroczono czas filmu pojedynku.");

    zakonczFilmPojedynku();

}, 30000);

video.onended = zakonczFilmPojedynku;

video.onerror = zakonczFilmPojedynku;

video.play().catch(error => {

    console.log("Błąd filmu siły ataku:", error);

    zakonczFilmPojedynku();

});
}
// WYBÓR RODZAJU WALKI

document.getElementById("wybierz-walke-rycerzy")
// UCZESTNICY POJEDYNKU

let kolorAtakujacegoPojedynek = null;
let kolorBroniacegoPojedynek = null;

// ROZPOCZĘCIE POJEDYNKU Z WYBRANYM RYCERZEM

function rozpocznijPojedynekZRycerzem(kolor) {

    if (
        !kolorAtakujacegoPojedynek ||
        kolorBroniacegoPojedynek !== null ||
        kolor === kolorAtakujacegoPojedynek ||
        !kolejnoscGraczy.includes(kolor) ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji
    ) {
        return;
    }

    kolorBroniacegoPojedynek = kolor;

    silaPierwszegoRycerza = 0;
    silaDrugiegoRycerza = 0;

    const atakujacy =
        dostepniRycerze[kolorAtakujacegoPojedynek];

    const broniacy =
        dostepniRycerze[kolorBroniacegoPojedynek];

    document.getElementById("kolej-przeciwnika")
        .style.display = "block";

    document.getElementById("kolej-przeciwnika")
        .textContent = "⚔️ LOSUJ SIŁĘ ATAKU";

    document.getElementById("wynik-pojedynku").innerHTML =
        "<h2>⚔️ POJEDYNEK RYCERZY</h2>" +

        "<h3 style='color:" + atakujacy.kolor + "'>" +
        atakujacy.nazwa.toUpperCase() +
        " RYCERZ ATAKUJE</h3>" +

        "<h3>VS</h3>" +

        "<h3 style='color:" + broniacy.kolor + "'>" +
        broniacy.nazwa.toUpperCase() +
        " RYCERZ BRONI SIĘ</h3>" +

        "<p>Rycerzu atakujący, wylosuj swoją siłę ataku.</p>";

    odtworzGlosPojedynku("start", [
        "kolej-przeciwnika",
        "powrot-pojedynku"
    ]).then(() => {

        odtworzGlosPojedynku("atak", [
            "kolej-przeciwnika",
            "powrot-pojedynku"
        ]);

    });
}

// WYBÓR UCZESTNIKÓW POJEDYNKU

document.getElementById("wybierz-walke-rycerzy")
    .addEventListener("click", () => {

        if (
            graZakonczona ||
            bladOdzyskiwaniaTransakcji ||
            etapPulapkiTury !== null ||
            oczekujacyPrzedmiotGry ||
            losowanieTrwa ||
            !pobierzAktualnegoRycerza()
        ) {
            return;
        }

        kolorAtakujacegoPojedynek =
            pobierzAktualnegoRycerza();

        kolorBroniacegoPojedynek = null;

        const przeciwnicy = kolejnoscGraczy.filter(
            kolor => kolor !== kolorAtakujacegoPojedynek
        );

        pokazEkran("ekran-pojedynku");

        document.getElementById("kolej-przeciwnika")
            .style.display = "none";

        document.getElementById("oblicz-pojedynek")
            .style.display = "none";

        // AUTOMATYCZNY WYBÓR PRZY DWÓCH GRACZACH

        if (przeciwnicy.length === 1) {

            rozpocznijPojedynekZRycerzem(przeciwnicy[0]);

            return;
        }

        // WYBÓR PRZECIWNIKA PRZY 3–4 GRACZACH

        const kontener =
            document.getElementById("wynik-pojedynku");

        kontener.innerHTML =
            "<h2>⚔️ WYBIERZ PRZECIWNIKA</h2>" +

            "<p>Który rycerz broni zajętego pola?</p>";

        przeciwnicy.forEach(kolor => {

            const rycerz = dostepniRycerze[kolor];

            const przycisk =
                document.createElement("button");

            przycisk.className = "menu-przycisk";

            przycisk.textContent =
                "🛡️ " + rycerz.nazwa.toUpperCase();

            przycisk.style.borderColor = rycerz.kolor;
            przycisk.style.color = rycerz.kolor;

            przycisk.addEventListener("click", () => {

                rozpocznijPojedynekZRycerzem(kolor);

            });

            kontener.appendChild(przycisk);

        });
    });

// ROZPOCZĘCIE WYBORU ŻETONÓW

function rozpocznijWyborZetonow() {

    if (
        !kolorAtakujacegoPojedynek ||
        !kolorBroniacegoPojedynek ||
        kolorAtakujacegoPojedynek !== pobierzAktualnegoRycerza() ||
        kolorAtakujacegoPojedynek === kolorBroniacegoPojedynek ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji
    ) {
        return;
    }

    wyborPierwszegoRycerza = [];
    wyborDrugiegoRycerza = [];

    aktualnyWyborRycerza = 1;
    pojedynekRozliczony = false;

    const rycerz =
        dostepniRycerze[kolorAtakujacegoPojedynek];

    pokazZetonyPojedynku();

    // PRZYWRÓCENIE PRZYCISKÓW

    document.getElementById("powrot-z-zetonow-pojedynku")
        .disabled = false;

    document.getElementById("zatwierdz-wybor-pojedynku")
        .style.display = "block";

    document.getElementById("rezygnuje-z-zetonow-pojedynku")
        .style.display = "block";

    // INFORMACJA O ATAKUJĄCYM RYCERZU

    document.getElementById("wynik-zetonow-pojedynku").innerHTML =

        "<h2 style='color:" + rycerz.kolor + "'>" +
        "⚔️ " + rycerz.nazwa.toUpperCase() +
        " RYCERZ</h2>" +

        "<h3>WYBÓR ŻETONÓW — ATAK</h3>" +

        "<p>Twoja siła: <strong>" +
        silaPierwszegoRycerza + "</strong></p>" +

        "<p>Siła broniącego się: <strong>" +
        silaDrugiegoRycerza + "</strong></p>" +

        "<hr>" +

        "<p>Wybierz swoje żetony.</p>";

    pokazEkran("ekran-zetonow-pojedynku");

    odtworzGlosPojedynku("zetony_atak", [
        "zatwierdz-wybor-pojedynku",
        "rezygnuje-z-zetonow-pojedynku",
        "powrot-z-zetonow-pojedynku"
    ]);
}

// OBLICZANIE WYNIKU RYCERZA
function obliczSileRycerza(sila, swojeZetony) {

    let wynik = sila;

    swojeZetony.forEach(zeton => {

        if (zeton.typ === "atak" || zeton.typ === "obrona") {
            wynik += zeton.wartosc;
        }

        if (zeton.typ === "atak_x2" || zeton.typ === "obrona_x2") {
            wynik += 4;
        }

    });

    return wynik;
}
    
// ZABEZPIECZENIE PRZED PODWÓJNYM ROZLICZENIEM

let pojedynekRozliczony = false;
    
// ROZSTRZYGNIĘCIE POJEDYNKU RYCERZY

function rozstrzygnijPojedynek() {
    if (pojedynekRozliczony) {
        return;
    }

    document.getElementById("powrot-pojedynku").style.display = "block";
    const wynikPierwszego = obliczSileRycerza(
        silaPierwszegoRycerza,
        wyborPierwszegoRycerza
    );

    const wynikDrugiego = obliczSileRycerza(
        silaDrugiegoRycerza,
        wyborDrugiegoRycerza
    );

    const opisPierwszego = opiszZetonyRycerza(
        wyborPierwszegoRycerza
    );

    const opisDrugiego = opiszZetonyRycerza(
        wyborDrugiegoRycerza
    );
    
    // PRZYGOTOWANIE WYNIKU POJEDYNKU DO ZAPISU

const zapisWynikuPojedynku = {

    runda: numerRundyGry,

    atakujacy: kolorAtakujacegoPojedynek,
    broniacy: kolorBroniacegoPojedynek,

    silaAtakujacego: silaPierwszegoRycerza,
    silaBroniacego: silaDrugiegoRycerza,

    zetonyAtakujacego: [...wyborPierwszegoRycerza],
    zetonyBroniacego: [...wyborDrugiegoRycerza],

    wynikAtakujacego: wynikPierwszego,
    wynikBroniacego: wynikDrugiego

};
    
// WSPÓLNE ROZLICZENIE EKWIPUNKÓW OBU RYCERZY

const uczestnicyPojedynku = [

    {
        kolor: kolorAtakujacegoPojedynek,
        zetony: wyborPierwszegoRycerza
    },

    {
        kolor: kolorBroniacegoPojedynek,
        zetony: wyborDrugiegoRycerza
    }

];

if (!rozliczZetonyRycerzy(
    uczestnicyPojedynku,
    zapisWynikuPojedynku
)) {

    if (bladOdzyskiwaniaTransakcji) {

        document.getElementById("wynik-zetonow-pojedynku")
            .textContent =
                "Błąd zapisu. Uruchom ponownie aplikację.";

        document.getElementById("zatwierdz-wybor-pojedynku")
            .style.display = "none";

    } else {

        document.getElementById("zatwierdz-wybor-pojedynku")
            .style.display = "block";

        document.getElementById("wynik-zetonow-pojedynku")
            .textContent =
                "Nie udało się rozliczyć żetonów. Sprawdź wybór.";

    }

    return;
}

// POTWIERDZENIE PRAWIDŁOWEGO ROZLICZENIA

pojedynekRozliczony = true;

pokazWynikRozliczonegoPojedynku();

}

// WYŚWIETLANIE ZAPISANEGO WYNIKU POJEDYNKU

function pokazWynikRozliczonegoPojedynku() {

    const zapis = wynikPojedynkuDoPotwierdzenia;

    if (!zapis) {
        return;
    }

    pojedynekRozliczony = true;

    const kolorAtakujacegoPojedynek = zapis.atakujacy;
    const kolorBroniacegoPojedynek = zapis.broniacy;

    const silaPierwszegoRycerza = zapis.silaAtakujacego;
    const silaDrugiegoRycerza = zapis.silaBroniacego;

    const wyborPierwszegoRycerza = zapis.zetonyAtakujacego;
    const wyborDrugiegoRycerza = zapis.zetonyBroniacego;

    const wynikPierwszego = zapis.wynikAtakujacego;
    const wynikDrugiego = zapis.wynikBroniacego;

    const opisPierwszego =
        opiszZetonyRycerza(wyborPierwszegoRycerza);

    const opisDrugiego =
        opiszZetonyRycerza(wyborDrugiegoRycerza);

    // PRZYGOTOWANIE EKRANU WYNIKU

    document.getElementById("kolej-przeciwnika")
        .style.display = "none";

    document.getElementById("oblicz-pojedynek")
        .style.display = "none";

    document.getElementById("powrot-pojedynku")
        .style.display = "block";

    document.getElementById("powrot-pojedynku")
        .disabled = false;
document.getElementById("powrot-pojedynku")
    .textContent = "✅ POTWIERDŹ WYNIK I WRÓĆ DO GRY";
    let rezultat = "";

    if (wynikPierwszego > wynikDrugiego) {

        rezultat =
            "<h2>🏆 WYGRYWA RYCERZ ATAKUJĄCY!</h2>" +
            "<p style='color:red; font-weight:bold;'>" +
            "Rycerz broniący się cofa się o jedno pole.</p>" +
            "<p style='color:green; font-weight:bold;'>" +
            "Rycerz atakujący zostaje na miejscu.</p>";

    } else if (wynikDrugiego > wynikPierwszego) {

        rezultat =
            "<h2>🏆 WYGRYWA RYCERZ BRONIĄCY SIĘ!</h2>" +
            "<p style='color:red; font-weight:bold;'>" +
            "Rycerz atakujący cofa się o jedno pole.</p>" +
            "<p style='color:green; font-weight:bold;'>" +
            "Rycerz broniący się zostaje na miejscu.</p>";

    } else {

        rezultat =
            "<h2>⚖️ REMIS!</h2>" +
            "<p style='color:red; font-weight:bold;'>" +
            "Rycerz atakujący cofa się o jedno pole.</p>" +
            "<p style='color:green; font-weight:bold;'>" +
            "Rycerz broniący się zostaje na miejscu.</p>";
    }

    pokazEkran("ekran-pojedynku");

    const atakujacy =
    dostepniRycerze[kolorAtakujacegoPojedynek];

const broniacy =
    dostepniRycerze[kolorBroniacegoPojedynek];

document.getElementById("wynik-pojedynku").innerHTML =

    "<h2 style='color:" + atakujacy.kolor + "'>" +
    "⚔️ " + atakujacy.nazwa.toUpperCase() +
    " RYCERZ — ATAK</h2>" +

    "Wylosowana siła: " + silaPierwszegoRycerza + "<br>" +
    opisPierwszego +
    "<strong>WYNIK: " + wynikPierwszego + "</strong>" +

    "<hr>" +

    "<h2 style='color:" + broniacy.kolor + "'>" +
    "🛡️ " + broniacy.nazwa.toUpperCase() +
    " RYCERZ — OBRONA</h2>" +

    "Wylosowana siła: " + silaDrugiegoRycerza + "<br>" +
    opisDrugiego +
    "<strong>WYNIK: " + wynikDrugiego + "</strong>" +

    "<hr>" +

    rezultat +

    (
        wyborPierwszegoRycerza.length +
        wyborDrugiegoRycerza.length > 0

        ? "<hr><p style='color:#dcb54d'>" +
          "🏰 Oddajcie wykorzystane żetony do banku. " +
          "Cyfrowy bank został zaktualizowany.</p>"

        : ""
    );

    let typGlosu;

    if (wynikPierwszego > wynikDrugiego) {
        typGlosu = "wygrana_atak";
    } else if (wynikDrugiego > wynikPierwszego) {
        typGlosu = "wygrana_obrona";
    } else {
        typGlosu = "remis";
    }

    odtworzGlosPojedynku(typGlosu, [
        "powrot-pojedynku"
    ]);
}
    
function opiszZetonyRycerza(zetony) {

    const atak = zetony.find(z => z.typ === "atak");
    const obrona = zetony.find(z => z.typ === "obrona");
    const atakX2 = zetony.find(z => z.typ === "atak_x2");
    const obronaX2 = zetony.find(z => z.typ === "obrona_x2");

    return `
        Żeton ataku: ${atak ? atak.wartosc : 0}<br>
        Żeton obrony: ${obrona ? obrona.wartosc : 0}<br>
        ${atakX2 ? "Atak specjalny: +4<br>" : ""}
        ${obronaX2 ? "Obrona specjalna: +4<br>" : ""}
    `;
}

// ZATWIERDZANIE WYBORU ŻETONÓW

function zatwierdzWyborPojedynku() {
   
    // KONTROLA STANU POJEDYNKU

    if (
        pojedynekRozliczony ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        !kolorAtakujacegoPojedynek ||
        !kolorBroniacegoPojedynek ||
        kolorAtakujacegoPojedynek !== pobierzAktualnegoRycerza() ||
        !document.getElementById("ekran-zetonow-pojedynku")
            .classList.contains("aktywny") ||
        document.getElementById("zatwierdz-wybor-pojedynku")
            .disabled ||
        document.getElementById("zatwierdz-wybor-pojedynku")
            .style.display === "none"
    ) {
        return;
    }
    const wybrane = Array.from(
        document.querySelectorAll(
            "#ekran-zetonow-pojedynku .wybrany"
        )
    ).map(zeton => ({
        typ: zeton.dataset.typ,
        wartosc: Number(zeton.dataset.wartosc)
    }));

    if (aktualnyWyborRycerza === 1) {

        wyborPierwszegoRycerza = wybrane;
        aktualnyWyborRycerza = 2;

        document.querySelectorAll(
            "#ekran-zetonow-pojedynku .wybrany"
        ).forEach(zeton => {
            zeton.classList.remove("wybrany");
        });

        pokazEkran("ekran-przekazania-telefonu");

    } else {

        wyborDrugiegoRycerza = wybrane;

        // BLOKADA ZMIAN PODCZAS ROZLICZANIA POJEDYNKU

document.querySelectorAll(
    "#ekran-zetonow-pojedynku .zeton-wyboru"
).forEach(zeton => {
    zeton.disabled = true;
});

document.getElementById("powrot-z-zetonow-pojedynku")
    .disabled = true;
        document.getElementById("zatwierdz-wybor-pojedynku").style.display =
            "none";

        document.getElementById("rezygnuje-z-zetonow-pojedynku").style.display =
            "none";

        document.getElementById("wynik-zetonow-pojedynku").textContent =
            "Wybory obu rycerzy zostały zapisane!";

        rozstrzygnijPojedynek();
    }
}

document.getElementById("zatwierdz-wybor-pojedynku")
    .addEventListener("click", zatwierdzWyborPojedynku);
document.getElementById("rozpocznij-wybor-drugiego")
    .addEventListener("click", () => {

        if (
            aktualnyWyborRycerza !== 2 ||
            !kolorBroniacegoPojedynek
        ) {
            return;
        }

        const rycerz =
            dostepniRycerze[kolorBroniacegoPojedynek];

        // WYŚWIETLENIE EKWIPUNKU BRONIĄCEGO SIĘ

        pokazZetonyPojedynku();

        document.getElementById("wynik-zetonow-pojedynku").innerHTML =

            "<h2 style='color:" + rycerz.kolor + "'>" +
            "🛡️ " + rycerz.nazwa.toUpperCase() +
            " RYCERZ</h2>" +

            "<h3>WYBÓR ŻETONÓW — OBRONA</h3>" +

            "<p>Siła atakującego: <strong>" +
            silaPierwszegoRycerza + "</strong></p>" +

            "<p>Twoja siła: <strong>" +
            silaDrugiegoRycerza + "</strong></p>" +

            "<hr>" +

            "<p>Teraz wybierz swoje żetony.</p>";

        document.getElementById("zatwierdz-wybor-pojedynku")
            .style.display = "block";

        document.getElementById("rezygnuje-z-zetonow-pojedynku")
            .style.display = "block";

        pokazEkran("ekran-zetonow-pojedynku");

        odtworzGlosPojedynku("zetony_obrona", [
            "zatwierdz-wybor-pojedynku",
            "rezygnuje-z-zetonow-pojedynku",
            "powrot-z-zetonow-pojedynku"
        ]);

    });

// PRZEJŚCIE DO DRUGIEGO GRACZA

// REZYGNACJA Z ŻETONÓW

document.getElementById("rezygnuje-z-zetonow-pojedynku")
    .addEventListener("click", () => {

        document.querySelectorAll(
            "#ekran-zetonow-pojedynku .wybrany"
        ).forEach(zeton => {
            zeton.classList.remove("wybrany");
        });

        zatwierdzWyborPojedynku();
    });

// KOLEJ DRUGIEGO RYCERZA

document.getElementById("kolej-przeciwnika")
    .addEventListener("click", () => {

        document.getElementById("kolej-przeciwnika").style.display = "none";

        if (silaPierwszegoRycerza === 0) {
            losujSileAtaku(1);
        } else {
            losujSileAtaku(2);
        }
    });

// POWRÓT Z WYBORU ŻETONÓW DO GRY

document.getElementById("powrot-z-zetonow-pojedynku")
    .addEventListener("click", () => {

        pokazEkran("ekran-gry");
        wynik.textContent = "🟢 NFC aktywne — przyłóż kolejny tag.";
    });

// POWRÓT Z POJEDYNKU DO GRY

document.getElementById("powrot-pojedynku")
    .addEventListener("click", () => {

        // POTWIERDZENIE ZAPISANEGO WYNIKU POJEDYNKU

        if (wynikPojedynkuDoPotwierdzenia !== null) {

            const poprzedniWynik =
                wynikPojedynkuDoPotwierdzenia;

            wynikPojedynkuDoPotwierdzenia = null;

            try {

                zapiszStanGraczy();

            } catch (error) {

                wynikPojedynkuDoPotwierdzenia =
                    poprzedniWynik;

                alert(
                    "Nie udało się potwierdzić wyniku. " +
                    "Spróbuj ponownie."
                );

                return;
            }
        }

        zatrzymajVideo();

        video.onended = null;
        video.onerror = null;

        document.getElementById("kolej-przeciwnika")
            .style.display = "none";

        document.getElementById("oblicz-pojedynek")
            .style.display = "none";

        document.getElementById("powrot-pojedynku")
            .textContent = "📡 POWRÓT DO GRY";

        pokazEkran("ekran-gry");

        wynik.textContent = nfcAktywne
            ? "🟢 NFC aktywne — przyłóż kolejny tag."
            : "📡 Aktywuj NFC, aby kontynuować grę.";

    });

// POWRÓT Z WYBORU WALKI

document.getElementById("powrot-z-walki")
    .addEventListener("click", () => {
        pokazEkran("ekran-gry");
        wynik.textContent = "🟢 NFC aktywne — przyłóż kolejny tag.";
    });

// OTWIERANIE EKRANU ELIKSIRU NIEWIDZIALNOŚCI

document.getElementById("mam-eliksir")
    .addEventListener("click", () => {

        // Reset wyboru rycerza
        wybranyKolorEliksiru = null;

        // WYŚWIETLANIE RYCERZY I KONTROLA ELIKSIRU

document.querySelectorAll("[data-eliksir]")
    .forEach(przycisk => {

        const kolor = przycisk.dataset.eliksir;

        const uczestnik =
            wybraniRycerze.includes(kolor);

        const maEliksir =
            czyRycerzMaEliksir(kolor);

        przycisk.style.display =
            uczestnik ? "" : "none";

        przycisk.disabled = !maEliksir;

        przycisk.style.opacity =
            maEliksir ? "1" : "0.4";

        przycisk.style.cursor =
            maEliksir ? "pointer" : "not-allowed";

        przycisk.classList.remove("wybrany-rycerz");

        const nazwa = dostepniRycerze[kolor].nazwa;

        przycisk.textContent =
            maEliksir
                ? "✨ " + nazwa.toUpperCase() +
                  " – POSIADA ELIKSIR"
                : "🔒 " + nazwa.toUpperCase() +
                  " – BRAK ELIKSIRU";

    });

        // Przywrócenie przycisków
        document.getElementById("wybor-koloru-eliksiru").style.display = "block";
        document.getElementById("uzyj-eliksiru").style.display = "none";
        document.getElementById("powrot-eliksiru").style.display = "block";

        // Przywrócenie komunikatu
        document.getElementById("wynik-eliksiru").textContent =
            "Wybierz kolor rycerza, który posiada eliksir.";

        // Przywrócenie nagłówka wyboru rycerza
document.querySelector("#ekran-eliksiru h2").style.display = "block";
      
        pokazEkran("ekran-eliksiru");

    });

// WYBÓR KOLORU RYCERZA Z ELIKSIREM

let wybranyKolorEliksiru = null;

document.querySelectorAll("[data-eliksir]").forEach(button => {

    button.addEventListener("click", () => {

        // KONTROLA POSIADANIA ELIKSIRU

if (!czyRycerzMaEliksir(button.dataset.eliksir)) {
    return;
}
        wybranyKolorEliksiru = button.dataset.eliksir;

        // Usunięcie zaznaczenia z pozostałych kolorów
        document.querySelectorAll("[data-eliksir]").forEach(przycisk => {
            przycisk.classList.remove("wybrany-rycerz");
        });

        // Zaznaczenie wybranego koloru
        button.classList.add("wybrany-rycerz");

        // Komunikat dla gracza
        document.getElementById("wynik-eliksiru").textContent =
            "Wybrany rycerz: " +
            wybranyKolorEliksiru.toUpperCase() +
            ". Możesz użyć eliksiru niewidzialności!";

        // Pokazanie przycisku użycia eliksiru
        document.getElementById("uzyj-eliksiru").style.display = "block";

    });

});

// UŻYCIE ELIKSIRU NIEWIDZIALNOŚCI

document.getElementById("uzyj-eliksiru")
    .addEventListener("click", () => {

        // KONTROLA UPRAWNIEŃ DO UŻYCIA ELIKSIRU

if (
    !wybranyKolorEliksiru ||
    !czyRycerzMaEliksir(wybranyKolorEliksiru) ||
    !document.getElementById("ekran-eliksiru")
        .classList.contains("aktywny")
) {
    return;
}
        // ZAPAMIĘTANIE ZAKOŃCZENIA GRY PO UŻYCIU ELIKSIRU

        try {

    localStorage.setItem(
        "wieza_gra_zakonczona",
        "tak"
    );

} catch (error) {

    console.log(
        "Błąd zapisu zakończenia gry:",
        error
    );

    alert(
        "Nie udało się zapisać zakończenia gry. " +
        "Spróbuj ponownie użyć eliksiru."
    );

    return;
}

graZakonczona = true;
        
        // Komunikat o zwycięstwie
        document.getElementById("wynik-eliksiru").innerHTML =
            "<h2>✨ ELIKSIR NIEWIDZIALNOŚCI ZOSTAŁ UŻYTY!</h2>" +
            "<p>🐉 Smok nie widzi rycerza i odlatuje!</p>" +
            "<h2>🏆 RYCERZ " +
            wybranyKolorEliksiru.toUpperCase() +
            " ZWYCIĘŻYŁ!</h2>" +
            "<p>Księżniczka została uratowana!</p>";

        // Ukrycie wyboru koloru
        document.getElementById("wybor-koloru-eliksiru").style.display = "none";
// Ukrycie nagłówka wyboru rycerza po zwycięstwie
document.querySelector("#ekran-eliksiru h2").style.display = "none";
        // Ukrycie przycisku użycia eliksiru
        document.getElementById("uzyj-eliksiru").style.display = "none";

        // Ukrycie powrotu — gra zakończona
        document.getElementById("powrot-eliksiru").style.display = "none";
// GŁOS ZWYCIĘSTWA DZIĘKI ELIKSIROWI

const glosEliksiru = new Audio(
    adresDzwieku("final_eliksir_glos.mp3")
);
        
// BLOKADA FILMU DO ZAKOŃCZENIA NARRACJI

const przyciskZakonczeniaEliksiru =
    document.getElementById("zakonczenie-gry-eliksir");

przyciskZakonczeniaEliksiru.disabled = true;
przyciskZakonczeniaEliksiru.style.opacity = "0.4";

let narracjaEliksiruZakonczona = false;

function odblokujZakonczenieEliksiru() {

    if (narracjaEliksiruZakonczona) {
        return;
    }

    narracjaEliksiruZakonczona = true;

    clearTimeout(limitGlosuEliksiru);

    glosEliksiru.pause();

    przyciskZakonczeniaEliksiru.disabled = false;
    przyciskZakonczeniaEliksiru.style.opacity = "1";
}

// AWARYJNY LIMIT NARRACJI ELIKSIRU

const limitGlosuEliksiru = setTimeout(
    odblokujZakonczenieEliksiru,
    30000
);

glosEliksiru.onended = odblokujZakonczenieEliksiru;

glosEliksiru.onerror = odblokujZakonczenieEliksiru;

glosEliksiru.play().catch(error => {

    console.log("Błąd głosu eliksiru:", error);

    odblokujZakonczenieEliksiru();

});
        // POKAZANIE PRZYCISKU FILMOWEGO ZAKOŃCZENIA

document.getElementById("zakonczenie-gry-eliksir").style.display = "block";
    });

// POWRÓT Z EKRANU ELIKSIRU DO GRY

document.getElementById("powrot-eliksiru")
    .addEventListener("click", () => {

        // Wyczyszczenie wybranego koloru
        wybranyKolorEliksiru = null;

        // Usunięcie czerwonej ramki
        document.querySelectorAll("[data-eliksir]").forEach(przycisk => {
            przycisk.classList.remove("wybrany-rycerz");
        });

        // Ukrycie przycisku użycia eliksiru
        document.getElementById("uzyj-eliksiru").style.display = "none";

        // Przywrócenie początkowego komunikatu
        document.getElementById("wynik-eliksiru").textContent =
            "Wybierz kolor rycerza, który posiada eliksir.";

        // Powrót do ekranu skanowania NFC
        pokazEkran("ekran-gry");

    });

// ROZPOCZĘCIE FINAŁU ZE SMOKIEM

document.getElementById("wybierz-final-smok")
    .addEventListener("click", () => {

        const kolorAktualnego =
            pobierzAktualnegoRycerza();

        if (
            !kolorAktualnego ||
            graZakonczona ||
            bladOdzyskiwaniaTransakcji ||
            oczekujacyPrzedmiotGry ||
            losowanieTrwa ||
            etapPulapkiTury !== null ||
            wynikPojedynkuDoPotwierdzenia !== null
        ) {
            return;
        }

        pokazEkran("ekran-finalu");
        
        // RESET STANU POPRZEDNIEGO FINAŁU

punktyRycerzaFinal = 0;
punktySmokaFinal = 0;
numerRundyFinal = 1;

silaSmoka = 0;
silaRycerzaFinal = 0;
ogienSmoka = 0;

rundaFinaluRozliczona = false;

// RESET TABLICY PUNKTÓW

document.getElementById("punkty-rycerza")
    .textContent = "0";

document.getElementById("punkty-smoka")
    .textContent = "0";

document.getElementById("numer-rundy")
    .textContent = "1";

// PRZYWRÓCENIE WYBORU RYCERZA

document.getElementById("wybor-koloru-rycerza")
    .style.display = "block";

// UKRYCIE PRZYCISKÓW POPRZEDNIEJ WALKI

[
    "rozpocznij-walke-smokiem",
    "losuj-sile-smoka",
    "losuj-sile-rycerza-final",
    "losuj-ogien-smoka",
    "przejdz-do-zetonow-finalu",
    "nastepna-runda-finalu",
    "zakoncz-przegrana-finalu",
    "zakonczenie-gry-finalu"
].forEach(id => {

    const przycisk = document.getElementById(id);

    przycisk.style.display = "none";
    przycisk.disabled = false;
    przycisk.style.opacity = "1";
    przycisk.style.cursor = "pointer";

});
        // AUTOMATYCZNY WYBÓR AKTUALNEGO RYCERZA

wybranyKolorRycerza = kolorAktualnego;

const rycerz = dostepniRycerze[wybranyKolorRycerza];

document.getElementById("wybor-koloru-rycerza")
    .style.display = "none";

document.querySelectorAll("[data-rycerz]")
    .forEach(przycisk => {

        przycisk.classList.remove("wybrany-rycerz");

    });

document.getElementById("wynik-finalu").innerHTML =

    "<h2 style='color:" + rycerz.kolor + "'>" +
    "🛡️ " + rycerz.nazwa.toUpperCase() +
    " RYCERZ</h2>" +

    "<p>Dotarłeś do finału swojej przygody!</p>" +
    "<p>Przygotuj się do walki ze smokiem.</p>";

document.getElementById("rozpocznij-walke-smokiem")
    .style.display = "block";
        
   // ODBLOKOWANIE POWROTU PRZY NOWEJ WALCE

const przyciskPowrot =
    document.getElementById("powrot-finalu");

przyciskPowrot.disabled = false;
przyciskPowrot.style.opacity = "1";
przyciskPowrot.style.cursor = "pointer";
   
        // PONOWNE POKAZANIE PRZYCISKU POWROTU
przyciskPowrot.style.display = "block";
    });

// ROZPOCZĘCIE NASTĘPNEJ RUNDY FINAŁU

document.getElementById("nastepna-runda-finalu")
    .addEventListener("click", () => {
// GŁOS ZAPOWIADAJĄCY KOLEJNĄ RUNDĘ
const glosNastepnejRundy = new Audio(
    adresDzwieku("final_nastepna_runda.mp3")
);

// BLOKADA LOSOWANIA NA CZAS ZAPOWIEDZI
const przyciskSmoka =
    document.getElementById("losuj-sile-smoka");

przyciskSmoka.disabled = true;
przyciskSmoka.style.opacity = "0.4";
document.getElementById("powrot-finalu").disabled = true;
document.getElementById("powrot-finalu").style.opacity = "0.4";
        
// ODBLOKOWANIE PO ZAKOŃCZENIU NARRACJI

let narracjaRundyZakonczona = false;

function odblokujSmoka() {

    if (narracjaRundyZakonczona) {
        return;
    }

    narracjaRundyZakonczona = true;

    clearTimeout(limitGlosuRundy);

    glosNastepnejRundy.pause();

    przyciskSmoka.disabled = false;
    przyciskSmoka.style.opacity = "1";
    document.getElementById("powrot-finalu").disabled = false;
    document.getElementById("powrot-finalu").style.opacity = "1";
}

// AWARYJNY LIMIT NARRACJI NASTĘPNEJ RUNDY

const limitGlosuRundy = setTimeout(
    odblokujSmoka,
    30000
);

glosNastepnejRundy.onended = odblokujSmoka;

glosNastepnejRundy.onerror = odblokujSmoka;

glosNastepnejRundy.play().catch(error => {

    console.log("Błąd głosu następnej rundy:", error);

    odblokujSmoka();

});
        numerRundyFinal++;

        silaSmoka = 0;
        silaRycerzaFinal = 0;
        ogienSmoka = 0;

        document.getElementById("numer-rundy").textContent =
            numerRundyFinal;

        document.getElementById("nastepna-runda-finalu").style.display = "none";

        document.getElementById("wynik-finalu").innerHTML =
            "<h2>🐉 RUNDA " + numerRundyFinal + "</h2>" +
            "<p>Smok ponownie przygotowuje się do walki!</p>" +
            "<p>Rozpocznij losowanie jego siły.</p>";

        document.getElementById("losuj-sile-smoka").style.display = "block";

    });

// POWRÓT DO GRY PO PRZEGRANEJ ZE SMOKIEM

document.getElementById("zakoncz-przegrana-finalu")
    .addEventListener("click", () => {

        // Wyzerowanie wyników finału
        punktyRycerzaFinal = 0;
        punktySmokaFinal = 0;
        numerRundyFinal = 1;

        silaSmoka = 0;
        silaRycerzaFinal = 0;
        ogienSmoka = 0;

        wybranyKolorRycerza = null;
// USUNIĘCIE ZAZNACZENIA POPRZEDNIEGO RYCERZA

document.querySelectorAll("[data-rycerz]").forEach(przycisk => {
    przycisk.classList.remove("wybrany-rycerz");
});
        // Aktualizacja tablicy punktów
        document.getElementById("punkty-rycerza").textContent = "0";
        document.getElementById("punkty-smoka").textContent = "0";
        document.getElementById("numer-rundy").textContent = "1";

        // Przygotowanie ekranu do kolejnej walki
        document.getElementById("wybor-koloru-rycerza").style.display = "block";

        document.getElementById("rozpocznij-walke-smokiem").style.display = "none";
        document.getElementById("losuj-sile-smoka").style.display = "none";
        document.getElementById("losuj-sile-rycerza-final").style.display = "none";
        document.getElementById("losuj-ogien-smoka").style.display = "none";
        document.getElementById("przejdz-do-zetonow-finalu").style.display = "none";
        document.getElementById("nastepna-runda-finalu").style.display = "none";
        document.getElementById("zakoncz-przegrana-finalu").style.display = "none";

        document.getElementById("wynik-finalu").textContent =
            "Przygotuj się do walki!";

        // Powrót do planszy
        pokazEkran("ekran-gry");

    });

// WYBÓR KOLORU RYCERZA DO FINAŁU

console.log("KOD FINAŁU ZAŁADOWANY");
console.log("LICZBA PRZYCISKÓW RYCERZY:", document.querySelectorAll("[data-rycerz]").length);
let wybranyKolorRycerza = null;

// ZMIENNE WALKI ZE SMOKIEM

let silaSmoka = 0;
let silaRycerzaFinal = 0;
let ogienSmoka = 0;

let punktyRycerzaFinal = 0;
let punktySmokaFinal = 0;
let numerRundyFinal = 1;

document.querySelectorAll("[data-rycerz]").forEach(button => {
    button.addEventListener("click", () => {
console.log("KLIKNIĘTO RYCERZA:", button.dataset.rycerz);
        wybranyKolorRycerza = button.dataset.rycerz;
// USUNIĘCIE ZAZNACZENIA Z POZOSTAŁYCH RYCERZY

document.querySelectorAll("[data-rycerz]").forEach(przycisk => {
    przycisk.classList.remove("wybrany-rycerz");
});

// ZAZNACZENIE WYBRANEGO RYCERZA

button.classList.add("wybrany-rycerz");
        document.getElementById("wynik-finalu").textContent =
            "Wybrany rycerz: " + wybranyKolorRycerza.toUpperCase() +
            ". Przygotuj się do walki ze smokiem!";
   document.getElementById("rozpocznij-walke-smokiem").style.display = "block";
    });
});

// ROZPOCZĘCIE WALKI ZE SMOKIEM

document.getElementById("rozpocznij-walke-smokiem")
    .addEventListener("click", () => {

        // KONTROLA UCZESTNIKA I STANU ROZGRYWKI

if (
    !systemTurAktywny ||
    graZakonczona ||
    bladOdzyskiwaniaTransakcji ||
    !wybranyKolorRycerza ||
    !kolejnoscGraczy.includes(wybranyKolorRycerza) ||
    wybranyKolorRycerza !== pobierzAktualnegoRycerza() ||
    oczekujacyPrzedmiotGry ||
    losowanieTrwa ||
    etapPulapkiTury !== null ||
    wynikPojedynkuDoPotwierdzenia !== null ||
    !document.getElementById("ekran-finalu")
        .classList.contains("aktywny") ||
    document.getElementById("rozpocznij-walke-smokiem")
        .style.display === "none"
) {
    return;
}
// BLOKADA LOSOWANIA NA CZAS NARRACJI
const przyciskLosowaniaSmoka =
    document.getElementById("losuj-sile-smoka");

przyciskLosowaniaSmoka.disabled = true;
przyciskLosowaniaSmoka.style.opacity = "0.4";
document.getElementById("powrot-finalu").disabled = true;
document.getElementById("powrot-finalu").style.opacity = "0.4";
        
// ODBLOKOWANIE PRZYCISKU

let narracjaStartuFinaluZakonczona = false;

function odblokujLosowanieSmoka() {

    if (narracjaStartuFinaluZakonczona) {
        return;
    }

    narracjaStartuFinaluZakonczona = true;

    clearTimeout(limitGlosuStartuFinalu);

    glosStartFinalu.pause();

    przyciskLosowaniaSmoka.disabled = false;
    przyciskLosowaniaSmoka.style.opacity = "1";
document.getElementById("powrot-finalu").disabled = false;
document.getElementById("powrot-finalu").style.opacity = "1";
}

// AWARYJNY LIMIT NARRACJI ROZPOCZĘCIA FINAŁU

const limitGlosuStartuFinalu = setTimeout(
    odblokujLosowanieSmoka,
    30000
);

glosStartFinalu.onended = odblokujLosowanieSmoka;

glosStartFinalu.onerror = odblokujLosowanieSmoka;

glosStartFinalu.play().catch(error => {

    console.log("Błąd głosu rozpoczęcia finału:", error);

    odblokujLosowanieSmoka();

});
        punktyRycerzaFinal = 0;
        punktySmokaFinal = 0;
        numerRundyFinal = 1;

        document.getElementById("punkty-rycerza").textContent = "0";
        document.getElementById("punkty-smoka").textContent = "0";
        document.getElementById("numer-rundy").textContent = "1";

        document.getElementById("wybor-koloru-rycerza").style.display = "none";
        document.getElementById("rozpocznij-walke-smokiem").style.display = "none";

        document.getElementById("wynik-finalu").innerHTML =
            "<h2>🐉 RUNDA 1</h2>" +
            "<p>Smok przygotowuje się do walki!</p>" +
            "<p>Za chwilę wylosujemy jego siłę.</p>";
  document.getElementById("losuj-sile-smoka").style.display = "block";
    });

// LOSOWANIE SIŁY SMOKA

document.getElementById("losuj-sile-smoka")
    .addEventListener("click", () => {

        silaSmoka = Math.floor(Math.random() * 5) + 1;

        document.getElementById("losuj-sile-smoka").style.display = "none";

        document.getElementById("wynik-finalu").innerHTML =
            "<h2>🐉 SMOK LOSUJE SIŁĘ!</h2>" +
            "<p>Trwa przygotowanie ataku smoka...</p>";

        console.log("Wylosowana siła smoka:", silaSmoka);
   const adresFilmuSmoka = filmySilyAtaku[silaSmoka - 1];

video.pause();
video.onended = null;
video.onerror = null;

video.src = adresFilmuSmoka;
video.loop = false;
video.controls = false;
video.muted = false;
video.classList.add("odtwarzanie");

// BEZPIECZNE ZAKOŃCZENIE FILMU SMOKA

let filmSmokaZakonczony = false;

function zakonczFilmSmoka() {

    if (filmSmokaZakonczony) {
        return;
    }

    filmSmokaZakonczony = true;

    clearTimeout(limitFilmuSmoka);

    if (video.onended !== zakonczFilmSmoka) {
        return;
    }

    video.onended = null;
    video.onerror = null;

    zatrzymajVideo();

    document.getElementById("wynik-finalu").innerHTML =
        "<h2>🐉 SIŁA SMOKA: " + silaSmoka + "</h2>" +
        "<p>Teraz kolej na rycerza!</p>";

    document.getElementById("losuj-sile-rycerza-final")
        .style.display = "block";
}

// AWARYJNY LIMIT FILMU SMOKA

const limitFilmuSmoka = setTimeout(() => {

    console.log("Przekroczono czas filmu smoka.");

    zakonczFilmSmoka();

}, 30000);

video.onended = zakonczFilmSmoka;

video.onerror = zakonczFilmSmoka;

video.play().catch(error => {

    console.log("Błąd filmu smoka:", error);

    zakonczFilmSmoka();

});
    });

// LOSOWANIE SIŁY RYCERZA W FINALE

document.getElementById("losuj-sile-rycerza-final")
    .addEventListener("click", () => {

        silaRycerzaFinal = Math.floor(Math.random() * 5) + 1;

        document.getElementById("losuj-sile-rycerza-final")
            .style.display = "none";

        document.getElementById("wynik-finalu").innerHTML =
            "<h2>⚔️ RYCERZ LOSUJE SIŁĘ!</h2>" +
            "<p>Trwa losowanie siły rycerza...</p>";

        console.log("Wylosowana siła rycerza:", silaRycerzaFinal);

        const adresFilmuRycerza =
            filmySilyAtaku[silaRycerzaFinal - 1];

        video.pause();
        video.onended = null;
        video.onerror = null;

        video.src = adresFilmuRycerza;
        video.loop = false;
        video.controls = false;
        video.muted = false;
        video.classList.add("odtwarzanie");

        // BEZPIECZNE ZAKOŃCZENIE FILMU RYCERZA

let filmRycerzaZakonczony = false;

function zakonczFilmRycerza() {

    if (filmRycerzaZakonczony) {
        return;
    }

    filmRycerzaZakonczony = true;

    clearTimeout(limitFilmuRycerza);

    if (video.onended !== zakonczFilmRycerza) {
        return;
    }

    zatrzymajVideo();

    document.getElementById("wynik-finalu").innerHTML =
        "<h2>⚔️ SIŁA RYCERZA: " + silaRycerzaFinal + "</h2>" +
        "<p>🐉 Siła smoka: " + silaSmoka + "</p>" +
        "<hr>" +
        "<p>Teraz smok przygotowuje ognisty atak!</p>";

    document.getElementById("losuj-ogien-smoka")
        .style.display = "block";

}

// AWARYJNY LIMIT FILMU RYCERZA

const limitFilmuRycerza = setTimeout(() => {

    console.log("Przekroczono czas filmu rycerza.");

    zakonczFilmRycerza();

}, 30000);

video.onended = zakonczFilmRycerza;

video.onerror = zakonczFilmRycerza;

video.play().catch(error => {

    console.log("Błąd filmu rycerza w finale:", error);

    zakonczFilmRycerza();

});

    });

// LOSOWANIE OGNIA SMOKA W FINALE

document.getElementById("losuj-ogien-smoka")
    .addEventListener("click", () => {

        ogienSmoka = Math.floor(Math.random() * 3);

        document.getElementById("losuj-ogien-smoka")
            .style.display = "none";

        document.getElementById("wynik-finalu").innerHTML =
            "<h2>🔥 SMOK ZIEJE OGNIEM!</h2>" +
            "<p>Trwa losowanie siły ognia...</p>";

        console.log("Wylosowana siła ognia:", ogienSmoka);

        const adresFilmuOgnia =
            filmyOgniaSmoka[ogienSmoka];

        video.pause();
        video.onended = null;
        video.onerror = null;

        video.src = adresFilmuOgnia;
        video.loop = false;
        video.controls = false;
        video.muted = false;
        video.classList.add("odtwarzanie");

        // BEZPIECZNE ZAKOŃCZENIE FILMU OGNIA

let filmOgniaZakonczony = false;

function zakonczFilmOgnia() {

    if (filmOgniaZakonczony) {
        return;
    }

    filmOgniaZakonczony = true;

    clearTimeout(limitFilmuOgnia);

    if (video.onended !== zakonczFilmOgnia) {
        return;
    }

    video.onended = null;
    video.onerror = null;

    zatrzymajVideo();

            // NARRACJA OGNIA SMOKA

            const glosOgnia = new Audio(
                adresDzwieku("final_ogien" + ogienSmoka + ".mp3")
            );

            const przyciskZetonow =
                document.getElementById("przejdz-do-zetonow-finalu");

            przyciskZetonow.disabled = true;
            przyciskZetonow.style.opacity = "0.4";
            document.getElementById("powrot-finalu").disabled = true;
            document.getElementById("powrot-finalu").style.opacity = "0.4";
            let narracjaOgniaZakonczona = false;

            function odblokujZetony() {

                if (narracjaOgniaZakonczona) {
                    return;
                }

                narracjaOgniaZakonczona = true;

                clearTimeout(limitGlosuOgnia);

                glosOgnia.pause();

                przyciskZetonow.disabled = false;
                przyciskZetonow.style.opacity = "1";
                document.getElementById("powrot-finalu").disabled = false;
                document.getElementById("powrot-finalu").style.opacity = "1";
            }

            // AWARYJNY LIMIT NARRACJI OGNIA SMOKA

            const limitGlosuOgnia = setTimeout(
                odblokujZetony,
                30000
            );

            glosOgnia.onended = odblokujZetony;
            glosOgnia.onerror = odblokujZetony;

            glosOgnia.play().catch(error => {
                console.log("Błąd głosu ognia smoka:", error);
                odblokujZetony();
            });

            let opisOgnia = "";

            if (ogienSmoka === 0) {
                opisOgnia = "🛡️ Rycerz uniknął ognia!";
            } else if (ogienSmoka === 1) {
                opisOgnia = "🔥 Rycerz został lekko osmalony!";
            } else {
                opisOgnia = "🔥🔥 Rycerz otrzymał potężny podmuch ognia!";
            }

            document.getElementById("wynik-finalu").innerHTML =
                "<h2>🐉 SIŁA SMOKA: " + silaSmoka + "</h2>" +
                "<h2>⚔️ SIŁA RYCERZA: " + silaRycerzaFinal + "</h2>" +
                "<h2>🔥 SIŁA OGNIA: " + ogienSmoka + "</h2>" +
                "<p>" + opisOgnia + "</p>" +
                "<hr>" +
                "<p>Teraz czas na wybór żetonów rycerza!</p>";

            przyciskZetonow.style.display = "block";

        }

// AWARYJNY LIMIT FILMU OGNIA SMOKA

const limitFilmuOgnia = setTimeout(() => {

    console.log("Przekroczono czas filmu ognia smoka.");

    zakonczFilmOgnia();

}, 30000);

video.onended = zakonczFilmOgnia;

video.onerror = zakonczFilmOgnia;

video.play().catch(error => {

    console.log("Błąd filmu ognia smoka:", error);

    zakonczFilmOgnia();

});

    });

// PRZEJŚCIE DO WYBORU ŻETONÓW W FINALE

document.getElementById("przejdz-do-zetonow-finalu")
    .addEventListener("click", () => {

        document.getElementById("przejdz-do-zetonow-finalu").style.display = "none";

        document.getElementById("wynik-rundy").innerHTML =
            "<h2>⚔️ RUNDA " + numerRundyFinal + "</h2>" +
            "<p>🐉 Siła smoka z ogniem: " + (silaSmoka + ogienSmoka) + "</p>" +
            "<p>⚔️ Siła rycerza: " + silaRycerzaFinal + "</p>" +
            "<p>Wybierz żetony, których chcesz użyć.</p>";
     
        // ODBLOKOWANIE ROZLICZENIA NOWEJ RUNDY

        rundaFinaluRozliczona = false;
        pokazZetonyFinalu();
        
        // PRZYWRÓCENIE PRZYCISKU POWROTU

document.getElementById("powrot-z-zetonow-finalu")
    .disabled = false;
        pokazEkran("ekran-zetonow-finalu");
    });
    
// ZABEZPIECZENIE PRZED PODWÓJNYM ROZLICZENIEM RUNDY FINAŁU

let rundaFinaluRozliczona = false;
    
// ZATWIERDZANIE ŻETONÓW W WALCE ZE SMOKIEM

document.getElementById("zatwierdz-zetony")
    .addEventListener("click", () => {
        if (rundaFinaluRozliczona) {
            return;
        }

        const wybraneZetony = Array.from(
            document.querySelectorAll(
                "#ekran-zetonow-finalu .zeton-wyboru.wybrany"
            )
        ).map(zeton => ({
            typ: zeton.dataset.typ,
            wartosc: Number(zeton.dataset.wartosc)
        }));

        console.log("Żetony wybrane do walki ze smokiem:", wybraneZetony);

        // BLOKADA ZMIAN PODCZAS ROZLICZANIA FINAŁU

document.querySelectorAll(
    "#ekran-zetonow-finalu .zeton-wyboru"
).forEach(zeton => {
    zeton.disabled = true;
});

document.getElementById("powrot-z-zetonow-finalu")
    .disabled = true;
        
        // OBLICZANIE SIŁY W FINALE

let wynikRycerza = silaRycerzaFinal;

wybraneZetony.forEach(zeton => {
    wynikRycerza += zeton.wartosc;
});

const wynikSmoka = silaSmoka + ogienSmoka;

        // BEZPIECZNY ZWROT ŻETONÓW PO RUNDZIE FINAŁU

if (!zwrocWykorzystaneZetony(wybraneZetony)) {

    document.getElementById("wynik-rundy")
        .textContent =
            "Błąd zapisu banku. Ponownie zatwierdź żetony.";

    return;
}

// POTWIERDZENIE PRAWIDŁOWEGO ROZLICZENIA RUNDY

rundaFinaluRozliczona = true;
console.log("Łączna siła rycerza:", wynikRycerza);
console.log("Łączna siła smoka:", wynikSmoka);
    
        // USTALENIE ZWYCIĘZCY RUNDY

if (wynikRycerza > wynikSmoka) {
    punktyRycerzaFinal++;
    console.log("Rundę wygrał RYCERZ!");
} else {
    punktySmokaFinal++;
    console.log("Rundę wygrał SMOK!");
}
        // AKTUALIZACJA PUNKTACJI FINAŁU

document.getElementById("punkty-rycerza").textContent =
    punktyRycerzaFinal;

document.getElementById("punkty-smoka").textContent =
    punktySmokaFinal;
   
        // WYŚWIETLENIE WYNIKU RUNDY

const zwyciezcaRundy =
    wynikRycerza > wynikSmoka ? "⚔️ RYCERZ" : "🐉 SMOK";

document.getElementById("wynik-finalu").innerHTML =
    "<h2>⚔️ WYNIK RUNDY " + numerRundyFinal + "</h2>" +
    "<p>🐉 Siła smoka z ogniem: " + wynikSmoka + "</p>" +
    "<p>⚔️ Siła rycerza z żetonami: " + wynikRycerza + "</p>" +
    "<hr>" +
    "<h2>🏆 RUNDĘ WYGRYWA: " + zwyciezcaRundy + "</h2>" +
    "<p>⚔️ Rycerz: " + punktyRycerzaFinal +
    " | 🐉 Smok: " + punktySmokaFinal + "</p>";

pokazEkran("ekran-finalu");
        // SPRAWDZENIE ZWYCIĘZCY CAŁEJ WALKI

if (punktyRycerzaFinal === 2) {

    document.getElementById("wynik-finalu").innerHTML +=
        "<h2>🏆 RYCERZ POKONAŁ SMOKA!</h2>" +
        "<p>Rycerz zwyciężył w finałowej walce!</p>";

    // ZAPAMIĘTANIE ZAKOŃCZENIA ROZGRYWKI

graZakonczona = true;

try {

    localStorage.setItem(
        "wieza_gra_zakonczona",
        "tak"
    );

} catch (error) {

    console.log(
        "Błąd zapisu zwycięstwa nad smokiem:",
        error
    );

    alert(
        "Rycerz zwyciężył! " +
        "Nie udało się jednak zapisać zakończenia gry. " +
        "Przed następną rozgrywką zresetuj grę w ustawieniach."
    );
}
    // POKAZANIE PRZYCISKU ZAKOŃCZENIA GRY

document.getElementById("zakonczenie-gry-finalu").style.display = "block";
// BLOKADA POWROTU DO GRY PO ZWYCIĘSTWIE

const przyciskPowrotFinalu =
    document.getElementById("powrot-finalu");

przyciskPowrotFinalu.disabled = true;
przyciskPowrotFinalu.style.opacity = "0.35";
przyciskPowrotFinalu.style.cursor = "not-allowed";

} else if (punktySmokaFinal === 2) {

    document.getElementById("wynik-finalu").innerHTML +=
        "<h2>🐉 SMOK ZWYCIĘŻYŁ!</h2>" +
        "<p>Rycerz spada na pole pod wieżą!</p>";

    document.getElementById("zakoncz-przegrana-finalu").style.display = "block";

    // UKRYCIE ZWYKŁEGO POWROTU PO PRZEGRANEJ
document.getElementById("powrot-finalu").style.display = "none";

} else {

    document.getElementById("nastepna-runda-finalu").style.display = "block";

}
   // GŁOSOWY WYNIK FINAŁU

let nazwaGlosuFinalu;

if (punktyRycerzaFinal === 2) {
    nazwaGlosuFinalu = "final_wygrana_rycerz.mp3";

} else if (punktySmokaFinal === 2) {
    nazwaGlosuFinalu = "final_przegrana_rycerz.mp3";

} else if (wynikRycerza > wynikSmoka) {
    nazwaGlosuFinalu = "final_runda_rycerz.mp3";

} else {
    nazwaGlosuFinalu = "final_runda_smok.mp3";
}

const glosWynikuFinalu = new Audio(
    adresDzwieku(nazwaGlosuFinalu)
);

// BLOKADA PRZYCISKÓW PODCZAS NARRACJI WYNIKU

const przyciskiWyniku = [
    "zakoncz-przegrana-finalu",
    "nastepna-runda-finalu",
    "zakonczenie-gry-finalu",
    "powrot-finalu"
].map(id => document.getElementById(id))
 .filter(el =>
     el &&
     !el.disabled &&
     el.style.display !== "none"
 );

przyciskiWyniku.forEach(el => {
    el.disabled = true;
    el.style.opacity = "0.4";
});

let narracjaWynikuZakonczona = false;

function odblokujWynikFinalu() {

    if (narracjaWynikuZakonczona) {
        return;
    }

    narracjaWynikuZakonczona = true;

    clearTimeout(limitGlosuFinalu);

    glosWynikuFinalu.pause();

    przyciskiWyniku.forEach(el => {
        el.disabled = false;
        el.style.opacity = "1";
    });
}

// AWARYJNY LIMIT NARRACJI FINAŁU

const limitGlosuFinalu = setTimeout(
    odblokujWynikFinalu,
    30000
);

glosWynikuFinalu.onended = odblokujWynikFinalu;

glosWynikuFinalu.onerror = odblokujWynikFinalu;

glosWynikuFinalu.play().catch(error => {

    console.log("Błąd głosu wyniku finału:", error);

    odblokujWynikFinalu();

});

    });

// POWRÓT Z WYBORU ŻETONÓW FINAŁU

document.getElementById("powrot-z-zetonow-finalu")
    .addEventListener("click", () => {

        pokazEkran("ekran-gry");
        wynik.textContent = "🟢 NFC aktywne — przyłóż kolejny tag.";
    });

// POWRÓT Z FINAŁU DO GRY

document.getElementById("powrot-finalu")
    .addEventListener("click", () => {

        zatrzymajVideo();
        video.onended = null;
        video.onerror = null;

        pokazEkran("ekran-gry");
        wynik.textContent = "🟢 NFC aktywne — przyłóż kolejny tag.";
    });

// DŹWIĘK KLIKNIĘCIA PRZYCISKÓW

document.addEventListener("click", (event) => {
    if (event.target.closest("button")) {
        const dzwiekKlik = new Audio("dzwieki/klik.wav");
        dzwiekKlik.play().catch(() => {});
    }
});

// FILM ZAKOŃCZENIOWY - ZWYCIĘSTWO NAD SMOKIEM

document.getElementById("zakonczenie-gry-finalu")
    .addEventListener("click", () => {

        const adresFilmu =
            filmyZwyciestwaSmok[wybranyKolorRycerza];

        if (!adresFilmu) {
            alert("Nie znaleziono filmu dla wybranego rycerza.");
            return;
        }

        odtworzFilm(adresFilmu, "zakonczenie-smok");
    });

// FILM ZAKOŃCZENIOWY - ELIKSIR NIEWIDZIALNOŚCI

document.getElementById("zakonczenie-gry-eliksir")
    .addEventListener("click", () => {

        const adresFilmu =
            filmyZwyciestwaEliksir[wybranyKolorEliksiru];

        if (!adresFilmu) {
            alert("Nie znaleziono filmu dla wybranego rycerza.");
            return;
        }

        odtworzFilm(adresFilmu, "zakonczenie-eliksir");
    });

// AUTOMATYCZNE WZNOWIENIE TRWAJĄCEJ ROZGRYWKI

function wznowTrwajacaRozgrywke() {

    if (
        !przygodaRozpoczeta ||
        !systemTurAktywny ||
        graZakonczona ||
        bladOdzyskiwaniaTransakcji ||
        bladPamieciCzarownicy ||
        kolejnoscGraczy.length < 2
    ) {
        return;
    }

    // ZATRZYMANIE EKRANU STARTOWEGO

    clearTimeout(limitFilmuStartowego);

    videoStartowe.pause();
    videoStartowe.style.display = "none";

    muzykaMenu.pause();

    trybLosowaniaStartowego = false;

    // BEZPOŚREDNI POWRÓT DO ROZGRYWKI

    pokazEkran("ekran-gry");

    wynik.textContent = nfcAktywne
        ? "🟢 NFC aktywne — przyłóż tag."
        : "📡 Aktywuj NFC, aby kontynuować grę.";

    // ODZYSKANIE ROZLICZONEGO POJEDYNKU

if (wynikPojedynkuDoPotwierdzenia !== null) {

    pokazWynikRozliczonegoPojedynku();

    return;
}
    
    // ODZYSKANIE WYBORU WYJŚCIA Z PUŁAPKI

    if (etapPulapkiTury === "wybor") {

        otworzEkranPulapki(true);

        return;
    }

    // ODZYSKANIE OCZEKIWANIA NA WYNIK KOSTKI

    if (etapPulapkiTury === "kostka") {

        pokazRzutyWPulapce(true);

        return;
    }

    // ODZYSKANIE ROZLICZONEJ PUŁAPKI

    if (etapPulapkiTury === "rozliczona") {

        powrotZPulapki();

        return;
    }

    // PRZYWRÓCENIE NIEODEBRANEGO PRZEDMIOTU

    if (oczekujacyPrzedmiotGry) {

        losujPrzedmiot(false);

    }
}

// SPRAWDZENIE STANU PRZY URUCHOMIENIU APLIKACJI

wznowTrwajacaRozgrywke();
