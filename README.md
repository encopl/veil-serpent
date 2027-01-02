# Veil of the Serpent · v2.8.0-beta.1

Grywalne dwanaście oryginalnych rozdziałów nieoficjalnego fanowskiego RPG rozgrywającego się w Hogwarcie. Język polski, orientacja pionowa, rozgrywka singleplayer bez serwera. Całe wykonanie gry jest lokalne.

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
- 167 questów z rozgałęzieniami i 509 zakończeniami oraz postacie kanoniczne w alternatywnym roku szkolnym 1993/94. Zaklęcia, cechy, relacje i wcześniejsze decyzje otwierają osobne sceny.
- Osobne zaufanie, respekt i strach każdej osoby oraz dziennik ze śledzeniem, kategoriami i filtrami.
- 24 kanoniczne zaklęcia z wieloetapową nauką (teoria, ćwiczenia, zaliczenie), opanowaniem, kontrami i interakcjami.
- Miejsca poza zamkiem: Hogsmeade w weekendy, skraj Zakazanego Lasu i brzeg jeziora. Dziewięć wyjazdów w dwóch latach, z wybranym towarzyszem i 27 możliwymi pamiątkami.
- Alchemia z obserwacją kociołka: 9 składników, 7 receptur, 12 jednorazowych zamówień, 6 rzeczy do noszenia i eliksiry używane w walce oraz w questach.
- Spacer po zamku w 2D: Wielka Sala, korytarz, biblioteka, dziedziniec, pokój wspólny domu, Sala Zaklęć, lochy, szklarnie, krypta, Hogsmeade, skraj Lasu i brzeg jeziora. Questy stoją przy osobach, a znak ✎ pokazuje lekcję, na którą można teraz wejść. Mapa i widok z listą zostają.
- Nocny spacer od roku II: raz w miesiącu wymykasz się z pokoju wspólnego, omijasz latarnie i przynosisz jedno z 10 znalezisk.
- Pojedynki na arenie: postacie naprzeciw siebie, cztery zaklęcia pod ręką, osiem rodzajów magii i tura opowiedziana krok po kroku.
- Quidditch od roku II: mecz domu można zagrać w 2D na jednej z czterech pozycji albo poprowadzić decyzjami. Do tego sparingi bez stawki.
- Walka turowa z zapowiedziami, koncentracją, dystansem, unikiem i statusami. 33 przeciwników z ośmioma stylami walki, którzy uczą się nawyków gracza, i dwóch bossów o trzech obliczach. Po walce krótka analiza. Każde spotkanie fabularne ma wyjścia bez walki.
- Cały rok szkolny: 6 przedmiotów, 30 lekcji, egzaminy z poprawkami, Puchar Domów, 16 wydarzeń, 6 zajęć specjalizacyjnych, 4 wyzwania, turniej pojedynków i misja „Druga pieczęć”.
- 6 nauczycieli, którzy mogą zostać mentorami, oraz zakazana magia z osobno liczoną wiedzą, śladem i podejrzeniami.
- 4 rozdziały z rozgałęzieniami, reputacja, szlaban i konsekwencje.
- Wiele zapisów w Dexie/IndexedDB, automatyczny zapis, import/eksport JSON, zgodność z zapisami od 0.1.0.
- Drugi rok szkolny: wakacje, 30 nowych lekcji, 9 zaklęć, Patronus, rozdziały III i IV, 20 questów i cztery wyprawy.
- Trzeci rok szkolny: drugie wakacje, 30 lekcji, 8 zaklęć, rozdziały V i VI, 16 questów, cztery wyprawy i nowa drabinka turnieju.
- Czwarty rok szkolny: trzecie wakacje, 30 lekcji, 8 zaklęć, rozdziały VII i VIII, 12 questów, cztery wyprawy i finał turnieju z Lupinem.
- Piąty rok szkolny: czwarte wakacje, 30 lekcji i egzaminy SUM, 8 zaklęć, rozdziały IX i X, 12 questów, cztery wyprawy i finał turnieju z Flitwickiem.
- Szósty rok szkolny: piąte wakacje, 30 lekcji, 8 zaklęć, rozdziały XI i XII, 12 questów, cztery wyprawy i finał turnieju z Dumbledore’em.
- Siódmy rok szkolny: szóste wakacje, 30 lekcji i owutemy, 8 zaklęć, rozdziały XIII i XIV, 13 questów i cztery wyprawy.
- Finał z dziewięcioma zakończeniami, który liczy sojuszników, potęgę i cień z siedmiu lat, walka z Voldemortem oraz kronika złożona z decyzji gracza.
- PWA działająca offline. Testy silnika oraz automatyczny test mobilny Chromium i WebKit.

`npm run sim` wypisuje symulacje walki i Pucharu Domów, `npm run sim:year` symulację roku w trzech stylach gry, także z alchemią i wyjazdami, `npm run sim:year2` symulację drugiego roku, `npm run sim:duels2` walki drugiego roku, `npm run sim:year3` i `npm run sim:duels3` to samo dla trzeciego, `npm run sim:year4` i `npm run sim:duels4` dla czwartego, `npm run sim:year5` i `npm run sim:duels5` dla piątego, `npm run sim:ab` eksperyment z nauką, a `npm run audit:quests` zestawienie questów i zaklęć. Raport wydania: [docs/RAPORT-1.3.0.md](docs/RAPORT-1.3.0.md), [docs/RAPORT-1.2.0-A-D.md](docs/RAPORT-1.2.0-A-D.md), [docs/RAPORT-1.1.0-A-D.md](docs/RAPORT-1.1.0-A-D.md), [docs/RAPORT-1.0.0-A-D.md](docs/RAPORT-1.0.0-A-D.md), lista testów na iPhonie: [docs/TEST-IPHONE.md](docs/TEST-IPHONE.md), zlecenie na nowe questy: [docs/HANDOFF-CHATGPT.md](docs/HANDOFF-CHATGPT.md).

## Architektura

- src/lore.ts — kanoniczna warstwa nazewnictwa, niezależna od stabilnych identyfikatorów zapisu.
- src/quests.ts — silnik questów z pakietów content/quests; src/questCheck.ts — walidator danych używany w buildzie i testach.
- src/spellcraft.ts — jedyne miejsce, które nadaje zaklęcia; progi w content/spell-progression.json.
- src/questContract.ts, scripts/freeze.mjs — zamrożony kontrakt wydanych questów.
- src/travel.ts, src/trips.ts, src/TravelScreen.tsx — otwarcie miejsc, zgoda, wyjazdy, herbata i pamiątki.
- src/craft.ts, src/orders.ts, src/CraftScreen.tsx — składniki, warzenie, zamówienia, wyposażenie i ich ekrany.
- src/social.ts, src/reactions.ts, src/RelationsScreen.tsx — relacje z osobami, ostatnie reakcje i ich ekran.
- src/questJournal.ts, src/QuestScreen.tsx — kolejność, kategorie, śledzenie i dziennik questów.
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
- tests/fixtures — zapisy wszystkich wersji i kontrakty questów do testów zgodności.
- .github/workflows/ci.yml — testy i build w Chromium i WebKit, bez publikacji.
- docs/PROJECT.md — kierunek i lista etapów.
- docs/QA.md — raport testów.
- docs/RAPORT-0.3.0.md — raport końcowy wersji 0.3.0.
- tests/smoke.mjs — test interfejsu po uruchomieniu statycznego serwera na 4173; CHROMIUM_PATH opcjonalnie ustawia ścieżkę Chromium, BROWSER=webkit wybiera WebKit, BASE_URL zmienia adres (np. podścieżkę). W razie potrzeby użyj npx playwright install chromium webkit.

## Ograniczenia

Gra obejmuje pięć lat nauki. Szósty rok i inne języki wymagają dalszych prac. Portrety nie zmieniają się wraz z wiekiem ani wyposażeniem. Nie przeprowadzono prób na fizycznym Androidzie. Czas płynie wyłącznie w odpowiedzi na czynności gracza.

Zgodność zapisów: identyfikatory (np. veyr, spark) zachowano z 0.1.0. Zapisy z 0.1.0 można wczytać, a historyczne teksty dziennika są wyświetlane z aktualnym nazewnictwem. Zapisy ze wszystkich wcześniejszych wersji działają bez migracji. Zapis z nowszej wersji nie jest przeznaczony do otwierania w starszych. Nieoficjalny projekt fanowski; nowe historie, NPC i grafika nie kopiują istniejących gier.
