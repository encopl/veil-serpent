# Raport 1.8.0: Życie w Hogwarcie

Wersja `1.8.0-beta.1`, 28 grudnia 2026. Kod gry: commit `360f428` na gałęzi `feature/1.8.0-a-quidditch`, po nim są tylko dokumenty. Wersja istnieje **tylko lokalnie**, na GitHub nic nie wysłano. Punkt odniesienia: `1.7.0-beta.1`. Zakres: [PLAN-1.8.0.md](PLAN-1.8.0.md), zatwierdzony w całości przez Enco.

## Co się zmieniło

- **Quidditch od roku II.** Nabór na cztery pozycje, trzy mecze w sezonie, tabela czterech domów. Mecz to od czterech do siedmiu decyzji. Trzeba czytać ustawienie rywala, bo wtedy szansa jest największa. Można też zostać kibicem. Szukającym zostaje się po próbie, od roku V, a w Gryffindorze od VII.
- **Sześć klubów, sześć różnych zagadek:** pozycja w pojedynku, kociołek, chora roślina, mat w jednym ruchu, szyfr, płochliwe zwierzę. 108 spotkań, najwyżej dwa kluby naraz. Każde spotkanie nagradza raz, a zagadkę można pominąć.
- **24 wydarzenia** w latach II–VII: Halloween, święta, pokazy i zebrania, pożegnania roczników. Każde ma co najmniej dwa warianty zależne od wcześniejszych decyzji.
- **36 wolnych wieczorów** z ośmioma osobami albo w pokoju wspólnym, raz w miesiącu. 19 z nich celowo nic nie daje i gra mówi o tym przed wyborem.
- **„Co o Tobie sądzi”** w Relacjach i przed wieczorem. Hermiona patrzy na oceny, Draco na wygrane, McGonagall na regulamin. Zdania są czytane z zapisu, bez drugiego licznika relacji.
- **Regulamin.** Osiem pokus z widocznym ryzykiem: kto pilnuje, co grozi i jak uniknąć kary. Stopnie: upomnienie, −5 punktów, szlaban, zadanie naprawcze. Nic nie jest losowe, a we wrześniu konto jest czyste.
- **Wyprawy pamiętają.** Na 12 wyprawach towarzysz wraca do dawnych decyzji i jest jeden nowy wybór z zaklęciem, dopisany na końcu.
- **Na co wydać sykle:** prezenty, miotły rezerwy, książki dla kogoś, szafa klubu. Zostawiają ślad w historii i nie dają premii w walce.

| Mecz | Zagadka klubu | Wolny wieczór |
|---|---|---|
| ![Cztery zagrania z szansą](img/1.8.0/mecz.webp) | ![Kociołek klubu eliksirów](img/1.8.0/klub.webp) | ![Lista osób i nagród](img/1.8.0/wieczor.webp) |

| Pokusa z widocznym ryzykiem | Towarzysz pamięta |
|---|---|
| ![Skrzynka bez nadawcy](img/1.8.0/pokusa.webp) | ![Harry w muzeum](img/1.8.0/wyprawa.webp) |

## Zmiany balansu

- Progi nauki, egzaminy, ceny i zasady walki są takie same. **Nic nowego nie uczy zaklęć** ani nie daje punktów rozwoju.
- Mecz daje 16 doświadczenia, spotkanie klubu 8–14, wydarzenie 14–20, wieczór zero.
- Cztery starsze questy o meczach mówią teraz o sparingach albo meczu pożegnalnym, żeby nie kłóciły się z tabelą. Ich identyfikatory, wybory i skutki się nie zmieniły.

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | 1806 z 1806 |
| Poprawność 167 questów i zgodność z wydanymi wersjami | przeszło |
| TypeScript i build produkcyjny | przeszło |
| Dziewięć scenariuszy w Chromium, także bez internetu, z importem i eksportem | przeszło |
| Mecz i zagadka przerwane zamknięciem gry | wracają w tym samym miejscu |
| Każda z 72 zagadek ma rozwiązanie | sprawdza je osobny solver |
| Nowe ekrany na 430 pikseli szerokości oraz z tekstem większym o połowę | nic nie wychodzi poza ekran |
| 224 zapisy z 1.7.0, ze wszystkich siedmiu lat | wczytują się i grają dalej |
| WebKit (silnik Safari) | **nie uruchomiono**, w tym środowisku nie da się go pobrać |
| Fizyczny iPhone | **nie sprawdzono** |

## Symulacje

[Pełne tabele](baseline/1.8.0-beta.1/personas.md): 32 postacie przez siedem lat bez życia szkolnego oraz 16 porównań z nim i bez niego.

| Cel z planu | Wynik |
|---|---|
| Pilny uczeń: 71 zaklęć, towarzyski: 22–26 | 71 i 24; z klubami i drużyną 71 i 25, jeden przebieg 31, **częściowo** |
| Wolny czas towarzyskiego gracza w latach IV–VII najwyżej 115 pór | 67–73, 104–106, 97–100 i **119 w roku VII**, zabrakło 4 pór |
| Mecze: 45–60% przy średniej postaci i dobrych decyzjach | 54–58%, osiągnięty; w roku VII, gdy znicz nie wraca, 62% |
| Pozycje różnią się najwyżej o 6 punktów | 4 punkty, osiągnięty |
| Powtarzanie jednego zagrania gorsze niż czytanie rywala | 38–46% wobec 54–58%, osiągnięty |
| Bez sportu i klubów te same finały i oceny co w 1.7.0 | oceny tak; finały 28 z 32, **wyjaśnienie niżej** |
| Klub daje najwyżej 5% rocznego doświadczenia | 3,1%, osiągnięty |
| Szansa domu na Puchar rośnie najwyżej o 5 punktów | zwykle 0–5, raz 6, **przekroczony o 1** |

**Inne finały** mają boty, którym jest wszystko jedno. Wybierają odpowiedź w queście według pory dnia, a nowe wydarzenia przesuwają zegar. Osiem przebiegów kontrolnych, które pominęły nowe wydarzenia, dało dokładnie te same wyniki co w 1.7.0. Gracz, który wybiera świadomie, tego nie odczuje.

## Znalezione problemy

- **Naprawione:** jedno wydarzenie działo się w Hogsmeade i bez zgody na wyjścia nie dało się go zobaczyć. Dzieje się teraz w Wielkiej Sali.
- **Naprawione, tylko w bocie:** wydawał wszystko na prezenty i nie starczało mu na wyprawy. Gracz widzi cenę przed wyborem, ale kto kupuje każdy prezent, musi zarabiać na zamówieniach.

## Ograniczenia i rzeczy niedokończone

- Boty zawsze rozwiązują zagadki. Trudność dla człowieka jest **nieznana**.
- Bardzo dobra postać wygrywa prawie wszystko: Ravenclaw w symulacji 17 z 18 meczów.
- Wolne wieczory kończą się w roku VI, bo jest ich 36. Dlatego rok VII ma najwięcej pustego czasu.
- Tekstów nie czytał nikt poza Claude.
- Questy lat II–VII nie są jeszcze zamrożone. Stanie się to przy publikacji.

## Rekomendacje

1. Zagrać w podglądzie jeden mecz i po jednym spotkaniu dwóch klubów, a potem ocenić, czy to bawi i czy zagadki nie są za trudne.
2. Zostawić cztery wolne pory ponad cel. Rok VII i tak należy do finału, a resztę zajmie 1.9.0.
3. Następny etap w kolejności to 1.9.0 „Siedem różnych żyć”, zaczynając od projektu. **Nie rozpoczęto go** i czeka na decyzję Enco.

## Scenariusz dla iPhone 15 Pro Max

Punkty 133–142 w [TEST-IPHONE.md](TEST-IPHONE.md). Najkrótsza droga w podglądzie:

1. Otwórz postać „Rok V: dzień meczu” i rozegraj mecz do końca.
2. Otwórz postać „Rok III: kluby i wolny wieczór”, wejdź na spotkanie, zamknij podgląd w połowie zagadki i wróć.
3. Tą samą postacią spędź z kimś wieczór.
4. Otwórz „Rok VI: kometa i regulamin” i porównaj zapowiedź kary z tym, co się stanie.
