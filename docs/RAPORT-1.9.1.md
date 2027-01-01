# Raport 1.9.1: ostatni turniej

Wersja `1.9.1-beta.1`, 28 grudnia 2026, gałąź `feature/1.9.1-tournament`. Istnieje **tylko lokalnie**. Mała poprawka zatwierdzona przez Enco po 1.9.0.

## Co było nie tak

- Przeciętny gracz nie znał słabości rywala, a bez niej ostatni turniej był nie do wygrania. Sama znajomość jednej słabości podnosiła wygrane z około 0% do około 50%.
- Pojedynkowicz uczy się czarów uderzenia i ognia. Dwóch z czterech rywali nie miało na nie słabości.

## Co się zmieniło

- **Rok VII:** słabości rywala widać przed pierwszą walką, bo ćwiczy przy całej szkole. Odporności poznajesz dopiero po porażce albo dzięki umiejętności „Lektura rywala”.
- **Rywale roku VII:** Tonks jest wrażliwa także na uderzenie, Moody na ogień, a odbicie na cięcie. Bill gorzej znosi ogień. Bill i Moody mają trochę mniej zdrowia, a Moody bije o 1 słabiej.
- **Talenty Pojedynkowicza:** „Rytm pojedynku” daje 4 obrażenia zamiast 3, a „Przełamanie” dodatkowo 2 do każdego ataku. Działa to we wszystkich latach.
- Walki zaczęte na dawnych zasadach kończą się jak dawniej.

## Wynik

Wygrane rundy turnieju roku VII, przeciętny gracz z połową punktów w głównej cesze:

| Droga | 1.9.0, pierwsze podejście | 1.9.1, pierwsze | 1.9.1, drugie |
|---|---|---|---|
| Pojedynkowicz | 0% | 72–75% | 81% |
| Obrońca | 3% | 83% | 94% |
| Uzdrowiciel | 0% | 84–94% | 89% |
| Mistrz Transmutacji | 0% | 64% | 83% |
| Uczony | 69% | 84% | 95% |
| Czarnoksiężnik | 3% | 45–88% | 94% |
| Bez talentów, punkty po równo | 0% | 2% | 0% |

Zakres oznacza wybór między dwoma wykluczającymi się talentami. Próba to 64 walki na drogę, więc różnice rzędu 10 punktów mogą być przypadkiem.

- Cel „co najmniej 25% każdą drogą” jest osiągnięty.
- Cel „drogi różnią się najwyżej o 25 punktów” **nie jest w pełni osiągnięty**: między najlepszymi wariantami jest 30 punktów.
- Bezbłędny gracz z główną drogą nadal wygrywa wszystko.
- Postać bez talentów i bez głównej cechy dalej prawie nie ma szans. Turniej można pominąć, więc zostawiam to bez zmian.

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | 1936 z 1936 |
| Poprawność questów, TypeScript, build | przeszło |
| Dziewięć scenariuszy w Chromium, także bez internetu | przeszło |
| Siedmioletnie przebiegi wszystkich stylów | nie powtarzano, zmiana dotyczy tylko walki |
| WebKit i fizyczny iPhone | **nie sprawdzono** |

## Zauważone przy okazji

W finale roku VI Dumbledore jest dla przeciętnego gracza nie do pokonania za pierwszym razem (0–6%), nawet gdy zna on jego słabości. Nie zmieniałem tego. Propozycja jest w [planie 2.0.0](PLAN-2.0.0.md).
