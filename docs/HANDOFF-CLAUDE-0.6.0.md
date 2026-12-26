# Veil of the Serpent — zlecenie implementacyjne 0.6.0

**Status:** zatwierdzone przez Enco: wykonać etap lub przygotować instrukcje dla Claude'a. Ten dokument jest specyfikacją do implementacji, nie raportem wykonanej wersji. Punkt wyjścia: `main`, package.json 0.5.0, 40 questów z pakietów 01–10. Gra mobilna PWA offline w języku polskim. Nie publikować ani scalać bez zgody Enco.

## 1. Cel
Wykorzystać istniejące systemy RPG w fabule: wybory zależne od nauki i rozwoju, realnie rozgałęzione scenariusze, pamięć świata. Zachować pierwszoroczny program nauki, znane postacie książkowe i filmowe, własne wydarzenia oraz tajemnicę Głosu i osoby pukającej za pieczęcią. Nie odtwarzać fabuł książek ani gier, ich dialogów, grafik czy muzyki. Nie wprowadzać obowiązkowych zakupów, API ani rozgrywki zależnej od czasu rzeczywistego.

### Definicja zakresu
- 16 autorskich questów w pakietach 11–14, 4 w każdym; 56 questów łącznie po etapie.
- Minimum 20 różnych **wyborów** wymagających zaklęcia; minimum 12 wyborów sprawdzających atrybuty, minimum 6 opcjonalnych walk w różnych questach. Każde użycie magii ma własny wynik fabularny, nie tylko premię liczbową.
- Minimum 10 nowych questów reaguje na konkretne zakończenie jednego wcześniejszego questa. Nie liczyć dwukrotnie tej samej zależności w obrębie jednego questa.
- 3 rozróżnialne zakończenia na każdy średni/długi quest. W każdym przynajmniej jedno rzeczywiste rozgałęzienie (różny identyfikator następnej sceny albo zakończenia po drodze), nie tylko dopisane zdanie.
- Każda scena ma co najmniej jedną odpowiedź bez warunku, walki i kosztu EM. Nie wymuszać uczenia jednego czaru ani wyboru specjalizacji. Ścieżka bez przemocy nie musi być łatwiejsza, ale musi umożliwiać ukończenie.
- Wszystkie 40 poprzednich questów oraz ich zapisy pozostają ważne. Nie zmieniać ich ID, ID scen/zakończeń, kolejności wyborów ani semantyki wcześniejszych flag bez planu migracji.

## 2. Audyt i implementacja silnika (PR A, przed treścią)
Przeczytaj docs/HANDOFF-CHATGPT.md, docs/HANDOFF-QUESTS-0.5.0.md, content/spell-progression.json, src/quests.ts, src/engine.ts, src/education.ts, src/talents.ts, src/spellcraft.ts, src/mentors.ts, src/darkArts.ts, src/enemies.ts oraz istniejące testy. Sprawdź najświeższy HEAD main i uruchom bazowe testy. Nie zakładaj, że nazwa pliku lub stan z handoffu pozostał niezmienny.

**Stan zweryfikowany w src/quests.ts 0.5.0:** istnieją Condition, QuestEffects, questStatus, questScene, meets, choiceVisible, questBlocked, questAct, questFightDone, validateQuests. Pakiety są importowane przez import.meta.glob. Silnik już interpretuje flagi, próg miesiąca i etapu, dom, podejrzenia, relację oraz poprzednie zakończenie. Sam zużywa EM i zwiększa mastery znanego zaklęcia o 10 po rzuceniu w scenie. Rekord wyboru zawiera identyfikator sceny i indeks. Walka przechowuje akcję jako encounter. Nie buduj drugiego równoległego silnika.

### 2.1 Warunki
Rozszerz Condition i meets (wszystkie pola koniunkcja, any alternatywa zagnieżdżona):
- attr: Partial<Record<Attribute,number>>, porównanie p.attrs, >=.
- levelMin: porównanie p.level.
- moral: Partial<Record<Moral,number>>, p.morals, >=; zakres progów -20..20.
- lessons, knowledge, practice: Partial<Record<SubjectId,number>>; użyj istniejącego progress(p,subject) w education.ts (uwzględnia wcześniejsze flagi), a nie bezpośrednio school.subjects, aby nie pominąć starych zapisów.
- mastery: Partial<Record<SpellId,number>>; zaklęcie musi być faktycznie znane (p.spells[id] !== undefined), także przy progu zero. Zakres 0–100; brak zaklęcia nie spełnia warunku.
- talent: TalentId; hasTalent(p,id) z talents.ts.
- affinity: Partial<Record<SpecId,number>>; użyj rzeczywistej funkcji obliczania biegłości z talents.ts, nie twórz drugiej wartości w zapisie.
- mentorTrust: Partial<Record<MentorId,number>>; użyj istniejącego odczytu mentora, bez mutowania stanu.
- flagsNone: lista flag, żadna obecna. Potrzebne do wariantów negatywnych.
Zachowaj dotychczasowe warunki. Nie implementuj niepotrzebnych efektów coins, tonic, trace, suspicion, mastery bonus ani nowego RNG tylko dla liczby funkcji. Jeśli treść potrzebuje nowego mechanizmu, najpierw opisz i przetestuj.

Warunki mają być czyste: nie zapisuj stanu przy renderowaniu, nie zużywaj czasu, nie wywołuj losowania. Wymagania nieznane lub błędne mają zostać odrzucone przez walidator danych przy testach/buildzie; nie mogą po cichu oznaczać true. Testy: poniżej progu, dokładnie na progu, powyżej, brak pola w starym zapisie, różne any AND i OR. Wybór z potrzebnym zaklęciem sprawdza jednocześnie znajomość, EM, warunek i lokalizację. UI jasno rozróżnia nieznane zaklęcie od braku energii; nie zdradza ukrytych zdrad ani przyszłych zakończeń. Decyzja narracyjna może być ukryta, ale znana metoda magiczna z niewystarczającym EM powinna pokazać przyczynę blokady.

### 2.2 Trwałość i porażki
Zachować zapis i import wersji 0.5.0 przed, w trakcie, i po walce. Sprawdź podwójne dotknięcie, ponowienie po odświeżeniu, ten sam indeks dla różnych scen, naliczenie kosztu EM, +10 mastery, XP i punktów dokładnie raz. W szczególności sprawdź reakcję questFightDone po zwycięstwie i przegranej, idempotencję wyniku walki oraz zachowanie czasu zgodnie z konwencją pozostałych aktywności. Nie przenoś ponownie gracza do zakończonego questa. Nie zamieniaj porażki w automatyczny restart; kontynuacja przegranej ma być rzeczywiście odrębną sceną.
Puchar Domów ma już zamrożony wkład po zakończeniu roku: nie pozwól questom dopisywać nagród do historycznego wyniku ani zwiększać go bez końca.
Nie zmieniaj zapisów Dexie ani schematu gracza, jeśli nowe warunki są wyłącznie odczytem istniejącego stanu. Nie usuwać questów z mapy zapisów.

### 2.3 Nauka zaklęć pozostaje wymagająca
Nowa postać zna tylko Lumos. Progi i sesje w spell-progression.json to źródło prawdy. Nie ucz zaklęcia za zakończenie questa, przez flagę, nowy talent, demonstrację nauczyciela ani automatyczny grant. Zaliczenie sprawdzianu w queście może dać fabularne uznanie, ale nie zastępuje formalnych zajęć lub sesji nauki. Użycie zaklęcia jest dostępne dopiero po jego poznaniu; kontrola mistrzostwa dotyczy znanego czaru. Nawet jeśli quest jest wcześniejszy niż miesiąc zaklęcia, wymagana jest ścieżka bez niego. Nie zabieraj poznanej magii ze starych poprawnych zapisów. Expulso i Crucio niedostępne do nauki w roku I; w nowej treści nie projektuj żadnej wymagającej ich opcji. Nie skracaj programu z powodu nowych questów.

## 3. Zlecenie fabularne (PR B i C)
Poniższe 16 projektów są zatwierdzonym kierunkiem; Claude pisze kompletne pliki JSON: content/quests/pakiet-11.json ... pakiet-14.json. Wszystkie ID questów z prefiksem v6-, wszystkie flagi q-v6-. Powiązania opcjonalne z wcześniejszymi questami muszą korzystać z rzeczywistych ID i zakończeń wymienionych poniżej. Nowy quest nie może wymagać odbycia wątku ekskluzywnego innego domu. Nie zamykać ważnych questów po przekroczeniu miesiąca. Miesiące oznaczają dolną granicę, 0 wrzesień – 9 czerwiec. W kryptach stageMin >=3. Giver zgodny z people.ts, lokacje i przeciwnicy zgodni z rejestrem. Magia w opisach wyborów odpowiada temu, co naprawdę robi zaklęcie. Przenoś walkę do lokacji, w której ma sens; walki szkolne nie wymuszają zakazanych czarów. 

### Pakiet 11 (tajemnice, 4 średnie)
**v6-corridor — Zakazany korytarz | harry | monthFrom 1, stageMin 1**
Harry znalazł przejście, ale za nim słychać uderzenia; okazuje się, że nie jest to dowód działalności Głosu, lecz zablokowany uchwyt starej instalacji. Sceny: oględziny w court → badanie w library lub rozmowa z Lupinem w hall → decyzja przy przejściu. Magia: light odsłania znak, unlock otwiera wyłącznie zwyczajny zamek; bez czaru można wezwać prefekta. Percepcja >=5 ujawnia ślady wcześniejszego użytkownika. Jeśli clock/off, dostępna metoda unieruchomienia mechanizmu z wcześniejszego doświadczenia. Finały: przejście zabezpieczone z nauczycielem / tajna notatka / ograniczone udostępnienie Harry'emu z ryzykiem osłabienia zaufania Lupina. Zapamiętaj, komu ujawniono trasę.

**v6-whisper-books — Księgi, które szepczą | hermione | monthFrom 2, stageMin 1**
Biblioteka: książki powtarzają cudze wypowiedzi i prowadzą do niesłusznego podejrzenia; źródłem jest urok zapamiętujący głosy. Trzy drogi do rejestru: rozpoznanie układu, wyciszenie (silence, od stycznia), użycie levitate do odsunięcia ksiąg. Opcjonalna walka books, wygrana daje obserwację mechanizmu, porażka oddzielną scenę z Pince. Intelekt >=5 albo wiedza charms >=25 rozpoznaje charakter echa. book/permission pozwala legalnie użyć zachowanego katalogu. Zakończenia: wyłączone z zabezpieczeniem cudzych informacji / udokumentowane bez rozgłosu / przekazane do badania z narażeniem prywatności.

**v6-stone — Ślad na kamieniu | luna | monthFrom 2, stageMin 3**
Luna zbiera odciski znaków; część wykonano później, aby wzbudzić sensację. Odmienne ścieżki: obserwacja na court, konfrontacja w hall, porównanie ksiąg w library. Light wydobywa płytki rysunek, repair łączy rozbite fragmenty zwykłej tabliczki bez odtworzenia brakujących fragmentów. Percepcja >=5 lub wiedza history >=25 oddziela autentyczny ślad od kopii. shoes/prevention daje dodatkowe świadectwo Luny o zachowaniu obserwatorów. Finały: jawne sprostowanie / ostrożna dokumentacja / badanie prywatne. Nie identyfikować Głosu.

**v6-guardian — Strażnik bez rozkazu | rook | monthFrom 5, stageMin 3**
Nowe zdarzenie po wcześniejszym wystąpieniu zbroi: nie chodzi o ten sam mechanizm i tę samą plakietkę; zbroja broni starej skrzyni z dokumentacją ćwiczeń. Wariant armour/off lub armour/study daje zapis poprzedniej próby, ale start jest możliwy bez niego. Magia ward (osłona przed ruchem), dispel (przerwanie uroku na skrzyni); kontrola >=5 lub mastery ward >=30 daje precyzyjniejszą opcję. Walka armour opcjonalna; wygrana ujawnia uszkodzony znak, przegrana powoduje odcięcie miejsca przez Lupina i ścieżkę analizy raportu. Finały: zabezpieczenie / szkolny eksperyment pod nadzorem / udostępnienie dokumentu zespołowi.

### Pakiet 12 (rywalizacja, 4 średnie)
**v6-duel-reputation — Pojedynek o reputację | dorian | monthFrom 3, stageMin 2**
Draco wyzywa gracza, bo inni przypisują mu cudze sukcesy. Odmienne cele: trening, publiczna próba, rozmowa przed świadkiem. Spell bind i ward mogą posłużyć do sprawdzianu bez walki (nie przyznają automatycznie zwycięstwa). Determinacja >=5 pozwala odmówić bez uległości. duel/practice daje wspólny plan ćwiczeń. Walka duel opcjonalna; porażka -> rozmowa bez publiczności, wygrana -> decyzja co zrobić z rozgłosem; finały: rywalizacja z zasadami / upokorzenie i wzrost strachu przy spadku zaufania / wzajemne uznanie bez pojedynku.

**v6-courage-limit — Granice odwagi | harry | monthFrom 3, stageMin 1**
Harry chce pomóc w usunięciu pnączy na dziedzińcu, ale traci czas próbując udowodnić odwagę przy widowni. Light odstrasza wrażliwe pnącza, flame tylko w wydzielonej propozycji pod nadzorem, diffindo od lutego do przecięcia wyłącznie odpowiednich fragmentów. Empatia >=5 pozwala odkryć przyczynę popisu. courage/voice jako opcjonalny argument dla Gryfonów, nie obowiązkowy dla innych domów. Snare opcjonalna walka; porażka to odsunięcie grupy i pomoc nauczyciela, zwycięstwo nie usprawiedliwia ryzykowania życiem innych. Finały: bezpieczne usunięcie / rozejście się i odbudowa zaufania / zdobycie rozgłosu kosztem relacji.

**v6-fair-win — Nieuczciwe zwycięstwo | cedric | monthFrom 5, stageMin 2**
Cedrik znajduje niespójny zapis punktów turnieju. Różne drogi do dowodu: jawna kontrola, rozmowa z rywalem, ponowna próba. Repair ujawnia układ dokumentu bez magicznego ustalania jego prawdziwości, dispel kończy urok maskujący tabliczkę. Intelekt >=5 lub knowledge history >=30 daje analizę chronologii. justice/facts lub tour-won zmienia dostęp do świadków. Opcjonalna walka z perrin w uczciwej powtórce, z wynikiem obu gałęzi odmiennym od badania dokumentu; porażka nie unieważnia dowodu. Finały: korekta / dobrowolne zrzeczenie się przywileju / ukrycie manipulacji i dług wobec rywala.

**v6-fred-debt — Dług wdzięczności | fred | monthFrom 2, stageMin 1**
Fred pomaga przy zgubionym szkolnym sprzęcie i prosi o przysługę: przeniesienie pudła na korytarz. Zawartość okazuje się żartem zagrażającym reputacji innej osoby. Levitate przenosi pudło, unlock otwiera zwykłe zamknięcie zamiast niszczyć sprzęt. Percepcja >=5 wykrywa ślad przygotowania. prank/truth pozwala przypomnieć wcześniejszą zgodę na sprostowanie. Finały: żart zmieniony za zgodą / przerwanie układu i chłodniejsza współpraca / ochrona Freda kosztem własnej uczciwości. Konsekwencję q-v6-fred-debt-... odczyta Flitwick w v6-precision.

### Pakiet 13 (wiedza, 4 średnie)
**v6-potion — Niebezpieczna receptura | crewe | monthFrom 3, stageMin 1**
Snape prosi o analizę fikcyjnej magicznej receptury; jeden błąd okazuje się celowym testem, drugi faktyczną pomyłką w opisie. Nie podawaj realnych niebezpiecznych instrukcji chemicznych. Magia light pozwala odczytać drobny zapis, aguamenti od marca rozwiązuje wyłącznie neutralny problem z naczyniem, nie leczy mieszaniny. Wiedza potions >=30 i mind >=5 dają różne metody. recipe/review pozwala prześledzić wcześniejszy rejestr. Finały: korekta z autorem / bezpieczne wstrzymanie ćwiczenia / przejęcie zasługi kosztem zaufania. Nie przyznawać zaliczenia szkolnego ani nauki czaru.

**v6-precision — Zaklęcie pod kontrolą | marrin | monthFrom 1, stageMin 1**
Flitwick sprawdza dokładność, nie siłę. Trzy stacje: levitate dla pióra, repair zwykłej ramki, light dla instrukcji; odrębne ścieżki ćwiczeń w zależności od umiejętności. Control >=5, mastery levitate >=20, talent quick-notes jako alternatywne metody. flitwick/record lub wynik v6-fred-debt zmienia ocenę odpowiedzialności za sprzęt (nie wynik egzaminu); zakończenia: samodzielna demonstracja / współpraca / konsultacja z nauczycielem. Brak czarów nie blokuje: można przygotować stanowisko i obserwować pokaz. Nie nadaje formalnego mastery poza zwykłym przyrostem przy rzuceniu.

**v6-roots — Zatrute korzenie | brant | monthFrom 4, stageMin 1**
Neville odkrywa chore rośliny, lecz przyczyną jest błędna identyfikacja, nie złośliwość ucznia. Light pomaga w oględzinach, diffindo od lutego może oddzielić specjalnie oznaczoną martwą część, aguamenti od marca tylko przy potwierdzonym zapotrzebowaniu. Empathy >=5 lub herbology knowledge >=30, talent guardian jako dodatkowa droga. seed/joint albo plants/mentor daje wcześniej zachowane próbki i rejestr. Opcjonalna walka snare w wydzielonej części szklarni, porażka -> wezwanie Sprout z dalszą ścieżką. Finały: ratowanie zagrożonej partii / izolacja dla ochrony pozostałych / raport z ujawnieniem błędu i kosztem dla reputacji.

**v6-transmutation — Cena przemiany | wray | monthFrom 2, stageMin 1**
McGonagall odkrywa źle odwróconą przemianę sprzętu ćwiczeniowego, ale ślad wskazuje, że problem wystąpił jeszcze przed zajęciami. Levitate bezpiecznie przenosi element, repair odnawia zwykłą ramę, dispel od stycznia wygasza osobny aktywny urok; żadne nie odwraca automatycznie transmutacji. Control >=5, practice transfiguration >=25, makeshift jako alternatywa. transfiguration/teacher lub repair/safe daje wcześniejszy protokół. Finały: zgłoszenie / izolacja / wspólna próba pod nadzorem z odmienną odpowiedzialnością.

### Pakiet 14 (konsekwencje, 2 długie i 2 średnie)
**v6-draco-promise — Obietnica Dracona | dorian | monthFrom 5, stageMin 10 | long**
Kolejna koperta nie jest dowodem tożsamości nadawcy, ale zmusza Draco do działania. 5–7 scen: koperta, wybór powiernika, niezależna weryfikacja dokumentu, konflikt z rodziną, decyzja i reakcja uczniów. Uzależnij realnie inną scenę od surname/boundary, surname/report lub surname/choice; brak ukończenia także ma inny, samodzielny punkt wyjścia. Light bada widoczny ślad, repair odtwarza tylko uszkodzoną okładkę. Mind >=5, rel dorian trust >=4 oraz loyalty moral >=3 jako odrębne opcje. Trzy zakończenia: granica wobec korespondencji / nadzór nauczyciela / zachowanie informacji i narastający koszt układu. Zachowaj wcześniejsze rozstrzygnięcie klucza.

**v6-neville-trust — Zaufanie Neville’a | mira | monthFrom 4, stageMin 1 | long**
Neville chce sam poprowadzić prezentację, ale ktoś przypisuje mu cudzy błąd. 5–7 scen: prośba, praca razem lub osobno, konfrontacja, wspólne doświadczenie, publiczny albo prywatny finał. plants/voice, plants/mentor, plants/private zmieniają osobę prowadzącą rozmowę i miejsce kolejnej sceny; w przypadku braku wyniku samodzielna wersja. Mend od grudnia pomaga wyłącznie przy małym urazie, light umożliwia analizę w słabym oświetleniu. Empathy >=5, rel mira trust >=4, talent soothing. Trzy zakończenia: inicjatywa Neville'a / dyskretne wsparcie / obrona przez gracza bez zgody Neville'a, z ambiwalentną reakcją. Nie redukować Neville'a do biernego odbiorcy pomocy.

**v6-forbidden-knowledge — Wiedza, której nie powinno być | hermione | monthFrom 6, stageMin 5**
Hermiona znajduje opis działania niedozwolonego uroku, którego autorstwo jest niejasne. Light odsłania notatkę, repair zabezpiecza zwykłą okładkę, silence może wyciszyć zaczarowane urządzenie. Mind >=6 lub history knowledge >=35; page/public, page/private, page/investigate dają różny sposób dostępu do archiwum. Dark-used lub reputation/isolated daje realny wariant większej nieufności, nie automatyczną karę. Trzy zakończenia: oddanie fragmentu nauczycielowi / ograniczony rejestr naukowy / ukrycie materiału dla własnych celów. Żadna droga nie daje Crucio, nowych zaklęć ani instrukcji wykonania klątwy; żadna nie ujawnia Głosu.

**v6-headmaster — Rozmowa z dyrektorem | dumbledore | monthFrom 8, stageMin 10**
Podsumowanie odpowiedzialności przed końcem roku, nie zakończenie całej gry. Minimum trzy odrębne pierwsze sceny zależne od knot-sealed, knot-shared lub knot-kept, z nienadpisywaniem żadnej flagi fabularnej. W kolejnej scenie odczytaj wynik co najmniej jednego v6-draco-promise, v6-neville-trust i v6-forbidden-knowledge jeśli ukończone; brak tych questów nie blokuje rozmowy. Determinacja >=5, moral honesty >=3 lub peacemaker dają różne sposoby rozmowy. Bez walki i bez obowiązkowego czaru. Finały: mentorstwo i jawne zasady / samodzielność i przyjęcie odpowiedzialności / zachowanie sekretów przy ryzyku utraty zaufania. Nie ujawniać sekretu pieczęci, nie awansować automatycznie do roku II; efekt końcowy dotyczy późniejszych relacji i kolejnych aktualizacji.

## 4. Standard autorstwa i danych
Przestrzegaj formatu z HANDOFF-CHATGPT.md (Quest, QuestStep, Question/QuestChoice, QuestEnding, Condition), bez dodatkowych arbitralnych pól. Średni quest: 3–4 sceny na pojedynczej drodze, długi: 5–7. Wszystkie kroki i zakończenia osiągalne przy prawidłowych stanach gry, nie tylko w grafie nieuwzględniającym warunków. Bez pętli. Teksty scen 200–600 znaków; wyniki i zakończenia 100–350; tytuły scen/questu <=40, tytuły wyborów <=45, opisy <=60. 2–4 wybory na scenę. Wariant zastępuje tekst całej sceny i faktycznie zmienia sytuację, a wybór specyficzny dla wariantu dostaje odpowiedni need, aby opis nie był sprzeczny ze stanem. Narracja 2. osoba, czas teraźniejszy, płeć gracza neutralna, polskie imiona i terminologia, bez cytatów z książek/filmów. 
Wymagane ID domu, NPC, zaklęć, przedmiotów, specjalizacji, talentów, atrybutów i przeciwników weryfikuj z kodem. Dla każdej drogi łącznie maksymalnie 10 pkt domu; zmiany moralności/relacji/mentora w granicach -3..3 dla efektu, skalowanie relacji bez przekroczenia zakresów. XP z QUEST_XP, nie z treści. Nie dodawaj mechaniki zdobywania monet z questów bez potrzeby ani premii za konkretny dom. Zapisuj tylko ważne decyzje, które wrócą później albo mają konkretną semantykę opisaną w notes. Każda flaga q-v6-... posiada producenta i konsumenta lub opis kontynuacji. Zakończenie nie może nagradzać ponownie tego samego wyboru w danym zapisie.

## 5. Kalendarz i balans
Rok szkolny obecnie = 280 pór. Dodatkowe 16 questów to możliwości, nie obowiązkowy checklist. Nie wymagaj zaliczenia wszystkich 56 w pierwszym roku. Nie generuj dużej liczby zadań na pierwszy dzień, nie zabieraj czasu poza aktywną grą. Zasymuluj 3 style (fabuła/uczeń/eksplorator), dla każdego domu. Porównaj stan 0.5.0 z 0.6.0: liczba pór na lekcje, praktykę, odpoczynek, questy, egzaminy, zakończenie fabuły; poziom, znane zaklęcia, mastery, punkty domów. Zbadaj, czy gracz może osiągnąć progi late-game bez grindu, a wczesny uczeń nie ominie kalendarza.
Testuj warianty bez użycia czarów i bez dodatkowych questów. Nie rozluźniać wymagań nauki automatycznie. Jeśli harmonogram jest za ciasny, zaproponuj korektę konkretnych opcjonalnych aktywności wraz z symulacją, zamiast usuwać limity nauki. Bez dodawania real-time timeoutów.

## 6. QA i publikacja
- PR A: silnik i testy nowych predykatów; regresja wszystkich 40 poprzednich zadań, zachowanie starych questów i zapisów. Zaktualizuj walidator danych, aby odrzucał literówki, nieznane identyfikatory, złe typy, niespełnialne warunki daty i cykle zależności.
- PR B: pakiety 11–12, 8 questów; test ścieżek (w tym 4+ walki, obie kontynuacje wyniku, brak zasobów) i test powiązań stare/nowe.
- PR C: pakiety 13–14, 8 questów; test długich wątków, rozgałęzień, zapisu; dołączyć symulację.
- PR D: pełny audyt 56 questów oraz 24 zaklęć, raport 0.6.0, build i test PWA. Na koniec version bump, aktualizacja handoffu dla ChatGPT (nowsza sekcja nie zostawia sprzecznych starych instrukcji) i dokumentacja.
PR-y jako gałęzie sekwencyjne zależne od poprzedniego, jeśli Enco nie zezwoli na scalenie po każdym etapie. Nie umieszczać niedziałających pakietów na main przed PR A. 
Testy Vitest, npm run build, npm run test:smoke w Chromium i WebKit, npm run sim; rzeczywisty offline po pierwszym pobraniu, import/eksport wieloslotowy, zamknięcie gry podczas zadania/po rzuconym czarze/w trakcie walki/po zakończeniu. Na mobilnym pionowym ekranie czytelna narracja, przewijanie, przyciski dotykowe, brak przypadkowego zakupu lub wyboru. Po testach desktop WebKit nie deklaruj automatycznie zgodności iOS: poproś Enco o sprawdzenie na iPhonie 15 Pro Max.
Raport zawiera: rzeczywisty commit, wersję, arkusz 16 questów z liczbą scen/końcówek/wyborów magicznych/atrybutowych/walk, listę wszystkich powiązań, wyniki walidacji, wyniki każdej komendy, ewentualne blokery oraz ograniczenia. Zaznacz liczbę testów, które faktycznie uruchomiono; nie wpisuj z góry ich wyniku. Nie deklaruj wydania ani wdrożenia bez pozytywnych testów i akceptacji użytkownika.

**Nie rozpoczynaj następnego roku szkolnego, nowych systemów ekwipunku, zmian artystycznych ani przebudowy interfejsu w tym etapie.** Najpierw doprowadź 0.6.0 do stabilnego, zbalansowanego stanu.
