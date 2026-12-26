# Raport 0.3.0: Życie ucznia Hogwartu

26 gru 2026 · @Enco

Wersja 0.3.0 jest gotowa do przeglądu w [PR 1](https://github.com/encopl/veil-serpent/pull/1). Testy przechodzą w Chromium i WebKit, a zapisy 0.1.0 i 0.2.0 wczytują się bez zmian. Gra nie została opublikowana.

## Wersja i stan repozytorium

| Element | Stan |
| --- | --- |
| Baza zmian | 0.2.0, `426196d` |
| Commit 0.3.0 | `92fb3f7` na gałęzi `claude/project-thread-ucpeft` |
| Gałąź main | bez zmian, nadal `426196d` |
| CI | Chromium: zaliczone, WebKit: zaliczone |
| Publikacja | brak, czeka na Twoją decyzję |

## Wynik audytu 0.2.0

- Testy jednostkowe (22/22) i build potwierdziły deklarowany stan.
- Test przeglądarkowy w Chromium nie przeszedł. Po restarcie offline gra otwierała się pusta, jeśli serwer wysyłał nagłówek `Vary: Origin`. Błąd jest naprawiony.
- Uszkodzone zapisy były ukrywane bez informacji. Teraz ekran startowy podaje ich liczbę i nic nie usuwa.
- Episkey dało się poznać tylko przez pomoc Mirze. Teraz uczy go także Zielarstwo.
- Rook był w spisie postaci „Mistrzem”. Ujednolicono to do „Profesor”.

## Zakres funkcji

**Ukończone**

- Kalendarz od września do czerwca, plan dnia i plan tygodnia
- 6 przedmiotów i 18 lekcji z pytaniem oraz wyborem podejścia
- Nauka własna, ćwiczenia i nadrabianie zaległości
- Egzamin teoretyczny i praktyczny, z omówieniem i poprawkami
- Puchar Domów z tabelą czterech domów
- Sala Zaklęć, Szklarnie i Sala Eliksirów
- Finite Incantatem i Incendio

**Częściowe**

- Rok I ma po trzy lekcje z przedmiotu, nie pełny program.
- Ilustracje nowych sal są autorskie, ale prostsze niż malarskie tła z 0.2.0.
- Nowi nauczyciele występują w treści lekcji, bez własnych relacji i portretów.

**Odłożone**

- Kolejne lata, talenty, alchemia, towarzysze i tłumaczenia

## Reguły i parametry

| Mechanika | Reguła |
| --- | --- |
| Czas | 4 pory dnia. Tydzień w grze to miesiąc szkolny, a rok ma 70 dni |
| Po czerwcu | Nauka i egzaminy pozostają dostępne |
| Lekcja | 1 pora dnia, 8 doświadczenia, do 3 punktów domu |
| Nadrobienie | 2 pory dnia, mniejszy postęp, bez punktów domu |
| Powtórki | Przyrost 8, 6, 4, 2, potem 1, z limitem zależnym od liczby lekcji |
| Sesje egzaminów | Środa wieczorem i sobota do popołudnia |
| Teoria: dostęp | Wiedza 35+ w 4 przedmiotach |
| Praktyka: dostęp | Praktyka 30+ w 3 przedmiotach |
| Zaliczenie | 50/100. Liczy się najlepszy wynik |
| Ocena W / P / Z | 15 / 10 / 5 punktów domu i 40 / 30 / 20 doświadczenia |
| Finał Pucharu | Dzień 71, rozliczany raz |

Lekcje i egzaminy nie zawierają losowości. O wyniku decydują odpowiedzi, cechy, relacje i opanowanie zaklęć. Pełny opis jest w sekcji 8 pliku [PROJECT.md](PROJECT.md).

## Architektura

| Plik | Rola |
| --- | --- |
| `src/calendar.ts` | Data wyliczana z licznika czynności |
| `src/curriculum.ts` | Treść lekcji, plan tygodnia i pytania |
| `src/education.ts` | Reguły, oceny, nagrody i walidacja |
| `src/cup.ts` | Tabela i finał Pucharu Domów |
| `src/SchoolScreen.tsx` | Ekran szkoły, bez własnych reguł |
| `scripts/pwa.mjs` | Poprawka trybu offline |
| `.github/workflows/ci.yml` | Testy i build, bez publikacji |

## Zgodność zapisów

- Dane szkoły są w nowym, opcjonalnym polu postaci. Wersja zapisu i baza przeglądarki pozostają bez zmian, więc migracja nie jest potrzebna.
- Dawne lekcje dają wiedzę i praktykę wyliczaną przy odczycie. Nie da się ich nagrodzić drugi raz.
- Aktualizacja z 0.2.0 do 0.3.0 pod tym samym adresem nie zmieniła bazy zapisów.
- Zapisu 0.3.0 nie należy otwierać w starszej wersji.
- Kodu 0.1.0 nie ma w repozytorium, dlatego jego zapis testowy jest rekonstrukcją.

## Wyniki testów

| Test | Wynik |
| --- | --- |
| Vitest | 56/56, w tym 22 dotychczasowe bez zmian |
| TypeScript i build | zaliczone |
| Chromium 393×852, lokalnie i w CI | zaliczone, także offline |
| WebKit 393×852, w CI | zaliczone, także offline |
| Ścieżka `/veil-serpent/` | zaliczone |
| Fizyczny iPhone i Android | nie sprawdzono |

## Balans i ryzyka

- Bez punktów gracza jego dom wygrywa Puchar w 27% symulacji, a przy 60 punktach w 67%. Przy 120 punktach wygrywa w 95%, więc bardzo aktywny gracz jest wyraźnym faworytem.
- Program lekcji da się ukończyć w około 31 z 70 dni. Druga połowa roku ma na razie mało treści.
- Balans sprawdziły symulacje i testy, nie dłuższa gra z udziałem ludzi.
- `npm audit` zgłasza 3 podatności w narzędziach testowych. Nie trafiają do gry, ale naprawa wymaga nowej głównej wersji Vitest.
- Przed publicznym wydaniem trzeba sprawdzić prawa do nazw ze świata Harry’ego Pottera.

## Rekomendacja na 0.4.0

Specjalizacje i talenty oparte na przedmiotach, więcej typów przeciwników oraz treści na drugi semestr. Wcześniej warto zagrać w 0.3.0 na prawdziwym telefonie.
