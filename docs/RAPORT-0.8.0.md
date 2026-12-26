# Raport 0.8.0: handel, alchemia i wyposażenie

Zakres wybrany z propozycji w [HANDOFF-CHATGPT.md](HANDOFF-CHATGPT.md) po zgodzie Enco na dalszy rozwój gry. Wersja **nie jest wydana**: scalenie do `main` czeka na osobną zgodę.

## Co się zmieniło dla gracza

- **Kociołek w Sali Eliksirów.** Siedem receptur otwiera się z lekcjami, wiedzą i miesiącem. Kociołek daje trzy znaki, a gracz odpowiada trzema ruchami. Zasady są w notatkach, a każda receptura ma jeden wyjątek.
- **Dziewięć składników.** Siedem można zebrać w Szklarniach, na Dziedzińcu i w Sali Eliksirów, a wszystkie kupić w kramie.
- **Dwanaście zamówień.** Ron, Neville, Fred, Cedrik, Hermiona, Draco, Luna, Harry, Cho, Ginny i Dumbledore proszą o eliksiry. Każdy można sprzedać albo oddać, a obie decyzje kończą się inną sceną.
- **Sześć rzeczy do noszenia** w trzech miejscach: szata, dłonie, drobiazg.
- **Eliksiry w walce i w questach.** Osiem questów ma nową drogę z eliksirem.
- **Plecak** jest nową zakładką w Postaci. Zakup napoju przeniesiono do kramu w Wielkiej Sali.

Fabuła główna, tajemnica Głosu, pukającego i nadawcy listów pozostają bez zmian.

## Nowe wybory w questach

| Quest | Wybór | Eliksir |
| --- | --- | --- |
| Nie każdą ranę widać | Podaj Neville’owi Eliksir Spokoju | Spokoju |
| Wiedza dla wybranych | Postaw na stoliku Eliksir Bystrości | Bystrości |
| Ostatnie nasiono | Zanieś chłopcu Eliksir Wiggenowy | Wiggenowy |
| Pojedynek bez zwycięzcy | Wypij Eliksir Wzmacniający i stój | Wzmacniający |
| Trudna diagnoza | Podsuń mu pod stołem maść na czyraki | na czyraki |
| Władza nad strachem | Wlej Eliksir Spokoju do kipiącego kociołka | Spokoju |
| Portret, który zapomniał | Skrop ramę Eliksirem Słodkiego Snu | Słodkiego Snu |
| Nieproszony gość | Daj mu polizać napój regeneracyjny | regeneracyjny |

Wszystkie dopisano na końcu listy, więc zapisy z questem w toku wskazują te same wybory co dawniej.

## Ekonomia

Symulacja roku ([baseline/0.8.0/year.md](baseline/0.8.0/year.md)) obejmuje cztery domy. Bot alchemik realizuje wszystkie zamówienia za pieniądze i kupuje wszystko, na co go stać.

| Styl | Sykle na koniec bez alchemii | Z alchemią | Z jednym błędem w każdym wywarze | Pory na alchemię |
| --- | --- | --- | --- | --- |
| Fabuła | 72–88 | 55–71 | 38–52 | 18 (25 z błędami) |
| Uczeń | 52–62 | 35–45 | 22–32 | 18 (25 z błędami) |
| Eksplorator | 52–62 | 35–45 | 22–32 | 18 (25 z błędami) |

- Zamówienia wypłacają się raz, a eliksirów nie skupuje sklep, więc nie da się zarabiać w kółko.
- **Kto wykona wszystkie 12 zamówień za pieniądze, kupi w ciągu roku wszystkie sześć rzeczy.** Pierwsza symulacja zostawiała 86–129 sykli, dlatego ceny rzeczy podniesiono o około 45%. Wybór dotyczy głównie kolejności zakupów i tego, komu oddać eliksir za darmo.
- **Alchemia kosztuje czas.** Najbardziej odczuwa to Eksplorator: 8–14 poznanych czarów zamiast 16–18. Uczeń nadal poznaje 22, ale kończy 22–28 questów zamiast 30–33. Fabuła kończy 45 questów i poznaje 4–5 czarów zamiast 5–6.
- Wszystkie style kończą rozdział II siódmego dnia, a wyniki bez alchemii są takie same jak w 0.7.0.

## Zapisy

Doszło jedno opcjonalne pole `craft`. Trzy postacie wygenerowane kodem 0.7.0 (quest w toku ze śledzeniem i relacjami, walka w trakcie, koniec roku) wczytują się bez zmian. Kontrakt questów zgadza się z 0.6.0 i 0.7.0, a dla 0.8.0 zamrożono nowy.

## Wyniki sprawdzeń

| Komenda | Wynik |
|---|---|
| `npm test` | 566 z 566 testów |
| `npm run check:quests` | 56 questów, zgodne z kontraktami |
| `npm run audit:quests` | 0 problemów |
| `npm run build` | poprawnie |
| `npm run test:smoke`, Chromium 393×852 | poprawnie, offline |
| `npm run test:smoke`, WebKit | uruchamia go GitHub Actions, wynik jest przy PR |
| `npm run sim` | bez różnic względem 0.7.0 |

Test przeglądarkowy obejmuje zbiór, warzenie przerwane ponownym otwarciem gry, zamówienie, zakup i założenie rzeczy oraz eliksir użyty w queście.

## Czego nie sprawdzono

- **Wersji 0.8.0 nie testowano na fizycznym iPhonie.** Lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 31–37.
- Nowe teksty czytał dotąd tylko Claude.
- To, czy warzenie bawi po dziesiątym razie, może ocenić tylko gracz.
