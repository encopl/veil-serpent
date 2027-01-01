# Raport 1.1.0, etapy E–G: fabuła trzeciego roku

Wersja `1.1.0-beta.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Temat wybrał Enco: „Skąd wziął się Głos”. Teksty napisał Claude.

## Co doszło

- **Rozdział V: Izba Pożegnań** (wrzesień–styczeń). Cały zamek słyszy to samo urwane zdanie. Rozdział zaczyna się inaczej po zakończeniach „Nowa pieczęć” i „Otwarte drzwi”. Do prawdy prowadzą dwie drogi: przez Prawie Bezgłowego Nicka albo przez skrzynię listów. Trzy zakończenia.
- **Rozdział VI: Pierwszy głos** (luty–maj). Gracz wchodzi do środka i dowiaduje się, skąd wziął się Głos i dlaczego mówi cudzymi głosami. Cztery zakończenia, jedno dostępne tylko dla tych, którzy wcześniej zawarli z Głosem układ.
- **16 questów:** 5 krótkich, 8 średnich i 3 długie, od września do czerwca. Dziewięć zmienia tekst w zależności od wcześniejszych lat, a jeden wymaga rozdziału V.
- **4 wyprawy:** Stacja bez pociągu (październik), Dom babci Longbottom (styczeń), Ostatni prom przed sztormem (marzec), Gwiazda bez nazwy (maj).
- **Każde z ośmiu zaklęć trzeciego roku** przydaje się w fabule.
- **Komentarze postaci** do nowych zakończeń.

## Co się wyjaśnia, a co nie (uwaga, zdradza fabułę)

**Wyjaśnia się:** za drzwiami była Izba Pożegnań, w której każdy mógł usłyszeć jedno zdanie głosem osoby, za którą tęskni. Ktoś przychodził codziennie i prosił o więcej. Izba zaczęła zbierać cudze głosy, a ta osoba oddała jej własny.

**Nie wyjaśnia się:** jak miała na imię ta osoba (rok czwarty) i kto pisał do Dracona bez podpisu.

## Zmiana w poprzedniej wersji

Pierwszoroczna z wydarzeń trzeciego roku nazywa się teraz **Nell Marsh**. Wcześniej miała na imię Tilly, tak samo jak dziewczynka z questa drugiego roku. Tilly wraca o rok starsza i prowadzi Klub Zgubionych.

## Ile zajmuje rok

| Styl | Questy z 16 | Wyprawy z 4 | Wolne pory z 280 | Wolne pory w 1.1.0-alpha.1 |
| --- | --- | --- | --- | --- |
| Fabuła | 16 | 4 | 89 | 167 |
| Uczeń | 16 | 3–4 | 65 | 99 |
| Ambitny | 16 | 3–4 | 64 | 100 |
| Eksplorator | 16 | 4 | 69 | 99 |

Oba rozdziały kończą się w każdej symulacji, a żaden quest nie zostaje w połowie. Gracz, który nie zarabia na eliksirach, może nie mieć sykli na jedną z płatnych wypraw. Pełne tabele: [year3.md](baseline/1.1.0-beta.1/year3.md).

**Dwa pierwsze lata się nie zmieniły.** Osiem dwuletnich rozgrywek (cztery domy, dwa style) dało stan postaci identyczny z 1.1.0-alpha.1.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 842 z 842, w tym trzyletnie rozgrywki przez wszystkie domy |
| `npm run check:quests` | 102 wątki, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| Test w Chromium 393×852, offline | poprawnie: pierwszy, drugi i trzeci rok do wejścia w rozdział V |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 64–69 |

Dalszy ciąg rozdziałów, questy i wyprawy sprawdzają testy silnika, które przechodzą każdą scenę i każdą opcję. W przeglądarce sprawdzone są pierwsze sceny rozdziałów V i VI.
