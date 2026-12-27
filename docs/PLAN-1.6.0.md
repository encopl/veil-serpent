# Projekt techniczny 1.6.0: walka taktyczna i nowe turnieje

**Stan: zatwierdzony w całości przez Enco 27 grudnia 2026 i wdrożony lokalnie.** Wynik i różnice opisuje [raport 1.6.0](RAPORT-1.6.0.md). Oparte na [audycie 1.5.0](AUDYT-1.5.0.md).

## 0. W skrócie

- Każdy ważny rywal dostaje **własny styl**, który zmienia kolejność ruchów, reakcje, gospodarowanie siłami i ryzyko.
- Rywale **uczą się w trakcie walki**, ale zawsze mówią o tym turę wcześniej i nigdy nie kasują Twojego ruchu.
- **Koncentracja** zyskuje znaczenie: mocna magia jej wymaga, a prosta nie. Nowego paska nie ma.
- **Proste zaklęcia** wykorzystują odsłonięcie rywala, więc liczą się także w siódmym roku.
- Po pojedynku dostajesz **krótką analizę**: co zadziałało i co zdecydowało o wyniku.
- Trudność przestaje zależeć głównie od jednej cechy. Zdrowia nie podnosimy, a wręcz je obniżamy.

Bez nowych questów, zmian fabuły, zmian nauki zaklęć i zmian warunków zakończeń. Decyzje dla Ciebie są w punkcie 11.

## 1. Struktura istniejącego systemu walki

| Plik | Za co odpowiada |
| --- | --- |
| `src/combat.ts` | tura, działanie zaklęć, obrażenia, wygrana i przegrana, sprawdzanie zapisu walki |
| `src/enemyAI.ts` | wybór zamiaru przeciwnika |
| `src/enemies.ts` | 35 przeciwników: liczby, wagi ruchów, słabości, odporności |
| `src/combatEffects.ts` | 10 efektów i zasada jednej kontroli naraz |
| `src/tournament.ts` | drabinki siedmiu lat, próba raz dziennie, nagrody |
| `src/encounters.ts` | spotkania i pojedynki treningowe |
| `src/talents.ts` | talenty wpływające na walkę |
| `src/DuelScreen.tsx` | ekran walki |
| `src/combatSim.ts` | boty do pomiaru |

**Tura dziś:** przeciwnik pokazuje zamiar, gracz wybiera ruch, ruch działa, przeciwnik wykonuje zamiar, efekty upływają, losowany jest następny zamiar. Losowość pochodzi z ziarna w zapisie, więc wczytanie gry nie zmienia wyniku.

**Zostaje bez zmian:** siedem zamiarów i ich nazwy, zapowiadanie ruchu, jedna kontrola naraz, dystans, trzy oblicza bossów, identyfikatory przeciwników i zaklęć.

## 2. Zachowania wszystkich obecnych przeciwników

Wszyscy korzystają z tych samych reguł. Różnią ich tylko wagi:

- gdy masz mało zdrowia lub energii, biją częściej i mocniej,
- gdy sami mają mało zdrowia, leczą się lub osłaniają, jeżeli mają taki ruch,
- spryt 1: po Twojej osłonie częściej rzucają urok, po uniku impuls,
- spryt 2: ten sam czar trzeci raz z rzędu działa w 60% i bez efektu; po dwóch powtórkach częściej kontrują,
- spryt 3: to samo już przy pierwszej powtórce.

Udział ruchów pochodzi z pomiaru turniejów (A atak, I impuls, O osłona, K kontra, U urok, L leczenie).

| Przeciwnik | Spryt | Jak gra dziś | Na co wrażliwy |
| --- | --- | --- | --- |
| Perrin | 2 | A 36%, U 30%, O 20%, I 14% | woda |
| Linnea | 1 | O 39%, A 30%, I 16%, K 8%, L 7% | uderzenie |
| Cato | 0 | A 64%, I 36% | uroki |
| Draco, rok I | 2 | A 35%, I 27%, O 20%, K 18% | umysł |
| Ginny | 1 | A 61%, I 27%, U 12% | lód |
| Cedrik | 2 | A 36%, O 28%, I 27%, L 9% | umysł |
| Hermiona | 3 | A 27%, K 26%, O 19%, I 17%, U 11% | uderzenie |
| Cho | 2 | A 41%, K 28%, I 22%, U 8% | uroki |
| Fred | 1 | A 34%, U 22%, I 19%, O 15%, L 11% | woda |
| Harry | 2 | A 40%, I 24%, O 19%, K 11%, U 6% | umysł, lód |
| Ron | 2 | O 35%, I 33%, A 32% | umysł, woda |
| Luna | 2 | A 27%, U 22%, K 20%, I 19%, L 12% | uderzenie |
| Neville | 2 | O 31%, A 31%, I 22%, L 10%, U 6% | ogień, lód |
| Lupin | 3 | A 27%, K 25%, I 22%, O 15%, U 11% | klątwy, cięcie |
| Percy | 2 | A 36%, O 35%, I 18%, K 10% | uroki, woda |
| Draco, rok V | 3 | A 31%, K 30%, I 26%, U 14% | umysł, ogień |
| McGonagall | 2 | O 31%, I 27%, A 24%, U 10%, L 8% | uderzenie, ogień |
| Flitwick | 2 | A 44%, K 20%, I 18%, O 11%, U 8% | lód, cięcie |
| Hagrid | 1 | A 42%, O 33%, I 25% | umysł, ogień |
| Sprout | 2 | A 30%, O 25%, U 20%, I 16%, L 9% | ogień, lód |
| Snape | 3 | A 34%, K 28%, I 28%, U 10% | uderzenie, uroki |
| Dumbledore | 2 | A 32%, O 27%, I 20%, K 17%, U 5% | cięcie, uderzenie |
| Tonks | 2 | A 46%, I 23%, K 18%, U 14% | lód, umysł |
| Bill | 2 | A 31%, O 24%, U 23%, I 22%, pancerz | uderzenie, woda |
| Moody | 3 | A 35%, I 35%, K 20%, U 10% | lód, cięcie |
| Odbicie | 3 | I 28%, A 28%, K 21%, O 17%, L 6% | uderzenie |

| Stworzenia i strażnicy | Spryt | Jak grają dziś | Na co wrażliwe |
| --- | --- | --- | --- |
| Zaczarowana zbroja | 0 | wręcz, pancerz, atak i impuls | uderzenie |
| Cień pieczęci | 1 | atak, impuls i osłona | ogień |
| Bogin | 0 | uroki i ataki, odporny na prawie wszystko | Riddikulus |
| Diabelskie Sidła | 0 | ataki i oplatanie, rzadko się leczy | ogień, cięcie |
| Wściekłe księgi | 0 | doskakują, szybkie ataki, uciszają | ogień, lód |
| Akromantula | 1 | doskakuje, mocno bije, spowalnia | ogień, lód |
| Echo pieczęci | 3 | kontry i ataki, ucisza | umysł |
| Strażnik Drugiej Pieczęci | 2 | trzy oblicza z osobnymi zasadami | zależnie od oblicza |
| Voldemort | 2 | trzy oblicza, mocne ataki i uciszanie | zależnie od oblicza |

## 3. Dlaczego turnieje bywają zbyt łatwe

1. **Cechy rosną bez końca.** Dwa punkty na poziom, każdy punkt to stałe +1 do obrażeń. W siódmym roku 47 punktów Kontroli wzmacnia naraz zaklęcia, osłonę, zapas energii i inicjatywę.
2. **Odwrotna strona jest gorsza.** Zdrowie rywali rośnie tak, jakby każdy grał jedną cechą. Postać zrównoważona nie nadąża.
3. **Spryt łatwo ominąć.** Reaguje na dosłowną powtórkę. Dwa mocne czary na zmianę nigdy jej nie wywołują.
4. **Nic nie kosztuje.** Skupienie oddaje 9 energii i jest prawie bezpieczne. Ekspert kończy walkę średnio z 59–81% energii.
5. **Koncentracja jest tylko premią.** Nie ma powodu, żeby nie zaczynać od najmocniejszego czaru.
6. **Kolejność rywali nie odpowiada ich sile.** Liczy się przypadkowa zgodność słabości z ulubionym czarem.
7. **Próbę można powtórzyć jutro.** To dobre, bo nie blokuje historii, ale przegrana niczego nie uczy.

Próby na tej samej postaci (styl nauka), ekspert / przeciętny:

| Zmiana | Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- | --- |
| Dziś | jedna cecha | 100 / 81% | 100 / 75% | 100 / 72% | 100 / 59% |
| Dziś | po równo | 100 / 81% | 78 / 19% | 53 / 6% | 12 / 0% |
| Ciosy rywali +50% | jedna cecha | 94 / 59% | 100 / 34% | 100 / 25% | 100 / 6% |
| Najwyższy spryt dla wszystkich | jedna cecha | 100 / 81% | 100 / 75% | 100 / 72% | 100 / 59% |
| Słabszy przyrost cech i mniej zdrowia rywali | jedna cecha | 100 / 94% | 100 / 75% | 100 / 69% | 100 / 56% |
| Słabszy przyrost cech i mniej zdrowia rywali | po równo | 100 / 88% | 100 / 47% | 100 / 28% | 72 / 0% |

Podnoszenie obrażeń karze zwykłego gracza, a eksperta nie zatrzymuje. Obecny spryt nie zmienia wyniku. Słabszy przyrost cech wyrównuje postacie, ale **sam nie zwiększa trudności dla eksperta**. To mają zrobić style, adaptacja i koncentracja.

## 4. Style rywali

Nowy plik `src/duelStyles.ts`: osiem stylów i przypisanie do przeciwnika. Styl zmienia wagi zależnie od sytuacji, ma krótką sekwencję ruchów (np. „osłona, potem impuls”), próg ryzyka i sposób gospodarowania siłami.

| Styl | Jak gra | Jak go pokonać |
| --- | --- | --- |
| Agresor | naciska, po trafieniu ciągnie serię, szybko się męczy | przetrwaj serię i uderz, kiedy łapie oddech |
| Obrońca | osłania się, odpowiada impulsem po bloku | przebij osłonę, nie bij w nią |
| Kontroler | buduje przewagę urokami i dystansem | usuwaj efekty, zmieniaj odległość |
| Kontratakujący | czeka na mocny czar i go odbija | rozbrój go lub użyj ruchu bez ataku |
| Oszczędny | mało ryzykuje, liczy na Twoje zmęczenie | nie marnuj energii, wymuszaj błędy |
| Taktyk | najszybciej się adaptuje | zmieniaj plan po zapowiedzi |
| Łowca słabości | uderza w to, czego Ci teraz brakuje | nie zostawaj bez energii i z efektem |
| Nieprzewidywalny | łamie własny rytm, czasem popełnia błąd | czytaj zamiar, nie zgaduj |

| Rok | Rywal | Styl | Znak rozpoznawczy |
| --- | --- | --- | --- |
| I | Perrin | kontroler | urok, a po nim szybki atak |
| I | Linnea | obrońca | osłona, a po niej impuls |
| I | Cato | agresor | trzy ataki i chwila odpoczynku |
| I | Draco | kontratakujący | kontra po Twoim mocnym czarze |
| II | Linnea | oszczędny | leczy się tylko za osłoną |
| II | Ginny | agresor | naciska, gdy się skupiasz |
| II | Cedrik | obrońca | impuls po udanym bloku |
| II | Hermiona | taktyk | zapamiętuje rodzaje Twoich zaklęć |
| III | Cho | kontroler | trzyma dystans, kontruje zbliżenie |
| III | Fred | nieprzewidywalny | myli tropy, bywa odsłonięty |
| III | Hermiona | taktyk | dwie adaptacje w walce zamiast jednej |
| III | Harry | łowca słabości | rozbraja, gdy masz pełną koncentrację |
| IV | Ron | oszczędny | oddaje turę, żeby przygotować impuls |
| IV | Luna | nieprzewidywalny | dziwna kolejność, czytelne zamiary |
| IV | Neville | obrońca | im dłużej stoi, tym pewniej |
| IV | Lupin | łowca słabości | celuje w to, czego brakuje |
| V | Percy | oszczędny | zawsze ta sama sekwencja, do rozczytania |
| V | Draco | kontratakujący | cierpliwa kontra, ryzyko przy małym zdrowiu |
| V | McGonagall | kontroler | zamienia nieudany atak w unieruchomienie |
| V | Flitwick | taktyk | szybkie zmiany planu |
| VI | Hagrid | obrońca | dużo osłon, wolne ciosy, daje czas |
| VI | Sprout | kontroler | plącze i leczy się w tym czasie |
| VI | Snape | kontratakujący | karze powtarzany rodzaj zaklęć |
| VI | Dumbledore | taktyk | plan w trzech krokach |
| VII | Tonks | nieprzewidywalny | potknięcie daje odsłonięcie |
| VII | Bill | łowca słabości | zdejmuje przygotowaną ochronę |
| VII | Moody | agresor | naciska, ale pilnuje obrony |
| VII | Odbicie | taktyk | używa stylu, którym grasz najczęściej |

Zmiana rywala nie wymaga nowej fabuły: drabinki zostają takie same. Stworzenia dostają proste style zgodne z naturą (zbroja i sidła bez adaptacji, bo nie myślą). **Strażnik i Voldemort zachowują obecne zasady.**

## 5. Adaptacja

Rywal pamięta sześć ostatnich ruchów. Gdy zauważy nawyk, dzieje się to w trzech krokach:

1. **Zauważa.** Ekran pokazuje zapowiedź, np. „Cedrik widzi, że czekasz za osłoną”, oraz krótką wskazówkę.
2. **Zmienia plan od następnej tury**, na najwyżej trzy tury.
3. **Wraca do swojego stylu.** Ten sam nawyk może zauważyć ponownie najwcześniej po czterech turach.

| Nawyk | Próg | Odpowiedź rywala | Co działa |
| --- | --- | --- | --- |
| Częsta osłona | 3 z 6 ruchów | atak przełamujący: osłona liczy się w 70% | unik, przerwanie, atak |
| Częsty unik | 3 z 6 | szeroki impuls | osłona, przerwanie |
| Ten sam czar | 2 z 4, także na przemian | przygotowuje kontrę | inny rodzaj zaklęcia |
| Ten sam rodzaj zaklęć | 4 z 6 | ten rodzaj działa w 80% | zmiana rodzaju |
| Same ataki | 5 z 6 | kontratak po trafieniu | jedna tura obrony |
| Częste Skupienie | 3 z 6 | przyspiesza i naciska | Skupienie po udanym uniku |

**Granice:**
- Adaptacja nigdy nie zeruje ruchu ani nie działa z zaskoczenia.
- Najsilniejsza kara to 60% siły, czyli tyle, ile dziś za powtórkę. Kary się nie mnożą: liczy się jedna, największa.
- Naraz działa jeden plan. W pierwszym roku rywale zauważają najwyżej jeden nawyk w walce.
- Rywal korzysta wyłącznie z tego, co już się stało. Nie zna Twojego przyszłego ruchu.

**Zmęczenie rywala.** Impuls i seria ataków zużywają oddech. Wyczerpany rywal musi odpocząć i jest wtedy **odsłonięty** przez jedną turę. Widać to na ekranie.

## 6. Koncentracja

Zostaje skala 0–3 i pełna koncentracja działająca jak dziś. Dochodzi jedno znaczenie: mocna magia jej potrzebuje.

| Zaklęcia bojowe | Przykłady | Koncentracja |
| --- | --- | --- |
| Proste, do 6 EM | Protego, Expelliarmus, Aguamenti, Glacius, Diffindo, Depulso | niepotrzebna |
| Średnie, 7–8 EM | Reducto, Avis, Evanesco, Immobulus | niepotrzebna |
| Zaawansowane, 9–10 EM | Bombarda, Confringo, Defodio, Solem | 1 punkt |
| Mistrzowskie, od 11 EM | Expulso, Baubillious | 2 punkty |

- Zaklęcie zużywa te punkty. **Gdy ich brakuje, nadal działa, ale w 75%.** Nic nie jest zablokowane.
- Opanowanie od 75 obniża wymaganie o 1. Pasująca specjalizacja także, razem najwyżej o 1.
- Czysty unik i Skupienie dają punkt jak dziś. Punkt daje też osłona, która zatrzyma cały impuls.
- Zaklęcia obronne i lecznicze nie wymagają koncentracji, żeby słabsza postać mogła się bronić.
- **Twoje zmęczenie:** trzecie zaklęcie z dwóch najwyższych grup w pięciu ruchach kosztuje 2 EM więcej. Ekran uprzedza o tym przed wyborem.

Nauka zaklęć, próby i poziomy opanowania się nie zmieniają.

## 7. Synergie

**Już istnieją i zostają:** Aguamenti i Glacius (unieruchomienie), unieruchomienie i Reducto lub Defodio, podpalenie i Confringo, podpalenie i Aguamenti, przemoczenie i Baubillious, Wingardium Leviosa i Descendo, Avis i Oppugno, łamanie osłon i pancerza, Accio na osłonę, Impedimenta na skrócenie dystansu.

**Nowe, każda z prostym uzasadnieniem:**

| Rola | Połączenie | Skutek |
| --- | --- | --- |
| Wykorzystanie słabości | rywal odsłonięty, potem proste zaklęcie | +40%; zaawansowane +15% |
| Obrona | pełny blok impulsu | rywal odsłonięty |
| Obrona | czysty unik szybkiego ataku | koncentracja, jak dziś |
| Otwarcie | Expelliarmus, potem Accio | rozbrojenie trwa turę dłużej, raz w walce |
| Otwarcie | Impedimenta lub Arresto, potem Diffindo | +4, spowolniony cel trudniej unika |
| Odpowiedź na stan | podpalenie, potem Ventus | +4, wiatr podsyca ogień |
| Odpowiedź na stan | przemoczenie, potem Ventus | spowolnienie, mokry cel marznie |
| Usunięcie efektu | Finite Incantatem na przygotowany plan rywala | plan kończy się turę wcześniej |

Dzięki odsłonięciu Stupefy, Diffindo czy Depulso mają swoje miejsce w siódmym roku. Lista synergii trafi do opisu zaklęcia po jego poznaniu. Nazwy zaklęć w grze zostają bez zmian.

## 8. Balans lat

**Zasada:** trudność rośnie przez zachowanie rywala. Zdrowie nie rośnie ponad obecne.

Dwie zmiany liczbowe, sprawdzone próbami z punktu 3:
- w walce punkty cechy powyżej 8 liczą się w 40% (obrażenia i osłona; leczenie, zapas zdrowia i energii oraz inicjatywa bez zmian),
- zdrowie rywala rośnie o 7% na poziom zamiast 15%.

W próbie na trzech stylach (nauka, towarzystwo, czarna magia) nie zmieniło to wyniku walki z Voldemortem: ekspert 100%, przeciętny 0–12%, tak jak dziś. Strażnika i stworzenia z pierwszego roku zmierzymy w kroku 6.

| Rok | Charakter turnieju | Czego uczy | Przeciętny gracz | Postać zrównoważona, ekspert | Jeden czar |
| --- | --- | --- | --- | --- | --- |
| I | atak i obrona | osłona na impuls, unik na atak | 75–90% | od 90% | do 40% |
| II | rozpoznawanie zamiarów | sekwencje ruchów rywala | 65–80% | od 85% | do 25% |
| III | kontrola | usuwanie efektów, dystans | 60–75% | od 80% | do 10% |
| IV | zasoby | energia, koncentracja, zmęczenie | 55–70% | od 75% | do 5% |
| V | kontry i adaptacja | zmiana planu po zapowiedzi | 50–65% | od 70% | do 5% |
| VI | wieloetapowe strategie | odczytanie planu w trzech krokach | 45–60% | od 65% | do 5% |
| VII | wszechstronność | wszystko naraz | 40–55% | od 60% | do 5% |

To cele do pomiaru, a nie obietnice. „Przeciętny” odnosi się do postaci, która uczy się zaklęć (styl nauka). Dodatkowo:
- walka eksperta trwa 8–16 tur zamiast 5–7,
- finał nie jest łatwiejszy niż pierwsza runda, a kolejne rundy różnią się najwyżej o 20 punktów,
- postać towarzyska przestaje mieć wynik bliski zera: cel to co najmniej 25% na walkę,
- dwa czary na zmianę wygrywają rzadziej niż przeciętna gra.

**Przegrana nadal nie blokuje historii** i nadal można próbować następnego dnia.

### Analiza po pojedynku

Karta pokazuje się po walce i można ją zamknąć jednym dotknięciem:
- dwie najskuteczniejsze decyzje,
- wykorzystane i przegapione okazje,
- główny błąd, np. „Cztery razy osłona z rzędu, a rywal zapowiedział przełamanie”,
- po przegranej: co ją spowodowało i jedna wskazówka.

Tekst powstaje z liczników walki, bez ocen gracza i bez form zależnych od płci. Analiza nie daje żadnych premii.

## 9. Zmiany plików

| Plik | Zmiana |
| --- | --- |
| `src/duelStyles.ts` (nowy) | osiem stylów, przypisanie do rywali, sekwencje |
| `src/duelAdapt.ts` (nowy) | rozpoznawanie nawyków, plany, zapowiedzi |
| `src/duelReview.ts` (nowy) | analiza po walce |
| `src/enemyAI.ts` | wybór zamiaru korzysta ze stylu i planu |
| `src/combat.ts` | odsłonięcie, koncentracja, zmęczenie, synergie, przyrost cech, liczniki, sprawdzanie zapisu |
| `src/combatEffects.ts` | nowy efekt „odsłonięcie” |
| `src/enemies.ts` | korekta liczb i kolejności trudności |
| `src/tournament.ts` | opis charakteru roku, bez zmiany nagród i drabinek |
| `src/DuelScreen.tsx`, style | zapowiedź, stan rywala, wymagana koncentracja, karta analizy |
| `src/engine.ts` | jedno opcjonalne pole z ostatnią analizą |
| `src/combatSim.ts`, `scripts/` | sposoby gry z audytu jako stałe narzędzie |
| `docs/` | raport, kanon mechanik, handoff |

### Kolejność prac

Każdy krok to osobna gałąź i osobny pomiar. Następny zaczyna się dopiero wtedy, gdy poprzedni przechodzi testy.

| Krok | Zakres | Sprawdzenie |
| --- | --- | --- |
| 1 | Liczniki i analiza po walce | wyniki walk identyczne jak dziś |
| 2 | Style rywali | każdy styl gra mierzalnie inaczej |
| 3 | Adaptacja, oddech i odsłonięcie | zapowiedź zawsze przed skutkiem |
| 4 | Koncentracja | mocny czar bez przygotowania nie jest najlepszym otwarciem |
| 5 | Synergie | żadne połączenie nie wygrywa samo |
| 6 | Balans lat i ekran na telefonie | cele z punktu 8 |
| 7 | Wydanie lokalne 1.6.0, raport, handoff, podgląd | pełny audyt |

## 10. Testy i ryzyko dla zapisów

### Strategia testowania

- **Jednostkowe:** każdy styl, próg adaptacji, synergia i wymaganie koncentracji.
- **Zasady nienaruszalne:** na tysiącach walk z różnym ziarnem sprawdzamy, że zapowiedź poprzedza skutek, ruch nigdy nie jest zerowany, każda walka się kończy, a ponowne wczytanie daje ten sam wynik.
- **Balans:** osiem stylów, siedem lat, cztery sposoby gry i kilka rozdań cech, porównane z bazą z audytu.
- **Regresja:** pełny zestaw 1264 testów i 32 rozgrywki siedmioletnie po ostatnim kroku.
- **Zapisy:** walki zapisane w 1.5.0 w różnych turach, dla różnych przeciwników, wczytane i dokończone.
- **Ekran:** Chromium w szerokości telefonu, duży tekst, czytnik ekranu. WebKit w CI po 1 stycznia. Fizyczny iPhone tylko wtedy, gdy zrobisz to Ty.

### Ryzyko dla zapisów

| Ryzyko | Zabezpieczenie |
| --- | --- |
| Walka rozpoczęta w 1.5.0 nie ma nowych pól | pola są opcjonalne, uzupełniane przy pierwszej turze |
| Stara walka toczyłaby się na mieszanych zasadach | znacznik zasad w walce: rozpoczęta wcześniej kończy się po staremu |
| Uszkodzony lub ręcznie zmieniony plik | każde nowe pole ma zakres i limit długości |
| Rozmiar zapisu | tylko ostatnia analiza i sześć ruchów, poniżej 2 KB |
| Wygrane turnieje i dziedzictwo | flagi i nagrody bez zmian, nikt nic nie traci |
| Trwający turniej | zachowuje rundę, następna walka ma nowe zasady |
| Finał i zakończenia | warunki bez zmian; wynik walki z Voldemortem może się różnić od dzisiejszego najwyżej o 10 punktów, inaczej krok wraca do poprawy |
| Zamrożone wybory pierwszego roku | nie są dotykane |

### Pozostałe ryzyka

- **Zbyt dużo informacji na ekranie telefonu.** Zapowiedź i stan rywala zajmą jedno miejsce, bez nowych pasków.
- **Boty nie są ludźmi.** Ostatnie słowo ma Twoja próba w podglądzie, a liczby można później skorygować.
- **Postacie z jedną bardzo wysoką cechą stracą część siły pojedynczego czaru.** Dlatego przyrost cech wymaga Twojej zgody.

## 11. Decyzje do zatwierdzenia

| Nr | Decyzja | Propozycja |
| --- | --- | --- |
| 1 | Słabszy przyrost cech powyżej 8 w walce, razem z mniejszym zdrowiem rywali | tak |
| 2 | Mocne zaklęcia wymagają koncentracji, bez niej działają w 75% | tak |
| 3 | Zasady 1 i 2 obejmują też istniejące postacie; wygrane turnieje zostają | tak |
| 4 | Style i krótkie zapowiedzi rywali (około 60 zdań, bez nowej fabuły) | tak |
| 5 | Voldemort zostaje tak trudny jak dziś | tak, wrócimy do tego w 1.10.0 |
| 6 | Drobna poprawka: 29 wpisów w rodzaju męskim na neutralne, bez zmiany treści | tak |

Po akceptacji zaczynam od kroku 1. Wersji 1.7.0 i dalszych nie ruszam.
