// Sceny gry. Ten plik zapisuje edytor (edytor/index.html).
window.DANE = {
  "sceny": {
    "ulica": {
      "nazwa": "Ulica",
      "deszcz": true,
      "podloga": [[138, 133], [174, 133], [212, 144], [246, 156], [266, 158], [252, 170], [282, 182], [312, 200], [312, 212], [8, 212], [8, 194], [34, 180], [62, 172], [58, 158], [86, 146], [112, 137]],
      "wzrost": { "glab": [132.2, 21.2], "przod": [212, 101] },
      "wejscie": { "p": [150, 202], "kier": "przod" },
      "miejsca": [
        {
          "id": "mur",
          "n": "Mur",
          "f": { "b": "mur", "d": "muru", "c": "murowi", "n": "z murem" },
          "r": [132, 0, 48, 58],
          "stan": [158, 146],
          "kier": "tyl",
          "teksty": { "pchnij": "Wielu próbowało. Stoi.", "mow": "Mówić do ściany. Czyli jak w urzędzie." }
        },
        {
          "id": "drzwi-kliniki",
          "n": "Drzwi kliniki",
          "f": { "b": "drzwi kliniki", "d": "drzwi kliniki", "c": "drzwiom kliniki", "n": "z drzwiami kliniki" },
          "r": [76, 98, 18, 42],
          "stan": [88, 147],
          "kier": "tyl",
          "domysl": "otworz",
          "wyjscie": { "scena": "recepcja" },
          "teksty": { "obejrzyj": "Wejście do kliniki. Dzwonek działa. Personel niekoniecznie." }
        },
        {
          "id": "szyld-kliniki",
          "n": "Szyld kliniki",
          "f": { "b": "szyld „Street Clinic”", "d": "szyldu „Street Clinic”", "c": "szyldowi", "n": "z szyldem" },
          "r": [40, 36, 36, 18],
          "stan": [80, 164],
          "kier": "lewo",
          "teksty": { "obejrzyj": "„Street Clinic”. Uliczna klinika. Drzwi są kawałek dalej, pod lampą." }
        },
        {
          "id": "szyld-napraw",
          "n": "Szyld napraw",
          "f": { "b": "szyld „Cyber Repairs”", "d": "szyldu „Cyber Repairs”", "c": "szyldowi", "n": "z szyldem" },
          "r": [226, 40, 34, 18],
          "stan": [240, 178],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Naprawiają protezy. Gwarancja do rogu ulicy. Ortografii nie obejmuje." }
        },
        {
          "id": "drzwi-do-biura",
          "n": "Drzwi do biura",
          "f": { "b": "drzwi do biura", "d": "drzwi do biura", "c": "drzwiom do biura", "n": "z drzwiami do biura" },
          "r": [201, 96, 15, 40],
          "stan": [204, 147],
          "kier": "tyl",
          "domysl": "otworz",
          "wyjscie": { "scena": "biuro" },
          "teksty": { "obejrzyj": "Moje biuro. Pod szyldem motelu, więc klienci mylą się w obie strony." }
        },
        {
          "id": "motel",
          "n": "Motel",
          "f": { "b": "motel", "d": "motelu", "c": "motelowi", "n": "z motelem" },
          "r": [206, 67, 24, 23],
          "stan": [212, 158],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Pokoje na godziny. Karaluchy na stałe." }
        },
        {
          "id": "lombard",
          "n": "Lombard",
          "f": { "b": "lombard", "d": "lombardu", "c": "lombardowi", "n": "z lombardem" },
          "r": [22, 78, 30, 77],
          "stan": [60, 160],
          "kier": "lewo",
          "domysl": "otworz",
          "wyjscie": { "scena": "lombard" },
          "teksty": {
            "obejrzyj": "Lombard. Moja odznaka spędziła tu więcej czasu niż ja w pracy.",
            "mow": "Przez drzwi nikt się jeszcze nie wytargował. Wejdę."
          }
        },
        {
          "id": "bar-sad-noodle",
          "n": "Bar Sad Noodle",
          "f": { "b": "bar „Sad Noodle”", "d": "kucharza z „Sad Noodle”", "c": "kucharzowi", "n": "z kucharzem" },
          "r": [259, 76, 30, 66],
          "stan": [256, 168],
          "kier": "prawo",
          "osoba": 1,
          "domysl": "mow",
          "teksty": { "obejrzyj": "„Sad Noodle”. Smutny makaron. Nazwa jest ostrzeżeniem." }
        },
        {
          "id": "skrzynia",
          "n": "Skrzynia",
          "f": { "b": "skrzynię", "d": "skrzyni", "c": "skrzyni", "n": "ze skrzynią" },
          "r": [0, 140, 32, 34],
          "stan": [44, 188],
          "kier": "lewo",
          "domysl": "otworz",
          "teksty": {
            "obejrzyj": "Skrzynia na odpady. W tej dzielnicy: centrum handlowe.",
            "zamknij": "Zostawię otwartą. Niech się wietrzy.",
            "pchnij": "W środku coś odepchnęło."
          }
        },
        {
          "id": "typ-z-plecakiem",
          "n": "Typ z plecakiem",
          "f": { "b": "typa z plecakiem", "d": "typa z plecakiem", "c": "typowi z plecakiem", "n": "z typem z plecakiem" },
          "r": [105, 108, 19, 46],
          "stan": [134, 156],
          "kier": "lewo",
          "osoba": 1,
          "domysl": "mow",
          "teksty": { "obejrzyj": "Stoi tu od rana. Albo na kogoś czeka, albo to bardzo oszczędny napad." }
        },
        {
          "id": "klientka",
          "n": "Klientka",
          "f": { "b": "klientkę", "d": "klientki", "c": "klientce", "n": "z klientką" },
          "r": [180, 107, 19, 46],
          "stan": [170, 157],
          "kier": "prawo",
          "osoba": 1,
          "domysl": "mow",
          "teksty": { "obejrzyj": "Płaszcz bez łat, buty bez błota. Nie jest stąd." }
        },
        {
          "id": "pies",
          "n": "Pies",
          "f": { "b": "psa", "d": "psa", "c": "psu", "n": "z psem" },
          "r": [203, 138, 32, 22],
          "stan": [196, 164],
          "kier": "prawo",
          "osoba": 1,
          "domysl": "obejrzyj"
        },
        {
          "id": "opony",
          "n": "Opony",
          "f": { "b": "opony", "d": "opon", "c": "oponom", "n": "z oponami" },
          "r": [278, 143, 42, 34],
          "stan": [272, 192],
          "kier": "prawo",
          "teksty": { "obejrzyj": "Opony. Zimowe. Optymista.", "wez": "Nie mam nawet auta, do którego nie pasują." }
        },
        {
          "id": "przejscie-pod-brame",
          "n": "Przejście pod bramę",
          "f": { "b": "przejście pod bramę", "d": "przejścia pod bramę", "c": "przejściu", "n": "z przejściem" },
          "r": [134, 104, 44, 30],
          "stan": [157, 134],
          "kier": "tyl",
          "domysl": "uzyj",
          "wyjscie": { "scena": "plac" },
          "teksty": { "obejrzyj": "Koniec ulicy, a za nim mur i brama. Ruch w obie strony, wpuszczają w jedną." }
        }
      ]
    },
    "biuro": {
      "nazwa": "Biuro",
      "szer": 378,
      "podloga": [[12, 205], [42, 185], [80, 183], [225, 184], [242, 190], [284, 196], [338, 199], [340, 212], [284, 212], [280, 202], [226, 193], [78, 192], [74, 211], [12, 211]],
      "wzrost": { "glab": [183, 127.2], "przod": [212, 127.2] },
      "wejscie": { "p": [48, 196], "kier": "prawo" },
      "miejsca": [
        {
          "id": "drzwi-na-ulice",
          "n": "Drzwi na ulicę",
          "f": { "b": "drzwi na ulicę", "d": "drzwi na ulicę", "c": "drzwiom", "n": "z drzwiami" },
          "r": [9, 26, 37, 172],
          "stan": [40, 194],
          "kier": "lewo",
          "domysl": "otworz",
          "wyjscie": { "scena": "ulica", "przy": "drzwi-do-biura" },
          "teksty": {
            "obejrzyj": "Szyba jest mleczna. Klientów widać dopiero, gdy jest za późno.",
            "zamknij": "Zamknięte. Nikomu to dotąd nie przeszkodziło."
          }
        },
        {
          "id": "okno",
          "n": "Okno",
          "f": { "b": "okno", "d": "okna", "c": "oknu", "n": "z oknem" },
          "r": [122, 36, 157, 82],
          "stan": [178, 187],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Widok na mur. Dopłaciłem za niego.", "otworz": "Wtedy wejdzie deszcz. Na razie wchodzi tylko sufitem." }
        },
        {
          "id": "wieszak",
          "n": "Wieszak",
          "f": { "b": "wieszak", "d": "wieszaka", "c": "wieszakowi", "n": "z wieszakiem" },
          "r": [57, 54, 30, 124],
          "stan": [70, 189],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Płaszcz na zmianę. Identyczny. Lubię mieć styl.", "wez": "Jeden płaszcz na raz. Dwa to już przebranie." }
        },
        {
          "id": "telewizor",
          "n": "Telewizor",
          "f": { "b": "telewizor", "d": "telewizora", "c": "telewizorowi", "n": "z telewizorem" },
          "r": [87, 73, 33, 28],
          "stan": [104, 187],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Jeden kanał. Nadaje deszcz. Mam to samo za oknem.", "uzyj": "Włączony. Teraz szumi na dwa głosy." }
        },
        {
          "id": "szafa-na-akta",
          "n": "Szafa na akta",
          "f": { "b": "szafę na akta", "d": "szafy na akta", "c": "szafie na akta", "n": "z szafą na akta" },
          "r": [96, 101, 30, 34],
          "stan": [112, 187],
          "kier": "tyl",
          "domysl": "otworz",
          "teksty": { "obejrzyj": "Sprawy zamknięte, sprawy otwarte i kanapka.", "otworz": "Kanapka też jest już sprawą zamkniętą." }
        },
        {
          "id": "tablica-tropow",
          "n": "Tablica tropów",
          "f": { "b": "tablicę tropów", "d": "tablicy tropów", "c": "tablicy tropów", "n": "z tablicą tropów" },
          "r": [285, 66, 56, 32],
          "stan": [300, 202],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Wszystko łączy czerwona nitka. Dosłownie, bo pinezki się skończyły." }
        },
        {
          "id": "skrzynka-z-bezpiecznikami",
          "n": "Skrzynka z bezpiecznikami",
          "f": { "b": "skrzynkę z bezpiecznikami", "d": "skrzynki z bezpiecznikami", "c": "skrzynce", "n": "ze skrzynką" },
          "r": [354, 56, 17, 26],
          "stan": [334, 204],
          "kier": "prawo",
          "teksty": { "obejrzyj": "Bezpieczniki. Najbardziej optymistyczna nazwa w tym pokoju." }
        },
        {
          "id": "biurko",
          "n": "Biurko",
          "f": { "b": "biurko", "d": "biurka", "c": "biurku", "n": "z biurkiem" },
          "r": [280, 132, 66, 58],
          "stan": [306, 202],
          "kier": "tyl",
          "domysl": "otworz",
          "teksty": { "obejrzyj": "Biurko. Pod papierami podobno jest blat.", "otworz": "Szuflada się zacina. Ma to po mnie." }
        },
        {
          "id": "lampa",
          "n": "Lampa",
          "f": { "b": "lampę", "d": "lampy", "c": "lampie", "n": "z lampą" },
          "r": [247, 102, 24, 28],
          "stan": [292, 200],
          "kier": "lewo",
          "teksty": { "obejrzyj": "Zielona lampa. Każdy detektyw taką ma. Wydają razem z cynizmem." }
        },
        {
          "id": "telefon",
          "n": "Telefon",
          "f": { "b": "telefon", "d": "telefonu", "c": "telefonowi", "n": "z telefonem" },
          "r": [282, 110, 23, 21],
          "stan": [294, 201],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Milczy. Mamy podobne charaktery.", "uzyj": "Sygnał jest. Tylko nie mam do kogo." }
        },
        {
          "id": "komputer",
          "n": "Komputer",
          "f": { "b": "komputer", "d": "komputera", "c": "komputerowi", "n": "z komputerem" },
          "r": [306, 97, 56, 35],
          "stan": [306, 202],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Świeci na zielono. Lekarz mówił, że ja też." }
        },
        {
          "id": "wiadro",
          "n": "Wiadro",
          "f": { "b": "wiadro", "d": "wiadra", "c": "wiadru", "n": "z wiadrem" },
          "r": [346, 155, 28, 50],
          "stan": [336, 206],
          "kier": "prawo",
          "teksty": { "obejrzyj": "Dach przecieka. Wiadro to najtrwalszy element umowy najmu.", "wez": "Wtedy zamiast wiadra będę miał jezioro." }
        },
        {
          "id": "moj-fotel",
          "n": "Mój fotel",
          "f": { "b": "mój fotel", "d": "mojego fotela", "c": "mojemu fotelowi", "n": "z moim fotelem" },
          "r": [76, 135, 76, 78],
          "stan": [100, 188],
          "kier": "przod",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Mój fotel. Zna moje plecy lepiej niż lekarz." }
        },
        {
          "id": "klient",
          "n": "Klient",
          "f": { "b": "klienta", "d": "klienta", "c": "klientowi", "n": "z klientem" },
          "r": [202, 98, 76, 115],
          "stan": [160, 188],
          "kier": "prawo",
          "osoba": 1,
          "domysl": "mow",
          "teksty": { "obejrzyj": "Zarys człowieka ze znakiem zapytania. Typowy klient, tylko bardziej szczery." }
        },
        {
          "id": "stolik",
          "n": "Stolik",
          "f": { "b": "stolik", "d": "stolika", "c": "stolikowi", "n": "ze stolikiem" },
          "r": [154, 158, 47, 50],
          "stan": [178, 188],
          "kier": "przod",
          "teksty": { "obejrzyj": "Popielniczka i jedna szklanka. Dla klienta. Ja piję z butelki.", "wez": "Szklanka zostaje. To cała zastawa." }
        }
      ]
    },
    "komputer": {
      "nazwa": "Komputer w biurze",
      "bezPostaci": true,
      "dzwiek": "biuro",
      "podloga": [[0, 215], [320, 215], [320, 216]],
      "wzrost": { "glab": [183, 127.2], "przod": [212, 127.2] },
      "wejscie": { "p": [0, 215], "kier": "tyl" },
      "miejsca": [
        {
          "id": "odejdz-od-biurka",
          "n": "Odejdź od biurka",
          "f": { "b": "biuro", "d": "biura", "c": "biuru", "n": "z biurem" },
          "r": [276, 0, 44, 162],
          "domysl": "otworz",
          "wyjscie": { "scena": "biuro", "przy": "komputer", "kier": "tyl" },
          "teksty": { "obejrzyj": "Tam jest reszta biura. Też nie zachwyca." }
        },
        {
          "id": "ekran",
          "n": "Ekran",
          "f": { "b": "ekran", "d": "ekranu", "c": "ekranowi", "n": "z ekranem" },
          "r": [94, 34, 132, 100],
          "domysl": "uzyj"
        },
        {
          "id": "guzik",
          "n": "Guzik zasilania",
          "f": { "b": "guzik zasilania", "d": "guzika zasilania", "c": "guzikowi", "n": "z guzikiem" },
          "r": [94, 154, 26, 19],
          "domysl": "pchnij",
          "teksty": { "obejrzyj": "Czerwony guzik. Całe życie uczyli mnie takich nie wciskać." }
        },
        {
          "id": "slot",
          "n": "Slot na dyskietki",
          "f": { "b": "slot na dyskietki", "d": "slotu na dyskietki", "c": "slotowi", "n": "ze slotem na dyskietki" },
          "r": [125, 160, 60, 13],
          "domysl": "obejrzyj",
          "teksty": {
            "obejrzyj": "Slot na dyskietki. Pusty, jak moja kartoteka sukcesów.",
            "uzyj": "Przydałaby się dyskietka. Palec już próbowałem."
          }
        },
        {
          "id": "wysuwanie",
          "n": "Przycisk wysuwania",
          "f": { "b": "przycisk wysuwania", "d": "przycisku wysuwania", "c": "przyciskowi", "n": "z przyciskiem" },
          "r": [188, 156, 18, 16],
          "domysl": "pchnij",
          "teksty": { "obejrzyj": "Wysuwa dyskietkę. O ile ktoś ją najpierw wsunął." }
        },
        {
          "id": "klawiatura",
          "n": "Klawiatura",
          "f": { "b": "klawiaturę", "d": "klawiatury", "c": "klawiaturze", "n": "z klawiaturą" },
          "r": [56, 188, 208, 28],
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Brakuje litery „ż”. Dlatego w raportach nikt nie żyje." }
        },
        {
          "id": "lampa",
          "n": "Lampa",
          "f": { "b": "lampę", "d": "lampy", "c": "lampie", "n": "z lampą" },
          "r": [0, 50, 59, 42],
          "teksty": { "obejrzyj": "Świeci na zielono. Przy tym świetle każdy wygląda na winnego." }
        },
        {
          "id": "tablica",
          "n": "Tablica tropów",
          "f": { "b": "tablicę tropów", "d": "tablicy tropów", "c": "tablicy tropów", "n": "z tablicą tropów" },
          "r": [0, 0, 70, 48],
          "teksty": { "obejrzyj": "Z bliska widać, że nitka też nie wie, dokąd prowadzi." }
        },
        {
          "id": "popielniczka",
          "n": "Popielniczka",
          "f": { "b": "popielniczkę", "d": "popielniczki", "c": "popielniczce", "n": "z popielniczką" },
          "r": [277, 165, 43, 24],
          "teksty": { "obejrzyj": "Pusta. Rzucam. Na razie głównie popielniczkami." }
        },
        {
          "id": "papiery",
          "n": "Papiery",
          "f": { "b": "papiery", "d": "papierów", "c": "papierom", "n": "z papierami" },
          "r": [268, 192, 52, 24],
          "teksty": { "obejrzyj": "Zmięty raport. Najlepsza rzecz, jaką dziś napisałem." }
        }
      ]
    },
    "lombard": {
      "nazwa": "Lombard",
      "szer": 378,
      "dzwiek": "biuro",
      "podloga": [[14, 207], [66, 205], [76, 200], [226, 199], [232, 195], [322, 195], [342, 193], [358, 203], [352, 212], [14, 212]],
      "wzrost": { "glab": [183, 127.2], "przod": [212, 127.2] },
      "wejscie": { "p": [340, 202], "kier": "lewo" },
      "miejsca": [
        {
          "id": "drzwi-na-ulice",
          "n": "Drzwi na ulicę",
          "f": { "b": "drzwi na ulicę", "d": "drzwi na ulicę", "c": "drzwiom", "n": "z drzwiami" },
          "r": [338, 56, 36, 142],
          "stan": [346, 202],
          "kier": "prawo",
          "domysl": "otworz",
          "wyjscie": { "scena": "ulica", "przy": "lombard" },
          "teksty": { "obejrzyj": "Wyjście na deszcz. Bez paragonu.", "zamknij": "Dzwonek i tak już na mnie doniósł." }
        },
        {
          "id": "polki-za-krata",
          "n": "Półki za kratą",
          "f": { "b": "półki za kratą", "d": "półek za kratą", "c": "półkom", "n": "z półkami" },
          "r": [30, 36, 68, 96],
          "stan": [90, 203],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Cudze pamiątki. Po trzydziestu dniach już niczyje." }
        },
        {
          "id": "krata",
          "n": "Krata",
          "f": { "b": "kratę", "d": "kraty", "c": "kracie", "n": "z kratą" },
          "r": [160, 72, 60, 44],
          "stan": [196, 202],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "Krata od lady po sufit. Nie wiem, kto tu kogo pilnuje.",
            "pchnij": "Solidna. Jedyna uczciwa rzecz w tym lokalu.",
            "ciagnij": "Solidna. Jedyna uczciwa rzecz w tym lokalu."
          }
        },
        {
          "id": "tabliczka",
          "n": "Tabliczka",
          "f": { "b": "tabliczkę „No Refunds”", "d": "tabliczki „No Refunds”", "c": "tabliczce", "n": "z tabliczką" },
          "r": [161, 51, 35, 17],
          "stan": [178, 202],
          "kier": "tyl",
          "teksty": { "obejrzyj": "„No refunds”. Zwrotów brak. Życiowa tabliczka." }
        },
        {
          "id": "lombardzista",
          "n": "Lombardzista",
          "f": { "b": "lombardzistę", "d": "lombardzisty", "c": "lombardziście", "n": "z lombardzistą" },
          "r": [101, 75, 57, 62],
          "stan": [182, 202],
          "kier": "lewo",
          "osoba": 1,
          "domysl": "mow",
          "teksty": { "obejrzyj": "Wycenia człowieka, zanim ten zdąży zamknąć drzwi. Mnie skończył wyceniać dość szybko." }
        },
        {
          "id": "dzwonek",
          "n": "Dzwonek",
          "f": { "b": "dzwonek", "d": "dzwonka", "c": "dzwonkowi", "n": "z dzwonkiem" },
          "r": [187, 119, 18, 23],
          "stan": [208, 202],
          "kier": "lewo",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Stoi pół metra ode mnie i patrzy. Ale dzwonek to dzwonek." }
        },
        {
          "id": "waga",
          "n": "Waga",
          "f": { "b": "wagę", "d": "wagi", "c": "wadze", "n": "z wagą" },
          "r": [205, 122, 19, 20],
          "stan": [214, 202],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Zawsze pokazuje mniej. Bardzo dyskretna." }
        },
        {
          "id": "lada",
          "n": "Lada",
          "f": { "b": "ladę", "d": "lady", "c": "ladzie", "n": "z ladą" },
          "r": [73, 143, 152, 51],
          "stan": [150, 203],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Dębowa lada. Wsiąkło w nią więcej łez niż lakieru." }
        },
        {
          "id": "gablota",
          "n": "Gablota",
          "f": { "b": "gablotę", "d": "gabloty", "c": "gablocie", "n": "z gablotą" },
          "r": [8, 130, 64, 71],
          "stan": [62, 208],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Najlepsze rzeczy trzyma pod szkłem. Resztę pod ladą." }
        },
        {
          "id": "katany",
          "n": "Katany",
          "f": { "b": "katany", "d": "katan", "c": "katanom", "n": "z katanami" },
          "r": [232, 57, 71, 29],
          "stan": [268, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Trzy katany. Kto schodzi z nimi do piwnicy, wraca z przyjacielem na całe życie." }
        },
        {
          "id": "giwery",
          "n": "Giwery",
          "f": { "b": "giwery", "d": "giwer", "c": "giwerom", "n": "z giwerami" },
          "r": [232, 87, 71, 45],
          "stan": [268, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Pięć giwer. Mrugają, więc są naładowane albo zalotne." }
        },
        {
          "id": "swietlowka",
          "n": "Świetlówka",
          "f": { "b": "świetlówkę", "d": "świetlówki", "c": "świetlówce", "n": "ze świetlówką" },
          "r": [243, 40, 54, 13],
          "stan": [268, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Różowe światło. Przy nim nawet broń wygląda na prezent." }
        },
        {
          "id": "gitara",
          "n": "Gitara",
          "f": { "b": "gitarę", "d": "gitary", "c": "gitarze", "n": "z gitarą" },
          "r": [306, 68, 24, 62],
          "stan": [316, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Gitara. Ktoś zastawił marzenia, a ona dalej trzyma strój." }
        },
        {
          "id": "kij",
          "n": "Kij",
          "f": { "b": "kij", "d": "kija", "c": "kijowi", "n": "z kijem" },
          "r": [231, 143, 24, 13],
          "stan": [248, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Kij, obok piła, wyżej katany. Ktoś tu się już kiedyś długo zastanawiał." }
        },
        {
          "id": "pila",
          "n": "Piła",
          "f": { "b": "piłę", "d": "piły", "c": "pile", "n": "z piłą" },
          "r": [255, 140, 9, 18],
          "stan": [258, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Stara piła łańcuchowa. Albo narzędzie, albo dowód." }
        },
        {
          "id": "radio",
          "n": "Radio",
          "f": { "b": "radio", "d": "radia", "c": "radiu", "n": "z radiem" },
          "r": [265, 140, 26, 18],
          "stan": [276, 199],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Lampowe radio z przyszłości, która nie nadeszła." }
        },
        {
          "id": "kask",
          "n": "Kask",
          "f": { "b": "kask", "d": "kasku", "c": "kaskowi", "n": "z kaskiem" },
          "r": [293, 140, 21, 18],
          "stan": [304, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Kask motocyklowy. Motocykl odjechał bez właściciela. Albo właściciel bez kasku." }
        },
        {
          "id": "szafka",
          "n": "Szafka",
          "f": { "b": "szafkę", "d": "szafki", "c": "szafce", "n": "z szafką" },
          "r": [230, 160, 91, 31],
          "stan": [276, 199],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Szafka na rzeczy, których nikt nie wykupił. I na te, o które nikt nie pyta." }
        },
        {
          "id": "kamera",
          "n": "Kamera",
          "f": { "b": "kamerę", "d": "kamery", "c": "kamerze", "n": "z kamerą" },
          "r": [345, 27, 16, 14],
          "stan": [340, 202],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Atrapa. Mrugnęła. Dobra atrapa.", "mow": "Dzień dobry. To nie ja." }
        }
      ]
    },
    "recepcja": {
      "nazwa": "Recepcja",
      "szer": 378,
      "dzwiek": "klinika",
      "podloga": [[40, 191], [60, 178], [188, 176], [236, 175], [338, 176], [350, 181], [350, 212], [40, 212]],
      "wzrost": { "glab": [183, 127.2], "przod": [212, 127.2] },
      "wejscie": { "p": [340, 184], "kier": "lewo" },
      "miejsca": [
        {
          "id": "drzwi-na-ulice",
          "n": "Drzwi na ulicę",
          "f": { "b": "drzwi na ulicę", "d": "drzwi na ulicę", "c": "drzwiom", "n": "z drzwiami" },
          "r": [346, 54, 32, 122],
          "stan": [346, 184],
          "kier": "prawo",
          "domysl": "otworz",
          "wyjscie": { "scena": "ulica", "przy": "drzwi-kliniki" },
          "teksty": { "obejrzyj": "Wyjście do teraźniejszości. Rzadko używane.", "zamknij": "Zamknięte. Teraźniejszość i tak wejdzie szparą." }
        },
        {
          "id": "drzwi-do-sali",
          "n": "Drzwi do sali",
          "f": { "b": "drzwi do sali", "d": "drzwi do sali", "c": "drzwiom do sali", "n": "z drzwiami do sali" },
          "r": [7, 50, 42, 138],
          "stan": [46, 190],
          "kier": "lewo",
          "domysl": "otworz"
        },
        {
          "id": "napis-nad-drzwiami",
          "n": "Napis nad drzwiami",
          "f": { "b": "napis „In Session”", "d": "napisu „In Session”", "c": "napisowi", "n": "z napisem" },
          "r": [12, 25, 36, 24],
          "stan": [60, 192],
          "kier": "lewo",
          "teksty": { "obejrzyj": "„In Session”. Sesja trwa. Nie napisali, od kiedy." }
        },
        {
          "id": "neon",
          "n": "Neon",
          "f": { "b": "neon „Memory Dive”", "d": "neonu „Memory Dive”", "c": "neonowi", "n": "z neonem" },
          "r": [67, 30, 65, 25],
          "stan": [100, 182],
          "kier": "tyl",
          "teksty": { "obejrzyj": "„Memory Dive”. Speluna ze wspomnieniami. Moich i tak nikt nie kupi." }
        },
        {
          "id": "licznik",
          "n": "Licznik",
          "f": { "b": "licznik", "d": "licznika", "c": "licznikowi", "n": "z licznikiem" },
          "r": [136, 31, 48, 24],
          "stan": [172, 182],
          "kier": "tyl",
          "teksty": { "obejrzyj": "„W przeszłości: trzech”. W tej dzielnicy zaniżone." }
        },
        {
          "id": "szyba",
          "n": "Szyba",
          "f": { "b": "szybę", "d": "szyby", "c": "szybie", "n": "z szybą" },
          "r": [70, 62, 110, 56],
          "stan": [172, 181],
          "kier": "lewo",
          "teksty": { "obejrzyj": "Pancerna szyba. Przeszłość bywa agresywna." }
        },
        {
          "id": "serwery",
          "n": "Serwery",
          "f": { "b": "serwery", "d": "serwerów", "c": "serwerom", "n": "z serwerami" },
          "r": [137, 78, 39, 38],
          "stan": [184, 181],
          "kier": "lewo",
          "teksty": { "obejrzyj": "Serwery. Mrugają częściej niż on." }
        },
        {
          "id": "czlowiek-za-szyba",
          "n": "Człowiek za szybą",
          "f": { "b": "człowieka za szybą", "d": "człowieka za szybą", "c": "człowiekowi za szybą", "n": "z człowiekiem za szybą" },
          "r": [102, 73, 44, 45],
          "stan": [172, 181],
          "kier": "lewo",
          "osoba": 1,
          "domysl": "mow",
          "teksty": { "obejrzyj": "Patrzy na mnie jak na kogoś, kto już tu był i nie zapłacił." }
        },
        {
          "id": "lada",
          "n": "Lada",
          "f": { "b": "ladę", "d": "lady", "c": "ladzie", "n": "z ladą" },
          "r": [54, 125, 137, 44],
          "stan": [120, 182],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Lada po klinice. Kafelki pamiętają więcej niż klienci." }
        },
        {
          "id": "oswiadczenia",
          "n": "Oświadczenia",
          "f": { "b": "oświadczenia", "d": "oświadczeń", "c": "oświadczeniom", "n": "z oświadczeniami" },
          "r": [123, 118, 50, 9],
          "stan": [184, 181],
          "kier": "lewo",
          "teksty": { "obejrzyj": "„Za wspomnienia pozostawione w lokalu nie odpowiadamy”." }
        },
        {
          "id": "dzwonek",
          "n": "Dzwonek",
          "f": { "b": "dzwonek", "d": "dzwonka", "c": "dzwonkowi", "n": "z dzwonkiem" },
          "r": [174, 112, 18, 15],
          "stan": [208, 181],
          "kier": "lewo",
          "domysl": "uzyj",
          "teksty": {
            "obejrzyj": "Mosiężny dzwonek. Najbardziej wypolerowana rzecz w okolicy.",
            "wez": "Dzwoniłby przy każdym kroku. Kiepska cecha u detektywa."
          }
        },
        {
          "id": "regal-z-kasetami",
          "n": "Regał z kasetami",
          "f": { "b": "regał z kasetami", "d": "regału z kasetami", "c": "regałowi", "n": "z regałem z kasetami" },
          "r": [194, 64, 41, 99],
          "stan": [214, 181],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Wspomnienia na kasetach. „Szczęśliwe dzieciństwo” wypożyczone od lat." }
        },
        {
          "id": "polka",
          "n": "Półka",
          "f": { "b": "półkę", "d": "półki", "c": "półce", "n": "z półką" },
          "r": [193, 33, 40, 30],
          "stan": [214, 181],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Papiery, kurz i pudełko. Archiwum, tylko bez ambicji." }
        },
        {
          "id": "kartka-good-times",
          "n": "Kartka „Good Times”",
          "f": { "b": "kartkę „Good Times”", "d": "kartki „Good Times”", "c": "kartce", "n": "z kartką" },
          "r": [270, 34, 45, 12],
          "stan": [292, 181],
          "kier": "tyl",
          "teksty": { "obejrzyj": "„Dobre czasy”. Bez daty. Przezornie." }
        },
        {
          "id": "plakat",
          "n": "Plakat",
          "f": { "b": "plakat", "d": "plakatu", "c": "plakatowi", "n": "z plakatem" },
          "r": [265, 54, 52, 50],
          "stan": [292, 181],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Palma, słońce i zero deszczu. Czyli fantastyka.", "wez": "Pod spodem jest dziura. Albo klinika." }
        },
        {
          "id": "kanapa",
          "n": "Kanapa",
          "f": { "b": "kanapę", "d": "kanapy", "c": "kanapie", "n": "z kanapą" },
          "r": [236, 119, 100, 52],
          "stan": [286, 180],
          "kier": "przod",
          "domysl": "uzyj",
          "teksty": {
            "obejrzyj": "Kanapa po przejściach. Mamy wspólne tematy.",
            "uzyj": "Usiądę i już nie wstanę. Ona na to liczy.",
            "pchnij": "Przykręcona. Albo przyklejona. Nie sprawdzam czym."
          }
        },
        {
          "id": "buty",
          "n": "Buty",
          "f": { "b": "buty", "d": "butów", "c": "butom", "n": "z butami" },
          "r": [3, 189, 31, 16],
          "stan": [54, 200],
          "kier": "lewo",
          "teksty": { "obejrzyj": "Trzy buty. Trzech klientów. Wolę nie liczyć nóg.", "wez": "Ktoś po nie wróci. Oby w tym samym stanie." }
        }
      ]
    },
    "klinika": {
      "nazwa": "Sala z urządzeniem",
      "podloga": [[8, 172], [76, 172], [100, 186], [168, 214], [196, 214], [226, 192], [238, 174], [316, 174], [316, 215], [8, 215]],
      "wzrost": { "glab": [172, 87.874], "przod": [215, 108.385] },
      "wejscie": { "p": [268, 208], "kier": "lewo" },
      "miejsca": [
        {
          "id": "monitory",
          "n": "Monitory",
          "f": { "b": "monitory", "d": "monitorów", "c": "monitorom", "n": "z monitorami" },
          "r": [48, 0, 104, 47],
          "stan": [60, 178],
          "kier": "tyl"
        },
        {
          "id": "podejrzana-maszyna",
          "n": "Podejrzana maszyna",
          "f": { "b": "podejrzaną maszynę", "d": "podejrzanej maszyny", "c": "podejrzanej maszynie", "n": "z podejrzaną maszyną" },
          "r": [22, 50, 126, 62],
          "stan": [70, 180],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Rezonans bez kolejki? To na pewno pułapka.", "wez": "Noszę szeroki płaszcz. Nie aż tak." }
        },
        {
          "id": "lezanka",
          "n": "Leżanka",
          "f": { "b": "leżankę", "d": "leżanki", "c": "leżance", "n": "z leżanką" },
          "r": [100, 112, 146, 52],
          "stan": [250, 190],
          "kier": "lewo",
          "domysl": "uzyj",
          "teksty": {
            "obejrzyj": "Leżanka z pasami. Pasy to nigdy nie jest dobry znak.",
            "ciagnij": "Wyjeżdża tylko z pacjentem. Sprytne.",
            "pchnij": "Wjeżdża tylko z pacjentem. Niepokojące."
          }
        },
        {
          "id": "kubek",
          "n": "Kubek",
          "f": { "b": "kubek", "d": "kubka", "c": "kubkowi", "n": "z kubkiem" },
          "r": [108, 172, 17, 20],
          "stan": [98, 206],
          "kier": "prawo",
          "domysl": "wez",
          "teksty": { "obejrzyj": "Kubek kawy. Zimna. Ktoś wyszedł w pośpiechu albo ze smakiem.", "uzyj": "Z podłogi? Dopiero południe." }
        },
        {
          "id": "skrzynka-z-pradem",
          "n": "Skrzynka z prądem",
          "f": { "b": "skrzynkę z prądem", "d": "skrzynki z prądem", "c": "skrzynce", "n": "ze skrzynką z prądem" },
          "r": [174, 64, 18, 36],
          "stan": [236, 178],
          "kier": "lewo",
          "domysl": "otworz",
          "teksty": { "zamknij": "Lepiej niech zostanie, jak jest." }
        },
        {
          "id": "szafka",
          "n": "Szafka",
          "f": { "b": "szafkę", "d": "szafki", "c": "szafce", "n": "z szafką" },
          "r": [252, 58, 36, 106],
          "stan": [262, 180],
          "kier": "tyl",
          "domysl": "otworz",
          "teksty": {
            "obejrzyj": "Szafka na kółkach. Lekarze też czasem muszą uciekać.",
            "pchnij": "Kółka piszczą. Ktoś by usłyszał, gdyby ktoś tu był."
          }
        },
        {
          "id": "drzwi-do-recepcji",
          "n": "Drzwi do recepcji",
          "f": { "b": "drzwi do recepcji", "d": "drzwi do recepcji", "c": "drzwiom do recepcji", "n": "z drzwiami do recepcji" },
          "r": [290, 50, 30, 118],
          "stan": [302, 182],
          "kier": "tyl",
          "domysl": "otworz",
          "wyjscie": { "scena": "recepcja", "przy": "drzwi-do-sali" },
          "teksty": { "obejrzyj": "Wyjście. Najzdrowsza część kliniki." }
        },
        {
          "id": "kable",
          "n": "Kable",
          "f": { "b": "kable", "d": "kabli", "c": "kablom", "n": "z kablami" },
          "r": [156, 0, 92, 46],
          "stan": [246, 184],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "Kable z sufitu. Instalację robił ktoś z wyobraźnią.",
            "ciagnij": "Ciągnąć za kable w klinice? Mam jeszcze jakieś plany na życie."
          }
        }
      ]
    },
    "plac": {
      "nazwa": "Plac pod bramą",
      "szer": 552,
      "deszcz": true,
      "dzwiek": "ulica",
      "podloga": [[4, 164], [56, 158], [176, 158], [208, 156], [234, 147], [318, 147], [340, 156], [384, 158], [506, 158], [514, 154], [546, 154], [546, 208], [4, 208]],
      "wzrost": { "glab": [146.38, 40.28], "przod": [209, 106] },
      "wejscie": { "p": [84, 186], "kier": "prawo" },
      "zjazd": { "postoj": 4, "czas": 3.3 },
      "miejsca": [
        {
          "id": "mur",
          "n": "Mur",
          "f": { "b": "mur", "d": "muru", "c": "murowi", "n": "z murem" },
          "r": [342, 0, 72, 60],
          "stan": [360, 160],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Z bliska jest jeszcze wyższy. Ktoś płacił od metra.", "pchnij": "Drugie podejście. Mur prowadzi." }
        },
        {
          "id": "sciezka-na-ulice",
          "n": "Ścieżka na ulicę",
          "f": { "b": "ścieżkę na ulicę", "d": "ścieżki na ulicę", "c": "ścieżce", "n": "ze ścieżką" },
          "r": [0, 148, 34, 68],
          "stan": [6, 190],
          "kier": "lewo",
          "domysl": "uzyj",
          "wyjscie": { "scena": "ulica", "przy": "przejscie-pod-brame" },
          "teksty": { "obejrzyj": "Błoto prowadzi z powrotem na ulicę. Błoto zna drogę." }
        },
        {
          "id": "kontenery",
          "n": "Kontenery",
          "f": { "b": "kontenery", "d": "kontenerów", "c": "kontenerom", "n": "z kontenerami" },
          "r": [0, 57, 53, 90],
          "stan": [48, 162],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "Trzy piętra, neon i widok na mur. Agent nazwałby to apartamentem.",
            "otworz": "Ktoś otworzył od środka. I zamknął. Rozumiem aluzję."
          }
        },
        {
          "id": "wieza-cisnien",
          "n": "Wieża ciśnień",
          "f": { "b": "wieżę ciśnień", "d": "wieży ciśnień", "c": "wieży ciśnień", "n": "z wieżą ciśnień" },
          "r": [112, 0, 44, 84],
          "stan": [134, 162],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Wieża ciśnień. Woda ma tu lepszy widok niż mieszkańcy." }
        },
        {
          "id": "barak",
          "n": "Barak",
          "f": { "b": "barak", "d": "baraku", "c": "barakowi", "n": "z barakiem" },
          "r": [100, 85, 82, 40],
          "stan": [180, 160],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Blacha falista. W oknie światło, więc ktoś płaci rachunki albo nie wie, że nie musi." }
        },
        {
          "id": "drzwi-baraku",
          "n": "Drzwi baraku",
          "f": { "b": "drzwi baraku", "d": "drzwi baraku", "c": "drzwiom baraku", "n": "z drzwiami baraku" },
          "r": [183, 93, 15, 54],
          "stan": [200, 158],
          "kier": "lewo",
          "domysl": "otworz",
          "teksty": {
            "obejrzyj": "Drzwi bez klamki. Goście nieprzewidziani, dosłownie.",
            "otworz": "Zamknięte. Za nimi ktoś bardzo głośno udaje ciszę.",
            "pchnij": "Ktoś pcha z drugiej strony. Remis."
          }
        },
        {
          "id": "ogien-w-beczce",
          "n": "Ogień w beczce",
          "f": { "b": "ogień w beczce", "d": "ognia w beczce", "c": "ogniowi", "n": "z ogniem" },
          "r": [130, 122, 18, 30],
          "stan": [150, 162],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "Ogień w beczce. Ogrzewanie miejskie, wersja dla tych spoza miasta.",
            "wez": "Prometeusz też tak zaczynał.",
            "uzyj": "Ręce ciepłe. Reszta bez zmian."
          }
        },
        {
          "id": "beczki",
          "n": "Beczki",
          "f": { "b": "beczki", "d": "beczek", "c": "beczkom", "n": "z beczkami" },
          "r": [106, 125, 18, 27],
          "stan": [114, 162],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Beczka po oleju. Czeka na awans na piecyk.", "pchnij": "Pełna. Wolę nie wiedzieć czego." }
        },
        {
          "id": "reflektor",
          "n": "Reflektor",
          "f": { "b": "reflektor", "d": "reflektora", "c": "reflektorowi", "n": "z reflektorem" },
          "r": [216, 0, 22, 22],
          "stan": [226, 154],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Reflektor. Pierwszy raz od lat ktoś zwraca na mnie uwagę." }
        },
        {
          "id": "dzialko",
          "n": "Działko",
          "f": { "b": "działko", "d": "działka", "c": "działku", "n": "z działkiem" },
          "r": [303, 3, 34, 20],
          "stan": [326, 154],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Automatyczne działko. Dział reklamacji.", "mow": "Dzień dobry. Tylko patrzę. Naprawdę tylko patrzę." }
        },
        {
          "id": "brama",
          "n": "Brama",
          "f": { "b": "bramę", "d": "bramy", "c": "bramie", "n": "z bramą" },
          "r": [238, 34, 80, 96],
          "stan": [277, 148],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "Kraty, a przed kratami pole siłowe. Komuś bardzo zależy, żebym nie przyszedł na kolację.",
            "mow": "Sezamie, otwórz się. Trzeba było spróbować."
          }
        },
        {
          "id": "emiter-pola",
          "n": "Emiter pola",
          "f": { "b": "emiter pola", "d": "emitera pola", "c": "emiterowi", "n": "z emiterem pola" },
          "r": [322, 104, 18, 30],
          "stan": [334, 156],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "Emiter pola siłowego. Buczy tak, jakby miał rację.",
            "uzyj": "Ani guzika, ani wtyczki. Ktoś przewidział takich jak ja."
          }
        },
        {
          "id": "tablica-na-budce",
          "n": "Tablica na budce",
          "f": { "b": "tablicę na budce", "d": "tablicy na budce", "c": "tablicy", "n": "z tablicą" },
          "r": [420, 40, 68, 18],
          "stan": [452, 162],
          "kier": "tyl",
          "teksty": { "obejrzyj": "Tablica z numerkami. Pusta. Kolejka w stanie idealnym." }
        },
        {
          "id": "okienko",
          "n": "Okienko",
          "f": { "b": "okienko", "d": "okienka", "c": "okienku", "n": "z okienkiem" },
          "r": [442, 80, 49, 44],
          "stan": [456, 160],
          "kier": "tyl",
          "domysl": "mow",
          "teksty": { "obejrzyj": "Budka kontroli. Biurko, lampa, brak człowieka. Czyli pełna obsada." }
        },
        {
          "id": "tabliczka",
          "n": "Tabliczka",
          "f": { "b": "tabliczkę „Form 27-B”", "d": "tabliczki „Form 27-B”", "c": "tabliczce", "n": "z tabliczką" },
          "r": [418, 105, 24, 18],
          "stan": [430, 160],
          "kier": "tyl",
          "teksty": {
            "obejrzyj": "„Formularz 27-B”. Wydają go po okazaniu formularza 27-B.",
            "wez": "Tabliczkę mam zostawić. Tak stoi w formularzu 27-B."
          }
        },
        {
          "id": "automat-z-numerkami",
          "n": "Automat z numerkami",
          "f": { "b": "automat z numerkami", "d": "automatu z numerkami", "c": "automatowi", "n": "z automatem" },
          "r": [513, 100, 26, 48],
          "stan": [524, 158],
          "kier": "tyl",
          "domysl": "uzyj",
          "teksty": { "obejrzyj": "Automat z numerkami. Czerwony ze wstydu.", "pchnij": "Zadzwoniło. W środku jest ostatni numerek i nie jest mój." }
        }
      ]
    }
  }
};
