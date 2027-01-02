# Projekt i raport 2.2.0: arena pojedynków

Wersja `2.2.0-beta.1`, 1 stycznia 2027. Prośba Enco: „Zaprojektuj jeszcze system pojedynków, najlepiej gdyby to było coś w stylu walk z gier Pokémon”. Wersja czeka na ocenę Enco.

![Arena na ekranie iPhone’a](img/2.2.0/arena.webp)

## Założenie

Silnik walki z 1.6.0 już jest turowy, ma rodzaje magii, słabości i stany, a turnieje są wyrównane. **Arena zmienia więc ekran i rytm, a nie zasady.** Każda walka w grze toczy się na arenie, także rozpoczęta w starszej wersji. Grafiki, nazwy i dźwięki są własne.

| Znane z Pokémonów | U nas |
|---|---|
| Dwie strony naprzeciw siebie | rywal w głębi, Twoja postać bliżej; postacie wycięte z portretów gry |
| Menu: walka, plecak, ucieczka | Zaklęcia, Manewry, Plecak, Poddaj albo Ucieczka |
| Cztery ruchy | czwórka zaklęć pod ręką, wybierana gwiazdką w księdze |
| Typy i „To bardzo skuteczne!” | osiem rodzajów magii; skuteczność odkrywasz, próbując |
| Typ znany po spotkaniu | wiedza zostaje do końca walki, a po wygranym treningu na stałe |
| PP | wspólna energia (EM) |
| Stany: paraliż, oparzenie | dotychczasowe stany, opis po dotknięciu |
| Tura opowiadana zdaniami | okno komunikatów, dotknięcie przyspiesza |
| Poziom trenera i drużyna | brak: walczy sama postać gracza |

**Czego Pokémony nie mają, a u nas zostaje:** rywal pokazuje następny ruch. Na tym opiera się taktyka i wyrównanie turniejów.

## Czwórka i tryb trudniejszy

- Domyślnie czwórka to wygoda. Pozostałe zaklęcia można rzucić z księgi bez żadnej kary.
- „Tylko cztery zaklęcia” w ustawieniach działa jak w Pokémonach: liczy się wyłącznie czwórka, wybrana przed pierwszym ruchem. Strażnik i Voldemort są wyłączeni, bo ich oblicza wymagają różnych rodzajów magii.

Turnieje w pierwszym podejściu, przeciętny gracz (bot, 40 prób na rywala, Gryffindor, `npm run sim:four -- <rok> 40`):

| Rok | Cała księga | Tylko cztery |
|---|---|---|
| I | 93–100% | 93–100% |
| III | 90–100% | 90–100% |
| V | 93–100% | 88–100% |
| VII | 95–100% | 83–95% |

Bot nie zastąpi człowieka. Pokazuje tylko, że tryb trudniejszy jest do przejścia i że różnica rośnie z latami.

## Budowa

- `src/arena.ts` zamienia turę z silnika na kroki: tekst, animacja, stan pasków. Nie ma w nim zasad.
- `battle()` dostał trzeci, opcjonalny argument, który zbiera przebieg tury. Wynik jest identyczny z nim i bez niego (test na wszystkich 35 przeciwnikach).
- `src/ArenaScreen.tsx`, `ArenaFigure.tsx`, `arenaFx.ts`: ekran, postacie i efekty na płótnie.
- `src/kit.ts`: czwórka. Nowe pola zapisu, oba opcjonalne: `kit` i `combat.tried`.
- `src/assets/cut/`: maski wycinające postacie z istniejących portretów.
- Zapis następuje przed animacją. Przerwany pojedynek wraca w tym samym miejscu, tylko ostatni, rozstrzygający ruch trzeba wtedy powtórzyć.
- „Arena” w ustawieniach wyłącza nowy ekran i przywraca widok z listą ruchów. „Bez animacji” działa także tutaj.

## Otwarte

- Sześcioro rywali nie ma portretów: Cato, Linnea, Perrin, Tonks, Bill i Moody. Stoją w kapturach w swoich barwach. Nowy portret trzeba dodać do `src/assets/people`, a jego maskę do `src/assets/cut`.
- Gry na fizycznym iPhonie nie sprawdzono.
