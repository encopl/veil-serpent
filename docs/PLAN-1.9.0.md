# Projekt 1.9.0: Siedem różnych żyć

Projekt do zatwierdzenia przez Enco. **Nie ma jeszcze żadnego kodu gry.** Punkt odniesienia: `1.8.0-beta.1`. Decyzje są w [sekcji 11](#11-decyzje-dla-enco).

## 0. W skrócie

- **Główna droga:** od roku III wybierasz jedną z sześciu specjalizacji. Tylko w niej można zostać Mistrzem. Dziś każdy może zostać Mistrzem prawie wszystkiego.
- **Droga działa także poza walką:** własne rozwiązania w questach, własna historia i własna słabość.
- **Dom żyje przez wszystkie lata.** Dziś po pierwszym roku nie ma ani jednego własnego wątku.
- **Charakter liczony z decyzji.** Obecne liczby u prawie każdego kończą na tym samym maksimum.
- **Walka dla każdej cechy.** Dziś Kontrola jest wyraźnie najlepsza.
- **Osiągnięcia i archiwum** ukończonych historii, z porównaniem dwóch postaci.

Bez ósmego roku, bez przenoszenia siły między postaciami i bez zmian w nauce zaklęć. Warunki dziewięciu zakończeń zostają.

## 1. Co pokazał audyt

Osiem stylów gry w czterech domach, po siedem lat. Porównania scen pomijają gracza, który robi tylko główną fabułę.

| Sprawdzone | Wynik |
| --- | --- |
| Te same sceny questów: ten sam styl, inny dom | **89%** |
| Te same sceny questów: ten sam dom, inny styl | **79%**, ale tylko 34% tych samych decyzji |
| Własne wątki domu w latach II–VII | **0**. Wszystkie cztery questy domów i sceny domów są w roku I. Później dom widać w drużynie, tabelach i nazwach |
| Biegłość 60, czyli poziom Mistrza | aktywna postać ma ją w **2–5 z 6** ścieżek już po roku I, a po roku III w **czterech albo pięciu** |
| Punkty talentów po siedmiu latach | 40–44, a **wszystkie sześć drzewek kosztuje 42** |
| Wybory w questach zależne od specjalizacji lub talentu | **12 z 2007**, w tym żaden w latach V–VII |
| Ścieżki, które mają takie wybory | tylko badacz, uzdrowiciel, transmuter i obrońca |
| Współczucie na koniec gry | **20 na 20 u duszy towarzystwa i u bota ciemnej drogi** |
| Archiwum ukończonych historii, osiągnięcia | brak |

**Wniosek:** dwie osoby różnią się decyzjami, ale nie tym, **kim jest ich postać**.

### Charakter jest w decyzjach, a nie w liczbach

Cechy charakteru rosną do 20 i u wszystkich się tam zatrzymują. Gdy jednak policzyć, **jaką część okazji** do danego zachowania gracz wykorzystał, różnica jest ogromna:

| Styl | Współczucie | Uczciwość | Ambicja | Władza |
| --- | --- | --- | --- | --- |
| Dusza towarzystwa | 70% | 54% | 2–3% | 8% |
| Pilny uczeń | 41% | 42% | 36% | 21–36% |
| Podwójna gra | 39–40% | 34–38% | 49–54% | 49–51% |
| Ciemna droga | 8–9% | 9% | 93–94% | 98% |

### Kontrola wygrywa wszystko

Kontrola daje naraz więcej energii, mocniejszą tarczę i najtańsze ataki. Ta sama postać z roku VII, po dwadzieścia walk turniejowych, połowa punktów w jednej cesze, talenty jednej pasującej ścieżki (Percepcja żadnej nie ma), wszystkie czary na 80. Gra bezbłędny bot:

| Główna cecha | Dziś | Prototyp z sekcji 6 |
| --- | --- | --- |
| Kontrola | 100% | 100% |
| Moc | 20% | 100% |
| Intelekt | 10% | 100% |
| Determinacja | 30% | 100% |
| Empatia | 0% | 100% |
| Percepcja | 0% | 85% |

**Wcześniej tego nie zauważyłem.** Boty ze wszystkich symulacji od 1.6.0 oddawały większość punktów Kontroli, więc tabele wyglądały dobrze.

### Znalezione przy okazji

Talent „Zatarte ślady” i jedna klasa mistrzowska nadal opisują Crucio, którego nikt się nie nauczy. Poprawię opisy, a działanie i starsze zapisy zostają.

## 2. Główna droga

- **Wrzesień roku III:** rozmowa z opiekunem domu i wybór głównej drogi. Można odłożyć ją na później.
- **Talent Mistrza tylko w głównej drodze.** Talent Znawcy w głównej i w jednej drugiej. Niższe talenty bez ograniczeń.
- **Przed wyborem** można mieć najwyżej jeden talent Mistrza.
- **Zmiana drogi** jest możliwa raz w roku, we wrześniu. Kosztuje dwie pory i zostaje w kronice.
- **Wolne punkty** w latach IV–VII wydaje się na cztery **umiejętności drogi**. Każda to wybór jednej z dwóch i działa poza walką. Razem 48 w grze.
- **Starsze postacie** nie tracą żadnego talentu, nawet jeśli mają ich więcej, niż pozwala nowa zasada.

| Droga | Co umie poza walką | Słabość | Pytanie jej historii |
| --- | --- | --- | --- |
| **Pojedynkowicz** | rozstrzyga spór honorowym pojedynkiem, na który obie strony się zgadzają | ludzie sprawdzają się na Tobie, także słabsi | Czy przegrać celowo, jeśli to komuś pomoże? |
| **Obrońca** | bierze na siebie cudze ryzyko albo karę | trudno mu przyjąć pomoc | Kogo osłaniasz, kiedy oni tego nie chcą? |
| **Uzdrowiciel** | widzi, kto ukrywa ból, i umie go zapytać | pacjenci przychodzą, kiedy brak czasu | Czy leczyć kogoś, kto skrzywdził innych? |
| **Mistrz transmutacji** | buduje przejście, schronienie albo zastępstwo | naprawia rzeczy zamiast rozmawiać | Czy naprawiać coś, co ktoś chciał zniszczyć? |
| **Badacz magii** | sprawdza źródło i obala fałszywy dowód | wie rzeczy, których ludzie nie chcą słyszeć | Czy opublikować prawdę, która zaszkodzi niewinnym? |
| **Czarnoksiężnik** | rozpoznaje klątwy, układy i ich prawdziwą cenę | ludzie milkną, kiedy wchodzi | Do czego wolno użyć zakazanej wiedzy? |

**Droga nie jest moralnością.** Czarnoksiężnik może całe życie zdejmować cudze klątwy, a uzdrowiciel może szantażować pacjentów. Crucio pozostaje niedozwolone.

### Treść dróg

- **48 nowych wyborów**, po osiem na drogę, dopisanych na końcu list w istniejących questach lat III–VII. Wybór drogi prowadzi do innego przebiegu, a nie do większej nagrody. Droga bez wymagań zawsze zostaje.
- **24 krótkie sceny**, po jednej w latach III, IV, VI i VII dla każdej drogi. Tu widać także jej słabość.
- **6 średnich questów** w roku V, po jednym na drogę, każdy z trzema zakończeniami.
- **Rok VII pamięta:** zakończenie questa drogi zmienia jedną scenę przed finałem i jedno zdanie epilogu.

## 3. Domy

Każdy dom dostaje jedną historię na sześć lat. Dom nie decyduje, czy postać jest dobra.

| Dom | Historia | O co się spieracie |
| --- | --- | --- |
| **Gryffindor** | **Księga wyzwań.** Kto się wpisze, musi zrobić, co obiecał. Ktoś wpisuje Twoje nazwisko. | Gdzie kończy się odwaga, a zaczyna wstyd przed odmową? |
| **Slytherin** | **Lista przysług.** Dom pamięta, kto komu jest winien. Na liście jest dług, o którym nic nie wiesz. | Czy przysługa to troska, czy smycz? |
| **Ravenclaw** | **Pytania kołatki.** Kołatka zaczyna pytać o rzeczy, które ktoś chciał ukryć. | Czy każda prawda należy do wszystkich? |
| **Hufflepuff** | **Rachunek ze spiżarni.** Ktoś ciągle bierze i nigdy nie prosi. | Ile razy można wybaczyć tej samej osobie? |

- **48 wydarzeń**, po dwa rocznie w latach II–VII w każdym domu: obowiązki, wspólna praca, spory i rywalizacja z innymi domami.
- **8 średnich questów**, po jednym w roku IV i VI w każdym domu.
- **Odznaka prefekta w roku V.** Można ją przyjąć, odrzucić albo wskazać kogoś innego. Prefekt ma obowiązki i nie może udawać, że czegoś nie widział. Premii do walki nie ma.
- Każda decyzja ma obrońców po obu stronach. Każda droga, charakter i zakończenie pozostają dostępne w każdym domu.

## 4. Kim się stajesz

Gra czyta zapisane decyzje i nazywa jeden z sześciu profili: **odważny idealista, lojalny przyjaciel, pragmatyczny badacz, ambitny oportunista, spokojny obrońca, bezwzględny zdobywca władzy.** Kto nie pasuje do żadnego, dostaje opis „własna droga”.

- Profil liczy się z **wykorzystanych okazji** i mocniej z ostatnich dwóch lat, więc może się zmienić.
- Karta postaci pokazuje profil i **trzy decyzje, z których wynika**.
- **36 reakcji** w latach III–VII: ta sama scena zaczyna się inaczej, bo rozmówca ma inne oczekiwania.
- **Niczego nie blokuje i nic nie daje.** Obecne cechy, warunki questów i Cień zostają bez zmian.

## 5. Osiągnięcia

**24 tytuły** wynikające z czynów, na przykład mistrz pojedynków, wybitny uczeń, uzdolniony alchemik, opiekun stworzeń, obrońca przyjaciół, wybitny sportowiec, samotny uczony, absolwent, który wybrał własną drogę.

- **Bez premii.** Tytuł pokazuje, co się wydarzyło.
- Część wyklucza się nawzajem, więc jedna postać nie zbierze wszystkich.
- Niezdobyte są widoczne tylko jako liczba, bez nazw zdradzających fabułę.
- Liczą się z zapisu, więc starsze postacie dostaną swoje od razu.

## 6. Walka

**Zasada:** nie osłabiam Kontroli ani nie podnoszę zdrowia rywali. Wzmacniam pozostałe pięć cech.

> Najwyższa cecha postaci zastępuje brakującą w 80%, zarówno przy sile czarów i osłon, jak i przy energii.

Kto ma wysoką Moc, dostaje więc prawie tyle energii co mistrz Kontroli. Specjalista nadal jest lepszy we własnych czarach.

Prototyp z przeciętnym graczem, który czyta opis, ale nie liczy skutków. Zakres to najsłabsza i najsilniejsza z sześciu cech:

| Rok | Dziś | Prototyp |
| --- | --- | --- |
| III | 5–83% | 45–93% |
| V | 0–28% | 40–83% |
| VII | 0–10% | **0–3%** |

- **Rok VII pozostaje problemem.** Bezbłędny gracz wygrywa, a przeciętny z jedną drogą prawie nigdy. Dotychczasowe 50% dotyczyło postaci z niemal wszystkimi punktami w Kontroli. To trzeba dostroić podczas prac.
- **Słabsze zaklęcia:** każda droga dostanie dwa proste czary z roku I lub II, które zachowają sens w roku VII.
- **Przegrana:** dalej kosztuje tylko czas. Turniej można powtarzać następnego dnia.
- Walki rozpoczęte przed aktualizacją kończą się na dawnych zasadach. Strażnika i Voldemorta sprawdzę osobno.

## 7. Archiwum ukończonych historii

- Na ekranie głównym osobna półka **„Ukończone historie”**: portret, dom, droga, profil i tytuł zakończenia.
- Można otworzyć kronikę, epilog i zakończenia własnych wątków.
- **Porównanie dwóch postaci** rok po roku: gdzie zdecydowały inaczej i co z tego wynikło.
- Finałów, których nikt jeszcze nie widział, gra nie wymienia ani nie podpowiada.
- Kopie z końca roku chowają się pod swoją postacią. **Niczego nie usuwam.**
- Opcjonalnie, domyślnie wyłączone: przy wyborze widać, że inna Twoja postać już go podjęła. Pomaga świadomie zagrać inaczej.
- Nowa postać zawsze zaczyna od Lumos, bez żadnego bonusu.

## 8. Czego to nie zmieni

- **Główna fabuła jest wspólna.** Przy innym domu i innej drodze spodziewam się spadku wspólnych scen z 89% do około 80%, a nie do połowy.
- Większa różnica wynika z decyzji, a nie z samego wyboru domu.
- Rok I zostaje bez zmian, bo jego questy są zamrożone. Pierwsza różnica domu pojawi się w roku II, a drogi w III.
- To dużo nowego tekstu: 14 questów i około 160 krótszych scen, wyborów i reakcji. Pisze go Claude, więc Twoja lektura będzie potrzebna.

## 9. Czas i zapisy

- Dom i droga zajmują razem około **3 pór rocznie**, a w latach z questem do 8. Towarzyski gracz ma w roku VII 119 wolnych pór.
- Nowe pole w zapisie jest opcjonalne. Starsza postać wybiera drogę przy pierwszym wrześniu od roku III albo od razu, jeśli jest dalej.
- Historia domu zaczyna się od bieżącego roku, z krótkim streszczeniem.
- Postać po finale nie zmienia zakończenia ani kroniki. Dostaje tylko profil, tytuły i miejsce w archiwum.

## 10. Kroki i cele

1. Równowaga cech i ograniczenie talentów, z symulacjami.
2. Główna droga, umiejętności i 24 sceny. **Podgląd dla Ciebie, praca idzie dalej.**
3. Sześć questów dróg i 48 wyborów.
4. Domy: 48 wydarzeń, 8 questów i odznaka prefekta.
5. Profile i reakcje.
6. Osiągnięcia, archiwum i porównanie.
7. Symulacje, pełne testy, raport i przerwa na Twoją decyzję.

**Cele do sprawdzenia:**

- wspólne sceny przy innym domu i innej drodze: najwyżej 82%,
- co najmniej 40 chwil w jednym przejściu, których nie zobaczy postać z innego domu i innej drogi,
- wszystkie dziewięć zakończeń osiągalne w każdym domu i na każdej drodze,
- bezbłędny gracz wygrywa w każdym roku co najmniej 80% walk każdą z sześciu cech,
- przeciętny gracz w roku VII: co najmniej 25% każdą drogą, a drogi różnią się najwyżej o 25 punktów,
- pilny uczeń nadal poznaje 71 zaklęć, a towarzyski 22–26,
- sześć stylów botów daje co najmniej cztery różne profile, a dusza towarzystwa i ciemna droga zawsze inny,
- wczytują się zapisy ze wszystkich wcześniejszych wersji, a żadna postać nie traci talentu.

## 11. Decyzje dla Enco

Proponuję przyjąć wszystkie osiem.

1. **Jedna główna droga od roku III** i tylko w niej talent Mistrza. Starsze postacie zachowują wszystko.
2. **Sześć historii dróg:** 6 questów, 24 sceny, 48 wyborów i 48 umiejętności.
3. **Cztery historie domów:** Księga wyzwań, Lista przysług, Pytania kołatki i Rachunek ze spiżarni. Razem 8 questów i 48 wydarzeń.
4. **Odznaka prefekta** w roku V, do przyjęcia, odrzucenia lub oddania.
5. **Profil charakteru z decyzji,** bez premii i blokad.
6. **Wzmocnienie pięciu słabszych cech** w walce zamiast osłabiania Kontroli. Walki staną się łatwiejsze dla większości postaci.
7. **24 tytuły bez premii** i bez podpowiadania fabuły.
8. **Archiwum z porównaniem** i opcjonalnym znakiem przy wyborach innych postaci.

---

*Skąd liczby: `scripts/lives-audit.mjs` (32 przebiegi po siedem lat), `scripts/lives-duels.mjs` (walki) oraz odczyt questów. Prototyp walki powstał poza kodem gry. Próby walk są małe: 12–40 na wynik, więc różnice poniżej około 15 punktów nic nie znaczą.*
