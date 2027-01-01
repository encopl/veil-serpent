# Raport 1.4.0: szósty rok szkolny

Wersja `1.4.0-beta.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Enco wybrał temat: uczeń, którego nikt nie przyjął. Teksty napisał Claude.

## Co doszło

- **Rok nauki:** piąte wakacje, 30 lekcji, egzaminy, 10 wydarzeń i 6 zamówień na eliksiry.
- **8 zaklęć:** Aparecium, Erecto, Meteolojinx Recanto, Rennervate, Immobulus, Arresto Momentum, Protego Horribilis i Defodio.
- **Turniej:** Hagrid, Sprout, Snape i Dumbledore w finale.
- **Rozdział XI: O jedno krzesło za dużo** (wrzesień–styczeń). W zamku jest o jeden brudny talerz za dużo. Trzy zakończenia.
- **Rozdział XII: Pióro i Księga** (luty–czerwiec). Zaczyna się inaczej, jeśli gracz wykorzystał cudzy sekret. Cztery zakończenia, jedno dostępne tylko po wcześniejszych decyzjach.
- **12 questów:** 4 krótkie, 6 średnich i 2 długie.
- **4 wyprawy:** Mapa z białą plamą (październik), Listy znikąd (styczeń), Teatr na jedną osobę (marzec), Noc zimnych ogrodników (maj).
- **Komentarze znajomych** do nowych zakończeń.

## Co się wyjaśnia (uwaga, zdradza fabułę)

Chłopak bez magii od pięciu lat je z uczniami, a każdy dom myśli, że jest z innego. Magiczne Pióro chciało go przyjąć, ale Księga się zatrzasnęła. Pełny kanon: [PROJECT.md](PROJECT.md), sekcja 24.

## Ile zajmuje rok

| Styl | Questy z 12 | Wyprawy z 4 | Wolne pory z 280 |
| --- | --- | --- | --- |
| Fabuła | 12 | 4 | 135 |
| Uczeń | 12 | 4 | 65 |
| Ambitny | 12 | 4 | 64 |
| Eksplorator | 12 | 4 | 65 |

Oba rozdziały kończą się w każdej symulacji, a żaden quest nie zostaje w połowie. Postać kończy rok na poziomie 24. Pełne tabele: [year6.md](baseline/1.4.0-beta.1/year6.md).

**Turniej jest za łatwy.** Rozsądnie grający bot wygrał w symulacji wszystkie walki, zwykle w 4–9 tur. Samo powtarzanie Stupefy przegrywa zawsze.

**Pięć pierwszych lat się nie zmieniło.** Cztery pięcioletnie rozgrywki, po jednej na dom i styl, dały stan postaci identyczny z 1.3.0-beta.1.

## Błąd znaleziony i poprawiony

Quest o łyżwach używał imienia ciotki Malfoyów także wtedy, gdy gracz go nie poznał, i prowadził na wysepkę, która w jednym zakończeniu znika. Teksty poprawiono, a po tym zakończeniu quest się nie pojawia. Wtedy w szóstym roku jest 11 questów.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 1148, wszystkie zaliczone, w tym sześcioletnie rozgrywki przez wszystkie domy |
| `npm run check:quests` | 144 wątki, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| `npm audit` | 0 podatności |
| Test w Chromium 393×852, offline | poprawnie: wszystkie sześć lat, w szóstym do pierwszego wyboru w rozdziale XI |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 90–97 |
