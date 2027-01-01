# Raport 1.9.0: Siedem różnych żyć

Wersja `1.9.0-beta.1`, 28 grudnia 2026. Kod gry: commit `e47ad57` na gałęzi `feature/1.9.0-a-balance`, po nim są tylko dokumenty. Wersja istnieje **tylko lokalnie**, na GitHub nic nie wysłano. Punkt odniesienia: `1.8.0-beta.1`. Zakres: [PLAN-1.9.0.md](PLAN-1.9.0.md), zatwierdzony w całości przez Enco.

## Co się zmieniło

- **Główna droga od roku III.** Wybierasz jedną z sześciu i możesz ją zmienić raz w roku. Daje własne umiejętności (48 do wyboru parami), 24 sceny, quest w roku V i 48 dodatkowych odpowiedzi w istniejących questach. Wraca podczas ostatniej kolacji i w kronice.
- **Cztery historie domów od roku II.** 48 wydarzeń i 8 questów: Księga wyzwań w Gryffindorze, Lista przysług w Slytherinie, kołatka w Ravenclawie, skrzynka na cudze sprawy w Hufflepuffie.
- **Odznaka prefekta w roku V.** Można ją przyjąć albo odesłać. Prefekt ma cztery dyżury i nie może już udawać, że czegoś nie widział.
- **„Kim się stajesz”.** Jeden z sześciu opisów postaci wraz z trzema decyzjami, z których wynika. W 36 miejscach fabuły ktoś na niego reaguje. Niczego nie blokuje i nic nie daje.
- **24 tytuły** bez premii. Nieodkryte widać tylko jako liczbę.
- **Półka ukończonych historii.** Można przeczytać kronikę, porównać dwie postacie rok po roku i włączyć dopisek „Tak zdecydowała inna Twoja postać”. Nowa postać niczego nie dziedziczy.
- **Kopie z końca roku** są teraz zwinięte pod swoją postacią w menu. Żadna nie zniknęła.

| Półka | Profil | Porównanie |
|---|---|---|
| ![Ukończone historie](img/1.9.0/polka.webp) | ![Kim się stajesz](img/1.9.0/profil.webp) | ![Dwie postacie rok po roku](img/1.9.0/porownanie.webp) |

| Odznaka prefekta | Historia domu |
|---|---|
| ![Odznaka w owsiance](img/1.9.0/prefekt.webp) | ![Kto uczył kołatkę](img/1.9.0/dom.webp) |

## Zmiany balansu

- **Cechy w walce.** Audyt wykazał, że Kontrola biła wszystkie inne. Teraz najwyższa cecha w dużej części zastępuje słabsze, więc każda jest dobrym wyborem.
- **Turniej.** Po przegranej znasz słabości rywala, a on przy każdej kolejnej próbie jest trochę słabszy, najwyżej trzy razy.
- **Talenty.** Najwyższy talent drzewa jest tylko na głównej drodze. Starsze postacie zachowują wszystko, co kupiły.
- Progi nauki, egzaminy i ceny są takie same. Nic nowego nie uczy zaklęć.

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | pełny przebieg 1930 z 1934. Cztery błędy poprawiono i te testy przechodzą, całości drugi raz nie uruchamiano |
| Poprawność 181 questów i zgodność z wydanymi wersjami | przeszło |
| TypeScript i build produkcyjny | przeszło |
| Dziewięć scenariuszy w Chromium, także bez internetu, z importem i eksportem | przeszło; sześć zmieniono, bo kopie z końca roku są teraz zwinięte |
| 1449 zapisów z symulacji i podglądów, głównie z wersji 1.6–1.8 | wczytują się i grają dalej, żaden talent nie zniknął |
| Zapisy z wersji 0.2.0–0.6.0 oraz z końca każdego roku nauki | wczytują się w scenariuszach w Chromium |
| Nowe ekrany na 430 pikseli szerokości oraz z tekstem większym o połowę | nic nie wychodzi poza ekran |
| WebKit (silnik Safari) | **nie uruchomiono**, w tym środowisku nie da się go pobrać |
| Fizyczny iPhone | **nie sprawdzono** |

Cztery błędy z pełnego przebiegu: dziennik nie znał kategorii 14 nowych questów (dwa testy), a test bezpłciowej narracji zatrzymał się na zdaniach mówionych do innych postaci (dwa testy). Jedno niejednoznaczne zdanie zmieniono.

## Symulacje

[Pełne tabele](baseline/1.9.0-beta.1/personas.md): 32 postacie przez siedem lat oraz osobne przebiegi do każdego finału.

| Cel z planu | Wynik |
|---|---|
| Wspólne sceny przy innym domu i innej drodze: najwyżej 82% | średnio 79%, było 89%, osiągnięty; pojedyncze pary od 71% do 92% |
| Co najmniej 40 własnych chwil w przejściu | średnio 114, najmniej 47, osiągnięty |
| Dziewięć finałów w każdym domu | osiągnięty: wszystkie padły w symulacji w każdym z czterech domów |
| Dziewięć finałów na każdej drodze | **sprawdzone pośrednio**: test pilnuje, że żaden finał nie zależy od domu, drogi ani profilu, ale nie rozegrano wszystkich 54 połączeń |
| Bezbłędny gracz wygrywa co najmniej 80% walk każdą cechą | 92–100% w latach II–VII, osiągnięty |
| Przeciętny gracz w roku VII: co najmniej 25% każdą drogą | **nieosiągnięty za pierwszym razem**: 0–8%, tylko Uczony około 70%. Za drugim razem 47–94% |
| Drogi różnią się najwyżej o 25 punktów | **nieosiągnięty**: za drugim razem od 47% (Pojedynkowicz) do 94% (Obrońca, Uzdrowiciel) |
| Pilny uczeń 71 zaklęć, towarzyski 22–26 | 71 i **28–29**, przekroczony o 2–3 |
| Co najmniej cztery różne profile | osiągnięty; dusza towarzystwa i ciemna droga zawsze inne |

## Znalezione problemy

- **Naprawione:** nowe questy nie miały kategorii w dzienniku.
- **Naprawione:** porównanie postaci wychodziło poza ekran, a dopisek o innych postaciach wymieniał nawet dwadzieścia imion. Teraz podaje dwa i liczbę pozostałych.
- **Naprawione:** dwa tytuły brzmiały fałszywie przy ciemnym zakończeniu.
- **Otwarte:** ostatni turniej jest dla przeciętnego gracza prawie nie do wygrania za pierwszym razem, a Pojedynkowicz, choć brzmi jak najlepszy wybór do walki, wypada w nim najsłabiej.

## Ograniczenia i rzeczy niedokończone

- Główna fabuła jest wspólna dla wszystkich. Gdy zmieniasz tylko dom albo tylko drogę, wspólnych scen jest 82–84%.
- „Przeciętny gracz” to model w symulacji. Jak grają ludzie, jest **nieznane**.
- Tekstów nie czytał nikt poza Claude, a to najwięcej nowego tekstu od 1.5.0.
- Questy lat II–VII nie są jeszcze zamrożone. Stanie się to przy publikacji.

## Rekomendacje

1. Zagrać w podglądzie i ocenić, czy dwie postacie z różnych domów czuje się inaczej.
2. Przed 2.0.0 wyrównać turniej roku VII, zwłaszcza dla Pojedynkowicza. To mała, osobna poprawka.
3. Następny etap w kolejności to 2.0.0, wydanie ostateczne, zaczynając od audytu i projektu. **Nie rozpoczęto go** i czeka na decyzję Enco.

## Scenariusz dla iPhone 15 Pro Max

Punkty 143–154 w [TEST-IPHONE.md](TEST-IPHONE.md). Najkrótsza droga w podglądzie:

1. Otwórz na półce „Ukończona: Hania z Hufflepuffu” i porównaj ją z Wiktorem ze Slytherinu.
2. Otwórz „Rok V: prefekt albo nie” i zdecyduj, co zrobić z odznaką.
3. Otwórz „Rok IV: pytania kołatki” i zagraj wydarzenie domu w pokoju wspólnym.
4. Na karcie dowolnej postaci sprawdź „Kim się stajesz” i oceń, czy opis pasuje.
