# Dokument projektowy: Veil of the Serpent

## 1. Fundament kreatywny
Hogwart jest kanonicznym miejscem rozgrywki. Własny wątek dotyczy dawnych, wcześniej nieznanych pieczęci pod zamkiem i nowych postaci. Bohater nie jest wybrańcem z góry ustalonym przez proroctwo. Historia wynika z jego czynów, przyjaźni, błędów i kompetencji. Gryffindor, Slytherin, Ravenclaw i Hufflepuff zapewniają predyspozycje, nie moralne przeznaczenie.

## 2. Pętla
Wybór czynności → koszt czasu i zasobów → decyzja lub wyzwanie → skutki i wiedza → zapis → nowe możliwości i reakcje. Nieobecność nie powoduje postępu; brak mechanik codziennych nagród. Czas fabularny jest całkowicie niezależny od czasu rzeczywistego.

## 3. Zasady systemów
- Każde zaklęcie ma zastosowanie, koszt i kontrę; wiedza nie jest równoznaczna z mistrzostwem. W przyszłości osobne ścieżki w nauce i praktyce.
- Atrybuty wpływają na obrażenia, osłony, odporność, leczenie, pojemność energii, dostęp do odkryć i pokojowych rozwiązań.
- Moralność to osobne zmienne, nie suma dobro–zło; relacje oddzielają zaufanie, respekt i strach. Ciemna magia ma koszt społeczny.
- Walkę projektujemy wokół telegraphów, kontrakcji, kosztów i alternatywnych rozwiązań.
- Nagrody za jednorazowe kamienie milowe; budżety zasobów mają zapobiegać grindom.
- Sprzęt wspiera styl, nie zastępuje umiejętności.
- Tagowanie narracji: warunki, efekty, flagi, historia i treść. Sceny rozdziałów I–II wydzielone są do modułu danych; dalsza rozbudowa wymaga walidatora grafu i testów osiągalności.

## 4. Plan rozwoju
| Faza | Zakres | Kryterium odbioru |
|---|---|---|
| 0.1 | Samodzielny rozdział I, silnik, zapisy i PWA | ukończenie rozdziału, alternatywne rozwiązania, restart i offline |
| 0.2 | Rozdział II, reputacja, unikalne zdarzenia domów, nauka zaklęć użytkowych | walidacja warunków, co najmniej 3 spójne drogi do finału |
| 0.3 (wdrożone) | Kalendarz szkolny, plan lekcji, egzaminy, rozwój umiejętności | konsekwencje wyboru zajęć, żadnych timerów rzeczywistych |
| 0.4 | Specjalizacje, talenty, rozszerzenie walki i kontr | symulacje balansu i różnorodność rozwiązań |
| 0.5 | Ekonomia, alchemia, ekwipunek, zdobywanie składników | ograniczenie nadużyć, testy progresji zasobów |
| 0.6 | Rozdziały III–IV, mentorzy, tajemnice i reputacja frakcji | skutki wcześniejszych wydarzeń i alternatywne zakończenia |
| 0.7 | Portrait system, grafiki lokacji, dostępność, lokalizacja językowa | test dotyku, kontrastu, pamięci i Safari |
| 1.0 | Domknięta kampania roku I, migracje i pełne testy | wszystkie zapisy zgodne, fizyczne urządzenia i offline |

## 5. Dane i wersjonowanie
Zapis jest osobną strukturą danych z polem schema. Import nie nadpisuje istniejącej postaci (nowe ID). Dexie zapisuje transakcyjnie pojedynczy stan. Kolejne wersje wprowadzą jawne migratory 1→2 itd. Przy zmianach wykonanie kopii przed migracją i test odczytu starych zapisów. Zmiany w treściach nie mogą zmieniać stabilnych identyfikatorów.

## 6. Status projektu
0.3 — dwa rozdziały i fundament nauki w roku I, nie kampania. Architektura silnika oddzielona od UI i zapisu; system narracji, ekwipunku i walki wymaga rozdzielenia na moduły w następnym etapie. Oprawa artystyczna wykorzystuje autorskie wygenerowane ilustracje i znaki, nie istniejące zasoby licencjonowanego uniwersum.

## 7. Decyzje 0.2
Nazwy kanoniczne są w lore.ts. Klucze danych 0.1 pozostają stabilne, co zapewnia wczytanie starych zapisów; nowe etapy 6–10 rozszerzają historię. Punkty domu są osobistym wkładem; od 0.3 zasilają tabelę Pucharu Domów. Reputacja jest pochodną pamięci świata i relacji. Konsekwencja użycia Crucio rozlicza się raz przy rozpoczęciu drugiego rozdziału. Samo poznanie zaklęcia nie powoduje szlabanu. Wykryte użycie obniża punkty domu i zaufanie, a szlaban ogranicza legalny dostęp do dokumentów. Zaklęcia użytkowe mają rzeczywiste działania fabularne.

## 8. Decyzje 0.3

### Kalendarz
`calendar(time)` jest czystą funkcją istniejącego licznika. Dzień ma 4 pory, tydzień 7 dni, a jeden tydzień fabularny reprezentuje jeden miesiąc, więc rok od września do czerwca to 70 dni (280 pór). Pełny kalendarz rzeczywisty wymagałby ponad 1000 czynności i zmuszałby do grindu. Po czerwcu trwa sesja przedłużona: nic się nie blokuje. Nawigacja jest darmowa, a czekanie jest świadomą czynnością z podanym kosztem.

### Nauka
| Czynność | Koszt | Efekt |
|---|---|---|
| Lekcja | 1 pora | wiedza 6 + 10 (trafna odpowiedź) lub 4 (błędna), praktyka 4, 8 PD, 1 punkt domu za trafną odpowiedź |
| … ćwiczenie | 3 EM | praktyka +16 i 2 punkty przy cesze 3/4/5+ (lekcja 1/2/3), inaczej +9 |
| … pomoc | – | wiedza +4, praktyka +12 i 1 punkt przy empatii 5+ lub zaufaniu 4+, inaczej +7; relacja +1; niedostępna przy strachu 4+ |
| … notatki | – | wiedza +14 przy intelekcie 5+, inaczej +10; praktyka +2 |
| Nadrobienie | 2 pory | wiedza 8, praktyka 3, 4 PD, bez punktów domu; wieczorem lub w weekend |
| Nauka własna / ćwiczenia | 1 pora (ćwiczenia 4 EM) | 8, 6, 4, 2, potem 1; limit 40 + 20 za każdą lekcję; bez PD i punktów |

Historia Magii nie ma praktyki: jej podejścia rozwijają wiedzę (źródła +14/+8, pomoc +11/+7). Intelekt 5+ odrzuca jedną błędną odpowiedź na lekcji. Nic nie jest losowe.

### Egzaminy
Sesje: środa wieczorem, sobota do popołudnia. Teoria wymaga wiedzy 35+ w 4 przedmiotach, praktyka 30+ w 3. Teoria: 10 punktów za odpowiedź i 40% średniej wiedzy. Praktyka: trzy stacje, każda to pomysł (3–15), umiejętność (0–8) i praktyka (0–12). Progi: W 85, P 70, Z 50, N 35, O 20, T 0. Nagrody za W/P/Z: 15/10/5 punktów domu, 40/30/20 PD, reputacja nauczycieli +3/+2/+1; ocena niezaliczona daje −1 do czasu poprawy. Liczy się najlepszy wynik, a poprawa dopłaca tylko różnicę. Zaliczenie otwiera jednorazowe seminarium.

### Puchar Domów
Wynik innych uczniów każdego domu jest deterministyczną funkcją tożsamości postaci, domu i dnia, z tym samym rozkładem dla wszystkich: 2–10 punktów w dzień szkolny, 10% szans na −10, a co sobotę 20 punktów dla jednego domu. Ziarno nie używa id, bo import je zmienia. Wynik domu gracza to suma innych uczniów i osobistego wkładu. W dniu 71 wynik jest zamrażany i nagradzany raz (20 PD, 10 sykli).

### Jednorazowość i zapis
Punkty z nauki mieszczą się w `school.ledger` pod stałymi kluczami, które są nadpisywane, nie sumowane. Flagi 0.2 (`lesson`, `utility-lesson`, `library-study`) dają wiedzę i praktykę wyliczaną przy odczycie, bez zapisywania, więc nie mogą zostać naliczone dwa razy. Pole `Player.school` jest opcjonalne: schema=1 i schemat Dexie 1 pozostają bez zmian, a stary zapis jest modyfikowany dopiero po pierwszej czynności szkolnej. Trwająca lekcja lub egzamin jest częścią zapisu i blokuje inne czynności tak jak pojedynek.

### Zaklęcia
Finite Incantatem rozprasza osłonę, na którą wcześniej nie było odpowiedzi. Incendio pozwala rozłożyć obrażenia w czasie i rozwiązać stację z Diabelskimi Sidłami. Episkey można teraz poznać także na Zielarstwie, więc wybór innej drogi niż pomoc Mirze nie zamyka leczenia.

## 9. Decyzje 0.4.0-alpha.1: specjalizacje i talenty

- **Biegłość jest wyliczana, nie zapisywana** (`specializations.ts`): zaklęcia do 40, nauka do 30, atrybut do 15, czyny i charakter do 45, razem najwyżej 100. Stopnie: Nowicjusz 10, Adept 25, Znawca 40, Mistrz 60. Dom nie występuje we wzorze.
- **Punkty talentów** pochodzą z zamkniętej listy jednorazowych kamieni milowych (poziomy 2–8, rozdziały, ukończone przedmioty, egzaminy, pierwszy pojedynek). Trening ich nie daje. Stary zapis ma tyle punktów, ile nowa postać po tych samych osiągnięciach, bez migracji.
- **Koszt** talentu to 1, 1, 2 i 3 punkty według stopnia. Wszystkie 30 talentów kosztuje 54 punkty, a lista daje mniej niż połowę tej liczby.
- **Wybory rozłączne** są na stopniu Znawca. Reset w Pokoju wspólnym kosztuje 2 pory dnia i 10 sykli.
- `Player.path` jest polem opcjonalnym. Schemat zapisu i Dexie pozostają bez zmian.
- Warunki rozwiązań fabularnych (`canNegotiate`, `canPick`, `canLift`) i ruchów w walce (`moveBlocked`) mają jedno źródło w silniku, z którego korzysta też UI.

### Audyt zależności
`npm audit` zgłaszał trzy pozycje: Vitest, @vitest/mocker (odczyt plików i wstrzyknięcie kodu przez serwer testowy) i tinypool (prototype pollution w opcjach workerów). Dotyczyły tylko maszyny uruchamiającej testy; żaden z tych pakietów nie trafia do `dist`. Aktualizacja do Vitest 5.1.2 usuwa wszystkie, a dotychczasowe testy przechodzą bez zmian.

## 10. Decyzje 0.4.0-alpha.2: walka, zaklęcia i przeciwnicy

- **Tura**: gracz widzi zamiar, wybiera ruch, a przeciwnik wykonuje zapowiedź. Zamiar wybrany przez AI jest zapisany i jawny, zanim gracz zdecyduje, więc AI nie może znać przyszłości. Rozrzut pochodzi z ziarna walki; ponowne wczytanie niczego nie losuje od nowa.
- **Inicjatywa**: percepcja + kontrola kontra szybkość przeciwnika. Wygrana daje 1 koncentracji, przegrana ukrywa pierwszy zamiar.
- **Koncentracja** (0–3): rośnie od Skupienia i udanego uniku, spada po ciosie za 10+. Pełna wzmacnia atak o połowę i przebija osłonę.
- **Dystans**: istoty walczące wręcz muszą podejść. Na dystans obrażenia maleją o 20%.
- **Kontrola**: naraz jeden efekt, potem 2 tury opanowania. Powtarzane zaklęcia słabną o 40% wobec bystrych przeciwników.
- **Rozpęd**: od 11. tury ataki przeciwnika rosną, bo symulacja wykazała, że sama obrona mogła trwać bez końca.
- **Skalowanie**: od poziomu 3 przeciwnik ma 15% więcej zdrowia na poziom i nieco mocniejsze ataki, najwyżej przez 8 poziomów.
- **Spotkania** (`encounters.ts`) mają zawsze co najmniej dwa wyjścia bez walki i tę samą nagrodę za każde. Nagroda jest jednorazowa.
- **Nauka czarów** (`spellcraft.ts`): 12 nowych zaklęć wymaga konkretnej wiedzy, praktyki lub opanowania. Expulso wymaga poziomu 7, Reducto 60 i oceny P z egzaminu praktycznego.
- Walka rozpoczęta w 0.3.0 jest uzupełniana o nowe pola przy pierwszym ruchu.
- `src/combatSim.ts` symuluje rozsądnego gracza i powtarzanie jednego czaru. Służy testom i nie trafia do buildu.

## 11. Decyzje 0.4.0: drugi semestr, mentorzy, zakazana magia i Puchar

- **Lekcje 4 i 5** każdego przedmiotu otwierają się w lutym (dzień 36). Kto ukończył pierwszy program wcześniej, może przejść do lutego jednym przyciskiem.
- **Sceny drugiego semestru** są danymi w `secondTerm.ts`. Wybór zapisuje flaga `sc:<id>:<numer>`, a punkty domu trafiają do księgi pod stałym kluczem. Każda scena ma wybór bez wymagań i jest nieobowiązkowa.
- **Misja „Druga pieczęć”**: znak, imię strażnika, echo w krypcie, strażnik, klucz. Pominięcie przygotowania nie zamyka drogi. `stage` pozostaje w zakresie 0–10, żeby starsze reguły działały bez zmian.
- **Turniej**: cztery rundy, jedno podejście dziennie, porażka niczego nie zamyka. Kto nie walczy, może pomóc przy arenie.
- **Mentorzy**: zapis przechowuje tylko wspólną historię. Resztę zaufania wylicza się z lekcji, charakteru i podejrzeń, dzięki czemu stary zapis dostaje uczciwy wynik. Najwyżej dwoje naraz.
- **Zakazana magia**: wiedza, nauka, ćwiczenie i użycie są osobne. Użycie zostawia ślad, a podejrzenia tworzą dopiero świadkowie, nielegalne czytanie i lekcja Obrony z wyraźnym śladem. Przy 10 podejrzeniach Rook prosi o rozmowę. Kara ma jeden klucz w księdze i się nie sumuje. Szlaban z rozdziału II zeruje ślad, a czyny już ukarane w rozmowie nie uruchamiają kary w rozdziale II.
- **Puchar, zasada 2**: w drugim semestrze sobotnie zawody są warte 60 punktów. Z wkładu gracza liczy się w całości pierwsze 40 punktów, następne 60 w połowie, reszta w jednej piątej. Puchar rozstrzygnięty w 0.3.0 nie ma pola `rule` i zachowuje dawne wyliczenie. W trwającym roku tabela przechodzi na nową zasadę.
- **Odbicie** działa tylko, gdy Protego nie powtarza się z rzędu. Symulacja pokazała, że samo powtarzanie osłony wygrywało wcześniej z bossem.
- **Ilustracje** sal są renderami autorskich scen 3D. Portrety pięciorga nauczycieli są sylwetkami pod światło, narysowanymi kodem.

## 12. Decyzje 0.5.0: questy, kanon i nauka magii

- **Treść to dane.** Pakiety `content/quests/*.json` ładują się statycznie. `quests.ts` jako jedyny zmienia ich stan. Akcja `q:<quest>:<krok>:<numer>` zawiera krok, więc powtórzone dotknięcie nic nie robi.
- **Walka w queście** nosi identyfikator wyboru w `combat.encounter`, dlatego zapisany pojedynek zna swoją kontynuację. Wycofanie się prowadzi tam, gdzie porażka.
- **Ukryte opcje.** Wybór z niespełnionym `need` nie jest pokazywany. Wybór wymagający zaklęcia jest widoczny z powodem blokady.
- **Usunięty quest** w starym zapisie zostaje zachowany, ale nie jest wyświetlany.
- **Zaklęcia nadaje tylko `spellcraft.ts`.** Pilnuje tego test przeszukujący źródła. Reszta gry może najwyżej wywołać `discover`.
- **Teoria a zaliczenie.** Miesiąc, lekcje i wiedza są potrzebne już do ćwiczeń. Praktyka, poziom i opanowanie innych czarów liczą się dopiero przy zaliczeniu, żeby gracz mógł je zdobywać równolegle.
- **Nadzór** (`SUPERVISED`): Stupefy i Protego działają bez poznania w starciach treningowych i przy Cieniu. Poza nimi trzeba znać zaklęcie, które rani, albo wybrać inne wyjście.
- **Rok II** nie istnieje, więc `SCHOOL_YEAR` wynosi 1, a Expulso i Crucio są zablokowane dla nowych postaci. Wcześniej poznane pozostają.

## 13. Decyzje 0.6.0: rozwój postaci w questach

- **Dwa rodzaje warunków.** Próg rozwoju (cechy, nauka, zaklęcia, talent, mentor) jest widoczny z powodem blokady, bo gracz może go osiągnąć. Warunek fabularny (flagi, zakończenia, charakter, relacje) pozostaje ukryty, bo zdradzałby historię.
- **Warunki tylko czytają stan.** Lekcje, wiedzę i praktykę podaje `progress()`, więc postępy ze starych zapisów także się liczą.
- **Opanowanie wymaga znajomości czaru**, także przy progu 0.
- **`entries`** wybiera pierwszą scenę według przeszłości. Po pierwszym wyborze liczy się już zapisana scena.
- **Walidator jest częścią builda.** Nieznane pole nie może po cichu oznaczać spełnionego warunku.
- **Silny przeciwnik w queście** wymaga zaklęcia, które rani. W starciach treningowych nadal pomaga nauczyciel.
- **Rozstrzygnięty Puchar jest historią.** Późniejsze questy nie dopisują punktów do księgi.
- **Postać o nieznanej płci.** W grupie z graczem narracja używa form „oboje” i „we dwoje” jako neutralnych.

## 14. Decyzje 0.7.0: Living World

- **Wydane wybory są nietykalne.** Zapis przechowuje numer wyboru, dlatego nowe opcje trafiają na koniec listy. Pilnuje tego kontrakt w `tests/fixtures`, zamrażany przy wydaniu przez `npm run freeze:quests`.
- **Teksty wolno zmieniać**, identyfikatorów, kolejności, przejść i skutków nie.
- **Relacja należy do osoby, nie do grupy.** Zaufanie, respekt i strach są niezależne, od −20 do 20. Strach nie jest ujemnym zaufaniem.
- **Reakcje wynikają z zakończeń.** Nie zapisujemy osobno, co ktoś pamięta, więc działają też dla starych postaci.
- **Lista spraw niczego nie ukrywa na stałe.** Kolejność jest stała i zależy tylko od stanu gry.
- **Dziennik nie zdradza przyszłości.** Quest niedostępny dla postaci nie jest wymieniany.
- **Nauka na lekcjach (wariant B) jest wyłączona.** Włączenie wymaga zgody Enco. Rekomendacja: odrzucić.

## 15. Decyzje 0.8.0: handel, alchemia i wyposażenie

- **Brak pętli zysku.** Eliksirów nie skupuje żaden sklep. Pieniądze daje tylko 12 zamówień, każde raz i bez terminu, łącznie najwyżej 240 sykli.
- **Sprzedaż czy prezent** to wybór fabularny. Zapłata daje sykle i respekt, prezent zwykle zaufanie. Żadna droga nie jest oznaczona jako lepsza.
- **Warzenie to obserwacja, nie los.** Znaki kociołka i zasady są w notatkach. Każda receptura ma jeden wyjątek. Trzy dobre ruchy dają dwie porcje, dwa jedną, mniej psuje wywar.
- **Czas jest kosztem.** Zbiór i warzenie zajmują po jednej porze, a w jednym miejscu zbiera się raz dziennie. Nic nie zależy od prawdziwego zegara.
- **Zapis w trakcie warzenia** zawiera wylosowane znaki, więc ponowne otwarcie gry ich nie zmienia.
- **Jedno pole zapisu `craft`** jest opcjonalne i powstaje przy pierwszej czynności. Napój regeneracyjny zostaje w `items.tonic`, jak od 0.1.0.
- **Eliksir w queście** (`potion`) jest dodatkową drogą na końcu listy wyborów. Nigdy nie jest jedyną. Brak eliksiru widać jako powód blokady.
- **Trzy miejsca na rzeczy.** Kupuje się na stałe, nosi po jednej w miejscu. Premie są małe i nie łączą się w jednym miejscu.

## 16. Decyzje 0.9.0: wyjazdy i nowe miejsca

- **Jedna funkcja decyduje, czy miejsce jest otwarte** (`placeShut`). Korzystają z niej ruch, mapa i dziennik, więc powód blokady jest wszędzie ten sam.
- **Hogsmeade** działa w soboty i niedziele od października i wymaga zgody. Zgodę można zawsze dostać z domu, a droga przez Lupina i przez Freda mają własną cenę. **Las** zamyka się wieczorem, **jezioro** jest otwarte zawsze.
- **Kto zostanie po zamknięciu, wraca do zamku.** Quest czeka na tej samej scenie. Trwająca walka najpierw się kończy.
- **Wyjazd ma trzy odcinki i trwa cztery pory.** Towarzysza wybiera się przed drogą. Zakończenie i pamiątka zależą od charakteru wyborów, a nie od ich jakości: żadna z trzech dróg nie jest gorsza.
- **Ferie są jednym wyborem w roku.** Dom, Nora albo pusty zamek. To zachęta do drugiej postaci, a nie kara.
- **Terminy są w kalendarzu gry.** Nic nie zależy od prawdziwego zegara, a najbliższe wyjazdy są zapowiedziane w Wielkiej Sali.
- **Pamiątki nie dają premii.** Są wspomnieniem w Plecaku.
- **Herbata** jest stałym wydatkiem: 5 sykli, raz na miesiąc szkolny i raz z każdą osobą.
- **Zapis:** jedno opcjonalne pole `travel`. Trzy nowe flagi `permit-*` mogą czytać questy.

## 17. Decyzje 1.0.0, etapy A–D: drugi rok szkolny

- **Czas gry nigdy się nie cofa.** `p.time` rośnie dalej, a `p.years` pamięta, kiedy zaczął się drugi rok. Kalendarz, plan lekcji i wydarzenia liczą się od tej chwili (`yearTime`). Postać bez pola `years` jest w pierwszym roku, więc stare zapisy nie wymagają migracji.
- **Dwie miary nauki.** `current` to postęp w tym roku szkolnym (lekcje, egzaminy, czary drugiego roku). `progress` to cała dotychczasowa nauka (zaległe czary pierwszego roku, bramki questów, kamienie milowe).
- **Wyjazd jest decyzją gracza.** Wymaga końca roku, ukończonego rozdziału II i rozstrzygniętej drugiej pieczęci. Zawsze pokazuje, co przepada i co jedzie dalej, i odkłada kopię postaci. Jeśli kopii nie da się zapisać, wyjazd się nie zaczyna.
- **Nierozpoczęte sprawy pierwszego roku znikają z ofert**, rozpoczęte można dokończyć. Quest drugiego roku ma `start.year: 2`.
- **Czwarte podejście na lekcji** to czar z pierwszego roku. Zawsze wychodzi wzorowo, ale kosztuje energię. Dzięki temu wcześniejsza nauka jest widoczna od pierwszego dnia.
- **Czar `veil` (Crucio) nie jest dostępny dla uczniów.** Postaci ze starych zapisów, które go mają, zachowują go.
- **Postać Patronusa wynika z charakteru**, nie z losu. Można spróbować ponownie następnego dnia albo ją przyjąć na stałe.
- **Zagrożenie w drugim roku** rośnie z poziomem do 12, a rywale z turnieju mają osobne wartości. Powtarzanie jednego czaru nie wystarcza od drugiej rundy.
- **Zapis:** cztery opcjonalne pola: `years`, `summer`, `patronus`, `copy`.

## 18. Decyzje 1.0.0, etapy E–G: fabuła drugiego roku

- **Rozdziały III i IV to questy rozmiaru `chapter`** (`ch3`, `ch4`), a nie nowy system. Dzięki temu mają zapis, walidację i dziennik bez osobnej migracji. Różnią się limitem scen (5–10 na drodze), limitem punktów domu (15) i miejscem na początku listy.
- **Scena może czekać na miesiąc** (`monthFrom`). Gra pisze wtedy „Dalszy ciąg od miesiąca…” i pokazuje, co robić w międzyczasie. Rozdział III trwa od września do stycznia, IV od lutego do maja.
- **Los klucza** z pierwszego roku wybiera pierwszą scenę rozdziału III. Każde zakończenie rozdziału III otwiera IV.
- **Pukającym jest Trzynasty Stróż, Osmund Wick.** Tożsamość Głosu i nadawcy listów Dracona pozostaje otwarta celowo. Test pilnuje, że żaden wybór nie używa zakazanego zaklęcia.
- **Kiedy Osmund odejdzie**, flaga `q-ch4-empty` wycofuje sprawy, w których ktoś jeszcze puka.
- **Ślad na różdżce** może być skutkiem wyboru w queście (`trace`), a gra mówi o tym od razu.
- **Wyprawy drugiego roku** są w `src/trips2.ts` i mają ten sam kształt co pierwsze. Nie wykluczają się nawzajem.
- **Kontrakt questów nie jest jeszcze zamrożony.** `npm run freeze:quests` uruchamiamy przy publikacji, żeby do tego czasu można było poprawiać wybory.

## 19. Decyzje 1.1.0, etapy A–D: trzeci rok szkolny

- **Rekord `years` rośnie, a nie zmienia kształtu.** Trzeci rok dodaje `second` (świadectwo drugiego roku). Walidacja wymaga go od trzeciego roku i zabrania w drugim. Zapisy drugiego roku nie wymagają migracji.
- **`progress` sumuje wszystkie świadectwa i bieżący rok.** Egzamin z konkretnego roku czyta `examInYear`, dlatego punkty talentów z drugiego roku nie znikają po wakacjach.
- **Tegoroczne czary liczą tylko tegoroczną naukę**, a zaległe całą dotychczasową. W trzecim roku zaległe są też czary drugiego roku.
- **Drugi wyjazd wymaga końca roku i ukończonego rozdziału IV.** Ostatni wieczór wakacji zależy od jego zakończenia. Flagi mają przedrostek `summer2-`.
- **Rozdziały trzeciego roku** doszły w etapach E–G (sekcja 20).
- **Wydarzenia trzeciego roku** są w `src/thirdTerm.ts`. Nie dotykają zagadki Głosu, więc nie ograniczą wyboru fabuły.
- **Zagrożenie w trzecim roku** rośnie z poziomem do 16.
- **Suma punktów talentów** z trzech lat przekracza połowę kosztu wszystkich talentów, ale pozostaje poniżej 60%.

## 20. Decyzje 1.1.0, etapy E–G: skąd wziął się Głos

- **Enco wybrał 26 grudnia 2026 temat „Skąd wziął się Głos”.** Rozdziały V i VI (`ch5`, `ch6`) wyjaśniają pochodzenie Głosu. Imię osoby, która oddała mu własny głos, zostaje na rok czwarty. Każde zakończenie rozdziału VI kończy się tym pytaniem.
- **Kanon:** za drzwiami była Izba Pożegnań. Każdy mógł usłyszeć w niej jedno zdanie głosem osoby, za którą tęskni. Ktoś przychodził codziennie i prosił o więcej, więc Izba zaczęła zbierać cudze głosy, aż dostała jego własny. Głos nie jest człowiekiem, duchem ani więźniem.
- **Izba ma dwoje drzwi.** Dlatego rozdział V działa także po zakończeniu „Nowa pieczęć”, w którym drzwi w krypcie stały się ścianą. Zakończenia `seal` i `open` mają własną pierwszą scenę, `watch` własny wariant drugiej.
- **`monthFrom` sceny liczy się w roku jej questa**, a nie zawsze w drugim. `Condition.year` i `Trip.year` przyjmują 2 albo 3.
- **Quest „Rzecz, którą trzeba przywieźć” nie dotyczy nadawcy listów Dracona.** List w nim jest podpisany przez ojca. Tajemnica z drugiego roku pozostaje otwarta.
- **Pierwszoroczna z wydarzeń trzeciego roku nazywa się Nell Marsh.** Tilly z drugiego roku ma teraz rok więcej i prowadzi Klub Zgubionych.
- **Późne wyprawy są tanie albo darmowe**, żeby gracz bez alchemii nie tracił ich przez brak sykli.

## 21. Decyzje 1.2.0, etapy A–D: czwarty rok szkolny

- **Rekord `years` dostaje `third`** (świadectwo trzeciego roku), wymagane dokładnie od czwartego roku. Starsze zapisy nie wymagają migracji.
- **Trzeci wyjazd wymaga ukończonego rozdziału VI.** Ostatni wieczór wakacji zależy od jego zakończenia. Flagi mają przedrostek `summer3-`.
- **Czwarty rok nie ma jeszcze rozdziałów, questów ani wypraw** (`chapterStep` zwraca „Rok IV · Nowy semestr”). Imię osoby z trzynastej ławki czeka na decyzję Enca, więc wakacje i wydarzenia niczego nie podpowiadają. Pilnuje tego test.
- **Wydarzenia są w `src/fourthTerm.ts`.** Nell Marsh pomaga pierwszorocznemu Jasperowi Finchowi i pamięta czerwcową rozmowę z trzeciego roku.
- **Finał turnieju to walka z Lupinem.** Ma bystrość 3, więc przewiduje każde powtórzone zaklęcie. W turnieju postać Neville’a ma klucz `neville`, a Lupina `lupin`, żeby nie mylić przeciwników z kluczami relacji `mira` i `warden`.
- **Zagrożenie w czwartym roku** rośnie z poziomem do 20.
- **Oppugno działa w parze z Avis**, dlatego uczy go lekcja, na której jedna osoba przywołuje ptaki, a druga nimi kieruje.

## 22. Decyzje 1.2.0, etapy E–G: matka Osmunda Wicka

- **Enco wybrał 26 grudnia 2026, że głos oddała matka Osmunda Wicka.** Nazywa się Hilda Wick, była piekarką i jest kobietą z portretu nad regałem w czytelni. Punkt z sekcji 21 o braku rozdziałów jest przez to nieaktualny.
- **Kanon:** Hilda wydrapała imię syna z rejestru, żeby nikt nie płacił mu bochenkiem za tamtą pracę. Przez dwie zimy przychodziła na trzynastą ławkę, zostawiała jego bochenek i oddawała Izbie głos. Na końcu wycięła z listów własne imię, żeby Głos nie mógł zwabić Osmunda ze stanowiska jej głosem i jej imieniem naraz.
- **Portret nie pamięta, co było dalej**, bo namalowano go, zanim oddała głos.
- **„Zostawiliście mnie w pół słowa”:** drzwi zamknięto, kiedy Hilda wołała „Osm…und”.
- **Osmund zależy od rozdziału IV:** po `watch` i `open` chodzi po zamku, po `word` mówi zza okienka w murze, a po `seal` już go nie ma i jego słowa czyta Lupin. Każdy stan ma własny wariant scen.
- **W zakończeniu `named` Głos nazywa siebie „Ktoś”.**
- **Kto pisał do Dracona bez podpisu, pozostaje nierozstrzygnięte.** Quest „Miejsce przy stole” dotyczy jego ojca i tej sprawy nie dotyka.
- **Wieku Osmunda nie podaje się w latach.** Wakacyjny tekst „trzysta lat siedział” zmieniono na „kilkaset lat”, bo nie zgadzał się z opowieścią Nicka.
- **Zakończenia rozdziału VIII domykają opowieść o Głosie.** Piąty rok potrzebowałby nowego tematu.

## 23. Decyzje 1.3.0: piąty rok szkolny i ciotka Malfoyów

- **Enco wybrał 27 grudnia 2026, że do Dracona pisała zapomniana ciotka Malfoyów.** Punkt z sekcji 22 o nierozstrzygniętym nadawcy jest przez to nieaktualny.
- **Kanon:** Letycja Malfoy jest siostrą Lucjusza. Mając szesnaście lat, posadziła przy świątecznym stole koleżankę, której rodzina nie chciała tam widzieć. Wypalono ją z gobelinu, a czar zabrał jej imię i pamięć o niej. Mieszka na wysepce na jeziorze, widocznej siedem minut przed świtem, co jedenaście dni.
- **Skąd dawne ślady:** szara sowa lata z wysepki. Piąty list z drugiego roku to stary list Narcyzy, a na poduszkę Dracona zaniósł go Zgredek. Niedokończona pierwsza litera to L.
- **Pogróżki z pierwszego roku** pisał Klemens Thrale, sekretarz Rady Nadzorczej. Podglądał listy ciotki i naśladował ją. Bał się, że pod wieżą znaleziono jego protokół.
- **Lucjusz pamięta siostrę**, bo świadek musi pamiętać. Czar pęka, gdy z własnej woli wypowie jej imię.
- **Imię Letycja pada dopiero w rozdziale X.** Test pilnuje, żeby wcześniejsze teksty go nie zdradzały.
- **W zakończeniu `own` ciotka nazywa się Ada**, po tamtej koleżance. W `stitch` imię nie pada, a w `leash` znika z wysepką.
- **Zakończenia rozdziału X domykają historię listów Dracona.** Szósty rok wymaga nowego tematu i słowa Enco.
- **SUM-y to zwykłe egzaminy silnika** z nowymi pytaniami. Zasady ocen się nie zmieniły.

## 24. Decyzje 1.4.0: szósty rok szkolny i uczeń bez listu

- **Enco wybrał 27 grudnia 2026 temat „Uczeń, którego nikt nie przyjął”.** Tekst napisał Claude.
- **Kanon:** Rhys Pike, wnuk sowiarza z Hogsmeade, nie ma magii. Siedzi przy stołach od pierwszego roku gracza, bo Hagrid powiedział mu kiedyś „posuń się, siadaj”. Każdy dom myślał, że jest z innego. Snape wiedział od pierwszej lekcji.
- **Pióro i Księga:** Pióro zaczęło jego list, ale Księga Przyjęć się zatrzasnęła. Pióro próbowało sześć razy, a pięć zaczętych listów ukrył dziadek. Księga nie była okrutna, bała się o niego.
- **Reguła Założycieli nr 4:** „Kto trzy razy zaproszony, ten przyjęty, choćby i Księga się gniewała”. Przeciw niej stoi paragraf 14 o zapomnieniu, którego z ramienia Ministerstwa pilnuje Percy.
- **Rhys nie dostaje magii w żadnym zakończeniu.** `chair` daje mu miejsce z nazwiskiem, `gate` własną szkołę przy sowiarni, `letters` pracę przy listach, a w `blank` nikt go nie pamięta. Zakończenie `blank` otwiera się tylko po wcześniejszych decyzjach przeciw niemu.
- **Nowy pierwszoroczny to Tobiasz Reed.** Owen, Finch i Orla były zajęte, stąd Rhys, Quigg i Morna.
- **Quest `y6-skates` nie pojawia się po zakończeniu `leash` rozdziału X**, bo wtedy ciotka znikła z wysepką. W pozostałych zakończeniach questy szóstego roku nazywają ją ciotką, bo gracz nie zawsze zna jej imię.
- **Rozdział XII domyka historię Rhysa.** Siódmy rok wymaga nowego tematu i słowa Enco.

## 25. Decyzje 1.5.0: siódmy rok szkolny i finał

- **Enco poprosił 27 grudnia 2026 o siódmy rok z finałem, który wynika ze wszystkich wyborów**, z możliwością zostania najpotężniejszym czarodziejem, pokonania Voldemorta albo przystąpienia do niego. Tekst napisał Claude.
- **Kanon:** Tom Riddle pół wieku wcześniej siedział w Wielkiej Sali na trzecim miejscu od końca. Oferta Głosu z krypty, trzynasta ławka i zapomnienie z Księgi były kolejno jego notatkami. Zabrał ludziom to, czego bali się powiedzieć, i z tego jest zrobiona jego moc. W Księdze Przyjęć leży sto dziesiąty, nigdy niewysłany list, zaadresowany do niego.
- **Dziedzictwo (`src/legacy.ts`) niczego nie zapisuje.** Sojusznicy (12), potęga (0–100) i cień (14 czynów) liczą się za każdym razem z zakończeń, relacji, cech i zaklęć. Dzięki temu działa także postać sprzed 1.5.0.
- **Dawną krzywdę można naprawić.** Quest siódmego roku przywraca sojusznika mimo złego zakończenia sprzed lat i kasuje odpowiadający mu cień. Odwrotnie też: można odtrącić kogoś, kto by przyszedł.
- **Warunek `legacy` w questach** pokazuje graczowi próg i jego obecny wynik.
- **Rozdział XIII wybiera drogę:** Rada osłania pierwszą turę finałowej walki, łowy na lustra kruszą pancerz, a pakt odsłania zamiary Voldemorta.
- **Voldemort ma trzy oblicza** i jest tylko w rozdziale XIV. Im więcej sojuszników, tym częściej ktoś wkracza do walki. Przegrana nie kończy gry: otwiera inne wyjścia.
- **Dziewięć zakończeń:** `legend`, `dawn`, `mercy`, `mask`, `price`, `morning`, `serve`, `usurper`, `night`. „Zwykłe śniadanie”, „moje za jego”, służba i ucieczka są dostępne dla każdego. Pozostałe zależą od siedmiu lat.
- **Po stronie Voldemorta nie ma scen okrucieństwa.** Ciemne finały pokazują ciszę, puste krzesła i to, co mówią inni.
- **Kronika (`src/chronicle.ts`)** ma zdanie dla każdego zakończenia każdego rozdziału, osobne dla jasnego i ciemnego finału, oraz losy dwunastu sojuszników. Nienaprawiona krzywda zostaje w niej otwarta nawet po zwycięstwie.
- **Test pilnuje, że imię Voldemorta nie pada przed siódmym rokiem.**
- **To ostatni rok.** `LAST_YEAR` równa się 7, a gra mówi wprost, że zostaje już tylko kronika.

## 26. Decyzje 1.6.0: walka taktyczna

- **Enco zatwierdził cały projekt 27 grudnia 2026** (`docs/PLAN-1.6.0.md`), razem ze słabszym przyrostem cech, koncentracją dla mocnych zaklęć i stosowaniem nowych zasad do istniejących postaci.
- **Zasady walki mają znacznik `rules: 2`.** Walka bez niego toczy się dokładnie jak w 1.5.0. Tak kończą się walki ze starych zapisów i tak zawsze toczą się walki ze Strażnikiem i z Voldemortem. Pilnuje tego `tests/fixtures/duels-1.5.0.json`, którego nie wolno generować od nowa.
- **Style rywali są w `src/duelStyles.ts`, adaptacja w `src/duelAdapt.ts`, analiza w `src/duelReview.ts`.** Nowy rywal potrzebuje stylu, znaku rozpoznawczego i zapowiedzi.
- **Rywal nigdy nie zna przyszłego ruchu.** Plan zawsze jest widoczny przed turą, w której działa, i nie zeruje ruchu. Kary za powtarzanie nie mnożą się.
- **Trudność rośnie przez zachowanie, a nie przez zdrowie.** Zmiany balansu sprawdza `scripts/duel-audit.mjs` na postaciach z `scripts/personas.mjs`.
- **Analiza niczego nie nagradza.**

## 27. Decyzje 1.6.1: redakcja fabuły

- **Enco wyznaczył nową kolejność wersji 27 grudnia 2026:** 1.6.1 redakcja, 1.6.2 wybory i konsekwencje, 1.7.0 żywa szkoła, 1.8.0 życie w Hogwarcie, 1.9.0 siedem różnych żyć, 2.0.0 wydanie ostateczne. Zastępuje ona numery z Fazy II. Każdy etap kończy się raportem i czeka na słowo Enco.
- **1.6.1 zmienia tylko teksty i kronikę.** Identyfikatory, kolejność wyborów, warunki, efekty i przejścia są takie jak w 1.6.0. Questy roku I nie zostały ruszone, bo ich wybory są zamrożone od wydania.
- **Każda osoba mówi inaczej:**

| Osoba | Głos |
|---|---|
| Harry | krótko, z ironią, nie znosi uwagi |
| Hermiona | szybko i dokładnie, wylicza, złości się na siebie |
| Ron | potocznie, żartuje z siebie, czułość chowa w narzekaniu |
| Draco | formalnie i z ironią, ucieka w procedury, gdy się boi |
| Neville | z wahaniem, konkretnie, o rzeczach, które umie |
| Luna | spokojnie i dosłownie, bez morału |
| Lupin | łagodnie, z lekką autoironią, winę nazywa raz |
| Snape | długie, chłodne zdania, nigdy nie przyznaje się do ciepła |
| McGonagall | sucho, w trybie rozkazującym |
| Dumbledore | uprzejmie, a potem mówi rzecz trudną |
| Flitwick | szybko, z podnieceniem, liczy |
| Voldemort | uprzejmie, zimno, dokładnie, nigdy śmiesznie |
| Hilda | krótko i po domowemu |
| Rhys | rzeczowo, wylicza fakty także o własnym strachu |

- **Czego unikamy:** puenty po każdym wyniku, „jak ktoś, kto”, „pierwszy raz, odkąd”, „to jest…” na końcu akapitu, objaśniania uczuć. Częstość liczy `node scripts/prose.mjs`.
- **Epilog jest w `src/epilogue.ts`, przemiany i nauka rok po roku w `src/chronicleYears.ts`.** Oba pliki tylko czytają postać. Charakter roku odtwarzają z wyborów zapisanych w questach, więc format zapisu się nie zmienił.
- **Zwycięstwo nie naprawia wszystkiego.** Strach i utracone zaufanie wracają w epilogu także po jasnym finale, a krzywda nienaprawiona w siódmym roku zostaje otwarta w kronice.
- **Ciotka Dracona nie ma w roku VII imienia w narracji,** bo zależy ono od zakończenia rozdziału X.

## 28. Wybory i konsekwencje (1.6.2)

- **Jeden system relacji.** `src/bonds.ts` tylko czyta zapis: zaufanie, szacunek i strach z `social.ts` oraz zakończenia questów. Nie ma własnych liczników i niczego nie zapisuje.
- **Pięć stanów sojusznika:** zdecydowany, warunkowy, neutralny, nieufny, przeciwny. Zaufanie daje najwyżej 3 punkty, wspólne sprawy 3, sprawa roku VII 2. Krzywda odejmuje swoją wagę (1 zgrzyt, 2 zawód, 3 i więcej ciężka krzywda).
- **Sympatią nie da się przykryć krzywdy.** Otwarta krzywda o wadze 3 lub większej zatrzymuje osobę na neutralności, o wadze 2 na stanie warunkowym. Farmienie zaufania nic nie zmienia.
- **Kto przychodzi:** zdecydowany zawsze, warunkowy po wspólnej sprawie roku VII i bez otwartej krzywdy o wadze 2. Nie ma limitu liczby sojuszników.
- **Naprawa ma trzy części:** prawda, co najmniej miesiąc szkolny przerwy (`wait` w scenie), a potem czyn, którego koszt widać przed wyborem. Dopiero czyn ustawia flagę `q-y7-…-mend`. Tańsza droga jest zawsze obok i nie naprawia.
- **Nie wszystko da się naprawić.** Hermiona nie wybacza wymazania Rhysa. Pakt z rozdziału XIII bez wtajemniczenia Dumbledore’a zamyka drogę Harry’ego, Weasleyów i Lupina.
- **Legenda** wymaga potęgi 80 i cienia najwyżej 3. Pozostałych progów finału nie zmieniono.
- **Dawne zapisy:** finał rozstrzygnięty przed 1.6.2 (bez flagi `q-ch14-remembered`) zachowuje sojuszników i kronikę. Sojusz zdobyty wcześniej w roku VII (`-ally`) zostaje na zawsze. Walka z Voldemortem zaczęta w starej wersji kończy się z dawnym składem.
- **Osiem nowych krótkich questów** (`content/quests/pakiet-35.json`): `y2-promise`, `y3-burn`, `y4-owl`, `y4-keys`, `y5-ticket`, `y6-letters`, `y6-oath`, `y7-return`. Każdy stawia dwie osoby albo dwie wartości przeciw sobie i nie ma odpowiedzi dobrej dla wszystkich.
- **Zakaz wyjść** po wzięciu winy na siebie w `y6-oath` zamyka Hogsmeade i wyprawy do końca roku VI.

## 29. Żywa szkoła (1.7.0)

- **Lekcję się wykonuje.** Każda z 210 lekcji ma własne zadanie w `src/tasks/year1…7.ts`, jedną z dziewięciu mechanik. `src/lessonTasks.ts` jest czysty: z zadania i listy wyborów liczy stan, więc zapis przechowuje tylko numery wyborów.
- **Poprawna odpowiedź stoi w danych pierwsza.** Kolejność na ekranie miesza `displayOrder` dla każdej postaci osobno. Poprawna nie może być zwykle najdłuższa i pilnuje tego test.
- **Wynik zadania:** wzorowo, częściowo albo nieudane. Najlepszy wynik jest taki jak przed 1.7.0, więc nauka nie przyspieszyła. Znany czar rozwiązuje jeden krok, raz na lekcję.
- **Zasady nauczycieli:** Flitwick pozwala powtórzyć krok, u Lupina pierwszy odwrót nie jest błędem, McGonagall każe zapowiedzieć cel, Snape nie podpowiada, Sprout daje dodatkową obserwację, Binns pokazuje wyniki na końcu.
- **Partnerzy:** Neville i Draco oraz Hermiona, Harry, Ron i Luna, o ile postać już ich zna.
- **Ćwiczenia zaklęć** (`src/spellTasks.ts`): jedna decyzja, 3 albo 1 punkt praktyki. Zaliczenie to trzy próby, dwie muszą się udać. Po niepowodzeniu wraca się następnego dnia. **Progi, liczba sesji i poziomy się nie zmieniły.**
- **Powtórki:** dwie pierwsze w roku z przedmiotu są zadaniem, dalej jest cykl do czterech pór. Zatrzymuje się przed lekcją, nowym miesiącem i sesją.
- **Nauczyciele** (`src/errands.ts`, `src/mentors.ts`): konsultacja raz w miesiącu i 18 zadań. Rozwijają tylko **znane** zaklęcia i nigdy nie uczą nowych.
- **Egzamin roczny:** teoria 45 odpowiedzi, 45 wiedza, 10 koncentracja; praktyka 90 stacje, 10 koncentracja. Koncentracja zależy od energii i zdrowia.
- **SUM-y i OWUTEM-y** (`src/degrees.ts`): osobna ocena z przedmiotu, bez punktów domu i doświadczenia. SUM poprawia się do końca października roku VI, OWUTEM zdaje się z najwyżej trzech przedmiotów. Ocena P lub W (od 70) otwiera zadanie nauczyciela bez wymaganego zaufania. Nie zmienia to warunków zakończeń i nie zatrzymuje żadnego roku.
- **Dawne zapisy:** lekcja, egzamin i ćwiczenia zaczęte przed 1.7.0 kończą się po staremu. Nowe pola są opcjonalne.

## 30. Życie w Hogwarcie (1.8.0)

- **Wszystko jest dobrowolne.** Drużyna, kluby i wieczory nie są warunkiem żadnego rozdziału, egzaminu ani zakończenia. Nieobecność nic nie odbiera.
- **Quidditch** (`src/quidditch.ts`): trzy mecze domu w sezonie, znicz 150 punktów, prowadzenie zwiększa szansę na znicza. Najwięcej daje dopasowanie zagrania do ustawienia rywala. W wiosennych meczach roku VII znicz nie wraca i liczą się bramki.
- **Szukający:** najpierw zmiennik, od roku V próba, w Gryffindorze od roku VII, bo wcześniej gra Harry, a potem Ginny.
- **Tabela meczów jest prawdziwa.** Starsze questy o meczach to sparingi i mecz pożegnalny.
- **Kluby** (`src/clubs.ts`, `clubPuzzles.ts`, `clubTexts.ts`): 72 zagadki wygenerowane przez `scripts/club-puzzles.mjs`, każda sprawdzona solverem. Trzecie spotkanie roku to decyzja bez dobrej odpowiedzi.
- **Wydarzenia, pokusy i wydatki** są scenami w `src/lifeTerm.ts` i `src/temptations.ts`. Identyfikatory i kolejność wyborów trafiają do zapisu, więc nowe dopisuje się na końcu.
- **Regulamin** (`src/regulations.ts`): stopień kary to waga czynu plus wcześniejsze wpadki z tego roku. Żadnego losowania. Najwyżej jeden szlaban w miesiącu, nieodrobiony kosztuje dom 5 punktów. Czarna magia zachowuje własne zasady.
- **Wolny wieczór** (`src/evenings.ts`): zaufanie najwyżej +1, a przy nienaprawionej krzywdzie zero. Zasada z 1.6.2 zostaje: sympatią nie da się jej przykryć.
- **„Co o Tobie sądzi”** (`src/remarks.ts`) i wspomnienia z wypraw (`src/tripMemory.ts`) tylko czytają zapis. To nie jest drugi system relacji.
- **Dawne zapisy:** pola `quidditch`, `clubs`, `evenings` i `rules` są opcjonalne. Kto wczyta postać z roku V, zaczyna od historii klubu z roku V.

## 31. Siedem różnych żyć (1.9.0)

- **Główna droga** (`src/way.ts`, `skills.ts`): jedna od roku III, do zmiany raz w roku, we wrześniu. Talent Mistrza jest tylko w niej, a poza nią drzewo kończy się na trzecim poziomie. Starsze postacie nie tracą żadnego talentu.
- **48 umiejętności:** w latach IV–VII jedna z dwóch, za 2 punkty. Dotyczą całej gry, a nie tylko walki. Żadna para nie ma lepszej odpowiedzi i nikt nie poznaje przez nie zaklęć.
- **Wybór drogi w queście** jest warunkiem fabularnym `way` i pozostaje ukryty dla innych. Dopisuje się go na końcu listy. Następna scena do niego wraca (`wayEcho.ts`).
- **Questy dróg** (`pakiet-36`, rok V) wracają podczas ostatniej kolacji i jednym zdaniem w kronice (`wayFate.ts`).
- **Domy** (`houseThorn.ts`, `houseVeyr.ts`, `houseAster.ts`, `houseSol.ts`, `pakiet-37`). Kanon: Księga wyzwań zapisuje to, czego ludzie najbardziej wstydzą się nie zrobić. Dług z Listy przysług to noc, w której Ismena Burke pilnowała drzwi. Kołatkę zrobiła matka, której nikt nie powiedział prawdy. Jasper Toddle bierze i wie, że zawsze mu wybaczą. **W żadnym domu nie ma odpowiedzi uznanej przez grę za słuszną.**
- **Prefekt** (`y5-badge`, odpowiedzi dopisane na końcu): obowiązki do końca szkoły i brak wyborów „nie widzę”. Bez premii.
- **Profil** (`src/character.ts`): część wykorzystanych okazji w porównaniu z kimś, kto wybiera na ślepo. Dwa ostatnie lata liczą się potrójnie. Tylko opisuje. Nie wolno od niego uzależniać wyborów, nagród ani zakończeń.
- **Tytuły** (`src/titles.ts`) liczą się z zapisu i nie mają własnego pola. Nieodkryte widać tylko jako liczbę.
- **Archiwum** (`src/archive.ts`): kopia z końca roku należy do postaci o tym samym imieniu, domu, portrecie, pochodzeniu i różdżce. Porównanie nie wymienia zakończeń, których żadna z postaci nie widziała. Nowa postać nigdy nic nie dziedziczy.
- **Walka:** najwyższa cecha zastępuje brakującą w 80%, także przy energii. Walki zaczęte wcześniej kończą się na starych zasadach (brak pola `lead`). Po przegranej w turnieju słabości rywala są znane, a jego siła spada o 2 za próbę, najwyżej trzy razy.
- **Od 1.9.1** w roku VII słabości rywala z turnieju widać przed pierwszą walką (`scouted`), a odporności nie. Każdy rywal z roku VII musi mieć słabość na uderzenie albo ogień, bo tym walczy Pojedynkowicz.

## 32. Wydanie ostateczne (2.0.0)

- **Zapisy** (`src/backup.ts`, `storage.ts`): jeden plik ma wszystkie postacie. Import nigdy niczego nie nadpisuje: identyczne postacie pomija, a zmienione dostają nowe `id`.
- **Aktualizacja** (`src/update.ts`, `scripts/pwa.mjs`): nowa wersja pobiera się w tle i czeka na zgodę gracza. Otwarta gra działa do końca na starych plikach.
- **Ustawienia** (`src/settings.ts`) należą do urządzenia, nie do postaci. Nie trafiają do zapisu ani do kopii.
- **Tekst** ma najmniej 12 pikseli, a wielkości mnoży zmienna `--t`. Przycisk ma co najmniej 44×44.
- **Portret bohatera** (`src/HeroFace.tsx`, `art.ts`): `heroArt(portret, rok)` szuka `src/assets/ages/portrait-N-young.webp` (lata I–II) i `portrait-N-middle.webp` (III–V). Gdy pliku nie ma, zostaje portret podstawowy. Rama i odznaki tylko czytają zapis.
- **Rywale:** obraz `src/assets/foes/<rywal>.webp` zastępuje znak. Odbicie używa twarzy gracza.
- **Obrazy miejsc** powstają w Blenderze i przechodzą przez jeden filtr malarski. Źródła są w plikach projektu (`art-src/2.0.0`), poza repozytorium. Przy portretach nie może być podobieństwa do aktora, napisu ani znaku wodnego.
- **Dźwięk** (`src/soundWaves.ts`, `sound.ts`): fale liczone wzorami, bez plików i bez muzyki. Domyślnie wyłączony i wtedy silnik audio w ogóle nie powstaje. Efekt wynika z różnicy między zapisami, więc zasady gry nic o dźwięku nie wiedzą.
- **Dumbledore w roku VI** ma 78 zdrowia zamiast 98, a jego słabości widać przed finałem. Pozostałe rundy roku VI są bez zmian.
- **Teksty wydanych questów:** kontrakt zamraża także opis i wynik wyboru oraz treść zakończeń. Poprawiać wolno tylko tekst sceny i jej wariantów.
- **Od 2.0.1:** talenty Mistrza Transmutacji i Uzdrowiciela działają także z czarami starszych lat (`CHANGE` w `src/combat.ts`, każdy czar z kategorii Leczenie). Strażnik i Voldemort zostają na dawnych zasadach. Pomiar: `scripts/lives-duels.mjs` z `FOE=dumbledore`.

## 33. Mecz quidditcha w 2D (2.1.0)

- **Dwa tryby, jedna stawka.** Mecz domu można zagrać w 2D (`src/pitch.ts`, `pitchDraw.ts`, `PitchScreen.tsx`) albo poprowadzić decyzjami. Czas, nagrody, tabela i kronika są te same.
- **Zasady z książek:** siedem osób, trzy obręcze, bramka 10, znicz 150. Mecz kończy tylko znicz, a wiosną roku VII zmierzch. Kafla nie wolno wnieść przez obręcz, w polu bramkowym jest najwyżej jeden ścigający, a znicza dotyka tylko szukający.
- **Symulacja nic nie wie o ekranie ani o zapisie.** Te same ruchy dają ten sam mecz. Szanse mierzy `scripts/pitch-sim.mjs`.
- **Zapis:** pole `match.pitch` ma tylko czas, a wynik zapisuje się po każdej bramce i co 12 sekund. Po powrocie piłki wracają na środek. Pole jest opcjonalne.
- **Wynik z boiska jest sprawdzany** w `quidBlocked`: same dziesiątki, nie mniej niż w zapisie, znicz tylko razem z końcem meczu.
- **Cechy i zgranie pomagają najwyżej trochę.** O meczu decyduje gracz. „Spokojniejsza gra” nie zmienia nagród.
- **Sparing** nie zostawia śladu w zapisie i jest jedynym miejscem, gdzie szukającym można być od roku II.

## 34. Arena pojedynków (2.2.0)

- **Arena to ekran, a nie zasady.** Wszystkie walki liczy dalej `combat.ts`. `arena.ts` opowiada turę na podstawie zapisu jej przebiegu i niczego nie zmienia.
- **Zamiar rywala pozostaje jawny**, chociaż w Pokémonach go nie ma. Na nim stoi wyrównanie turniejów.
- **Skuteczność trzeba odkryć.** Widać ją po próbie w tej walce (`combat.tried`), po wygranym treningu, z talentu i tam, gdzie gra już wcześniej ją pokazywała.
- **Czwórka (`kit`) domyślnie jest tylko wygodą.** Ograniczenie do czterech zaklęć to ustawienie urządzenia, wyłączone na starcie, i nie dotyczy Strażnika ani Voldemorta.
- **Bez własności Pokémonów:** żadnych ich grafik, nazw ani dźwięków.
- **Widok z listą ruchów zostaje** w ustawieniach. Nowa informacja o walce musi trafić na oba ekrany.

## 35. Spacer po zamku (2.3.0–2.5.0)

- **Spacer to droga do czynności, a nie nowe zasady.** Panel pokazuje te same części co widok z listą (`PARTS` w `walk.ts`). Nowa czynność w sali musi trafić do jednej z nich.
- **Żadna czynność nie może zginąć.** Główne miejsce sali przejmuje wszystko, czego nie ma gdzie indziej, a pełna lista jest pod przyciskiem „Lista”. Pilnuje tego test.
- **Chodzenie nie zużywa pory dnia.** Wejście do sali to zwykłe `move()`.
- **Pozycja na planie nie trafia do zapisu.** Po otwarciu gry postać stoi przy wejściu do sali, w której była.
- **Osoba z questem stoi tam, gdzie rozgrywa się jego scena.** Jedna osoba może więc czekać w dwóch salach.
- **Teksty otoczenia** (`walkTexts.ts`) nic nie dają i nie zależą od roku ani wyborów.
- **Sala Zaklęć, lochy, szklarnie i krypta** (2.4.0) to osobne sale na tym samym planie. Łączą je z zamkiem tylko drzwi, więc wychodzi się pod te same drzwi, którymi się weszło.
- **Znak „✎”** oznacza lekcję z planu, na którą można teraz wejść. Lekcje prowadzi dalej silnik szkoły, a nie spacer.
- **Flitwick, Snape i Sprout** stoją w swoich salach. Gdy nie mają questa, rozmowa z nimi pokazuje zajęcia.
- **Hogsmeade, skraj Lasu i jezioro** (2.5.0) leżą osobno, pod gołym niebem. Zasady wstępu zostają w `placeShut()`: weekendy i zgoda, furtka zamykana wieczorem.
- **Każda lokacja ma już swój plan.** Nowa lokacja w `LOCATIONS` potrzebuje planu i drzwi w `walk.ts`. Pilnuje tego test.

## 36. Nocny spacer (2.6.0)

- **Dobrowolny i bez wpływu na historię.** Raz w miesiącu, od drugiego roku, wieczorem z pokoju wspólnego. Trwa jedną porę dnia.
- **Nic nie zależy od losu.** Patrole chodzą stałymi drogami (`nightRun.ts`). Test przechodzi każdą z dziesięciu nocy i pilnuje, że da się to zrobić niezauważenie.
- **Kara pochodzi z regulaminu** (`offend()`): te same stopnie, najwyżej jeden szlaban w miesiącu, wszystko widać przed wyjściem. U Hagrida zaczyna się od upomnienia.
- **Pani Norris nie karze.** Wzywa Filcha.
- **Nagroda jest mała i stała:** 10 doświadczenia i 5 opanowania Lumos za znalezisko. Kolejność znalezisk jest stała.
- **Zapis:** pole `night` jest opcjonalne. Położenie na planie do niego nie trafia, więc po zamknięciu gry noc zaczyna się od drzwi.
- **Znaleziska to drobne teksty.** Nie dodają postaci, tajemnic ani wątków.

## 37. Sklepy w Hogsmeade (2.7.0)

- **Zasady są w `src/shops.ts`, teksty w `src/shopTexts.ts`.** Zakupy nie zajmują pory dnia i niczego nie da się odsprzedać.
- **Limity:** dwie Czekoladowe Żaby i jedna sowia paczka w miesiącu, jedna paczka na osobę w całej grze, trzy łajnobomby w kieszeni.
- **Paczka** daje 2 zaufania za ulubioną rzecz, 1 za każdą inną. Podpowiedź zawsze wystarcza, żeby zgadnąć. Przy ujemnym zaufaniu paczka nie dojdzie.
- **Karty** idą w stałej kolejności, bez powtórek i bez losu.
- **Łajnobomba** działa tylko w nocnym spacerze: woła Filcha tak samo jak Pani Norris, ale w wybrane miejsce. Kary się nie zmieniają.
- **Zapis:** pole `shops` jest opcjonalne.
- **Aktualizacja (`scripts/pwa.mjs`):** nowy plik `sw.js` sprawdza, czy stara wersja umie powiedzieć o aktualizacji. Jeśli nie umie, przejmuje ją od razu. Warunek szuka słowa `controllerchange` w starym skrypcie, więc nie usuwaj go z `src/update.ts`.

## 38. Żywy zamek (2.8.0)

- **Uczniowie w tle** (`src/crowd.ts`) zależą tylko od daty i domu gracza. Nie mają imion, czynności ani kolizji i nie trafiają do zapisu.
- **Plan dnia osób** jest w `RESIDENTS` (`src/walk.ts`): cztery miejsca na cztery pory. Quest zawsze ma pierwszeństwo. Nauczyciel pokazuje zajęcia tylko w swojej sali, a lekcje i tak czekają przy głównym miejscu sali.
- **Osoby dodane w 2.8.0 znikają po finale** (`until`), bo zakończenie mogło zmienić ich los.
- **Ozdoby** (`src/walkFeast.ts`) są w październiku i grudniu, tak jak wydarzenia roku. Niczego nie dają.
- **Dymek jest jeden naraz** i nie zasłania postaci gracza. Zdania mają najwyżej 64 znaki.
