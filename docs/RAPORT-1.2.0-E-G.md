# Raport 1.2.0, etapy E–G: fabuła czwartego roku

Wersja `1.2.0-beta.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Enco wybrał, kto oddał Głosowi własny głos: matka Osmunda Wicka. Teksty napisał Claude.

## Co doszło

- **Rozdział VII: Dziura po imieniu** (wrzesień–styczeń). Ktoś wycina w nocy imiona ze szkolnych list. Rozdział zaczyna się inaczej, jeśli w poprzednim roku gracz zawarł układ z Głosem. Do prawdy prowadzą dwie drogi: przez kuchnię albo przez rozmowę z Osmundem. Trzy zakończenia.
- **Rozdział VIII: Zaraz wracam** (luty–maj). Finał opowieści o Głosie. Pamięta los Osmunda z drugiego roku i Izbę z trzeciego. Cztery zakończenia.
- **12 questów:** 4 krótkie, 7 średnich i 1 długi, od września do maja.
- **4 wyprawy:** O jeden bochenek za dużo (październik), Jarmark na lodzie (styczeń), Muzeum Rzeczy Zwyczajnych (marzec), Noc nad morzem (maj).
- **Każde z ośmiu zaklęć czwartego roku** przydaje się w fabule.
- **Komentarze dwunastu postaci** do nowych zakończeń.

## Co się wyjaśnia, a co nie (uwaga, zdradza fabułę)

**Wyjaśnia się:** głos oddała Hilda Wick, piekarka, kobieta z portretu w czytelni. Wiadomo też, dlaczego wydrapała imię syna i czemu Głos skarżył się, że zostawiono go w pół słowa.

**Nie wyjaśnia się:** kto pisał do Dracona bez podpisu.

## Ile zajmuje rok

| Styl | Questy z 12 | Wyprawy z 4 | Wolne pory z 280 |
| --- | --- | --- | --- |
| Fabuła | 12 | 4 | 137 |
| Uczeń | 12 | 4 | 66 |
| Ambitny | 12 | 4 | 62 |
| Eksplorator | 12 | 4 | 62 |

Oba rozdziały kończą się w każdej symulacji, a żaden quest nie zostaje w połowie. Styl „Fabuła” pomija ćwiczenia i alchemię, więc zostaje mu najwięcej wolnego czasu. W trzecim roku było to 89 pór, bo questów jest tam o cztery więcej. Postać kończy rok na poziomie 20. Pełne tabele: [year4.md](baseline/1.2.0-beta.1/year4.md).

**Trzy pierwsze lata się nie zmieniły.** Cztery trzyletnie rozgrywki (po jednej na dom) dały stan postaci identyczny z 1.2.0-alpha.1.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 943 z 943, w tym czteroletnie rozgrywki przez wszystkie domy |
| `npm run check:quests` | 116 wątków, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| Test w Chromium 393×852, offline | poprawnie: wszystkie cztery lata, w czwartym do pierwszego wyboru w rozdziale VII |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 76–81 |

Dalszy ciąg rozdziałów, questy i wyprawy sprawdzają testy silnika, które przechodzą każdą scenę i każdą opcję.
