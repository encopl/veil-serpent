# Raport 1.1.0, etapy A–D: trzeci rok szkolny

Wersja `1.1.0-alpha.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Zakres wybrał Claude na podstawie polecenia „Przygotuj i wdroż kolejny etap rozgrywki”: powtórzone etapy A–D z drugiego roku. Główna fabuła trzeciego roku czeka na decyzję Enca.

## Co doszło

- **Trzeci rok do zagrania.** Zaczyna się po rozdziale IV i końcu czerwca. Gra przed wyjazdem odkłada kopię postaci, a w szkole widać świadectwa z obu lat.
- **Drugie wakacje.** Nowe sceny domowe dla każdego pochodzenia i 12 nowych listów. Kufer pamięta, co trafiło do niego rok wcześniej. Ostatni wieczór ma cztery wersje, po jednej na każde zakończenie „Obchodu”.
- **30 lekcji** z nowymi pytaniami i egzaminami. Czwarte podejście na lekcji korzysta teraz z czarów drugiego roku.
- **Osiem zaklęć:** Sonorus, Avis, Incarcerous, Duro, Muffliato, Cave Inimicum, Vulnera Sanentur, Protego Totalum. Pięć działa w pojedynkach.
- **Dziesięć wydarzeń.** Większość to zwykłe szkolne kłopoty, a cztery łączy pierwszoroczna Tilly Marsh, która pamięta wrzesień.
- **Turniej** z nową drabinką: Cho, Fred, Hermiona i Harry w finale.
- **Sześć zamówień na eliksiry** i pięć nowych kamieni milowych.

Kim jest Głos i kto pisze do Dracona, pozostaje niewyjaśnione.

## Czego jeszcze brakuje

**Trzeci rok nie ma rozdziałów, questów ani wypraw.** W symulacji zostaje około 100 wolnych pór z 280, a graczowi idącemu samą fabułą około 165. W drugim roku było to 30–70. To jest miejsce na rozdziały V i VI, questy i wyprawy.

| Styl | Lekcje | Teoria | Praktyka | Nowe zaklęcia z 8 | Turniej | Wolne pory |
| --- | --- | --- | --- | --- | --- | --- |
| Fabuła | 30 | 81–82 | 71–73 | 0–2 | wygrany | 167 |
| Uczeń | 30 | 82–83 | 74–77 | 8 | wygrany | 99 |
| Ambitny | 30 | 82–83 | 73–74 | 8 | wygrany | 100 |
| Eksplorator | 30 | 82–83 | 71–73 | 8 | wygrany | 99 |

Pełne tabele: [year3.md](baseline/1.1.0-alpha.1/year3.md), [duels3.md](baseline/1.1.0-alpha.1/duels3.md). Rozsądny gracz wygrywa prawie każdy pojedynek. Trudniej ma tylko postać z Ravenclawu, która nie uczyła się zaklęć: 81% z Cho i 56% ze Strażnikiem. Powtarzanie samego Stupefy nie wygrywa z nikim.

**Dwa pierwsze lata się nie zmieniły.** Osiem dwuletnich rozgrywek (cztery domy, dwa style) dało stan postaci identyczny z 1.0.0-beta.1.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 790 z 790, w tym cztery pełne trzyletnie rozgrywki |
| `npm run check:quests` | 84 wątki, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| Test w Chromium 393×852, offline | poprawnie: dotychczasowa ścieżka, drugi rok i wejście w trzeci rok |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 58–63 |

W przeglądarce sprawdzone są drugie wakacje, pierwsze wydarzenie, zakładki szkoły, świadectwa i księga zaklęć. Dalszą część roku sprawdzają testy silnika.

## Do decyzji: o czym jest trzeci rok

1. **Skąd wziął się Głos (rekomendacja).** Rozdziały V–VI wyjaśniają, co naprawdę jest za drzwiami i dlaczego Głos mówi cudzymi głosami. Imię zostaje na rok czwarty.
2. **Pełne ujawnienie.** Rozdział VI mówi, kim jest Głos, i zamyka główną historię.
3. **Listy Dracona.** Nadawca listów jest osią roku, a Głos zostaje w tle.
