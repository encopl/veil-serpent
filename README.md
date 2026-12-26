# Veil of the Serpent · v0.2.0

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
- 10 kanonicznych zaklęć, 5 lokalizacji, 3 NPC, 4 przedmioty.
- 2 ukończone rozdziały z rozgałęzieniami, odmiennymi konsekwencjami i finałem bez walki.
- Cztery różne jednorazowe wydarzenia domów, osobiste punkty domu, reputacja wśród uczniów i nauczycieli, szlaban za wykrytą klątwę, trzy lekcje/studia.
- Walka turowa, opanowanie czarów, rozwój poziomu, punkty atrybutów, energia, zasoby, czynności i czas gry.
- Wiele zapisów postaci w Dexie/IndexedDB, automatyczny zapis, import/eksport JSON, kontrola danych.
- PWA manifest i wersjonowane cache zasobów.
- Testy silnika i automatyczny test mobilny Chromium i WebKit.

## Architektura

- src/lore.ts — kanoniczna warstwa nazewnictwa, niezależna od stabilnych identyfikatorów zapisu.
- src/school.ts — wydarzenia domów i obliczanie reputacji z flag i relacji.
- src/data.ts — definicje świata, zaklęć, ekwipunku, domów, postaci.
- src/engine.ts — stan gry, operacje, reguły, walka, progresja, warunki narracji.
- src/storage.ts — zapisy, wersjonowanie formatu i import/eksport.
- src/main.tsx — warstwa prezentacji.
- src/narrative.ts — definicje scen rozdziałów I–II, wybory i cele.
- scripts/pwa.mjs — generowanie wersjonowanego service workera po build.
- docs/PROJECT.md — kierunek i lista etapów.
- docs/QA.md — raport testów.
- tests/smoke.mjs — test interfejsu po uruchomieniu statycznego serwera na 4173; CHROMIUM_PATH opcjonalnie ustawia ścieżkę Chromium, BROWSER=webkit wybiera WebKit. W razie potrzeby użyj npx playwright install chromium webkit.

## Ograniczenia

Wersja 0.2.0 nie jest pełną grą. Szkolne lata, egzaminy, system talentów, rozbudowana alchemia, towarzysze, rozbudowany system wydarzeń, migracja z przyszłych wersji i warstwa lokalizacji językowej wymagają dalszych prac. Portrety mają oryginalne grafiki, lecz nie zmieniają się jeszcze wraz z wiekiem ani wyposażeniem; część ikon ma formę znaków. Nie przeprowadzono prób na fizycznym iPhonie ani Androidzie. Zmiany czasu wyłącznie w odpowiedzi na czynności; brak postępu podczas nieobecności.

Zgodność zapisów: identyfikatory (np. veyr, spark) zachowano z 0.1.0. Zapisy z 0.1.0 można wczytać, a historyczne teksty dziennika są wyświetlane z aktualnym nazewnictwem. Zapis 0.2.0 po rozpoczęciu rozdziału II nie jest zgodny wstecz z silnikiem 0.1.0. Nieoficjalny projekt fanowski; nowe historie, NPC i grafika nie kopiują istniejących gier.
