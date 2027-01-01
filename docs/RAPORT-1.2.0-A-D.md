# Raport 1.2.0, etapy A–D: czwarty rok szkolny

Wersja `1.2.0-alpha.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry. Zakres wybrał Claude po słowach „Ok twórz dalej”: te same etapy A–D co w drugim i trzecim roku. Główna fabuła czeka na decyzję Enca.

## Co doszło

- **Czwarty rok do zagrania.** Zaczyna się po rozdziale VI i końcu czerwca. Przed wyjazdem gra odkłada kopię postaci, a w szkole widać trzy świadectwa.
- **Trzecie wakacje.** Nowe sceny domowe dla każdego pochodzenia, 12 listów i ostatni wieczór w czterech wersjach, po jednej na każde zakończenie „Pierwszego głosu”.
- **30 lekcji** z nowymi pytaniami i egzaminami. Czwarte podejście na lekcji korzysta z czarów trzeciego roku.
- **Osiem zaklęć:** Bombarda, Oppugno, Protego Maxima, Piertotum Locomotor, Ascendio, Priori Incantatem, Anapneo, Orchideus. Pięć działa w pojedynkach. Oppugno jest najsilniejsze zaraz po Avis.
- **Dziesięć wydarzeń.** Nell Marsh pomaga teraz pierwszorocznemu Jasperowi Finchowi.
- **Turniej:** Ron, Luna, Neville i Lupin w finale.
- **Sześć zamówień na eliksiry** i cztery nowe kamienie milowe.

Nadawca listów Dracona i imię osoby z trzynastej ławki pozostają niewyjaśnione.

## Czego jeszcze brakuje

**Czwarty rok nie ma rozdziałów, questów ani wypraw.** To jest miejsce na rozdziały VII i VIII.

| Styl | Lekcje | Teoria | Praktyka | Nowe zaklęcia z 8 | Turniej | Wolne pory z 280 |
| --- | --- | --- | --- | --- | --- | --- |
| Fabuła | 30 | 81 | 72–77 | 0–2 | wygrany | 197 |
| Uczeń | 30 | 82–83 | 73–74 | 8 | wygrany | 91 |
| Ambitny | 30 | 81–82 | 71–73 | 8 | wygrany | 80 |
| Eksplorator | 30 | 82–83 | 73–74 | 8 | wygrany | 95 |

Pełne tabele: [year4.md](baseline/1.2.0-alpha.1/year4.md), [duels4.md](baseline/1.2.0-alpha.1/duels4.md).

- **Pojedynki są raczej łatwe.** Postać grająca rozsądnie wygrywa z każdym rywalem z turnieju. Powtarzanie samego Stupefy nie wygrywa z nikim.
- **Kamień milowy „Poziom 20” jest dziś poza zasięgiem** w symulacji: postacie kończą rok na poziomie 19. Doświadczenie z questów i rozdziałów powinno to zmienić. Trzeba to sprawdzić po ich dodaniu.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 899 z 899, w tym cztery pełne czteroletnie rozgrywki |
| Poprzednie lata | cztery trzyletnie rozgrywki dają stan postaci identyczny z 1.1.0-beta.1 |
| `npm run check:quests` | 102 wątki, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build` | poprawnie |
| Test w Chromium 393×852, offline | poprawnie: cztery ścieżki, w tym wejście w czwarty rok |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 70–75 |

Jeden test walk przekroczył limit czasu, gdy obok działały dwie symulacje. Uruchomiony osobno przeszedł.

## Do decyzji: kto oddał Głosowi własny głos

1. **Pierwszy stróż (rekomendacja).**
2. **Matka Osmunda Wicka.**
3. **Zapomniany uczeń.**
