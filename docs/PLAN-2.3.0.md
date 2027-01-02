# Projekt i raport 2.3.0: spacer po Hogwarcie w 2D

Wersja `2.3.0-beta.1`, 2 stycznia 2027. Kierunek i cały plan mają zgodę Enco. Opublikowana 2 stycznia 2027. Ciąg dalszy: [RAPORT-2.4.0.md](RAPORT-2.4.0.md). Prototyp został w `prototypes/spacer/`.

![Korytarz na ekranie iPhone’a](img/2.3.0/korytarz.webp)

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

## Decyzje (zatwierdzone)

1. **Domyślny widok.** Polecam: spacer włączony, lista czynności pod jednym przyciskiem.
2. **Nocne chodzenie po zamku** (Lumos, omijanie Filcha, utrata punktów domu). To nowe zasady i nowa treść, więc w 2.3.0 ich nie ma. Polecam wrócić do tego po 2.5.0.
3. **Drobne teksty otoczenia** (obrazy, regały, fontanna). Bez nagród i bez wpływu na grę. Dam Ci wszystkie do przeczytania przed wydaniem.

## Co jest gotowe

- Pięć miejsc na jednym planie. Pokój wspólny ma barwy i herb domu postaci.
- Wszystkie 22 osoby, które mogą dać quest, mają własny wygląd. Znak „!” oznacza sprawę, a „✦” scenę głównej historii.
- Siedem drzwi i ścieżek do pozostałych miejsc. Zamknięte podają ten sam powód co mapa.
- Cztery pory dnia, śnieg od grudnia do lutego, Lumos.
- Przycisk „Lista” z kompletem czynności sali. Spacer wyłącza się tam albo w ustawieniach.
- [Wszystkie nowe teksty do przeczytania](TEKSTY-2.3.0.md).

## Budowa

- `src/walk.ts`: plan, kolizje, droga i to, co gdzie czeka. Bez Reacta.
- `src/walkScene.ts`, `walkDraw.ts`, `walkPeople.ts`: ruch, światło, miejsca i postacie. Bez nowych plików graficznych.
- `src/WalkScreen.tsx`: ekran i panel z czynnościami.
- Zapis gry się nie zmienił. Pozycja na planie do niego nie trafia.

## Czego nie sprawdzono

- Gry na fizycznym iPhonie: płynności, wygody drążka i zużycia baterii.
- WebKit uruchamia się dopiero w CI przy Pull Requeście.

## Testy

2049 z 2049 testów i 13 z 13 scenariuszy w Chromium. Nowy scenariusz `tests/smoke-walk.mjs` przechodzi spacer bez sieci, a starsze sprawdzają widok z listą.
