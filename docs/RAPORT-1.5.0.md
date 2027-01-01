# Raport 1.5.0: siódmy rok i finał

Wersja `1.5.0-beta.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Enco poprosił o finał, który jest wypadkową wszystkich wyborów. Teksty napisał Claude.

## Jak liczą się wybory

Gra zbiera decyzje z siedmiu lat w trzy wartości. Gracz widzi je przez cały siódmy rok w panelu „Dziedzictwo siedmiu lat”.

- **Sojusznicy (12):** kto stanie obok w ostatniej walce. Zależy od relacji i zakończeń rozdziałów. Trzynaście questów siódmego roku pozwala kogoś pozyskać, odzyskać mimo dawnej krzywdy albo odtrącić.
- **Potęga (0–100):** poziom, liczba i opanowanie zaklęć, turnieje i egzaminy.
- **Cień (14 czynów):** wszystko, co Voldemort uważa za obietnicę.

## Dziewięć zakończeń (uwaga, zdradza fabułę)

| Zakończenie | Czego wymaga |
| --- | --- |
| Najpotężniejsza magia wszech czasów | potęga 80 |
| Świt sześciuset: wygrywa cały Hogwart | co najmniej 6 sojuszników |
| Trzecie miejsce od końca: łaska dla Toma | list z Księgi, 4 sojuszników, mało cienia |
| Podwójna gra: przyłączyć się i zdradzić go w ostatniej chwili | Dumbledore wie o planie albo 7 sojuszników |
| Moje za jego: oddać własną magię | dla każdego |
| Zwykłe śniadanie: pokonać go i niczego nie zabrać | dla każdego, kto wygra |
| Drugie krzesło: służyć Voldemortowi | dla każdego |
| Imię, którego nikt nie mówi: zająć jego miejsce | cień 4 albo wygrany atak w plecy (cień 4 lub potęga 80) |
| Długa noc: ocalić ludzi i oddać zamek | dla każdego |

**Kronika siedmiu lat** zamyka grę. Ma zdanie dla każdej decyzji, która naprawdę zapadła, losy dwunastu postaci i tytuł. Po ciemnym finale te same decyzje czyta się inaczej, a krzywda, której nie naprawiono, zostaje otwarta nawet po zwycięstwie.

## Co jeszcze doszło

- **Rok nauki:** szóste wakacje, 30 lekcji, owutemy, 8 wydarzeń i 4 zamówienia na eliksiry.
- **8 zaklęć:** Tergeo, Ventus, Everte Statum, Lumos Solem, Deletrius, oklumencja, Baubillious i zaklęcie Fideliusa.
- **Rozdział XIII: Kto gasi świece** (trzy drogi) i **Rozdział XIV: Noc siedmiu lat**.
- **Walka z Voldemortem** w trzech obliczach. Im więcej sojuszników, tym częściej ktoś wkracza.
- **Turniej:** Tonks, Bill Weasley, Moody i własne odbicie w finale.
- **4 wyprawy:** Drzewo Twojej różdżki (październik), Pokój numer dwadzieścia siedem (styczeń), Ostatni kurs „Marysi” (marzec), Tratwa siódmorocznych (maj).

## Co pokazały symulacje

| Styl | Questy z 13 | Wyprawy z 4 | Wolne pory z 280 | Potęga | Sojusznicy | Cień |
| --- | --- | --- | --- | --- | --- | --- |
| Fabuła | 13 | 4 | 135 | 69–75 | 11 | 4 |
| Uczeń | 13 | 4 | 79 | 97–98 | 11–12 | 0–2 |
| Ambitny | 13 | 4 | 82 | 97 | 12 | 1 |
| Eksplorator | 13 | 4 | 79 | 98 | 11 | 2 |

- **Sojusznicy decydują o walce słabszych postaci.** Najsłabsza przegrywa z Voldemortem zawsze sama i z trzema osobami, z sześcioma wygrywa 11 z 12 walk, a z dwunastoma wszystkie. Silna postać potrafi wygrać sama.
- **Kto gra dużo, zbiera prawie wszystkich sojuszników.** Wtedy otwarte są niemal wszystkie jasne zakończenia i liczy się ostatnia decyzja.
- **Turniej jest trudniejszy tylko dla postaci, które mało się uczyły.** Pozostałe nadal wygrywają wszystkie walki.
- Pełne tabele: [year7.md](baseline/1.5.0-beta.1/year7.md).

**Sześć pierwszych lat się nie zmieniło.** Cztery sześcioletnie rozgrywki, po jednej na dom i styl, dały stan postaci identyczny z 1.4.0-beta.1.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 1264, wszystkie zaliczone, w tym siedmioletnie rozgrywki przez wszystkie domy i dojście do każdego z dziewięciu zakończeń |
| `npm run check:quests` | 159 wątków, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| `npm audit` | 0 podatności w zależnościach gry |
| Test w Chromium 393×852, offline | poprawnie: wszystkie siedem lat, z walką z Voldemortem przerwaną zamknięciem gry i kroniką |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 98–105 |
