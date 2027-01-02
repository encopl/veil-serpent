# Test ręczny na iPhonie 15 Pro Max

26 grudnia 2026 właściciel projektu uruchomił wersję 0.4.0 na swoim iPhonie i potwierdził, że gra działa poprawnie. Nie podał wyników poszczególnych punktów, więc lista pozostaje przydatna przy kolejnych wydaniach. Automaty sprawdzają tylko silniki przeglądarek w rozmiarach 393×852 i 430×932. Przed testem wyeksportuj kopie swoich postaci.

| Nr | Co zrobić | Oczekiwany wynik |
|---|---|---|
| 1 | Otwórz grę w Safari, dodaj do ekranu początkowego i uruchom z ikony | Pełny ekran, nic nie chowa się pod Dynamic Island ani paskiem gestów |
| 2 | Włącz tryb samolotowy, zamknij grę i uruchom ją ponownie | Gra startuje, a postacie są na liście |
| 3 | Utwórz postać i wpisz imię | Klawiatura nie zasłania pola ani przycisku „Dalej”, ekran się nie przybliża |
| 4 | Zaktualizuj grę z 0.3.0 na 0.4.0 pod tym samym adresem | Stare postacie mają tę samą historię, poziom i relacje |
| 5 | Zacznij pojedynek, zamknij aplikację gestem w połowie tury, otwórz ponownie | Ta sama tura, zdrowie i zapowiedź przeciwnika |
| 6 | Powtórz punkt 5 podczas lekcji i egzaminu | Wracasz do tego samego pytania |
| 7 | Rozegraj pojedynek kciukiem jednej ręki | Przyciski ruchów trafia się bez pomyłek, a zapowiedź jest widoczna |
| 8 | Postać → Ścieżki: rozwiń każde drzewko i poznaj talent | Brak przewijania w bok, liczba punktów maleje |
| 9 | Magia → Wszystkie: rozwiń kilka zaklęć i panel „Zakazana magia” | Tekst jest czytelny i nic nie jest ucięte |
| 10 | Szkoła → Mentorzy: przewiń listę | Pięć zakładek mieści się w wierszu, portrety są ostre |
| 11 | Odwiedź Salę Zaklęć, Szklarnie i Salę Eliksirów | Nowe ilustracje pasują jakością do Biblioteki i Krypty |
| 12 | Wyeksportuj postać do Plików, zaimportuj ją | Powstaje druga, identyczna postać |
| 13 | Zostaw grę na noc bez zamykania | Czas w grze się nie zmienił |
| 14 | Włącz większy tekst i VoiceOver na ekranie walki | Przyciski mają nazwy, a powody blokady są odczytywane |
| 15 | Zacznij quest na Dziedzińcu, zamknij grę i wróć | Quest czeka w Planie i Dzienniku na tej samej scenie |
| 16 | Magia → W nauce: rozwiń zaklęcie | Etapy i lista wymagań mieszczą się na ekranie |
| 17 | Otwórz postać sprzed 0.5.0 | Ma wszystkie dawne zaklęcia |
| 18 | 0.6.0: otwórz scenę questa z opcją „Wymaga: …” | Powód jest czytelny, a zablokowanej opcji nie da się wybrać |
| 19 | 0.6.0: użyj zaklęcia w queście, od razu zamknij grę i wróć | Następna scena, energia pobrana raz |
| 20 | 0.6.0: zacznij walkę w queście, zamknij grę, wróć i wycofaj się | Ta sama walka, potem scena po porażce |
| 21 | 0.6.0: przeczytaj długi quest („Zaufanie Neville’a”) | Tekst przewija się płynnie, wybory nie wciskają się przypadkiem przy przewijaniu |
| 22 | 0.6.0: skończ quest i otwórz Dziennik | Zakończenie jest zapisane, a quest nie wraca |
| 23 | 0.6.0: zaktualizuj grę z 0.5.0 z questem w toku | Quest czeka na tej samej scenie |
| 24 | 0.7.0: zaktualizuj grę z 0.6.0 z questem i walką w toku | Ta sama scena i ta sama tura, te same relacje i zaklęcia |
| 25 | 0.7.0: wejdź w maju do Wielkiej Sali z wieloma sprawami | Trzy nowe sprawy, a reszta pod „Pozostałe sprawy w tym miejscu” |
| 26 | 0.7.0: Dziennik: przełącz W toku, Czekają, Ukończone i kategorie | Zakładki trafia się kciukiem, kategorie przewijają się w bok, a strona nie |
| 27 | 0.7.0: śledź quest, zamknij grę, wróć i użyj „Idź” | Quest jest nadal śledzony i pierwszy, a pora dnia się nie zmieniła |
| 28 | 0.7.0: użyj zaklęcia w starszym queście („Żart, który poszedł za daleko”, Rictusempra) | Energia pobrana raz, inna scena niż bez czaru |
| 29 | 0.7.0: skończ quest i otwórz Dziennik → Relacje | Osoba ma nową ostatnią reakcję, wskaźniki mieszczą się w wierszu |
| 30 | 0.7.0: powtórz punkty 24–29 w trybie samolotowym | Wszystko działa bez sieci, także po ponownym uruchomieniu |
| 31 | 0.8.0: zaktualizuj grę z 0.7.0 | Postać, questy i relacje bez zmian, plecak pokazuje dawny napój |
| 32 | 0.8.0: Sala Eliksirów → Kociołek: zacznij warzyć, zamknij grę w połowie i wróć | Ten sam etap i ten sam znak |
| 33 | 0.8.0: rozwiń „Notatki z lekcji” podczas warzenia | Zasady są czytelne, przyciski trafia się kciukiem |
| 34 | 0.8.0: Wielka Sala → Zamówienia na eliksiry: sprzedaj albo podaruj eliksir | Zamówienie znika, sykle lub relacja się zmieniają |
| 35 | 0.8.0: kup rzecz w Kramie, potem Postać → Plecak: zdejmij ją i załóż | Największe PŻ lub EM zmienia się od razu |
| 36 | 0.8.0: użyj eliksiru w queście, od razu zamknij grę i wróć | Eliksir zużyty raz, następna scena |
| 37 | 0.8.0: powtórz punkty 32–36 w trybie samolotowym | Wszystko działa bez sieci |
| 38 | 0.9.0: zaktualizuj grę ze starszej wersji z warzeniem albo questem w toku | Ta sama scena, ten sam etap |
| 39 | 0.9.0: Mapa: przewiń do „Poza zamkiem” | Zamknięte miejsca mają czytelny powód |
| 40 | 0.9.0: w październiku zdobądź zgodę w Wielkiej Sali i w sobotę wejdź do Hogsmeade | Ilustracja jest ostra, herbata zabiera 5 sykli |
| 41 | 0.9.0: zostań w Hogsmeade do końca niedzieli | Postać wraca do Wielkiej Sali, w Dzienniku jest wpis |
| 42 | 0.9.0: w grudniu (piątek–niedziela) wybierz ferie, zamknij grę po pierwszym odcinku i wróć | Ten sam odcinek |
| 43 | 0.9.0: skończ wyjazd i otwórz Postać → Plecak | Pamiątka rozwija się i opisuje wyjazd |
| 44 | 0.9.0: powtórz punkty 39–43 w trybie samolotowym | Wszystko działa bez sieci |
| 45 | 1.0.0-alpha: postać po czerwcu i po „Drugiej pieczęci” → Wielka Sala → Zakończ rok | Widać, co przepada i co jedzie z Tobą |
| 46 | 1.0.0-alpha: wsiądź do pociągu, zamknij grę w drugiej scenie wakacji i wróć | Ta sama scena, a na liście jest kopia z końca roku |
| 47 | 1.0.0-alpha: dokończ wakacje | Data pokazuje Rok II, Wrzesień, Dzień 1 |
| 48 | 1.0.0-alpha: Plan → pierwsza lekcja → wybierz znane zaklęcie | Czwarte podejście działa i zużywa energię |
| 49 | 1.0.0-alpha: Szkoła → Egzaminy → Świadectwo pierwszego roku | Tabela mieści się na ekranie |
| 50 | 1.0.0-alpha: otwórz kopię z końca roku | To osobna postać, nadal w pierwszym roku |
| 51 | 1.0.0-alpha: powtórz punkty 45–50 w trybie samolotowym | Wszystko działa bez sieci |
| 52 | 1.0.0-beta: pierwszy dzień drugiego roku → Wielka Sala | „Nowy rozdział” stoi nad innymi sprawami |
| 53 | 1.0.0-beta: zagraj pierwszą scenę rozdziału III, zamknij grę i wróć | Druga scena czeka i podaje miesiąc |
| 54 | 1.0.0-beta: w styczniu dokończ rozdział III | Zakończenie jest w Dzienniku, w lutym pojawia się rozdział IV |
| 55 | 1.0.0-beta: przejdź rozdział IV do końca | Nagłówek zmienia się na „Rok II · Po Obchodzie” |
| 56 | 1.0.0-beta: wyrusz w listopadzie na „Noc z latarnią” | Ilustracja jest ostra, pamiątka trafia do Plecaka |
| 57 | 1.0.0-beta: powtórz punkty 52–56 w trybie samolotowym | Wszystko działa bez sieci |
| 58 | 1.1.0-alpha: po rozdziale IV i końcu czerwca zakończ drugi rok | Przed wyjazdem widać listę strat, potem na liście jest kopia postaci |
| 59 | 1.1.0-alpha: zamknij grę w połowie drugich wakacji i wróć | Ta sama scena |
| 60 | 1.1.0-alpha: wrzesień trzeciego roku → Wielka Sala | Wydarzenie „Kufer większy od właścicielki” |
| 61 | 1.1.0-alpha: Szkoła → Egzaminy → oba świadectwa | Tabele mieszczą się na ekranie |
| 62 | 1.1.0-alpha: Magia → Wszystkie → Vulnera Sanentur | Znak zaklęcia i wymagania są czytelne |
| 63 | 1.1.0-alpha: powtórz punkty 58–62 w trybie samolotowym | Wszystko działa bez sieci |
| 64 | 1.1.0-beta: wrzesień trzeciego roku → Wielka Sala | „Rozdział V: Izba Pożegnań” stoi nad innymi sprawami |
| 65 | 1.1.0-beta: zagraj pierwszą scenę rozdziału V, zamknij grę i wróć | Druga scena czeka i podaje miesiąc |
| 66 | 1.1.0-beta: w styczniu dokończ rozdział V | W lutym pojawia się rozdział VI |
| 67 | 1.1.0-beta: przejdź rozdział VI do końca | Nagłówek zmienia się na „Rok III · Po Izbie Pożegnań” |
| 68 | 1.1.0-beta: wyrusz w październiku na „Stację bez pociągu” | Pamiątka trafia do Plecaka |
| 69 | 1.1.0-beta: powtórz punkty 64–68 w trybie samolotowym | Wszystko działa bez sieci |
| 70 | 1.2.0-alpha: po rozdziale VI i czerwcu zakończ trzeci rok | Trzy sceny wakacji, potem „Rok IV · Wrzesień” i kopia postaci na liście |
| 71 | 1.2.0-alpha: zamknij grę w połowie trzecich wakacji i wróć | Ta sama scena, bez utraty wyborów |
| 72 | 1.2.0-alpha: Wielka Sala, wydarzenie „Ktoś za kufrem” | Nell pamięta czerwcową rozmowę |
| 73 | 1.2.0-alpha: Szkoła → Egzaminy | Trzy świadectwa, każde się rozwija |
| 74 | 1.2.0-alpha: w lutym zacznij turniej | Pierwszym rywalem jest Ron, w finale czeka Lupin |
| 75 | 1.2.0-alpha: powtórz punkty 70–73 w trybie samolotowym | Wszystko działa bez sieci |
| 76 | 1.2.0-beta: pierwszy dzień czwartego roku, Wielka Sala | Na liście jest „Rozdział VII: Dziura po imieniu” |
| 77 | 1.2.0-beta: dokonaj wyboru w rozdziale VII, zamknij grę i wróć | Wybór został, a dalszy ciąg czeka na październik |
| 78 | 1.2.0-beta: dokończ rozdział VII i poczekaj do lutego | W Bibliotece pojawia się rozdział VIII |
| 79 | 1.2.0-beta: dokończ rozdział VIII | Nagłówek zmienia się na „Rok IV · Po ostatnim słowie” |
| 80 | 1.2.0-beta: wyrusz w październiku na „O jeden bochenek za dużo” | Pamiątka trafia do Plecaka |
| 81 | 1.2.0-beta: powtórz punkty 76–80 w trybie samolotowym | Wszystko działa bez sieci |
| 82 | 1.3.0-beta: po rozdziale VIII i czerwcu zakończ czwarty rok | Trzy sceny wakacji, potem „Rok V · Wrzesień” i kopia postaci na liście |
| 83 | 1.3.0-beta: Wielka Sala, wydarzenie „Kufer pod sufitem” | Jasper przedstawia Posy Tuft |
| 84 | 1.3.0-beta: zacznij „Rozdział IX: Wypalone miejsce”, dokonaj wyboru, zamknij grę i wróć | Wybór został, widać następną scenę |
| 85 | 1.3.0-beta: dokończ rozdział IX i poczekaj do lutego | W Wielkiej Sali pojawia się rozdział X |
| 86 | 1.3.0-beta: dokończ rozdział X | Nagłówek zmienia się na „Rok V · Pełny gobelin” |
| 87 | 1.3.0-beta: Szkoła → Egzaminy | Cztery świadectwa, każde się rozwija |
| 88 | 1.3.0-beta: w lutym zacznij turniej | Pierwszym rywalem jest Percy, w finale czeka Flitwick |
| 89 | 1.3.0-beta: powtórz punkty 82–87 w trybie samolotowym | Wszystko działa bez sieci |
| 90 | 1.4.0-beta: po rozdziale X i czerwcu zakończ piąty rok | Trzy sceny wakacji, potem „Rok VI · Wrzesień” i kopia postaci na liście |
| 91 | 1.4.0-beta: Wielka Sala, wydarzenie „Pusta kartka z domu” | Posy przedstawia Tobiasza Reeda |
| 92 | 1.4.0-beta: zacznij „Rozdział XI: O jedno krzesło za dużo”, dokonaj wyboru, zamknij grę i wróć | Wybór został, widać następną scenę |
| 93 | 1.4.0-beta: dokończ rozdział XI i poczekaj do lutego | Pojawia się rozdział XII |
| 94 | 1.4.0-beta: dokończ rozdział XII | Nagłówek zmienia się na „Rok VI · Policzone talerze” |
| 95 | 1.4.0-beta: Szkoła → Egzaminy | Pięć świadectw, każde się rozwija |
| 96 | 1.4.0-beta: w lutym zacznij turniej | Pierwszym rywalem jest Hagrid, w finale czeka Dumbledore |
| 97 | 1.4.0-beta: powtórz punkty 90–95 w trybie samolotowym | Wszystko działa bez sieci |
| 98 | 1.5.0-beta: wczytaj postać z końca szóstego roku i wyjedź na wakacje | Trzy sceny, potem „Zaczynasz siódmy rok”, a na liście jest kopia postaci |
| 99 | 1.5.0-beta: w Wielkiej Sali rozwiń „Dziedzictwo siedmiu lat” | Widać potęgę, sojuszników, cień i kogo jeszcze można pozyskać |
| 100 | 1.5.0-beta: zacznij „Rozdział XIII: Kto gasi świece”, dokonaj wyboru, zamknij grę i wróć | Wybór został, widać następną scenę |
| 101 | 1.5.0-beta: odzyskaj sojusznika w jego queście | Liczba sojuszników w panelu rośnie |
| 102 | 1.5.0-beta: w czerwcu zacznij walkę z Voldemortem i zamknij grę w jej trakcie | Ta sama tura i to samo oblicze |
| 103 | 1.5.0-beta: dokończ walkę i wybierz zakończenie | Pojawia się kronika siedmiu lat, tekst mieści się na ekranie |
| 104 | 1.5.0-beta: otwórz Dziennik po finale | Ta sama kronika jest także tutaj |
| 105 | 1.5.0-beta: powtórz punkty 98–103 w trybie samolotowym | Wszystko działa bez sieci |
| 106 | 1.6.0-beta: w lutym zacznij walkę turniejową i dotknij nazwy stylu rywala | Rozwija się opis i wskazówka |
| 107 | 1.6.0-beta: rzuć Protego trzy razy w sześciu ruchach | Od roku II rywal zapowiada „Przełamanie”, plan trwa trzy tury |
| 108 | 1.6.0-beta: zamknij grę w trakcie planu i wróć | Ten sam plan i ta sama tura |
| 109 | 1.6.0-beta: rzuć mocne zaklęcie bez koncentracji | Przycisk uprzedza o 75% siły, czar działa |
| 110 | 1.6.0-beta: dokończ walkę | Pojawia się analiza, zamyka się jednym dotknięciem |
| 111 | 1.6.1-beta: otwórz postać z zakończoną grą i przejdź do kroniki | Najpierw „Co było dalej”, potem losy bohaterów, na końcu siedem lat |
| 112 | 1.6.1-beta: dotknij „Rok I”, potem „Rok IV” | Rok rozwija się i zwija, tekst nie wychodzi poza ekran |
| 113 | 1.6.1-beta: porównaj kronikę światła, łaski i cienia | Inne następne dni, inny Hogwart, te same decyzje opisane inaczej |
| 114 | 1.6.1-beta: rozegraj noc finału postacią „wśród swoich” | Voldemort jest groźny, nie śmieszny, a wyniki wyborów czyta się bez przewijania w bok |
| 115 | 1.6.1-beta: po finale zamknij grę, włącz tryb samolotowy i otwórz ją ponownie | Ta sama kronika, bez internetu |
| 116 | 1.6.1-beta: włącz większą czcionkę w ustawieniach iPhone’a | Kronika nadal mieści się w szerokości ekranu |
| 117 | 1.6.2-beta: rok VII, w Wielkiej Sali rozwiń „Dziedzictwo: kto przyjdzie i dlaczego” | Każda osoba ma stan i do trzech wspomnień z Twojej gry, bez liczb |
| 118 | 1.6.2-beta: rok II, „Trzeci stopień od góry”, potem rok IV, „Pytanie wprost” | Harry pyta o to, o czym obiecano Draconowi milczeć; oba wybory kogoś kosztują |
| 119 | 1.6.2-beta: rok VII, w sprawie osoby, którą skrzywdzono, wybierz przyznanie się | Dalszy ciąg jest zamknięty przez 7 dni, a potem jeden wybór pokazuje koszt |
| 120 | 1.6.2-beta: po naprawie krzywdy wróć do panelu | Przy zdaniu widać „To już naprawione” |
| 121 | 1.6.2-beta: otwórz postać, która skończyła grę w starszej wersji | Kronika i liczba sojuszników są takie jak dawniej |
| 122 | 1.6.2-beta: zamknij grę w trakcie oczekiwania na dalszy ciąg, włącz tryb samolotowy i otwórz ją ponownie | Czekanie trwa dalej, nic nie zginęło |
| 123 | 1.7.0-beta: rok I, wejdź na lekcję i wybierz „Zrób to samodzielnie” | Zadanie w 2–4 krokach, a na końcu omówienie każdej decyzji |
| 124 | 1.7.0-beta: zamknij grę w połowie zadania i wróć | To samo zadanie i ten sam krok |
| 125 | 1.7.0-beta: otwórz lekcje z kilku przedmiotów | Zadania różnią się mechaniką; nic nie wymaga szybkiego klikania ani przeciągania |
| 126 | 1.7.0-beta: w Magii zacznij ćwiczenia zaklęcia, a potem zaliczenie | Ćwiczenia to jedna decyzja, zaliczenie to trzy próby; po nieudanym można wrócić następnego dnia |
| 127 | 1.7.0-beta: trzeci raz w roku powtórz ten sam przedmiot | Jest cykl do czterech pór jednym dotknięciem, zatrzymuje się przed lekcją |
| 128 | 1.7.0-beta: Szkoła → Egzaminy z niską energią, potem po odpoczynku | Koncentracja jest pokazana przed wejściem i rośnie po odpoczynku |
| 129 | 1.7.0-beta: rok V, od kwietnia: SUM z wybranego przedmiotu; rok VII: OWUTEM | Pytanie i stacja, osobna ocena; w roku VII można wybrać najwyżej trzy przedmioty |
| 130 | 1.7.0-beta: Szkoła → Mentorzy, przy zaufaniu 4+ konsultacja, a przy wyższym zadanie od nauczyciela | Konsultacja omawia ostatni błąd, zadanie ma dwa kroki i drugi nie ma złej odpowiedzi |
| 131 | 1.7.0-beta: otwórz postać ze starszej wersji zapisaną w połowie lekcji lub egzaminu | Lekcja i egzamin kończą się po staremu, oceny się nie zmieniły |
| 132 | 1.7.0-beta: włącz większą czcionkę oraz tryb samolotowy i powtórz punkty 123 i 128 | Tekst mieści się na ekranie, wszystko działa bez sieci |
| 133 | 1.8.0-beta: rok II lub późniejszy, wrzesień, Dziedziniec → Nabór do drużyny | Cztery pozycje z opisem; miejsce szukającego ma widoczny warunek |
| 134 | 1.8.0-beta: rozegraj cały mecz | Przy każdym zagraniu widać szansę i powody; mecz kończy się po 4–7 decyzjach |
| 135 | 1.8.0-beta: zamknij grę w połowie meczu i wróć | Ten sam wynik, ten sam kwadrans |
| 136 | 1.8.0-beta: w dniu meczu wybierz trybuny zamiast gry | Krótka scena kibica i wynik w tabeli (Szkoła → Puchar) |
| 137 | 1.8.0-beta: Pokój wspólny → Tablica ogłoszeń: zapisz się do dwóch klubów | Trzeci klub jest zablokowany z wyjaśnieniem |
| 138 | 1.8.0-beta: rozwiąż zagadkę klubu, a drugą pomiń | Wszystko da się nacisnąć palcem bez przeciągania; pominięcie nie zatrzymuje historii |
| 139 | 1.8.0-beta: wieczorem w Pokoju wspólnym otwórz Wolny wieczór | Przed wyborem widać, co wieczór daje; drugi raz dopiero w następnym miesiącu |
| 140 | 1.8.0-beta: wybierz pokusę, na przykład skrzynkę w roku III | Kara jest dokładnie taka, jak zapowiadał opis |
| 141 | 1.8.0-beta: Dziennik → Relacje | Przy osobach jest „Co o Tobie sądzi” i pasuje do ostatnich wyników |
| 142 | 1.8.0-beta: włącz większą czcionkę oraz tryb samolotowy i powtórz punkty 134 i 138 | Tekst mieści się na ekranie, wszystko działa bez sieci |
| 143 | 1.9.0-beta: rok III, wrzesień, Pokój wspólny: wybierz główną drogę | Przed wyborem widać ślad dotychczasowej nauki; bez wyboru gra toczy się dalej |
| 144 | 1.9.0-beta: Postać → Ścieżki: kup jedną z dwóch umiejętności | Druga z tej pary się zamyka, a talenty zostają |
| 145 | 1.9.0-beta: otwórz quest, w którym jest wybór z dopiskiem „droga” | Widzi go tylko postać na tej drodze, a następna scena do niego wraca |
| 146 | 1.9.0-beta: rok II lub późniejszy, Pokój wspólny: historia domu | Każdy dom ma inną; dwie postacie z różnych domów nie widzą tych samych scen |
| 147 | 1.9.0-beta: rok V, od stycznia, Wielka Sala: „Odznaka w owsiance” | Pięć odpowiedzi, w tym przyjęcie i odmowa; prefekt nie może już przymykać oka |
| 148 | 1.9.0-beta: Postać → Karta: „Kim się stajesz” | Nazwa, opis i trzy Twoje decyzje; na początku gry prośba o cierpliwość |
| 149 | 1.9.0-beta: Postać → Karta: Tytuły | Zdobyte mają nazwę, reszta to tylko liczba |
| 150 | 1.9.0-beta: menu główne z ukończoną historią | Osobna półka, kopie z końca roku zwinięte pod postacią; nic nie zniknęło |
| 151 | 1.9.0-beta: otwórz ukończoną historię i porównaj ją z drugą | Lata rozwijają się, tekst mieści się w szerokości, nie ma nazw niewidzianych zakończeń |
| 152 | 1.9.0-beta: włącz „Pokazuj wybory innych postaci” | Przy tej samej decyzji innej postaci pojawia się dopisek; po wyłączeniu znika |
| 153 | 1.9.0-beta: przegraj pojedynek w turnieju i wróć następnego dnia | Słabości rywala są już znane |
| 154 | 1.9.0-beta: większa czcionka i tryb samolotowy, powtórz punkty 148 i 151 | Tekst mieści się na ekranie, wszystko działa bez sieci |
| 155 | 2.0.0-beta: Ustawienia → Zapisz kopię, potem wczytaj ten sam plik | Jeden plik ma wszystkie postacie; po wczytaniu gra mówi, że już tu były, i niczego nie dubluje |
| 156 | 2.0.0-beta: po wydaniu nowej wersji: graj dalej bez dotykania komunikatu, potem naciśnij aktualizację | Gra działa cały czas, a po zgodzie otwiera się nowa wersja z tymi samymi postaciami |
| 157 | 2.0.0-beta: Magia: wpisz kawałek nazwy zaklęcia i dotknij wiersza | Lista zwęża się od razu, szczegóły otwierają się pod wierszem |
| 158 | 2.0.0-beta: Dziennik: Questy, Ludzie, Zapiski | Każda część mieści się w kilku ekranach, ukończone są zwinięte według lat |
| 159 | 2.0.0-beta: Ustawienia → Wielkość tekstu: największy | Nic nie ucieka poza ekran, a przyciski dalej łatwo trafić palcem |
| 160 | 2.0.0-beta: menu główne: „Graj dalej” | Od razu otwiera ostatnio graną postać |
| 161 | 2.0.0-beta: Pokój wspólny w postaciach z różnych domów | Każdy dom ma inny obraz |
| 162 | 2.0.0-beta: Postać → Karta u prefekta, zawodnika i kogoś z główną drogą | Na portrecie są małe odznaki, a pod imieniem ich nazwy |
| 163 | 2.0.0-beta: walka z odbiciem albo z Voldemortem | Zamiast znaku jest obraz, a odbicie ma Twoją twarz |
| 164 | 2.0.0-beta: Ustawienia → Dźwięk: włącz, rzuć zaklęcie, wejdź do Pokoju wspólnego | Krótkie efekty i cicho trzaskający ogień; włączona wcześniej muzyka z innej aplikacji gra dalej |
| 165 | 2.0.0-beta: przy włączonym dźwięku przełącz iPhone’a na wyciszenie, zablokuj ekran i wróć | Wyciszony telefon milczy, a po powrocie tło wraca |
| 166 | 2.0.0-beta: wyłącz dźwięk i zagraj w trybie samolotowym | Pełna cisza, wszystko działa |
| 167 | 2.0.0-beta: rok VI, finał turnieju | Słabości Dumbledore’a widać przed pierwszą walką |
| 168 | 2.0.1-beta: talent „Kamienna bariera”, rzuć Reparo w turze z potężnym impulsem | Nie tracisz zdrowia, rośnie koncentracja, a rywal się odsłania |
| 169 | 2.1.0-beta: Dziedziniec → „Sparing quidditcha w 2D”, każda pozycja po jednym meczu | Drążek pojawia się pod kciukiem, obraz jest płynny, ekran się nie przewija i nie powiększa |
| 170 | 2.1.0-beta: trzymaj „Zryw”, steruj drugim kciukiem i dotykaj „Rzut” | Trzy dotknięcia naraz działają |
| 171 | 2.1.0-beta: dzień meczu → „Zagraj mecz w 2D”, po bramce zamknij grę i wróć | Mecz wraca z tym samym wynikiem i czeka na „Graj dalej” |
| 172 | 2.1.0-beta: w trakcie meczu zablokuj telefon | Mecz się zatrzymuje |
| 173 | 2.1.0-beta: przerwa → „Dokończ mecz decyzjami” | Zwykły tryb przejmuje wynik |

Zanotuj wersję iOS, numer punktu i zrzut ekranu, jeśli coś się nie zgadza.
| 174 | 2.2.0-beta: dowolny pojedynek na Dziedzińcu | Arena wypełnia ekran, nic nie chowa się pod wycięciem ani pod paskiem na dole |
| 175 | 2.2.0-beta: rzuć po jednym zaklęciu każdego rodzaju | Animacje są płynne, a dotknięcie okna tekstu przyspiesza turę |
| 176 | 2.2.0-beta: Księga zaklęć → zmień gwiazdki, zamknij grę w trakcie pojedynku i wróć | Wracają te same paski i ta sama czwórka |
| 177 | 2.2.0-beta: Ustawienia → „Tylko cztery zaklęcia” | Poza czwórką nic nie da się rzucić, a po pierwszym ruchu nie da się jej zmienić |
| 178 | 2.2.0-beta: Ustawienia → wyłącz „Arena” | Wraca widok z listą ruchów |
| 179 | 2.3.0-beta: Wielka Sala: przeciągnij palcem w dowolnym miejscu | Drążek pojawia się pod kciukiem, ruch jest płynny, ekran się nie przewija |
| 180 | 2.3.0-beta: dotknij osoby ze znakiem „!” | Postać podchodzi sama i otwiera się quest tej osoby |
| 181 | 2.3.0-beta: przejdź do biblioteki, na dziedziniec i do pokoju wspólnego | Nazwa miejsca zmienia się sama, a pora dnia stoi |
| 182 | 2.3.0-beta: wejdź do Sali Zaklęć i wyjdź na korytarz | Wracasz pod te same drzwi |
| 183 | 2.3.0-beta: wieczorem włącz Lumos, a zimą wyjdź na dziedziniec | Światło wokół postaci; leży i pada śnieg |
| 184 | 2.3.0-beta: pochodź 10 minut | Telefon nie grzeje się mocno, a gra nie zwalnia |
| 185 | 2.3.0-beta: Ustawienia → wyłącz „Spacer w 2D” | Wraca widok z listą czynności |
| 186 | 2.4.0-beta: wejdź do Sali Zaklęć, lochów i szklarni, potem wyjdź | Sala wyłania się z ciemności, a wychodzisz pod te same drzwi |
| 187 | 2.4.0-beta: znajdź drzwi ze znakiem „✎” i porozmawiaj z nauczycielem | Widać lekcję, która teraz trwa, i da się ją zacząć |
| 188 | 2.4.0-beta: lochy: podejdź do kociołka | Otwiera się warzenie i szafka ze składnikami |
| 189 | 2.4.0-beta: zejdź do krypty (zapis z otwartą kryptą) | Runy świecą, ekran jest czytelny mimo mroku |
| 190 | 2.5.0-beta: w weekend, ze zgodą, idź z Dziedzińca do Hogsmeade | Cztery domy, herbata w Trzech Miotłach, powrót drogą do zamku |
| 191 | 2.5.0-beta: skraj Lasu: zbieraj zioła aż do wieczora | Gdy Hagrid zamyka furtkę, postać sama wraca na Dziedziniec |
| 192 | 2.5.0-beta: brzeg jeziora: wejdź na pomost i poczekaj chwilę | Woda faluje płynnie, a w oddali czasem widać mackę |
| 193 | 2.6.0-beta: wieczorem w pokoju wspólnym: Kominek → Nocny spacer | Przed wyjściem widać, kto pilnuje i co grozi |
| 194 | 2.6.0-beta: przejdź korytarzem obok Filcha | Światło latarni jest czytelne, pasek czujności rośnie i opada, kryjówka chroni |
| 195 | 2.6.0-beta: przełącz aplikację w trakcie nocy i wróć | Gra czeka na przerwie |
| 196 | 2.6.0-beta: daj się złapać | Kara jest taka sama jak zapowiedziana |
| 197 | 2.7.0-beta: w weekend w Hogsmeade wejdź do Miodowego Królestwa i kup Czekoladową Żabę | Od razu widać kartę, a ceny i sakiewka się zgadzają |
| 198 | 2.7.0-beta: kup prezent i wyślij go sowią pocztą | Przychodzi odpowiedź, a następna paczka jest dopiero za miesiąc |
| 199 | 2.7.0-beta: kup łajnobombę u Zonka i użyj jej w nocnym spacerze | Przycisk „Bomba” znika po użyciu, a Filch biegnie do zapachu |
| 200 | Po publikacji: otwórz grę, która miała w telefonie starą wersję | Nowa wersja pokazuje się najpóźniej przy drugim otwarciu, a postacie zostają |
| 201 | 2.8.0-beta: w południe przejdź przez Wielką Salę między stołami | Obraz jest płynny, uczniowie ustępują z drogi, dymek nie zasłania postaci |
| 202 | 2.8.0-beta: zajrzyj do Wielkiej Sali w październiku i w grudniu | Widać dynie i nietoperze, a potem choinki i śnieg spod sufitu |
| 203 | 2.8.0-beta: włącz „Bez animacji” i wróć do spaceru | Uczniowie stoją w miejscu |
