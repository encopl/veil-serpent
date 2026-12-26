# Veil of the Serpent · v0.3.0

Grywalne dwa oryginalne rozdziały nieoficjalnego fanowskiego RPG rozgrywającego się w Hogwarcie. Język polski, orientacja pionowa, rozgrywka singleplayer bez serwera. Całe wykonanie gry jest lokalne.

## Uruchomienie

```sh
npm ci
npm run dev
npm run build
npm run preview
npm test
```

Otwórz adres podany przez Vite. Do publikacji użyj zawartości katalogu **dist** na dowolnym statycznym hoście HTTPS. Nie otwieraj bezpośrednio pliku index.html z dysku — PWA i IndexedDB wymagają odpowiedniego origin. Na iOS po otwarciu strony przez Safari wybierz „Udostępnij” → „Dodaj do ekranu początkowego”. Na Androidzie użyj menu instalacji aplikacji. Pierwsze otwarcie musi mieć dostęp do wszystkich zasobów. Po instalacji service workera gra działa offline. Przeglądarka może usunąć dane witryny; eksportuj kopie zapasowe.

## Wersja

- 4 kanoniczne domy Hogwartu, 3 pochodzenia, 3 różdżki, 6 atrybutów, 8 wymiarów moralności.
- Szkoła: kalendarz roku I oparty na czynnościach, 6 przedmiotów, 18 lekcji z decyzjami, nauka własna, nadrabianie zaległości, egzamin teoretyczny i praktyczny z poprawkami, Puchar Domów.
- 12 kanonicznych zaklęć, 8 lokalizacji, 3 NPC, 4 przedmioty.
- 2 ukończone rozdziały z rozgałęzieniami, odmiennymi konsekwencjami i finałem bez walki.
- Cztery różne jednorazowe wydarzenia domów, osobiste punkty domu, reputacja wśród uczniów i nauczycieli, szlaban za wykrytą klątwę, trzy zajęcia dodatkowe z wersji 0.2.0.
- Walka turowa, opanowanie czarów, rozwój poziomu, punkty atrybutów, energia, zasoby, czynności i czas gry.
- Wiele zapisów postaci w Dexie/IndexedDB, automatyczny zapis, import/eksport JSON, kontrola danych.
- PWA manifest i wersjonowane cache zasobów.
- Testy silnika i automatyczny test mobilny Chromium i WebKit.

## Architektura

- src/lore.ts — kanoniczna warstwa nazewnictwa, niezależna od stabilnych identyfikatorów zapisu.
- src/school.ts — wydarzenia domów i obliczanie reputacji z flag i relacji.
- src/calendar.ts — kalendarz jako czysta funkcja licznika czasu.
- src/curriculum.ts — treść: przedmioty, lekcje, plan tygodnia, zestawy egzaminacyjne.
- src/education.ts — reguły nauki, ocen i nagród oraz walidacja rekordu szkoły.
- src/cup.ts — tabela i rozstrzygnięcie Pucharu Domów.
- src/SchoolScreen.tsx — ekran szkoły, lekcji i egzaminów (bez własnych reguł).
- src/data.ts — definicje świata, zaklęć, ekwipunku, domów, postaci.
- src/engine.ts — stan gry, operacje, reguły, walka, progresja, warunki narracji.
- src/storage.ts — zapisy, wersjonowanie formatu i import/eksport.
- src/main.tsx — warstwa prezentacji.
- src/narrative.ts — definicje scen rozdziałów I–II, wybory i cele.
- scripts/pwa.mjs — generowanie wersjonowanego service workera po build.
- tests/fixtures — zapisy 0.1.0 i 0.2.0 do testów zgodności.
- .github/workflows/ci.yml — testy i build w Chromium i WebKit, bez publikacji.
- docs/PROJECT.md — kierunek i lista etapów.
- docs/QA.md — raport testów.
- docs/RAPORT-0.3.0.md — raport końcowy wersji 0.3.0.
- tests/smoke.mjs — test interfejsu po uruchomieniu statycznego serwera na 4173; CHROMIUM_PATH opcjonalnie ustawia ścieżkę Chromium, BROWSER=webkit wybiera WebKit, BASE_URL zmienia adres (np. podścieżkę). W razie potrzeby użyj npx playwright install chromium webkit.

## Ograniczenia

Wersja 0.3.0 nie jest pełną grą. Szkoła obejmuje fragment roku I: po trzy lekcje z każdego przedmiotu i dwa egzaminy. Kolejne lata, system talentów, rozbudowana alchemia, towarzysze, rozbudowany system wydarzeń, migracja z przyszłych wersji i warstwa lokalizacji językowej wymagają dalszych prac. Portrety mają oryginalne grafiki, lecz nie zmieniają się jeszcze wraz z wiekiem ani wyposażeniem; część ikon ma formę znaków. Nie przeprowadzono prób na fizycznym iPhonie ani Androidzie. Zmiany czasu wyłącznie w odpowiedzi na czynności; brak postępu podczas nieobecności.

Zgodność zapisów: identyfikatory (np. veyr, spark) zachowano z 0.1.0. Zapisy z 0.1.0 można wczytać, a historyczne teksty dziennika są wyświetlane z aktualnym nazewnictwem. Zapisy 0.1.0 i 0.2.0 działają w 0.3.0 bez migracji. Zapis 0.3.0 nie jest przeznaczony do otwierania w starszych wersjach. Nieoficjalny projekt fanowski; nowe historie, NPC i grafika nie kopiują istniejących gier.
