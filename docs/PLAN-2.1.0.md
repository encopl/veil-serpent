# Projekt i raport 2.1.0: quidditch w 2D

Wersja `2.1.0-beta.1`, 1 stycznia 2027. Prośba Enco: „jak jest mecz, to miejmy opcję zagrania w niego w 2D. Zasady quidditcha mają być zaczerpnięte z oryginału”. Wersja czeka na ocenę Enco.

![Mecz na ekranie iPhone’a](img/2.1.0/mecz.webp)

## Jak to działa

W dniu meczu na Dziedzińcu są dwa wyjścia: **„Zagraj mecz w 2D”** i **„Poprowadź mecz decyzjami”** (tryb z 1.8.0). Oba kosztują jedną porę i dają te same nagrody. Mecz 2D trwa zwykle 2–4 minuty. Można go przerwać, dokończyć później albo w połowie przejść na decyzje.

Poza sezonem jest **sparing bez stawki** na dowolnej pozycji, żeby poćwiczyć sterowanie.

## Sterowanie

Lewy kciuk w dowolnym miejscu steruje miotłą. Po prawej są „Zryw” (przytrzymany, męczy) i przycisk pozycji. Na komputerze działają strzałki, spacja, Shift i E.

| Pozycja | Co robi gracz |
|---|---|
| Ścigający | rzut do wybranej obręczy, podanie, prośba o podanie, odbiór |
| Obrońca | ustawienie przed obręczami, parada, wybicie |
| Pałkarz | odbicie tłuczka w wybraną osobę |
| Szukający | wypatrywanie błysków, pościg za zniczem, zwód Wrońskiego |

## Zasady z oryginału

Źródła: „Harry Potter” i „Quidditch przez wieki”, sprawdzone w opracowaniach fanowskich.

| Zasada | W grze |
|---|---|
| Siedem osób: trzech ścigających, dwóch pałkarzy, obrońca, szukający | tak, z nazwiskami drużyn z gry |
| Kafel przez jedną z trzech obręczy daje 10 punktów | tak |
| Znicz daje 150 punktów i kończy mecz | tak, można złapać znicza i przegrać |
| Dwa tłuczki atakują wszystkich | tak, trafiony gubi kafel |
| Po bramce kafel wprowadza obrońca | tak |
| Karny: jeden ścigający leci od środka, broni tylko obrońca | tak |
| Faule: zderzenie, tłok w polu bramkowym, wniesienie kafla przez obręcz, dotknięcie znicza przez inną osobę | tak |
| Obrona tylko sprzed obręczy | tak |
| Przerwa na żądanie, brak zmian w trakcie meczu | tak |

**Uproszczenia:** boisko widać z boku, nie da się wylecieć za linię, a pozostałych fauli z książki (chwytanie miotły, łokcie, uszkodzenie kafla) nie można popełnić. Znicz pojawia się po około półtorej minuty, a nie po godzinach. Prowadząca drużyna ma na niego trochę większą szansę, tak samo jak w trybie decyzji.

## Szanse

Mecze rozegrane przez prostego bota (`node scripts/pitch-sim.mjs 40`), odsetek wygranych przy średnich cechach:

| Pozycja | Stoi w miejscu | Słaby | Średni | Dobry |
|---|---|---|---|---|
| Ścigający | 24% | 80% | 82% | 84% |
| Obrońca | 25% | 58% | 68% | 68% |
| Pałkarz | 50% | 53% | 60% | 68% |
| Szukający | 0% | 20% | 70% | 85% |

Bot reaguje inaczej niż człowiek, więc to tylko punkt wyjścia. **Prawdziwą trudność musi ocenić Enco.** Jeśli będzie za trudno, jest „Spokojniejsza gra”.

## Czego nie sprawdzono

- Gry na fizycznym iPhonie: płynności i wygody drążka.
- WebKit uruchamia się dopiero w CI przy Pull Requeście.
