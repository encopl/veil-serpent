# Projekt 2.3.0: spacer po Hogwarcie w 2D

Szkic z 2 stycznia 2027. **Czeka na decyzję Enco. Do tego czasu w grze nic się nie zmienia.** Obok jest prototyp do wypróbowania: `prototypes/spacer/`.

## Skąd ten kierunek

Przegląd wersji 2.2.0-beta.1 (Pull Request 46):

| Część gry | Jak się w nią gra dziś |
|---|---|
| Mecze quidditcha | 2D, od 2.1.0 |
| Pojedynki | arena, od 2.2.0 |
| Szachy, kod runiczny | plansza do dotykania |
| Poruszanie się po zamku | lista 11 miejsc na mapie |
| Rozmowy, questy, lekcje, eliksiry, wyjazdy | lista przycisków z tekstem |

Między meczem a pojedynkiem gracz przewija listy. Spacer wypełnia to miejsce i nie wymaga nowej fabuły.

## Zasada

**Zmienia się sposób docierania do treści, a nie treść.** Spacer wywołuje te same czynności co dzisiejsze przyciski. Questy, nagrody, zakończenia i zapisy zostają takie same.

- **Chodzenie nie zużywa pory dnia.** Tak jak dziś przejście na mapie.
- **Mapa zostaje.** Kto nie chce chodzić, przenosi się od razu. Spacer można też wyłączyć w ustawieniach, jak arenę.
- **Postacie stoją tam, gdzie mają coś do zaoferowania.** Znak nad głową oznacza quest.
- **Drzwi prowadzą na zajęcia.** Kociołek otwiera warzenie, tablica ogłoszeń kluby, boisko mecz.
- **Zamknięte miejsca** (krypta, Las wieczorem, Hogsmeade bez zgody) mają zamknięte drzwi i ten sam powód co na mapie.
- **Ruch:** lewy kciuk albo dotknięcie miejsca. Po prawej jeden przycisk czynności i Lumos.

## Etapy

| Wersja | Co dochodzi |
|---|---|
| 2.3.0 | Wielka Sala, korytarz, biblioteka, dziedziniec i pokój wspólny Twojego domu. Pozostałe miejsca otwierają się przez drzwi, w dzisiejszym widoku |
| 2.4.0 | Sala Zaklęć, lochy, szklarnie, krypta |
| 2.5.0 | Hogsmeade, skraj Lasu, jezioro |

Po każdym etapie zatrzymuję się na Twoją ocenę. Każdy etap da się wydać osobno.

## Decyzje dla Enco

1. **Domyślny widok.** Polecam: spacer włączony, lista czynności pod jednym przyciskiem.
2. **Nocne chodzenie po zamku** (Lumos, omijanie Filcha, utrata punktów domu). To nowe zasady i nowa treść, więc w 2.3.0 ich nie ma. Polecam wrócić do tego po 2.5.0.
3. **Drobne teksty otoczenia** (obrazy, regały, fontanna). Bez nagród i bez wpływu na grę. Dam Ci wszystkie do przeczytania przed wydaniem.

## Technika

- `src/walk.ts`: plan, kolizje i droga. Bez Reacta i bez zasad gry, więc da się to sprawdzić testami.
- `src/walkDraw.ts`: rysowanie kodem, bez nowych plików graficznych poza portretami.
- `src/WalkScreen.tsx`: ekran, sterowanie i połączenie z istniejącymi czynnościami przez `act()` i `move()`.
- Pozycja na planie nie trafia do zapisu. Po wczytaniu postać stoi przy wejściu do miejsca, w którym była.
- Testy: do każdych drzwi i każdej osoby da się dojść, a każda czynność z listy jest dostępna także ze spaceru.

## Stan prototypu

Działa: cztery miejsca, pięć osób, pory dnia, Lumos, mapa i jedno przykładowe zadanie. Sprawdzono automatycznie w Chromium na ekranie 393×760. **Nie sprawdzono na iPhonie ani w WebKit.** Zadanie i rozmowy z prototypu są próbkami i nie wejdą do gry bez Twojej zgody.

Sprawdzenia prototypu: pełne zadanie od początku do końca, 300 losowych dróg (każda doszła do celu) i dojście do wszystkich drzwi i przedmiotów.
