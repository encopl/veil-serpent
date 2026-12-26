# Veil of the Serpent · v0.5.0

Grywalne dwa oryginalne rozdziały nieoficjalnego fanowskiego RPG rozgrywającego się w Hogwarcie. Język polski, orientacja pionowa, rozgrywka singleplayer bez serwera. Całe wykonanie gry jest lokalne.

## Zagraj

Po włączeniu GitHub Pages gra jest dostępna pod adresem https://encopl.github.io/veil-serpent/. Każde scalenie do main przechodzi testy i publikuje nową wersję. Postacie zostają na urządzeniu.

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
- 6 specjalizacji wynikających z działań postaci i 30 talentów, dostępnych w każdym domu.
- 40 questów z rozgałęzieniami i 110 zakończeniami oraz postacie kanoniczne w alternatywnym roku szkolnym 1993/94.
- 24 kanoniczne zaklęcia z wieloetapową nauką (teoria, ćwiczenia, zaliczenie), opanowaniem, kontrami i interakcjami.
- Walka turowa z zapowiedziami, koncentracją, dystansem, unikiem i statusami; 12 przeciwników i boss o trzech obliczach. Każde spotkanie fabularne ma wyjścia bez walki.
- Cały rok szkolny: 6 przedmiotów, 30 lekcji, egzaminy z poprawkami, Puchar Domów, 16 wydarzeń, 6 zajęć specjalizacyjnych, 4 wyzwania, turniej pojedynków i misja „Druga pieczęć”.
- 6 nauczycieli, którzy mogą zostać mentorami, oraz zakazana magia z osobno liczoną wiedzą, śladem i podejrzeniami.
- 2 rozdziały z rozgałęzieniami, reputacja, szlaban i konsekwencje.
- Wiele zapisów w Dexie/IndexedDB, automatyczny zapis, import/eksport JSON, zgodność z zapisami od 0.1.0.
- PWA działająca offline. Testy silnika oraz automatyczny test mobilny Chromium i WebKit.

`npm run sim` wypisuje symulacje walki i Pucharu Domów. Raport wydania: [docs/RAPORT-0.5.0.md](docs/RAPORT-0.5.0.md), lista testów na iPhonie: [docs/TEST-IPHONE.md](docs/TEST-IPHONE.md), zlecenie na nowe questy: [docs/HANDOFF-CHATGPT.md](docs/HANDOFF-CHATGPT.md).

## Architektura

- src/lore.ts — kanoniczna warstwa nazewnictwa, niezależna od stabilnych identyfikatorów zapisu.
- src/quests.ts — silnik questów z pakietów content/quests.
- src/spellcraft.ts — jedyne miejsce, które nadaje zaklęcia; progi w content/spell-progression.json.
- src/people.ts — rejestr osób rozpoczynających questy.
- src/school.ts — wydarzenia domów i obliczanie reputacji z flag i relacji.
- src/calendar.ts — kalendarz jako czysta funkcja licznika czasu.
- src/curriculum.ts — treść: przedmioty, lekcje, plan tygodnia, zestawy egzaminacyjne.
- src/education.ts — reguły nauki, ocen i nagród oraz walidacja rekordu szkoły.
- src/cup.ts — tabela i rozstrzygnięcie Pucharu Domów.
- src/advanced.ts, src/secondTerm.ts, src/tournament.ts — drugi semestr: lekcje, wydarzenia, misja i turniej.
- src/mentors.ts, src/darkArts.ts — relacje z nauczycielami oraz zakazana magia.
- src/specializations.ts, src/talents.ts — biegłości wyliczane ze stanu, kamienie milowe i talenty.
- src/combat.ts, src/combatEffects.ts, src/enemies.ts, src/enemyAI.ts, src/encounters.ts, src/spellcraft.ts — walka, statusy, przeciwnicy, spotkania i nauka czarów.
- src/combatSim.ts, scripts/sim.mjs — symulacje balansu, poza buildem gry.
- src/PathScreen.tsx, src/DuelScreen.tsx, src/SpellBook.tsx, src/TermScreen.tsx — ekrany bez własnych reguł.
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

Wersja 0.3.0 nie jest pełną grą. Szkoła obejmuje fragment roku I: po trzy lekcje z każdego przedmiotu i dwa egzaminy. Kolejne lata, system talentów, rozbudowana alchemia, towarzysze, rozbudowany system wydarzeń, migracja z przyszłych wersji i warstwa lokalizacji językowej wymagają dalszych prac. Portrety mają oryginalne grafiki, lecz nie zmieniają się jeszcze wraz z wiekiem ani wyposażeniem; część ikon ma formę znaków. Nie przeprowadzono prób na fizycznym Androidzie. Zmiany czasu wyłącznie w odpowiedzi na czynności; brak postępu podczas nieobecności.

Zgodność zapisów: identyfikatory (np. veyr, spark) zachowano z 0.1.0. Zapisy z 0.1.0 można wczytać, a historyczne teksty dziennika są wyświetlane z aktualnym nazewnictwem. Zapisy 0.1.0 i 0.2.0 działają w 0.3.0 bez migracji. Zapis 0.3.0 nie jest przeznaczony do otwierania w starszych wersjach. Nieoficjalny projekt fanowski; nowe historie, NPC i grafika nie kopiują istniejących gier.
