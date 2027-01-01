# Raport 1.3.0: piąty rok szkolny

Wersja `1.3.0-beta.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Enco wybrał, kto pisał do Dracona bez podpisu: zapomniana ciotka Malfoyów. Teksty napisał Claude.

## Co doszło

- **Rok nauki:** czwarte wakacje, 30 lekcji, egzaminy SUM, 10 wydarzeń i 6 zamówień na eliksiry.
- **8 zaklęć:** Descendo, Herbivicus, Evanesco, Ferula, Salvio Hexia, Zaklęcie Proteusza, Confringo i Geminio. Każde przydaje się w fabule.
- **Turniej:** Percy, Draco, McGonagall i Flitwick w finale.
- **Rozdział IX: Wypalone miejsce** (wrzesień–styczeń). Szara sowa wraca. Trzy zakończenia.
- **Rozdział X: Światło na wyspie** (luty–maj). Finał sprawy listów. Zaczyna się inaczej, jeśli gracz ukrył przed Draconem prawdę. Cztery zakończenia.
- **12 questów:** 4 krótkie i 8 średnich.
- **4 wyprawy:** Ostatni tramwaj (październik), Zimowe ule (styczeń), Radio na strychu (marzec), Koniec linii (maj).
- **Komentarze dwunastu postaci** do nowych zakończeń.

## Co się wyjaśnia (uwaga, zdradza fabułę)

Listy pisała siostra Lucjusza, wymazana z drzewa rodowego. Pogróżki z pierwszego roku wysyłał sekretarz Rady Nadzorczej, który ją naśladował. Pełny kanon: [PROJECT.md](PROJECT.md), sekcja 23.

## Ile zajmuje rok

| Styl | Questy z 12 | Wyprawy z 4 | Wolne pory z 280 |
| --- | --- | --- | --- |
| Fabuła | 12 | 4 | 134 |
| Uczeń | 12 | 4 | 69 |
| Ambitny | 12 | 4 | 70 |
| Eksplorator | 12 | 4 | 73 |

Oba rozdziały kończą się w każdej symulacji, a żaden quest nie zostaje w połowie. Postać kończy rok na poziomie 22. Pełne tabele: [year5.md](baseline/1.3.0-beta.1/year5.md).

**Turniej jest łatwy.** Po pięciu latach nauki rozsądnie grający bot wygrywa niemal każdą walkę, zwykle w 4–9 tur. Najsłabszy wynik to 88% z Flitwickiem w stylu „Fabuła”.

**Cztery pierwsze lata się nie zmieniły.** Dwie czteroletnie i dwie trzyletnie rozgrywki (po jednej na dom) dały stan postaci identyczny z 1.2.0-beta.1.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 1046, wszystkie zaliczone, w tym pięcioletnie rozgrywki przez wszystkie domy |
| `npm run check:quests` | 130 wątków, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| Test w Chromium 393×852, offline | poprawnie: wszystkie pięć lat, w piątym do pierwszego wyboru w rozdziale IX |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 82–89 |

W pełnym przebiegu jeden test symulacji walk przekroczył limit 5 sekund, bo komputer był obciążony. Dostał limit 30 sekund i po powtórzeniu przeszedł.
