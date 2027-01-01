# Raport 1.7.0: Żywa szkoła

Wersja `1.7.0-beta.1`, 27 grudnia 2026. Kod gry: commit `6f98670` na gałęzi `feature/1.7.0-a-lessons`, po nim są tylko dokumenty. Wersja istnieje **tylko lokalnie**, na GitHub nic nie wysłano. Punkt odniesienia: `1.6.2-beta.1`. Zakres: [PLAN-1.7.0.md](PLAN-1.7.0.md), zatwierdzony w całości przez Enco.

## Co się zmieniło

- **Każda z 210 lekcji ma własne zadanie.** Układasz kolejność, szukasz błędu, dobierasz siłę czaru, porównujesz źródła, prowadzisz pojedynek ćwiczebny albo dzielisz pracę w grupie. Na końcu widać omówienie każdej decyzji. Nic nie wymaga szybkości ani przeciągania.
- **Nauczyciele mają swoje zasady.** Flitwick pozwala powtórzyć krok, u Lupina pierwszy odwrót nie jest błędem, McGonagall każe zapowiedzieć cel, a Snape nie podpowiada.
- **Notatki zostają.** Kto nie chce zadania, wybiera krótką lekcję i dostaje mniej.
- **Partnerzy:** oprócz Neville’a i Dracona do pary siadają Hermiona, Harry, Ron i Luna, jeśli postać już ich zna.
- **Ćwiczenia zaklęć** mają po jednej decyzji. Zaliczenie to trzy próby, z których dwie muszą się udać. Po nieudanym wracasz następnego dnia i nic nie tracisz.
- **Powtórki:** dwie pierwsze w roku z każdego przedmiotu to krótkie zadania. Potem jedno dotknięcie zajmuje do czterech pór i zatrzymuje się przed lekcją.
- **Nauczyciele po lekcjach:** konsultacja raz w miesiącu omawia ostatni błąd, a 18 zadań indywidualnych zostawia ślad w kronice. Nie uczą nowych zaklęć.
- **Egzaminy** mają różne zadania na jednym arkuszu i koncentrację zależną od wypoczynku.
- **SUM-y** dają osobną ocenę z sześciu przedmiotów i można je poprawiać do końca października roku VI. **OWUTEM-y** zdaje się z trzech wybranych. Kronika opisuje profil absolwenta. Oceny nie zmieniają warunków dziewięciu zakończeń i nie zatrzymują żadnego roku.

| Zadanie na lekcji | Omówienie | Zaliczenie zaklęcia |
|---|---|---|
| ![Kolejność na lekcji zaklęć](img/1.7.0/lekcja.webp) | ![Omówienie decyzji](img/1.7.0/omowienie.webp) | ![Pierwsza z trzech prób](img/1.7.0/zaliczenie.webp) |

| Arkusz egzaminu | Stacja SUM |
|---|---|
| ![Układanie kolejności na egzaminie](img/1.7.0/arkusz.webp) | ![Stacja z historii magii](img/1.7.0/sum.webp) |

## Zmiany balansu

- **Progi nauki, liczba sesji i terminy zaklęć są takie same.** Najlepszy wynik lekcji też się nie zmienił.
- Znany czar rozwiązuje jeden krok, a nie całą lekcję. Doszedł słabszy wynik przy wielu błędach.
- Sesja zaklęcia daje 3 punkty praktyki po dobrej decyzji albo 1 po słabej. Wcześniej zawsze 2.
- Teoria: odpowiedzi 45, wiedza 45, koncentracja 10. Praktyka: stacje 90, koncentracja 10. Próg zaliczenia nadal wynosi 50.

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | 1703 z 1703 |
| Poprawność 167 questów i zgodność z wydanymi wersjami | przeszło |
| TypeScript i build produkcyjny | przeszło |
| Osiem scenariuszy w Chromium, także bez internetu, z importem i eksportem | przeszło |
| Lekcja, zaliczenie i poprawka SUM przerwane zamknięciem gry | wracają w tym samym miejscu |
| 17 ekranów szkoły na 430×932 oraz z tekstem większym o połowę | nic nie wychodzi poza ekran |
| 32 ukończone gry z 1.6.2 i 224 ich zapisy z lutego | wczytują się, te same zakończenia i sojusznicy |
| WebKit (silnik Safari) | **nie uruchomiono**, w tym środowisku nie da się go pobrać |
| Fizyczny iPhone | **nie sprawdzono** |

## Symulacje

32 przebiegi po siedem lat (osiem stylów, cztery domy) i osiem przebiegów z pomyłkami. Wszystkie doszły do końca, a 32 zwykłe mają te same finały co w 1.6.2. [Pełna tabela](baseline/1.7.0-beta.1/personas.md).

| Cel z planu | Wynik |
|---|---|
| Pilny uczeń: 71 zaklęć, towarzyski: 22–26 | 71 i 25–26, osiągnięty |
| Egzaminy bezbłędnego ucznia w granicach 5 punktów | średnio o 3 niżej w teorii i o 1–2 wyżej w praktyce, osiągnięty dla średnich; w pojedynczych latach praktyka różniła się nawet o 6 |
| Myli się co piąta decyzja: kończy każdy rok i zdaje co najmniej jeden egzamin | zdaje oba w każdym roku, osiągnięty |
| Zawsze zła odpowiedź: wyraźnie odczuwalna, ale można iść dalej | gra dochodzi do końca, teoria 36, **zna tylko Lumos**, osiągnięty |
| Najdłuższa odpowiedź poprawna w najwyżej 40% pytań | 31% w zadaniach z lekcji; pytania lekcji, egzaminów i SUM-ów pilnuje osobny test, osiągnięty |
| Najwyżej 45 dotknięć powtórek rocznie | pilny uczeń 28–45, osiągnięty; pojedynkowicz do 49, ciemna droga do 46, uczeń z pomyłkami do 51, **nieosiągnięty** |

**Wolny czas prawie się nie zmienił.** Pilny uczeń czeka lub odpoczywa w latach IV–VII przez 49–74 pory rocznie, a towarzyski przez 121–141. Tak zakładał plan: to miejsce na kluby i Quidditch.

## Znalezione problemy

- **Naprawione, sprzed 1.7.0:** po czerwcu ekran Szkoły pisał w późniejszych latach „Trzeci rok jeszcze nie istnieje”.
- **Naprawione, tylko w bocie:** symulacja zacinała się, gdy pomyłka trafiła w środek układania kolejności na egzaminie. Gracza to nie dotyczyło. Nowy test sprawdza każdy arkusz przy różnych układach pomyłek.
- **Postać, która zna tylko Lumos, nie potrafi czasem skończyć pojedynku turniejowego.** Walka może trwać ponad 80 tur. Gracz ma przycisk „Poddaj pojedynek”, a bot teraz też z niego korzysta.

## Ograniczenia i rzeczy niedokończone

- Doszło bardzo dużo tekstu. Zadań nie czytał nikt poza Claude.
- Kto na lekcjach zawsze odpowiada źle, nie zaliczy żadnego zaklęcia. To skutek zatwierdzonej decyzji o prawdziwym zaliczeniu.
- Najtańsza naprawa powtórek to dłuższy cykl. Plan zatwierdził cztery pory, więc go nie zmieniono.
- Portrety pięciorga nauczycieli nadal są sylwetkami.
- Questy lat II–VII nie są jeszcze zamrożone. Stanie się to przy publikacji.

## Rekomendacje

1. Zagrać rok I w podglądzie i ocenić, czy zadania nie męczą. Tego symulacja nie powie.
2. Zostawić limit powtórek bez zmian. Przekroczenie dotyczy stylów, które i tak ćwiczą najwięcej, a wcześniej było to do 82 dotknięć.
3. Następny etap w kolejności to 1.8.0 „Życie w Hogwarcie”, zaczynając od projektu. **Nie rozpoczęto go** i czeka na decyzję Enco.

## Scenariusz dla iPhone 15 Pro Max

Punkty 123–132 w [TEST-IPHONE.md](TEST-IPHONE.md). Najkrótsza droga w podglądzie:

1. Otwórz postać z roku I, wejdź na lekcję i wybierz „Zrób to samodzielnie”.
2. Zamknij podgląd w połowie zadania i otwórz go ponownie.
3. Otwórz postać tuż przed egzaminem i sprawdź koncentrację przed odpoczynkiem i po nim.
4. Tryb samolotowy sprawdzisz dopiero w opublikowanej grze, nie w podglądzie.
