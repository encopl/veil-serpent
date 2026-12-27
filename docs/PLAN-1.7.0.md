# Projekt 1.7.0: Żywa szkoła

**Stan: czeka na zgodę Enco.** Data: 27 grudnia 2026. Punkt odniesienia: 1.6.2-beta.1. Kodu gry jeszcze nie ma.

## 0. W skrócie

- Dziś każda z 210 lekcji ma ten sam przebieg: jedno pytanie i jeden przycisk ze sposobem pracy. Każda ma też zapisane ciekawe zadanie, na przykład „Przesadź mandragorę, zanim zacznie się wyrywać”. Gracz go tylko **czyta**.
- W 1.7.0 to zadanie się **wykonuje**: w 2–4 krótkich decyzjach, innych w każdym przedmiocie. Lekcja nadal trwa jedną porę dnia.
- Progi nauki zaklęć, liczba ćwiczeń, terminy i 280 pór roku zostają bez zmian.
- SUM-y i OWUTEM-y dostają osobne oceny z przedmiotów i drogę poprawkową.

Decyzje dla Ciebie są w punkcie 9. Trzy z nich dotykają zasad nauki.

## 1. Co pokazał audyt

Sprawdziłem wszystkie lekcje i egzaminy w kodzie oraz symulacje siedmiu lat.

| Sprawdzone | Wynik |
| --- | --- |
| Różne przebiegi lekcji w całej grze | **1 na 210 lekcji**: pytanie, potem sposób pracy |
| Lekcje, w których poprawna odpowiedź jest najdłuższa | **170 z 210**; na egzaminach 66 z 84. Losowo byłoby około jednej trzeciej |
| Egzamin z teorii zdany samym zaznaczaniem najdłuższej odpowiedzi, przy najniższej dopuszczonej wiedzy | **11 z 14 zestawów** |
| Pilny uczeń, który **źle** odpowiada na każde pytanie na lekcjach | i tak poznaje wszystkie **71 zaklęć**; płaci dodatkowymi powtórkami |
| Lekcje w latach II–VII, na których pilny uczeń ma gotową najlepszą opcję („znany czar zawsze wychodzi wzorowo”) | **29–30 z 30** w każdym roku |
| Powtórki tym samym przyciskiem w latach II–VII | **42–82 rocznie**; u ucznia Gryffindoru 6–30 z nich dawało już tylko +1 |
| Ćwiczenia zaklęć | 228 sesji, **sześć wspólnych opisów celu**, każda udaje się zawsze |
| Partnerzy na lekcjach | tylko Neville (110) i Draco (100) |
| Nauczyciele | trzy krótkie rozmowy i dwa zadania każdy, na siedem lat |
| SUM-y i OWUTEM-y | istnieją, ale działają jak zwykły egzamin: dwa zestawy na zmianę, jedna ocena z teorii i jedna z praktyki |

Czego audyt **nie** potwierdził: nauka nie jest za łatwa ani za krótka. Pilny uczeń poznaje komplet zaklęć w siedem lat, a towarzyski około 24. Problemem jest brak decyzji, a nie liczby. Dlatego progi zostają.

**Znaleziony błąd:** po czerwcu w latach II–VII ekran Szkoły pisze „Trzeci rok jeszcze nie istnieje”. To pozostałość z wersji 1.0. Poprawię ją w pierwszym kroku.

*Skąd liczby: „pilny uczeń” to 4 domy × 7 lat z symulacji 1.6.2. Próbę ze złymi odpowiedziami przeprowadziłem dla trzech domów. Bot nie ocenia, czy lekcja jest ciekawa.*

## 2. Nowy przebieg lekcji

1. **Pytanie** zostaje, z tą samą treścią. Rozgrzewa klasę i podpowiada, o co chodzi w zadaniu.
2. **Sposób pracy:** samodzielnie, w parze albo z boku, przy notatkach.
3. **Zadanie:** 2–4 decyzje. Po każdej widać, co się zmieniło.
4. **Omówienie:** co wyszło, co nie i dlaczego, głosem nauczyciela.

Od czego zależy wynik:

| Co | Jak działa |
| --- | --- |
| Twoje decyzje | główna część wyniku |
| Cecha postaci | przy dzisiejszym progu ratuje jeden błąd |
| Znane zaklęcie | rozwiązuje **jeden wybrany krok** i rozwija opanowanie o 5, jak dziś |
| Partner | podpowiada w tym, w czym jest dobry; zyskujesz też zaufanie |
| Notatki | krótka lekcja bez zadania, z dzisiejszą nagrodą; zawsze dostępna |

| Wynik zadania | Praktyka dziś | Praktyka w 1.7.0 |
| --- | --- | --- |
| Wzorowo | 20 | 20 |
| Jeden błąd | 13 | 13 |
| Więcej błędów | nie ma takiego wyniku | 8 |

Najlepszy wynik nie rośnie, więc nauka nie przyspiesza. W Historii Magii zamiast praktyki rośnie wiedza, według tej samej zasady.

**Bez zręczności.** Nie ma limitu czasu, przeciągania ani celowania. „Refleks” oznacza decyzję przy niepełnych informacjach, a nie szybkie klikanie. Wszystko działa zwykłymi przyciskami, także z czytnikiem ekranu i dużą czcionką.

## 3. Rodzaje zadań

Osiem mechanik, każda z innym ekranem i inną decyzją:

| Zadanie | Co robi gracz |
| --- | --- |
| **Rozpoznanie** | wybiera, które dwa z czterech tropów sprawdzić, i stawia diagnozę |
| **Kolejność** | układa 4–5 czynności; dotknięcie wstawia krok, drugie go cofa |
| **Znajdź błąd** | wskazuje krok, który się nie zgadza, i wybiera poprawkę |
| **Siła czaru** | trzy próby: słabiej, tak samo, mocniej; warunki zmieniają się między nimi |
| **Dobór** | rozdziela ograniczone czary lub składniki między kilka potrzeb |
| **Pojedynek ćwiczebny** | trzy tury z zapowiedzianym zamiarem; bez utraty zdrowia |
| **Zespół** | przydziela zadania kolegom według tego, co potrafią i jak Ci ufają |
| **Źródła** | zestawia dokumenty i zaznacza, co naprawdę wynika z każdego |

Rozwiązanie bez magii pojawia się wewnątrz tych zadań jako pełnoprawna, czasem najlepsza droga.

**Zasada różnorodności, sprawdzana testem:** w każdym przedmiocie co najmniej trzy różne mechaniki w ciągu roku i nigdy dwie takie same z rzędu.

## 4. Sześć przedmiotów, sześć charakterów

| Przedmiot | Najczęstsze zadania | Nauczyciel i jego zasada |
| --- | --- | --- |
| **Zaklęcia** | Siła czaru, Dobór, Zespół | **Flitwick:** raz na lekcję pozwala powtórzyć krok, „wolniej” |
| **Obrona** | Pojedynek, Rozpoznanie, Zespół | **Lupin:** zawsze wolno się wycofać, a czasem to poprawna odpowiedź |
| **Transmutacja** | Znajdź błąd, Siła, Kolejność | **McGonagall:** najpierw deklarujesz cel; na końcu liczy się droga powrotna |
| **Eliksiry** | Kolejność, Znajdź błąd, Dobór składników | **Snape:** bez podpowiedzi; błąd zostaje w kociołku i trzeba z nim pracować dalej |
| **Zielarstwo** | Rozpoznanie, Kolejność, opieka przez kilka „dni” | **Sprout:** dodatkowa obserwacja nic nie kosztuje, pośpiech tak |
| **Historia Magii** | Źródła, chronologia, Znajdź fałsz | **Binns:** pyta „skąd to wiadomo?”; wynik poznajesz dopiero po podaniu źródła |

### Przykłady na istniejących lekcjach

- **Zaklęcia, rok I, „Ruch i intencja”.** Pióro drży nad świecą: słabiej, tak samo czy mocniej? Potem ktoś otwiera drzwi i robi się przeciąg.
- **Zielarstwo, rok I, „Sadzonki mandragory”.** Ułóż: nauszniki, doniczka z ziemią, chwyt, przesadzenie, przykrycie korzeni. Sadzonka krzyczy, jeśli nauszniki nie są pierwsze.
- **Historia, rok II, „Dwa zeznania”.** Dwa teksty na ekranie. Dotykasz zdania, którego zwykły świadek by nie powiedział, a potem wybierasz, co z tego wynika.
- **Eliksiry, rok III, „Trzy krople za dużo”.** Wywar jest za mocny. Masz piasek, węgiel i mleko, ale starczy miejsca na dwie rzeczy. Najpierw ustal, co go wzmocniło.
- **Transmutacja, rok V, „Rzecz niedokończona”.** Cudza przemiana żółwia stanęła w połowie. Znajdź krok, na którym ktoś przerwał, i dokończ ją po myśli autora.
- **Obrona, rok VII, „Trzy rodzaje odwrotu”.** Pięć osób i trzy przejścia. Decydujesz, kto prowadzi, kto osłania i kogo liczysz przy drzwiach.

Receptury są zmyślone. Nie będzie prawdziwych przepisów na niebezpieczne substancje.

### Trudność rośnie z wiekiem

| Lata | Decyzji w zadaniu | Co dochodzi |
| --- | --- | --- |
| I–II | 2 | jedna zmienna, wyraźna podpowiedź |
| III–IV | 3 | zmienne warunki, praca w grupie |
| V | 3 | dwie sprawy naraz, mniej podpowiedzi |
| VI–VII | 3–4 | szukanie przyczyny, sprzeczne informacje, skutek dla innych ludzi |

Partnerami będą też Hermiona, Harry, Ron, Luna i inni, o ile postać już ich zna.

## 5. Ćwiczenia

### Zaklęcia

- Liczba sesji, różne dni, wiedza, praktyka i poziom **bez zmian**. Każda sesja nadal się liczy.
- Zamiast sześciu wspólnych opisów powstanie sześć ścieżek: ruch i przedmioty, światło i pogoda, osłony, walka, naprawa i przemiana, umysł i leczenie. Każde z 71 zaklęć ma własny cel.
- W sesji jest jedna decyzja. Dobra daje 3 punkty praktyki, słaba 1. Dziś jest zawsze 2.
- **Zaliczenie staje się prawdziwe:** trzy krótkie próby bez podpowiedzi, dwie muszą się udać. Po niepowodzeniu wracasz następnego dnia i niczego nie tracisz. Dziś zaliczenie udaje się zawsze.

### Powtórki

- Pierwsze dwie w roku z każdego przedmiotu to krótkie zadania.
- Od trzeciej można wybrać **cykl powtórek**: jedno dotknięcie zajmuje od jednej do czterech pór i zatrzymuje się przed lekcją lub terminem. Przyrost za każdą porę jest taki sam jak dziś, więc znika tylko klikanie. Czas płynie wyłącznie po Twojej decyzji.
- Gra powie, kiedy dalsze powtarzanie nie jest potrzebne do zaklęć. Najwyższe wymaganie w całej grze to wiedza 65 i praktyka 55.

## 6. Nauczyciele poza lekcją

- **Konsultacja:** raz w miesiącu szkolnym u każdego nauczyciela, od zaufania 4, za jedną porę dnia. Omawia ostatni błąd i daje jedną podpowiedź na następną lekcję.
- **Zadania indywidualne:** 18, po jednym od każdego nauczyciela na lata II–III, IV–V i VI–VII. Każde ma dwa kroki i zajmuje dwie pory dnia. Nagrodą jest zaufanie, trochę opanowania **znanego** czaru i ślad w kronice.
- Nikt nie uczy w ten sposób nowych zaklęć. Mentorzy i ich zadania zostają.

## 7. Egzaminy, SUM-y i OWUTEM-y

### Co roku

| Część | Dziś | Propozycja |
| --- | --- | --- |
| Teoria | odpowiedzi 60, wiedza 40 | odpowiedzi 45, wiedza 45, koncentracja 10 |
| Praktyka | trzy stacje do 35 punktów | te same trzy stacje, razem 90, oraz koncentracja 10 |

- **Koncentracja** zależy od energii i zdrowia w chwili wejścia. Widać ją przed rozpoczęciem, więc opłaca się odpocząć.
- Arkusz teorii zawiera też kolejność, szukanie błędu i źródła, a nie tylko pytania z trzema odpowiedziami.
- Kolejność odpowiedzi różni się między postaciami. Dystraktory zostaną napisane na nowo, żeby długość nie zdradzała rozwiązania.
- Progi dopuszczenia, próg zaliczenia 50 i nagrody zostają.

### Rok V: SUM-y

- Osobna ocena z każdego z **sześciu przedmiotów**, liczona z wiedzy, praktyki i zadania egzaminacyjnego.
- Stacja praktyczna pozwala wykorzystać specjalizację.
- Ocena P lub W otwiera w latach VI–VII zadanie indywidualne nauczyciela także bez wymaganego zaufania. Słabsza ocena niczego nie zamyka, bo zostaje droga przez zaufanie.
- **Poprawka:** na każdej zwykłej sesji w roku V oraz do końca października roku VI.

### Rok VII: OWUTEM-y

- Wybierasz **trzy przedmioty**. Każdy ma własną, trudniejszą stację i ocenę.
- Kronika opisze profil absolwenta. Oceny nie zmieniają warunków dziewięciu zakończeń.

Niezdany egzamin nigdy nie zatrzymuje przejścia do następnego roku, tak jak dziś.

## 8. Czas, zapisy i kolejność prac

### Czas

Lekcja, sesja zaklęcia i egzamin nadal zajmują jedną porę dnia. Obowiązkowego czasu nie przybywa.

Uczciwie: 1.7.0 **nie wypełni pustych tygodni**. Pilny uczeń w latach IV–VII czeka lub odpoczywa dziś przez 56–85 pór rocznie, a towarzyski około 135. Konsultacje i zadania zajmą część tego czasu. Resztą zajmą się kluby i Quidditch w 1.8.0.

**Cele do sprawdzenia w symulacji:**

- pilny uczeń nadal poznaje 71 zaklęć, a towarzyski 22–26,
- egzaminy bezbłędnego ucznia zostają w granicach 5 punktów od dzisiejszych,
- uczeń, który myli się w co piątej decyzji, kończy każdy rok i zdaje co najmniej jeden egzamin,
- uczeń odpowiadający zawsze źle wyraźnie to odczuwa, ale może iść dalej,
- najdłuższa odpowiedź jest poprawna w najwyżej 40% pytań,
- powtórki wymagają najwyżej 45 dotknięć rocznie, dziś do 82.

### Zapisy

- Identyfikatory przedmiotów, kolejność lekcji i odpowiedzi w danych zostają. Zmienia się tylko kolejność na ekranie.
- Ukończone lekcje i egzaminy nie dają nagród drugi raz, a oceny się nie zmieniają.
- Zapis w połowie lekcji lub egzaminu dokończy je po staremu.
- Postać, która ma już rok V za sobą, zachowuje dotychczasowe SUM-y. Zadania indywidualne otworzy zaufaniem.
- Nowe pola są opcjonalne, więc starsze zapisy i kopie wczytają się bez migracji.

### Kroki

| Krok | Zakres | Sprawdzenie |
| --- | --- | --- |
| 1 | Błąd na ekranie Szkoły, nowe dystraktory, kolejność odpowiedzi | test długości, stare zapisy |
| 2 | Osiem mechanik i **30 lekcji roku I** | każda ścieżka, zapis w połowie, 430×932, duża czcionka |
| 3 | Lekcje lat II–IV (90) | różnorodność, język, symulacja |
| 4 | Lekcje lat V–VII (90) | jak wyżej |
| 5 | Sesje zaklęć, zaliczenia i cykl powtórek | tempo nauki przed i po |
| 6 | Konsultacje i 18 zadań indywidualnych | brak farmienia, brak nowych czarów |
| 7 | Egzaminy, SUM-y, OWUTEM-y, kronika | poprawki, brak blokady roku |
| 8 | Osiem stylów × cztery domy, bot popełniający błędy, raport | porównanie z tabelą z punktu 1 |

Po kroku 2 odświeżę podgląd, żeby można było zagrać w rok I. Wszystko powstaje lokalnie i w osobnych commitach. Do 1 stycznia 2027 nic nie trafia na GitHub.

**Ryzyka.** 210 zadań to dużo tekstu, a jakość jest ważniejsza niż tempo, więc każda lekcja przejdzie osobną redakcję. Pilny uczeń traci pewny wzorowy wynik, więc może potrzebować więcej powtórek: próba bez tej opcji na trzech domach dała do 18 dodatkowych pór rocznie i nadal 71 zaklęć. WebKit i iPhone nadal czekają na sprawdzenie.

**Poza zakresem:** kluby, Quidditch, nowe zaklęcia, nowe questy, ósmy rok, zmiana progów nauki, wariant B z eksperymentu 0.7.0.

## 9. Decyzje dla Enco

Proponuję przyjąć wszystkie osiem. Decyzje 2, 4 i 6 zmieniają zasady nauki lub ocen.

1. **Zadania zamiast jednego przycisku** na wszystkich 210 lekcjach, z ośmioma mechanikami i własnym charakterem przedmiotów.
2. **Znany czar pomaga w jednym kroku**, a nie daje automatycznie wzorowego wyniku. Dochodzi też słabszy wynik przy wielu błędach.
3. **Krótka lekcja przy notatkach** zostaje dla osób, które nie chcą zadania.
4. **Zaliczenie zaklęcia można oblać** i powtórzyć następnego dnia. Progi i liczba sesji bez zmian.
5. **Cykl powtórek** zajmujący do czterech pór jednym dotknięciem.
6. **Nowe wagi egzaminów** z koncentracją.
7. **SUM-y z sześciu przedmiotów i OWUTEM-y z trzech wybranych**, z poprawkami i bez blokowania lat.
8. **Konsultacje i 18 zadań indywidualnych** od nauczycieli.
