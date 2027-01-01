# Raport 1.6.0: walka taktyczna i nowe turnieje

Wersja `1.6.0-beta.1`, 27 grudnia 2026. Istnieje **tylko lokalnie**. Enco zatwierdził cały [projekt](PLAN-1.6.0.md) przed rozpoczęciem prac. Punkt odniesienia: [audyt 1.5.0](AUDYT-1.5.0.md).

## Co się zmieniło

- **Własny styl każdego rywala.** Osiem stylów, 26 znaków rozpoznawczych widocznych na ekranie walki. Percy i Dumbledore mają stałą kolejność ruchów do odczytania, a Odbicie gra Twoim stylem.
- **Adaptacja z zapowiedzią.** Rywal zauważa sześć nawyków. Najpierw mówi, co widzi, a dopiero potem przez trzy tury gra inaczej. Nigdy nie kasuje ruchu.
- **Oddech i odsłonięcie.** Zmęczony rywal odpoczywa jedną turę. Zatrzymany w całości impuls także go odsłania. Proste zaklęcia działają wtedy o 40% mocniej, zaawansowane o 15%.
- **Koncentracja.** Zaklęcia bojowe za 9–10 EM potrzebują jednego punktu, od 11 EM dwóch. Bez nich działają w 75%. Opanowanie 75 albo dwa talenty pasującej ścieżki obniżają wymaganie.
- **Zmęczenie gracza.** Trzecie zaawansowane zaklęcie w pięciu ruchach kosztuje 2 EM więcej.
- **Nowe synergie:** Expelliarmus i Accio, spowolnienie i Diffindo, podpalenie i Ventus, przemoczenie i Ventus oraz Finite Incantatem na plan rywala.
- **Analiza po pojedynku:** co zadziałało, co kosztowało najwięcej, przyczyna przegranej i jedna wskazówka.
- **Charakter roku** jest opisany przy turnieju. Drabinki i nagrody są te same.
- **27 wpisów** nie zakłada już płci gracza.

| Rywal | Zapowiedziany plan | Analiza |
| --- | --- | --- |
| ![Rywal](img/1.6.0/rywal.webp) | ![Plan](img/1.6.0/plan.webp) | ![Analiza](img/1.6.0/analiza.webp) |

Pozostałe zrzuty: [turniej](img/1.6.0/turniej.webp), [koncentracja](img/1.6.0/koncentracja.webp), [oddech](img/1.6.0/oddech.webp).

## Balans

- Punkt cechy powyżej 8 wzmacnia czary o 40%.
- Zdrowie rywali do szóstego stopnia rośnie jak dawniej, a potem o 5% zamiast 15%. Projekt zakładał stałe 7%, ale próba pokazała, że pierwsze lata robiły się wtedy za łatwe.
- Siłę i zdrowie rywali wyrównano w obrębie lat. Prawie wszyscy mają mniej zdrowia niż w 1.5.0, w latach V–VII zwykle wyraźnie mniej.

Średnia wygranych na walkę, przed i po:

| Postać i sposób walki | I | II | III | IV | V | VI | VII |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Nauka, przeciętny | 85 → 88 | 71 → 81 | 75 → 79 | 73 → 79 | 65 → 67 | 52 → 62 | 56 → 50 |
| Pojedynki, przeciętny | 90 → 90 | 60 → 65 | 62 → 69 | 65 → 71 | 75 → 62 | 56 → 40 | 38 → 48 |
| Towarzystwo, przeciętny | 0 → 0 | 31 → 60 | 4 → 21 | 4 → 21 | 0 → 0 | 4 → 12 | 0 → 0 |
| Cechy po równo, ekspert | 100 → 100 | 84 → 100 | 78 → 100 | 44 → 88 | 53 → 84 | 53 → 84 | 12 → 69 |
| Pojedynki, dwa czary na zmianę | 100 → 98 | 75 → 77 | 38 → 27 | 48 → 33 | 34 → 12 | 39 → 12 | 0 → 0 |

Najważniejsza poprawa: **postać z cechami rozłożonymi po równo nie jest już skazana na porażkę**, a Hagrid nie jest trudniejszy od Dumbledore'a. Wszystkie liczby: [tabela przed i po](baseline/1.6.0-beta.1/duels.md).

## Cele, których nie osiągnięto

| Cel z projektu | Wynik |
| --- | --- |
| Walka eksperta trwa 8–16 tur | Średnio 8–11 tur, ale postać z jedną wysoką cechą nadal kończy w 7–8 |
| Jeden czar rzadko wygrywa w roku I i II | Postać z Mocą nadal wygrywa nim 96% i 75%. Od roku III spada do 17–21%, od V prawie do zera |
| Postać towarzyska: co najmniej 25% na walkę | Udało się tylko w roku II. Zna mało zaklęć i zwykła gra nadal jej nie wystarcza |
| Rundy różnią się najwyżej o 20 punktów | Nadal zdarzają się większe różnice, najwięcej w roku II |
| Przeciętna gra w latach III i IV: do 75% i 70% | 79% w obu latach, trochę za łatwo |

Bot, który liczy skutek każdego ruchu, nadal wygrywa wszystko dobrze rozwiniętą postacią. Dalsze utrudnianie uderzyłoby głównie w zwykłego gracza, więc proponuję najpierw Twoją próbę w podglądzie.

## Różnice względem projektu

- **Strażnik i Voldemort toczą walki całkowicie na dawnych zasadach.** Pierwsza wersja ułatwiała finał postaci zrównoważonej o 25 punktów, a projekt dopuszczał 10. Teraz wynik 16 porównań jest identyczny z 1.5.0. Koncentracja przy zaklęciach nie jest więc w tych walkach wymagana.
- **Trzech rywali roku I ma więcej zdrowia niż dawniej:** Perrin, Linnea i Draco o około 8–11 punktów. Projekt zakładał, że zdrowie nie wzrośnie, ale przy starych wartościach przeciętna gra wygrywała w roku I każdą walkę. Dumbledore ma praktycznie tyle samo (260 zamiast 257).
- Doszedł ósmy zamiar: „Łapie oddech”.
- Istoty bez rozumu, Cień, Echo i Odbicie nie męczą się.

## Testy

| Sprawdzenie | Wynik |
| --- | --- |
| Pełny zestaw testów | 34 pliki, 1316 z 1316 |
| Walki rozpoczęte w 1.5.0 | 33 zapisane walki kończą się co do punktu tak samo |
| 32 rozgrywki przez siedem lat | wszystkie ukończone, każdy styl z tym samym zakończeniem co wcześniej |
| Questy | 159 poprawnych |
| Osiem scenariuszy ekranu w Chromium, offline | wszystkie przeszły, w tym nowy scenariusz turnieju |
| WebKit | **nie uruchomiono** |
| Fizyczny iPhone | **nie sprawdzono** |

Zmieniłem trzy dawne testy zgodnie z nowymi zasadami: rywale od roku IV są sprawdzani postacią z większą liczbą poziomów, Baubillious z zebraną koncentracją, a bot w roku IV musi odbyć dwa wyjazdy zamiast trzech, bo po przegranym turnieju może mu zabraknąć sykli.

## Wpływ na zapisy

- Zapisy z wszystkich wcześniejszych wersji działają. Nowe pola są opcjonalne i sprawdzane przy wczytaniu.
- Trwająca walka kończy się na zasadach, na których się zaczęła.
- Wygrane turnieje, nagrody i dziedzictwo zostają.
- Ostatnia analiza zajmuje mniej niż 2 KB i znika po zamknięciu.

## Decyzje dla Enco

1. Czy trudność turniejów odpowiada po próbie w podglądzie, czy skorygować konkretne lata.
2. Czy zacząć 1.7.0 „Żywa szkoła”. Zacznę od projektu do zatwierdzenia, tak jak tutaj.

**Rekomendacja:** zagraj po jednej walce z lat II, IV i VI. Jeżeli czytanie zapowiedzi daje przyjemność, przejdźmy do projektu 1.7.0.
