# Projekt 1.8.0: Życie w Hogwarcie

Projekt do zatwierdzenia przez Enco. **Nie ma jeszcze żadnego kodu gry.** Punkt odniesienia: `1.7.0-beta.1`. Decyzje są w [sekcji 11](#11-decyzje-dla-enco).

## 0. W skrócie

- **Quidditch** od roku II: nabór, cztery pozycje, trzy mecze w sezonie i tabela domów. Mecz to 4–7 krótkich decyzji, bez zręczności.
- **Sześć klubów**, każdy z własną zagadką, opiekunem i historią przez sześć lat. Należysz najwyżej do dwóch.
- **Wolny wieczór** raz w miesiącu z jedną z dziewięciu osób. Rozmowy pamiętają mecze, oceny i dawne decyzje.
- **Nowe wydarzenia** w latach II–VII, inne w każdym roku. Rok II nie ma dziś żadnego.
- **Regulamin z widocznym ryzykiem**, bez losowych kar.
- **Wyprawy i pieniądze** dostają nowe zastosowania zamiast nowych sklepów.

Wszystko jest dobrowolne. Nic nie uczy nowych zaklęć i nie zmienia warunków dziewięciu zakończeń.

## 1. Co pokazał audyt

| Sprawdzone | Wynik |
| --- | --- |
| Czekanie i odpoczynek w latach IV–VII, średnio na 280 pór rocznie | pilny uczeń 54–66, **towarzyski 123–141** |
| Gracz, który robi tylko główną fabułę | 266–270 pór rocznie |
| Kluby | jest tylko jednorazowe szkolenie w Klubie Pojedynków |
| Quidditch | żyje w sześciu questach i trzech wydarzeniach, ale **nie da się zagrać meczu** |
| Wydarzenia miesiąca | rok I: 16, **rok II: 0**, lata III–VI: po 10, rok VII: 8 |
| Reakcje na wcześniejsze decyzje podczas 29 wypraw | **0** |
| Wybory z zaklęciem na wyprawach | 33 z 261, a cztery wyprawy nie mają żadnego |
| Sykle ze wszystkich zamówień | 1066 w siedem lat, a całe wyposażenie kosztuje 214 i wszystkie wyprawy 98 |
| Najbogatszy bot na koniec gry | 885 sykli i nic do kupienia |
| Kary szkolne | jeden szlaban w roku I i jeden zakaz wyjść w roku VI |

*Skąd liczby: symulacje 1.7.0 (osiem stylów, cztery domy) i odczyt danych gry.*

## 2. Quidditch

### Sezon

| Kiedy | Co | Czas |
| --- | --- | --- |
| Wrzesień–październik | Nabór do drużyny domu, od roku II | 1 pora |
| Między meczami | Trening, najwyżej 4 w roku | po 1 porze |
| Listopad, luty, kwiecień | Mecz Twojego domu, sobota w południe | po 1 porze |
| Grudzień, marzec, maj | Mecze pozostałych domów, można kibicować | po 1 porze |

- Cały sezon zawodnika to **8 pór z 280**. W latach III–VII mecze Twojego domu omijają miesiące wypraw. W roku II wyprawa lutowa zacznie się wtedy po meczu.
- Tabela liczy zwycięstwa, a przy remisie **sumę punktów**, więc bramki mają znaczenie także po przegranym meczu.
- Mecz można opuścić. Drużyna zagra bez Ciebie i ktoś o tym wspomni.

### Mecz

Każda akcja to kwadrans gry. Widzisz ustawienie rywali i wybierasz jedno z czterech zagrań. Trzy są mocne przeciw różnym ustawieniom, czwarte jest spokojne i pozwala odpocząć. Przed wyborem widać szansę i jej powody.

| Pozycja | O czym decydujesz | Cechy |
| --- | --- | --- |
| **Ścigający** | rzut teraz czy podanie, które otwiera drogę szukającemu | Kontrola, Empatia |
| **Obrońca** | której obręczy pilnować i czy ruszyć z kontrą | Percepcja, Determinacja |
| **Pałkarz** | kogo osłonić, a komu przeszkodzić | Moc, Percepcja |
| **Szukający** | szukać, zwodzić rywala czy pomóc drużynie, a na końcu: nurkować teraz czy czekać | Percepcja, Kontrola |

- **Znicz** daje 150 punktów i kończy mecz, tak jak w kanonie.
- **Prowadząca drużyna ma większą szansę na znicz**, bo może wysłać szukającemu pomoc. Bez tej zasady pozostałe trzy pozycje byłyby bez znaczenia.
- **Rywal zauważa nawyki**, tak jak w pojedynkach. To samo zagranie dwa razy z rzędu jest słabsze.
- Każdy dom gra inaczej: Slytherin twardo, Ravenclaw zwodami, Hufflepuff zespołowo, Gryffindor ryzykownie.
- Drużyna ma imiona i charaktery. Zgranie rośnie na treningach i po wspólnych sprawach.
- Mecz przerwany zamknięciem gry wraca w tej samej akcji.

### Czy to jest uczciwe

Prototyp rozegrał po 20 000 meczów na każde ustawienie (`node scripts/quidditch-proto.mjs 20000`). Odsetek wygranych:

| Sposób gry | Bez inwestycji w sport | Średnia postać | Najlepsza postać |
| --- | --- | --- | --- |
| Czytanie ustawienia rywala | 47–50% | 53–56% | 61–65% |
| Losowe zagrania | 38–39% | 44–46% | 51–53% |
| Zawsze to samo zagranie | 31–39% | 35–44% | 41–56% |

- **Cztery pozycje dają prawie taki sam wynik,** więc żadna nie jest obowiązkowa.
- Dobre decyzje dają około 8–14 punktów procentowych ponad losową grę, a cechy razem ze zgraniem około 14–16.
- Cechy powyżej 8 nic już nie dodają. Postać rozwijana w jednym kierunku nie wygra meczu samą statystyką.
- **Znalezione w prototypie:** w pierwszej wersji o wyniku decydowała sama szansa na znicz. Stąd zasada prowadzenia.
- **Ograniczenie:** kto łapie znicza, prawie zawsze wygrywa. Inaczej byłoby tylko po zmianie wartości 150, a to jest kanon.

### Drużyny a dotychczasowa fabuła

- **Szukający** są już w grze: Cedrik w Hufflepuffie, Cho w Ravenclawie, Harry w Gryffindorze. W Slytherinie będzie Draco. Od roku II można być zmiennikiem i zagrać jeden mecz w sezonie. Od roku V o stałe miejsce walczy się w próbie, a dawny szukający zapamięta, jak się to stało.
- **Hufflepuff:** Cedrik oddaje drużynę Hanie w roku IV i odchodzi z niej po tym roku, zgodnie z istniejącym questem.
- **Gryffindor, rok VI:** finał z questa „Ostatni mecz Ginny” zostaje, a znicza łapie Posy. Miejsce szukającego w Gryffindorze otwiera się więc dopiero w roku VII.
- W tym samym queście trzeba zmienić jedno lub dwa zdania o pucharze, żeby zgadzały się z sezonem gracza z innego domu. Questy roku VI nie są jeszcze zamrożone.
- **Rok VII:** znicz odleciał w marcu, co już jest w grze. Kwietniowy mecz toczy się bez niego i wygrywa ten, kto ma więcej bramek. To jedyny mecz, w którym o wszystkim decydują pozostałe pozycje.

### Kibic

Kto nie gra, może oglądać: jedna pora i jedna decyzja, na przykład komentowanie z Lee, pilnowanie młodszych albo zakład z Fredem o landrynki. Wynik meczu jest wtedy ustalony dla danej postaci i nie zmieni go ponowne wczytanie.

### Nagrody

8 punktów domu za wygraną, 3 za przegraną, 10 za mistrzostwo. Do tego relacje i wpis w kronice. **Bez punktów rozwoju i bez wpływu na Potęgę.** Doświadczenie jest takie jak za zwykłe wydarzenie i tylko raz za mecz.

## 3. Kluby

Każdy klub ma **inną zagadkę**, a nie inny tekst na tym samym ekranie.

| Klub | Opieka | Co się robi | Historia |
| --- | --- | --- | --- |
| **Pojedynków** | Flitwick, Cedrik, później Ginny | ustawiona pozycja z walki: znajdź jeden ruch, który ratuje turę | Czy słabszych uczyć wygrywać, czy wychodzić z walki? |
| **Eliksirów** | Snape, Hermiona | trzy przypadkowe składniki i zamówienie: co z tego da się uczciwie zrobić | Kto podpisuje się pod cudzym odkryciem? |
| **Zielarstwa** | Sprout, Neville | jedna roślina przez cały rok; skutek decyzji widać dopiero za miesiąc | Ostatni okaz, którego nikt nie potrafi rozmnożyć |
| **Szachów Czarodziejów** | McGonagall, Ron | krótka zagadka na planszy 5×5; figury mają charakter i czasem odmawiają | Figura, która nie chce być poświęcona |
| **Badaczy Magii** | Binns, Luna | odczytanie szyfru z kilku wskazówek, z notatkami | Czy opublikować coś, co kogoś zrani? |
| **Magicznych Stworzeń** | Hagrid, Harry | czytanie zachowania zwierzęcia i decyzja, kiedy podejść, a kiedy poczekać | Pacjent, który powinien wrócić do lasu |

**Zasady:**

- Od roku II, najwyżej **dwa kluby naraz**. Zmiana we wrześniu, bez utraty tego, co było.
- **Trzy spotkania w roku**, po jednej porze: dwa z zagadką i jedno wydarzenie specjalne z decyzją. Razem 18 spotkań na klub, 108 w grze.
- Wydarzenie specjalne wymaga współpracy z konkretnymi osobami. Pamięta, kto Ci ufa.
- Każde spotkanie nagradza **raz**: relacja, 5 punktów opanowania **znanego** czaru albo składnik. Nie ma czego powtarzać w kółko.
- Nieobecność niczego nie odbiera. Klub czeka, a zaległe spotkanie można nadrobić do końca roku.
- Zagadkę można pominąć. Historia idzie dalej, tylko nagroda jest mniejsza.
- Istniejące szkolenie w Klubie Pojedynków zostaje i działa jak dotąd.

## 4. Wolny wieczór

Raz w miesiącu szkolnym możesz spędzić wieczór z kimś, kogo znasz: Ron (szachy), Neville (doniczki), Hermiona, Harry (trening), Draco, Hagrid, Luna, Ginny albo pokój wspólny.

- **36 krótkich scen**, po cztery na każde miejsce, w kolejności lat.
- Rozmówca wspomina to, co się naprawdę stało: ostatni mecz, wynik egzaminu, pojedynek, plotkę albo krzywdę.
- **Nie każda scena daje punkty.** Około połowa daje tylko wspomnienie, wskazówkę do otwartego questa albo coś, czego nie wiesz o tej osobie. Gra mówi o tym przed wyborem.
- Relacja rośnie tak mało, że wieczory nie przykryją krzywdy z zasad 1.6.2.

## 5. Kalendarz

24 nowe wydarzenia, po cztery w latach II–VII, a dotychczasowe zostają.

| Pora roku | Co się zmienia |
| --- | --- |
| **Halloween** | co roku inne: raz uczta, raz awaria, w roku VII świece z rozdziału XIII |
| **Boże Narodzenie** | kto zostaje w zamku i kto komu daje prezent, zależnie od relacji |
| **Zebranie domu albo pokaz magii** | spór w Twoim domu, w którym liczą się Twoje osiągnięcia |
| **Pożegnanie rocznika** | absolwenci odchodzą i wracają, a w roku VII żegna się Twój rocznik |

Każde ma co najmniej dwa warianty zależne od wcześniejszych decyzji. Wydarzenia nie zastępują scen głównej fabuły i nie zdradzają jej z wyprzedzeniem.

## 6. Kto co o Tobie sądzi

- Każda ważna osoba zwraca uwagę na co innego: Hermiona na oceny, Draco na wygrane, Neville na to, kogo bronisz, McGonagall na regulamin, Luna na to, czego inni nie zauważyli.
- Ten sam czyn może się więc jednej osobie podobać, a drugiej nie.
- **Nie powstaje drugi system relacji.** To zdania i warianty czytane z istniejącego zapisu, jak w 1.6.2.
- Bez romansów między uczniami.

## 7. Regulamin

- **Ryzyko widać przed wyborem:** kto pilnuje korytarza, co grozi i dlaczego. Nic nie dzieje się losowo.
- Osiem nowych pokus w latach II–VII, na przykład wyjście po ciszy nocnej, pojedynek na korytarzu albo skrzynka z zakazanymi łakociami. Każda ma powód i sensowną drogę bez łamania zasad.
- **Stopnie:** upomnienie, −5 punktów domu, szlaban na jedną porę, a przy poważnej sprawie zadanie naprawcze. Czyste konto wraca we wrześniu.
- Szlaban to krótka scena z nauczycielem, a nie puste czekanie. Najwyżej jeden w miesiącu.
- Czarna magia zachowuje własne, surowsze zasady.

## 8. Wyprawy i pieniądze

- **Towarzysz pamięta.** 12 wypraw z lat II–VII dostaje reakcje na wcześniejsze decyzje.
- **Zaklęcia:** po jednym nowym wyborze z zaklęciem na 12 wyprawach, w tym na czterech, które nie mają żadnego. Dopisany na końcu listy.
- **Na co wydać sykle:** składka na miotły drużyny, wyposażenie klubu, prezenty świąteczne i cicha pomoc komuś, kogo nie stać na książki. To wydatki z konsekwencją w historii, nie z premią do walki.
- Nie będzie nowych sklepów, lokacji ani przedmiotów, które zastępują naukę. Cen i zarobków nie zmieniam.

## 9. Czas, ekran i zapisy

| Co | Pór rocznie, jeśli się korzysta |
| --- | --- |
| Quidditch jako zawodnik | 8 |
| Dwa kluby | 6 |
| Wolne wieczory | do 10 |
| Nowe wydarzenia | 4 |
| Razem | **do 28** |

Towarzyski gracz ma dziś 123–141 wolnych pór, więc zostanie mu około 100. **To nadal dużo**, ale kolejne sto scen rocznie byłoby właśnie tym zbiorem powierzchownych mechanik, którego nie chcesz. Reszta należy do 1.9.0. Dla pilnego ucznia zostanie około 26–38.

- **Bez nowej zakładki.** Zapisy do klubów i nabór są na tablicy ogłoszeń w pokoju wspólnym, tabela meczów obok Pucharu Domów, a terminy w Planie.
- Nowe pole w zapisie jest opcjonalne, więc starsze postacie wczytają się bez zmian. Kto jest już w roku V, zapisze się od razu do klubu i zacznie od jego bieżącej historii, bez nadrabiania.
- Rok I zostaje taki, jaki jest. Jest pełny, a pierwszoroczni nie grają w drużynie.

## 10. Kroki i cele

1. Quidditch: zasady, ekran, symulacje. **Podgląd dla Ciebie, praca idzie dalej.**
2. Drużyny, nabór, kibic i zgodność z istniejącymi questami.
3. Zagadki sześciu klubów, każda z testem, że ma rozwiązanie.
4. Historie klubów, 108 spotkań.
5. Kalendarz, wolne wieczory i reakcje.
6. Regulamin, wyprawy i wydatki.
7. Symulacje, pełne testy, raport i przerwa na Twoją decyzję.

**Cele do sprawdzenia w symulacji:**

- pilny uczeń nadal poznaje 71 zaklęć, a towarzyski 22–26,
- wolny czas towarzyskiego gracza w latach IV–VII spada do najwyżej 115 pór,
- wygrane mecze: 45–60% przy średniej postaci i dobrych decyzjach, a pozycje różnią się najwyżej o 6 punktów,
- jedno powtarzane zagranie wygrywa rzadziej niż czytanie rywala, na każdej pozycji,
- gracz bez sportu i klubów ma te same finały i oceny co w 1.7.0,
- żaden klub nie daje więcej niż 5% rocznego doświadczenia,
- szansa Twojego domu na Puchar Domów rośnie najwyżej o 5 punktów procentowych.

## 11. Decyzje dla Enco

Proponuję przyjąć wszystkie osiem.

1. **Quidditch od roku II** z czterema pozycjami, meczem w 4–7 decyzjach i trzema meczami w sezonie.
2. **Znicz wart 150 punktów**, a prowadząca drużyna ma na niego większą szansę.
3. **Miejsce szukającego trzeba zdobyć.** Najpierw zmiennik, od roku V próba, a w Gryffindorze dopiero rok VII.
4. **Sześć klubów z sześcioma różnymi zagadkami**, najwyżej dwa naraz, po trzy spotkania rocznie.
5. **Wolne wieczory i 24 wydarzenia.** Część scen celowo nie daje punktów.
6. **Regulamin z widocznym ryzykiem** i ośmioma pokusami.
7. **Wyprawy i wydatki** zamiast nowych sklepów.
8. **Drobna zmiana w queście „Ostatni mecz Ginny”**, żeby pasował do sezonu gracza z innego domu.
