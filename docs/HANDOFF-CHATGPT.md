# Handoff dla ChatGPT: Veil of the Serpent

Stan na 2 stycznia 2027, wersja `2.8.0-beta.1`. Ten plik wystarczy do pracy i zastępuje wszystkie wcześniejsze instrukcje. **Zdradza całą fabułę.**

- **Gra opublikowana:** https://encopl.github.io/veil-serpent/
- **Repozytorium:** https://github.com/encopl/veil-serpent
- Enco decyduje o fabule i kierunku. Enco pisze po polsku.

**Gdzie jest kod.** W `main` są wszystkie wersje do 2.4.0. Wersja 2.5.0 czeka w Pull Requeście 50, a 2.6.0 (nocny spacer), 2.7.0 (sklepy w Hogsmeade) i 2.8.0 (żywy zamek) powstały lokalnie. Wszystkie wejdą w jednej większej aktualizacji.

**Nowe od 2.1.0:** mecze quidditcha w 2D, arena pojedynków (2.2.0) i spacer po zamku w 2D (od 2.3.0 do 2.5.0). Zmieniają sposób grania, a nie fabułę, questy ani zapis. Szczegóły: `docs/PLAN-2.1.0.md`, `docs/PLAN-2.2.0.md`, `docs/PLAN-2.3.0.md`, `docs/RAPORT-2.4.0.md`, `docs/RAPORT-2.5.0.md`, `docs/RAPORT-2.6.0.md`, `docs/RAPORT-2.7.0.md`, `docs/RAPORT-2.8.0.md`.

**Podział pracy.** Ty proponujesz kierunek, redagujesz i piszesz treść. Claude rozwija kod, sprawdza treść w silniku i testuje. Od roku II fabułę i questy pisał Claude na podstawie tematów wybranych przez Enco.

## 1. Gra w skrócie

Mobilna gra fabularna w przeglądarce, po polsku. Działa bez serwera, konta i internetu. Gracz jest uczniem Hogwartu w alternatywnym świecie, od roku szkolnego 1993/94, i przechodzi **wszystkie siedem lat nauki**. Gra ma początek, środek i koniec: siódmy rok jest ostatni.

| Co | Ile |
|---|---|
| Lata szkolne | 7, każdy po 280 pór dnia |
| Rozdziały głównej historii | 14, do tego misja „Druga pieczęć” |
| Questy poboczne | 169 |
| Questy i rozdziały III–XIV razem | 181 wątków, 795 scen, 2183 wyborów, 551 zakończeń |
| Zaklęcia do nauczenia | 71 |
| Lekcje | 210 |
| Wyprawy poza zamek | 29 |
| Zamówienia na eliksiry | 46 |
| Zakończenia całej gry | 9 |

### Jak się gra

- **Czas:** dzień ma 4 pory, miesiąc szkolny 7 dni, rok trwa od września do czerwca. Jeden wybór w queście zajmuje jedną porę. Nic nie zależy od prawdziwego zegara.
- **Nauka:** 6 przedmiotów, egzaminy, punkty i Puchar Domów. Nowa postać zna tylko Lumos. Resztę poznaje przez lekcje i ćwiczenia. Quest nigdy nie uczy zaklęcia.
- **Lekcje (od 1.7.0):** każda z 210 ma własne zadanie w 2–4 decyzjach: kolejność, szukanie błędu, siła czaru, dobór, źródła, pojedynek ćwiczebny, zespół, rozpoznanie albo opieka krok po kroku. Można też zostać przy notatkach i dostać mniej. Zaliczenie zaklęcia to trzy próby i da się je oblać.
- **Egzaminy (od 1.7.0):** arkusz z różnymi zadaniami i koncentracja zależna od wypoczynku. W roku V są SUM-y z sześciu przedmiotów, w roku VII OWUTEM-y z trzech wybranych. Oceny trafiają do kroniki i nie zmieniają zakończeń.
- **Nauczyciele (od 1.7.0):** konsultacje i 18 zadań indywidualnych, po trzy od każdego. Nie uczą nowych zaklęć.
- **Quidditch (od 1.8.0):** od roku II, cztery pozycje, trzy mecze w sezonie, mecz w 4–7 decyzjach. Kto nie gra, może kibicować. Tabela jest prawdziwa, więc questy nie rozstrzygają meczów ligowych.
- **Kluby (od 1.8.0):** pojedynków, eliksirów, zielarstwa, szachów, badaczy magii i stworzeń. Każdy ma inną zagadkę i historię na sześć lat, razem 108 spotkań.
- **Codzienność (od 1.8.0):** 24 wydarzenia roku, 36 wolnych wieczorów (połowa celowo bez nagrody), osiem pokus z widocznym ryzykiem kary i zdania „Co o Tobie sądzi”.
- **Główna droga (od 1.9.0):** od roku III jedna z sześciu specjalizacji. Ma własny quest w roku V, cztery sceny, osiem wyborów w innych questach i osiem umiejętności, z których bierze się cztery.
- **Dom (od 1.9.0):** własna historia na sześć lat, dwanaście wydarzeń i dwa questy. W roku V można przyjąć albo odesłać odznakę prefekta.
- **Wygoda (od 2.0.0):** zwarta księga zaklęć z wyszukiwaniem, dziennik w trzech zakładkach, trzy wielkości tekstu, dźwięk do włączenia, jedna kopia wszystkich postaci i aktualizacja, która czeka na zgodę.
- **Obrazy (od 2.0.0):** cztery pokoje wspólne, malowane miejsca, twarze rywali i rama portretu z odznakami. Opisy brakujących portretów są w `docs/PORTRETY-2.0.0.md`. Każdy portret ma własne rysy, bez podobieństwa do aktora.
- **Drogi (od 2.0.1):** talenty Mistrza Transmutacji wzmacniają 10 czarów zmieniających rzeczy, a talenty Uzdrowiciela każdy czar leczący, nie tylko Episkey.
- **Profil, tytuły i archiwum (od 1.9.0):** gra nazywa charakter na podstawie decyzji, przyznaje 24 tytuły bez premii, a ukończone postacie można porównać rok po roku. Nic z tego nie wpływa na rozgrywkę.
- **Rozwój:** 6 specjalizacji, 30 talentów, mentorzy, Patronus zależny od charakteru.
- **Walka:** turowa, z zapowiedzią ruchu przeciwnika. Każdy rywal ma jeden z ośmiu stylów, zauważa nawyki gracza i zapowiada zmianę planu. Mocne zaklęcia potrzebują koncentracji, a proste wykorzystują odsłonięcie. Po walce jest krótka analiza. Co roku jest nowa drabinka turnieju.
- **Relacje:** każda ważna osoba ma osobne zaufanie, respekt i strach oraz pamięta zakończenia.
- **Poza lekcjami:** alchemia, handel, wyposażenie i wyprawy z wybranym towarzyszem.
- **Wakacje:** przed każdym nowym rokiem gra zapisuje kopię postaci i pokazuje świadectwo.

## 2. Cała fabuła

| Rok | Rozdziały | O czym |
|---|---|---|
| I | I, II, „Druga pieczęć” | Zaginiona księga prowadzi do krypty. Kusi tam Głos, a za drugą pieczęcią ktoś puka. |
| II | III Cztery oddechy, IV Obchód | Kto puka? Osmund Wick, Trzynasty Stróż, który pilnuje drzwi od środka. |
| III | V Izba Pożegnań, VI Pierwszy głos | Czym jest Głos? Pokojem, który mówił jedno zdanie głosem kogoś, za kim się tęskni. |
| IV | VII Dziura po imieniu, VIII Zaraz wracam | Kto oddał mu własny głos? Hilda Wick, piekarka i matka Osmunda, kobieta z portretu w czytelni. |
| V | IX Wypalone miejsce, X Światło na wyspie | Kto pisał do Dracona? Letycja Malfoy, siostra Lucjusza, wymazana z rodu. |
| VI | XI O jedno krzesło za dużo, XII Pióro i Księga | Rhys Pike, chłopak bez magii, od lat siedzi przy stołach. Ministerstwo chce, żeby zapomniał. |
| VII | XIII Kto gasi świece, XIV Noc siedmiu lat | Wraca Voldemort. Odpowiedź gracza wynika ze wszystkich siedmiu lat. |

### Kanon, którego trzeba się trzymać

- **Druga pieczęć (rok I).** Klucz można oddać (`knot-sealed`), podzielić z Neville’em i Draconem (`knot-shared`) albo zatrzymać (`knot-kept`). To zmienia początek roku II.
- **Osmund (rok II).** Po `watch` i `open` chodzi po zamku, po `word` mówi zza okienka, po `seal` już go nie ma.
- **Głos (rok III)** nie jest człowiekiem, duchem ani więźniem. Ktoś przychodził do Izby codziennie i prosił o więcej, więc zaczęła zbierać cudze głosy.
- **Hilda (rok IV)** wydrapała imię syna z rejestru i oddała Izbie głos. Po zakończeniu `named` Głos nazywa siebie „Ktoś”.
- **Letycja (rok V).** Jako szesnastolatka posadziła przy świątecznym stole koleżankę, której rodzina nie chciała. Czar zabrał jej imię. Mieszka na wysepce widocznej co jedenaście dni, siedem minut przed świtem. Pogróżki z roku I wysyłał Klemens Thrale, sekretarz Rady Nadzorczej. Imię Letycja pada dopiero w rozdziale X, a gracz nie zawsze je poznaje.
- **Rhys (rok VI)** nie dostaje magii w żadnym zakończeniu. Po `blank` nikt go nie pamięta.
- **Voldemort (rok VII).** Tom Riddle siedział kiedyś w Wielkiej Sali na trzecim miejscu od końca. Jego moc jest zrobiona z tego, czego ludzie bali się powiedzieć. W Księdze Przyjęć leży niewysłany list do niego. Jego imię nie pada przed siódmym rokiem.
- **Historie domów (od 1.9.0).** Gryffindor: Księga wyzwań zapisuje to, czego ludzie najbardziej wstydzą się nie zrobić (Wren Holloway, Cormac Blythe, bracia Creevey). Slytherin: Lista przysług, dług wobec Ismeny Burke, która pilnowała kiedyś drzwi (Cassian Rowle, Pip Selwyn). Ravenclaw: kołatka pyta o to, co ktoś ukrywa (Orla Quirke, Adrian Penhallow, Linus Avery). Hufflepuff: Jasper Toddle bierze i wie, że mu wybaczą (Susan Bones, Kevin, Owen). Żaden dom nie ma „słusznej” odpowiedzi.
- **Inni nowi bohaterowie:** Nell Marsh (pierwszoroczna w roku III), Tilly (Klub Zgubionych), Jasper Finch (rok IV), Tobiasz Reed (rok VI).

## 3. Finał: suma siedmiu lat

Przez cały siódmy rok gracz widzi panel „Dziedzictwo: kto przyjdzie i dlaczego” z trzema wartościami:

- **Sojusznicy (0–12):** Neville, Draco, Harry, Hermiona, Weasleyowie, Luna, Lupin, grono nauczycielskie, Głos i Osmund, ciotka z wysepki, Rhys z Księgą, Strażnik Drugiej Pieczęci. Decyduje to, co te osoby pamiętają (niżej).
- **Potęga (0–100):** poziom, zaklęcia i ich opanowanie, turnieje, egzaminy.
- **Cień (0–14):** czyny, które Voldemort uważa za obietnicę, na przykład przyjęta oferta Głosu, cudze imię noszone w kieszeni albo zapomniany Rhys.

**Pamięć czynów (od 1.6.2).** Każda z dwunastu osób jest w jednym z pięciu stanów: zdecydowana, warunkowa, neutralna, nieufna, przeciwna. Zaufanie waży najwyżej tyle co trzy wspólne sprawy, a otwartej krzywdy nie da się przykryć sympatią. Osoba warunkowa przychodzi dopiero po wspólnej sprawie roku VII. Naprawa to prawda, miesiąc przerwy i czyn z kosztem pokazanym przed wyborem. Hermiona nie wybacza wymazania Rhysa. Dokładne zasady: `docs/PROJECT.md`, sekcja 28.

Walka z Voldemortem ma trzy oblicza, a sojusznicy wkraczają do niej sami. Przegrana nie kończy gry, tylko otwiera inne wyjścia.

| Zakończenie | Co się dzieje | Wymaga |
|---|---|---|
| `legend` Najpotężniejsza magia wszech czasów | Gracz zostaje najpotężniejszy w historii | wygrana walka, potęga 80, cień najwyżej 3 |
| `dawn` Świt sześciuset | Voldemorta pokonuje cały Hogwart | wygrana walka i 6 sojuszników |
| `mercy` Trzecie miejsce od końca | Voldemort znika, zostaje stary, przerażony Tom | wygrana walka, list z Księgi, 4 sojuszników, cień najwyżej 3 |
| `mask` Podwójna gra | Gracz klęka, żeby zdradzić go w ostatniej chwili | wtajemniczony Dumbledore albo 7 sojuszników |
| `price` Moje za jego | Gracz oddaje własną magię | nic, także po przegranej |
| `morning` Zwykłe śniadanie | Zwycięstwo bez nagrody | wygrana walka |
| `serve` Drugie krzesło | Służba Voldemortowi | nic |
| `usurper` Imię, którego nikt nie mówi | Gracz zajmuje jego miejsce | wygrana walka i cień 4 albo wygrany atak w plecy (cień 4 lub potęga 80) |
| `night` Długa noc | Ludzie ocaleni, zamek oddany | przegrana walka |

Na końcu powstaje **epilog i Kronika siedmiu lat**, od 1.6.1 napisane od nowa:

- **Epilog** mówi, co było w następnych dniach, co stało się z Hogwartem, co świat mówi o graczu i co zostało z magii. Dalej są: najbliższa osoba, ktoś, kogo zraniono, i do trzech decyzji, których skutek wrócił po latach.
- **Kronika** opowiada każdy rok: co postanowiono i co z tego wynikło, jak zmieniał się charakter i co osiągnięto w nauce. Po ciemnym finale te same decyzje opisuje inaczej.
- Epilog ma być różny w tonie. Zwycięstwo nie naprawia strachu ani utraconego zaufania, a przegrana nie unieważnia siedmiu lat.

## 4. Co jest sprawdzone, a co nie

- **Przechodzą** testy automatyczne (1936), w tym siedmioletnie rozgrywki przez cztery domy i dojście do każdego z dziewięciu zakończeń. Gra działa też offline w Chromium na ekranie wielkości telefonu.
- **Nie sprawdzono** nowych wersji na prawdziwym iPhonie ani w silniku Safari (WebKit). Enco potwierdził ogólne działanie wersji opublikowanych do 0.7.0.
- **Redakcja 1.6.1** objęła prawie całe rozdziały XIII–XIV, dziewięć zakończeń, wszystkie sprawy roku VII, kluczowe sceny rozdziałów III–XII i pojedyncze zwroty w questach lat II–VI. Wszystkie poprawki z powodami są w `docs/REDAKCJA-1.6.1.md`. Questów roku I nie ruszono. Nikt poza Claude nie czytał jeszcze nowych tekstów.

**Słabości, które pokazały symulacje:**

1. **Turniej przebudowano w 1.6.0.** Przeciętna gra wygrywa teraz od 88% walk w roku I do 50% w roku VII. Postać, która zna mało zaklęć, nadal ma bardzo trudno.
2. **Sojusznicy zależą od decyzji.** Od 1.6.2 aktywny gracz zbiera zwykle 6–10 z 12 (było 9–12), podwójna gra 2–3, ciemna droga 0.
3. **Gracz idący samą fabułą ma dużo pustego czasu:** ponad 100 z 280 pór w latach IV–VII, jeśli nie gra w drużynie i nie chodzi do klubów. Pozna też niewiele nowych zaklęć.

**Publikacja.** Limit miejsca w GitHub Actions odnawia się 1 stycznia 2027. Potem Claude wyśle wersje 0.9.0–1.9.0 na GitHub i poprosi Enco o zgodę na scalenie. Każde scalenie do `main` od razu publikuje grę.

## 5. W czym możesz pomóc

Wybór należy do Enco. **Nic z tej listy nie jest zatwierdzone.** Zapytaj Enco, od czego zacząć.

1. **Recenzja redakcji 1.6.1.** Przeczytaj rozdział XIV i epilogi świeżym okiem. Podawaj listę: quest, scena, obecne zdanie, propozycja, powód.
2. **Recenzja ośmiu nowych questów 1.6.2** (lista w sekcji 10, treść w `docs/questy-1.6.2.md`). Czy każda decyzja naprawdę boli i czy nikt nie mówi nieswoim głosem?
3. **Recenzja szkoły 1.7.0.** Zadania z lekcji są w `src/tasks/`, zadania nauczycieli w `src/errands.ts`, arkusze SUM i OWUTEM w `src/degreeSheets.ts`. Które pytania są zbyt oczywiste, a które niesprawiedliwe?
4. **Recenzja 1.9.0, najpilniejsza.** Historie domów są w `src/houseThorn.ts`, `houseVeyr.ts`, `houseAster.ts` i `houseSol.ts`, questy w pakietach 36 i 37, reakcje w `src/characterTexts.ts`, tytuły w `src/titles.ts`. Czy obie strony każdego sporu mają rację i czy żart nie zagłusza sprawy?
5. **Recenzja 1.8.0.** Teksty meczów są w `src/quidditchTexts.ts`, klubów w `src/clubTexts.ts`, wydarzeń w `src/lifeTerm.ts`, pokus w `src/temptations.ts`, wieczorów w `src/eveningTexts.ts`. Czy żarty się nie powtarzają i czy każdy mówi swoim głosem?

**Obowiązująca kolejność wersji (Enco, 27 grudnia 2026):** 1.6.1 redakcja fabuły, 1.6.2 wybory i konsekwencje, 1.7.0 żywa szkoła, 1.8.0 życie w Hogwarcie, 1.9.0 siedem różnych żyć, 2.0.0 wydanie ostateczne. Zastępuje numery z Fazy II. Po każdej wersji jest raport i przerwa na decyzję Enco.

### Co wolno zmieniać

- **Questy roku I** (pakiety 01–15) są zamrożone. Wolno zmieniać teksty, dodawać sceny, zakończenia, warianty i wybory **na końcu listy**. Nie wolno zmieniać identyfikatorów, kolejności wyborów, przejść, skutków ani warunków, bo zapisy graczy przechowują numery wyborów.
- **Questy lat II–VII** można jeszcze zmieniać swobodnie, ale tylko do publikacji. To najlepszy moment na większe poprawki.
- **Zamknięte tematy.** Nie proponuj obniżania progów nauki ani uczenia czarów na samych lekcjach bez decyzji Enco. Tajemnice Głosu, pukającego, listów Dracona i Rhysa są wyjaśnione i nie wracamy do nich.

## 6. Jak pisać questy

1. **Ktoś czegoś chce.** Quest zaczyna się od osoby z pragnieniem i przeszkodą.
2. **Wybór między wartościami.** Rozsądny gracz powinien się wahać.
3. **Zwrot lub odkrycie** w każdym średnim i długim queście. Przykład z gry: potwór za ścianą okazuje się zaworem, a przy zaworze ktoś ma kryjówkę.
4. **Prawdziwe rozgałęzienie.** Wybór prowadzi do innej sceny, a nie tylko do innego zdania.
5. **Wariant zmienia sytuację.** Zastępuje cały tekst sceny. Nie powtarzaj tekstu podstawowego z dopiskiem.
6. **Zaklęcie ma własny skutek** zgodny z jego działaniem. Lumos odsłania, Reparo łączy to, co jest, ale nie odtwarza brakujących części, Finite kończy urok.
7. **Porażka to też historia.** Przegrana walka prowadzi do innej sceny niż wygrana.
8. **Zawsze jest droga bez wymagań** i nie jest gorzej napisana.
9. **Zakończenia różnią się losem ludzi**, nie wielkością nagrody.
10. **Dom nie jest charakterem** i nie daje lepszej nagrody.

### Język

- Druga osoba, czas teraźniejszy. „Ty”, „Cię”, „Twój” wielką literą.
- **Nie zdradzaj płci gracza**, także w kwestiach innych postaci. Unikaj form „zrobiłeś”, „gotowa”, „winien”, „sam”.
- Krótkie zdania, konkretne szczegóły, suchy humor. Uczucia pokazuj przez zachowanie. Bez morału na końcu i bez urzędowego tonu.
- Dialogi w cudzysłowie „…”. Bez myślników w narracji.
- Postacie z książek i filmów są dozwolone. Ich cytaty, sceny i fabuły nie.
- Bohaterowie są dziećmi: bez romansów i drastycznej przemocy. Nie podawaj prawdziwych przepisów na niebezpieczne substancje.

**Głosy postaci.** Każda osoba mówi inaczej. Harry krótko i z ironią. Hermiona szybko, wylicza. Draco formalnie, ucieka w procedury, gdy się boi. Neville z wahaniem i konkretnie. Luna dosłownie, bez morału. Lupin łagodnie, winę nazywa raz. Snape chłodnymi, długimi zdaniami, nigdy nie przyznaje się do ciepła. McGonagall sucho. Dumbledore uprzejmie, a potem mówi rzecz trudną. Voldemort uprzejmie, zimno i dokładnie, nigdy śmiesznie. Hilda krótko, po domowemu. Rhys wylicza fakty.

**Czego unikać.** Puenty po każdym wyniku, „jak ktoś, kto”, „pierwszy raz, odkąd”, „to jest…” na końcu akapitu, objaśniania uczuć, patosu i moralizowania.

### Limity, które sprawdza gra

| Element | Limit |
|---|---|
| Tytuł questa, sceny i zakończenia | 40 znaków |
| Tytuł wyboru / opis wyboru | 45 / 60 znaków |
| Tekst sceny i wariantu | 200–600 znaków |
| Wynik wyboru i zakończenie | 100–350 znaków |
| Streszczenie questa | 220 znaków |
| Sceny na jednej drodze | krótki quest 1–2, średni 3–4, długi 5–7, rozdział 5–10 |
| Wybory w scenie | 2–4, w rozdziale do 6 |
| Zakończenia | średni i długi quest co najmniej 3, krótki zwykle 2 |
| Punkty domu na jednej drodze | najwyżej 10, w rozdziale 15 |

## 7. Format danych

Pakiet to plik `content/quests/pakiet-NN.json`: `{"package": 38, "quests": [ … ]}`. Pakiety 01–37 są zajęte. Nieznane pole, literówka lub zły identyfikator zatrzymują budowanie gry.

- **Quest:** `id`, `title`, `size` (`short`, `medium`, `long`, `chapter`), `giver`, `summary`, `start` (warunek), `first`, opcjonalnie `entries`, `steps`, `endings`, opcjonalnie `notes`. Identyfikator jest niezmienny. Questy z lat II–VII mają przedrostek `y2-`…`y7-`, rozdziały `ch3`…`ch14`.
- **`entries`:** lista `{"when": warunek, "step": "id sceny"}`. Pierwszy spełniony wpis zastępuje `first`.
- **Scena:** `id`, `location`, `title`, `text`, opcjonalnie `monthFrom` (scena czeka na ten miesiąc) i `variants` (lista `{"when": warunek, "text": "…"}`, wygrywa pierwszy spełniony), `choices`.
- **Wybór:** `title`, `desc`, `result`, `next` albo `fight`, opcjonalnie `need` (warunek), `spell`, `potion`, `effects`. `potion` zużywa jedną porcję eliksiru i, tak jak `spell`, zawsze pokazuje wybór z powodem blokady. `next` to id sceny lub `"end:<id zakończenia>"`.
- **Walka:** `{"enemy": "perrin", "win": "…", "lose": "…"}` zamiast `next`.
- **Zakończenie:** `id`, `title`, `text`, opcjonalnie `effects`.

### Warunki

Wszystkie podane pola muszą być spełnione. Alternatywę zapisuje `"any": [warunek, warunek]`.

| Pole | Przykład | Znaczenie |
|---|---|---|
| `year` | `3` | Rok szkolny questa, 2–7. Brak oznacza rok I |
| `stageMin` | `5` | Postęp fabuły: 1 po rozmowie z Lupinem, 3 krypta otwarta, 5 koniec rozdziału I, 10 koniec rozdziału II |
| `monthFrom` | `3` | Od miesiąca: 0 wrzesień, 9 czerwiec |
| `house` | `["sol"]` | Jeden z domów |
| `way` | `["healer"]` | Główna droga (od 1.9.0). Taki wybór dopisuje się na końcu listy |
| `flagsAll`, `flagsAny`, `flagsNone` | `["reported"]` | Wszystkie, dowolna, żadna z flag |
| `quest` | `{"id": "clock", "ending": "off"}` | Quest skończył się tym zakończeniem |
| `trip` | `{"id": "coast", "end": "keen"}` | Wyprawa zakończona w ten sposób |
| `rel` | `{"luna": {"trust": 4}}` | `trust`, `respect` lub `fear` co najmniej |
| `relMax` | `{"harry": {"trust": -2}}` | To samo, ale najwyżej tyle |
| `moral` | `{"honesty": 3}` | Charakter co najmniej, −20 do 20 |
| `suspicionMin` | `6` | Podejrzenia o czarną magię |
| `attr` | `{"empathy": 5}` | Cecha co najmniej; start 3–4, wysoka 6 |
| `levelMin` | `4` | Poziom, 1–12 |
| `lessons`, `knowledge`, `practice` | `{"potions": 30}` | Lekcje 1–5; wiedza i praktyka 1–100 |
| `mastery` | `{"ward": 30}` | Opanowanie znanego zaklęcia, 0–100 |
| `talent` | `"peacemaker"` | Poznany talent |
| `affinity` | `{"healer": 25}` | Biegłość w specjalizacji |
| `mentorTrust` | `{"brant": 6}` | Zaufanie nauczyciela |
| `hurt` | `"neville"` | Ta osoba pamięta krzywdę, którą da się jeszcze naprawić (od 1.6.2) |
| `legacy` | `{"allies": 6}` | Dziedzictwo: `allies` 0–12, `might` 0–100, `shadow` i `shadowMax` 0–14 |

Brakujący próg rozwoju (od `attr` w dół) gra pokazuje jako powód blokady. Pozostałe niespełnione warunki ukrywają wybór. Wybór z `spell` jest widoczny zawsze, więc jego opis nie może zdradzać tajemnicy.

### Skutki

`flags`, `points` (dom), `moral`, `rel`, `mentor`, a od roku II także `trace` (1–6, ślad czarnej magii na różdżce). Zmiany charakteru i relacji mieszczą się w zakresie od −3 do 3. Doświadczenie gra przydziela sama według `size`. Monet, przedmiotów, składników i zaklęć questy nie dają.

Nowa flaga ma postać `q-<id questa>-<nazwa>`. Ktoś musi ją czytać albo `notes` opisuje jej przeznaczenie. Do zakończeń nie potrzebujesz flag, wystarczy warunek `quest`.

## 8. Dozwolone identyfikatory

- **Osoby (`giver`):** `mira` Neville, `dorian` Draco, `rook` Lupin, `marrin` Flitwick, `wray` McGonagall, `brant` Sprout, `crewe` Snape, `quill` Binns, `hermione`, `harry`, `ron`, `ginny`, `fred`, `percy`, `cho`, `cedric`, `luna`, `pomfrey`, `nick`, `dumbledore`, `hagrid`, `dobby`.
- **Relacje (`rel`, `relMax`), od −20 do 20:** `mira`, `dorian`, `warden` (Lupin), `harry`, `hermione`, `ron`, `ginny`, `fred`, `luna`, `cedric`, `cho`, `dumbledore`. Strach jest osobną wartością, a nie brakiem zaufania. **Mentorzy:** `rook`, `marrin`, `wray`, `brant`, `crewe`, `quill`.
- **Lokacje:** `hall` Wielka Sala, `library` Biblioteka, `court` Dziedziniec, `crypt` Krypta (wymaga `stageMin` 3), `dorm` Pokój wspólny, `classroom` Sala Zaklęć, `greenhouse` Szklarnie, `dungeon` Sala Eliksirów, `village` Hogsmeade (wymaga `stageMin` 1 i `monthFrom` 1, otwarte w soboty i niedziele), `forest` Skraj Zakazanego Lasu (wymaga `stageMin` 1, zamknięty wieczorem), `lake` Brzeg jeziora (wymaga `stageMin` 1).
- **Domy:** `veyr` Slytherin, `aster` Ravenclaw, `thorn` Gryffindor, `sol` Hufflepuff.
- **Cechy:** `power` Moc, `control` Kontrola, `mind` Intelekt, `resolve` Determinacja, `empathy` Empatia, `perception` Percepcja.
- **Charakter:** `compassion`, `ambition`, `honesty`, `loyalty`, `cruelty`, `law`, `power`, `sacrifice`.
- **Przedmioty:** `charms`, `defence`, `transfiguration`, `herbology`, `potions`, `history` (bez praktyki).
- **Specjalizacje:** `duelist`, `defender`, `healer`, `transmuter`, `scholar`, `dark`.
- **Talenty przydatne w fabule:** `peacemaker` Droga pokoju, `old-runes` Dawne runy, `makeshift` Klucz z niczego, `quick-notes`, `soothing` Kojące dłonie, `guardian` Opiekun słabszych, `insight` Czytanie intencji.
- **Eliksiry (`potion`) i miesiąc, od którego można je uwarzyć:** `tonic` regeneracyjny i `boils` na czyraki (wrzesień), `wiggen` Wiggenowy (listopad), `wit` Bystrości (grudzień), `calm` Spokoju (styczeń), `vigor` Wzmacniający i `sleep` Słodkiego Snu (luty).
- **Przeciwnicy:** `duel` Draco Malfoy, `cato` Cato Merrin, `linnea` Linnea Frost, `perrin` Perrin Sloane, `armour` Zaczarowana zbroja, `shadow` Cień pieczęci, `boggart` Bogin, `snare` Diabelskie Sidła, `books` Wściekłe księgi, `acromantula` Młoda akromantula, `echo` Echo pieczęci, `ginny` Ginny Weasley, `cedric` Cedrik Diggory, `hermione` Hermiona Granger, `cho` Cho Chang, `fred` Fred Weasley, `harry` Harry Potter, `ron` Ron Weasley, `luna` Luna Lovegood, `neville` Neville Longbottom, `lupin` Profesor Lupin, `percy` Percy Weasley, `malfoy` Draco Malfoy, `mcgonagall` Profesor McGonagall, `flitwick` Profesor Flitwick, `hagrid` Hagrid, `sprout` Profesor Sprout, `snape` Profesor Snape, `dumbledore` Profesor Dumbledore, `tonks` Nimfadora Tonks, `bill` Bill Weasley, `moody` Alastor Moody, `mirror` Twoje odbicie, `voldemort` Lord Voldemort, `sentinel` Strażnik Drugiej Pieczęci. `voldemort` występuje tylko w rozdziale XIV.

**Zaklęcia, których można się nauczyć (71), według roku i miesiąca:**

- **Rok I:** `light` Lumos (wrz), `levitate` Wingardium Leviosa (wrz), `ward` Protego (paź), `unlock` Alohomora (paź), `repair` Reparo (paź), `spark` Stupefy (lis), `tickle` Rictusempra (lis), `bind` Expelliarmus (gru), `mend` Episkey (gru), `flame` Incendio (gru), `silence` Silencio (sty), `dispel` Finite Incantatem (sty), `riddikulus` Riddikulus (sty), `accio` Accio (lut), `diffindo` Diffindo (lut), `impede` Impedimenta (lut), `aguamenti` Aguamenti (mar), `petrify` Petrificus Totalus (kwi), `confundo` Confundo (kwi), `glacius` Glacius (maj), `flagrate` Flagrate (maj), `reducto` Reducto (cze).
- **Rok II:** `impervius` Impervius (wrz), `depulso` Depulso (paź), `relashio` Relashio (lis), `engorgio` Engorgio (lis), `reducio` Reducio (gru), `locomotor` Locomotor (sty), `revelio` Homenum Revelio (lut), `expulso` Expulso (mar), `patronum` Expecto Patronum (kwi).
- **Rok III:** `sonorus` Sonorus (wrz), `avis` Avis (paź), `incarcerous` Incarcerous (paź), `duro` Duro (gru), `muffliato` Muffliato (gru), `inimicum` Cave Inimicum (sty), `vulnera` Vulnera Sanentur (lut), `totalum` Protego Totalum (kwi).
- **Rok IV:** `ascendio` Ascendio (wrz), `bombarda` Bombarda (paź), `anapneo` Anapneo (paź), `prior` Priori Incantatem (lis), `orchideus` Orchideus (lis), `oppugno` Oppugno (lut), `maxima` Protego Maxima (lut), `piertotum` Piertotum Locomotor (kwi).
- **Rok V:** `descendo` Descendo (wrz), `herbivicus` Herbivicus (wrz), `evanesco` Evanesco (paź), `ferula` Ferula (paź), `salvio` Salvio Hexia (lis), `protean` Zaklęcie Proteusza (lut), `confringo` Confringo (lut), `geminio` Geminio (mar).
- **Rok VI:** `aparecium` Aparecium (wrz), `erecto` Erecto (wrz), `meteo` Meteolojinx Recanto (paź), `rennervate` Rennervate (paź), `immobulus` Immobulus (lis), `arresto` Arresto Momentum (lut), `horribilis` Protego Horribilis (lut), `defodio` Defodio (mar).
- **Rok VII:** `tergeo` Tergeo (wrz), `ventus` Ventus (wrz), `everte` Everte Statum (paź), `solem` Lumos Solem (paź), `deletrius` Deletrius (lis), `occlumens` Oklumencja (lis), `baubillious` Baubillious (lut), `fidelius` Zaklęcie Fideliusa (lut).

`veil` Crucio jest niedozwolone: nikt się go nie nauczy i żaden quest go nie używa.

**Flagi fabuły głównej:** `reported`, `peaceful`, `shadow-defeated`, `council-truth`, `council-secret`, `chapter2-truth`, `chapter2-secret`, `chapter2-friend`, `house-virtue`, `house-temptation`, `dark-used`, `dark-exposed`, `detention-served`, `dorian-letter`, `second-sign`, `sentinel-name`, `rook-hint`, `library-arson`, `knot-rook`, `knot-alone`, `knot-friends`, `knot-done`, `knot-sealed`, `knot-shared`, `knot-kept`, `duel-win`, `tour-won`, `mentor-graduate`, `runes-read`, `permit-home`, `permit-teacher`, `permit-secret` (jak gracz zdobył zgodę na wyjścia). Quest może je czytać, ale nie może ich ustawiać.

## 9. Jak oddać pracę

1. Najpierw plan: osoba, pragnienie, dylemat, odkrycie i powiązania każdego questa. Zatwierdza go Enco.
2. **Do 1 stycznia nic nie wysyłaj na GitHub.** Oddaj poprawki albo pakiet JSON Enco w rozmowie, a Claude je wprowadzi. Niczego nie scalaj.
3. Pakiet zawiera najwyżej 4 questy. Do każdego podaj kategorię dziennika (główna historia, tajemnice, towarzysze, dom albo poboczne) i po jednym zdaniu na zakończenie, które osoba zapamięta.
4. Claude sprawdzi treść w silniku i odeśle listę błędów.

Przed oddaniem sprawdź:

- [ ] W każdej scenie jest wybór bez `need`, `spell`, `potion` i `fight`.
- [ ] Do każdej sceny i każdego zakończenia da się dojść w prawdziwym stanie gry.
- [ ] Tekst sceny zgadza się z każdą drogą, która do niej prowadzi, także po innych zakończeniach poprzednich lat.
- [ ] Wariant nie przeczy wyborom widocznym pod nim.
- [ ] Nigdzie nie widać płci gracza.
- [ ] Żadne dwa questy w pakiecie nie mają tego samego dylematu.
- [ ] Quest nie zdradza odpowiedzi z późniejszego roku.

## 10. Spis wszystkich questów i rozdziałów

Format: `id` tytuł (osoba, rozmiar): `zakończenie` tytuł zakończenia. Osoba to ta, od której quest się zaczyna.

### Rok I (62)

- `ash` Popiół w bibliotece (Hermiona, średni): `amends` Naprawiona półka, `formal` Pieczęć na protokole, `secret` Praca po godzinach, `needles` Dwie igły
- `courage` Cena odwagi (Harry, średni): `voice` Odwaga bez widowni, `rules` Pod okiem prefekta, `shield` Czyjaś tarcza, `open` Kartka w pokoju wspólnym
- `wound` Nie każdą ranę widać (Lupin, średni): `self` Własne tempo, `team` Tarcze w parach, `quiet` Bez widowni, `board` Dwie rubryki
- `prank` Żart, który poszedł za daleko (Fred, krótki): `repair` Przepisane zdania, `truth` Dowcip na własny koszt, `snore` W cis-moll
- `privilege` Dług rodu Malfoyów (Draco, średni): `fair` Lista bez dopisku, `extra` Wspólne stanowisko, `debt` Podpis pod przywilejem
- `knowledge` Wiedza dla wybranych (Cho, średni): `share` Otwarta półka, `judge` Nowe pytanie, `private` Koperta Ravenclawu, `circle` Siódme krzesło
- `justice` Sprawiedliwość dla wszystkich (Cedrik, średni): `facts` Wspólna relacja, `repair` Trzy pary rąk, `silence` Niewypowiedziane nazwisko, `owned` Podpisane po przeczytaniu
- `seed` Ostatnie nasiono (Sprout, średni): `preserve` Nowy pęd, `sample` Próbka pod nadzorem, `joint` Dwie podpisane kartki, `two` Dwie doniczki
- `recipe` Błąd w recepturze (Snape, średni): `all` Poprawiona tablica, `ron` Jedna poprawiona ocena, `review` Zapis w rejestrze, `sole` Podeszwa profesora
- `flitwick` Zaklęcie doskonałe (Flitwick, średni): `joint` Dwa podpisy, `separate` Dwa ćwiczenia, `record` Własne słowa, `knot` Supeł Patil i Finnigana
- `transfiguration` Granice przemiany (McGonagall, średni): `retry` Dwie poprawki, `team` Wspólny pokaz, `teacher` Rejestr bez osądu, `lake` Coś chlapnęło
- `chronicle` Historia napisana na nowo (Binns, średni): `footnote` Nowy przypis, `research` Otwarte archiwum, `caution` Znak zapytania
- `duel` Pojedynek bez zwycięzcy (Harry, średni): `talk` Spór bez pojedynku, `practice` Własny wynik, `pause` Puste miejsce, `friends` Miejsce na ławce
- `shield` Tarcza dla rywala (Cedrik, średni): `equal` Wspólny termin, `gift` Oddana kolej, `schedule` Dwie kolejki, `joint` Kreska przez dwie rubryki
- `diagnosis` Trudna diagnoza (Pomfrey, średni): `general` Bez nazwisk, `private` Cicha dokumentacja, `voice` Decyzja Neville’a, `twenty` Pranie, para pierwsza
- `repair` Niemożliwa naprawa (McGonagall, średni): `copy` Kolor pozostaje, `safe` Kontrolowany efekt, `owner` Właścicielka wybiera, `evening` Dom, do którego ktoś wraca
- `margin` Przypis na marginesie (Hermiona, średni): `credit` Przypis z autorami, `anonymous` Wspólna wiedza, `consult` Rozdział otwarty, `crack` Gwiazdka
- `fear` Władza nad strachem (Snape, średni): `trust` Pytania bez kary, `rules` Jasna odpowiedzialność, `fear` Cisza po zadaniu, `count` Wczoraj: czternaście
- `portrait` Portret, który zapomniał (Nick, średni): `note` Ostrożna notatka, `peace` Spokój w ramie, `archive` Katalog pytań
- `page` Zakazana strona (Draco, średni): `public` Odpis na półce, `private` Koperta Draco, `investigate` Niepewny symbol
- `mark` Znak pod skórą (Luna, średni): `mentor` Zapis obserwacji, `private` Dwa szkice, `pause` Zamknięty notes
- `clock` Siódme uderzenie zegara (Fred, średni): `off` Zegar chodzi równo, `show` Żart z ogłoszeniem, `teacher` Mechanizm w gabinecie
- `armour` Sekret zaklętej zbroi (Harry, średni): `off` Nieruchoma rękawica, `study` Zabezpieczony ślad, `return` Oddana plakietka
- `name` Imię wymazane z kamienia (Lupin, średni): `archive` Niepełny zapis, `keep` Prywatna poszlaka, `wait` Kamień bez zmian
- `memories` Dwa różne wspomnienia (Dumbledore, średni): `open` Trzy miejsca na odpowiedź, `private` Notatka w kieszeni, `wait` Puste miejsce
- `rat` Zaginiony Parszywek (Ron, krótki): `quiet` Szal rozłożony, `open` Bez oskarżeń, `shawl` Szal z lokatorem
- `letter` List, którego nie wysłano (Harry, krótki): `privacy` Koperta bez pytań, `record` Własność potwierdzona, `quill-friend` Listy bez adresu
- `creature` Nieproszony gość (Hagrid, krótki): `court` Cichy kąt, `greenhouse` Uzgodniona opieka, `spoon` Łyżką w kolano
- `chess` Szachowa zniewaga (Ron, krótki): `retry` Powtórzony ruch, `draw` Nowa plansza, `queen` Dobrze przegrana partia
- `book` Książka bez właściciela (Hermiona, krótki): `return` Książka wraca, `permission` Zgoda przed kopią, `margin` Dwa charaktery pisma
- `shoes` Zaginione buty Luny (Luna, krótki): `quiet` Dwie takie same skarpetki, `prevention` Kącik rzeczy znalezionych, `boats` Flota na kałuży
- `prefect` Za dużo obowiązków (Percy, krótki): `talk` Lista podpisana, `rules` Porządek na kartce, `sleep` Dwa wolne wieczory
- `dobby` Przysługa dla Zgredka (Zgredek, krótki): `alone` Własna przysługa, `together` Uzgodniona pomoc, `vase` Wazon na Edynburgu
- `table` Miejsce przy stole (Ginny, krótki): `neutral` Wolna ława, `amends` Sprostowane słowa, `bench` Koniec niczyj
- `plants` Rośliny nie osądzają (Neville, długi): `voice` Własne obserwacje, `mentor` Rejestr w szklarni, `private` Doniczka na swoim miejscu, `hat` Podlewane z dołu
- `surname` Nazwisko ma swoją cenę (Draco, długi): `boundary` Własna granica, `report` List bez znaku, `choice` Dwie kartki, `thumb` Odcisk kciuka
- `sealed` Strażnik po drugiej stronie (Lupin, średni): `keeper` Kontrola bez otwarcia, `head` Raport dla dyrektora, `research` Szkic poza kryptą, `heard` Wiemy, że słuchasz
- `shared` Trzy części, jedna tajemnica (Neville, średni): `agreement` Trzy podpisy, `supervision` Wspólny nadzór, `pause` Niepodjęta próba, `signal` Landrynka na talerzu
- `kept` Cena posiadania (Dumbledore, średni): `inspect` Dobrowolny nadzór, `responsibility` Własna decyzja, `later` Otwarte drzwi gabinetu, `turns` Nocna zmiana
- `reputation` Kiedy inni się boją (Neville, średni): `rebuild` Odbudowa bez obietnic, `distance` Bezpieczny dystans, `isolated` Milczenie nie jest zgodą, `watch` Pięć minut
- `v6-corridor` Zakazany korytarz (Harry, średni): `teacher` Czytelnia przy rurze, `secret` Notatka bez adresu, `harry` Poniedziałki i czwartki
- `v6-whisper-books` Księgi, które szepczą (Hermiona, średni): `off` Półka, która zapomniała, `record` Urwane zdanie kłamie, `research` Trzydzieści przykładów
- `v6-stone` Ślad na kamieniu (Luna, średni): `public` Przedstawienie o piątej, `record` Teczka z pytajnikiem, `private` Odbitka w książce
- `v6-guardian` Strażnik bez rozkazu (Lupin, średni): `secure` Krótszy rozkaz, `trial` Zawsze wolno wyjść, `share` Zaklejone nazwiska
- `v6-duel-reputation` Pojedynek o reputację (Draco, średni): `rules` Dwie kolumny, `humiliate` Ostatnie słowo, `respect` Twoja tarcza
- `v6-courage-limit` Granice odwagi (Harry, średni): `safe` Wtorek, siódma rano, `apart` Koniec stołu, `fame` Ulubiona opowieść
- `v6-fair-win` Nieuczciwe zwycięstwo (Cedrik, średni): `correct` Jeden do dwóch, `waive` Odznaka na stole, `hide` Pamiętliwy uścisk
- `v6-fred-debt` Dług wdzięczności (Fred, średni): `changed` Kolejka jest po lewej, `broken` Kwita, ale inaczej, `cover` Sprawca nieznany
- `v6-potion` Niebezpieczna receptura (Snape, średni): `author` Krok siódmy, wersja druga, `halt` Piątek z teorią, `credit` Jedna rubryka
- `v6-precision` Zaklęcie pod kontrolą (Flitwick, średni): `solo` Umie przestać, `together` Teraz, `consult` Teraz wolno psuć
- `v6-roots` Zatrute korzenie (Sprout, średni): `save` Pół centymetra, `isolate` Dwanaście pewnych, `report` Pomyliłem się
- `v6-transmutation` Cena przemiany (McGonagall, średni): `report` Rubryka: sprawca, `isolate` Miejsce przy kominku, `joint` Dwadzieścia różdżek
- `v6-draco-promise` Obietnica Dracona (Draco, długi): `line` Pełnym nazwiskiem, `guard` Trzy kubki, `deal` Dobry początek
- `v6-neville-trust` Zaufanie Neville’a (Neville, długi): `lead` Piętnaście minut, `quiet` Podniesiony kubek, `defend` Za duży płaszcz
- `v6-forbidden-knowledge` Wiedza, której nie powinno być (Hermiona, średni): `teacher` Obok czekolady, `register` Wolno przestać, `hide` Trzy rozsądne odpowiedzi
- `v6-headmaster` Rozmowa z dyrektorem (Dumbledore, średni): `mentor` Umowa na serwetce, `own` Głośno, `secret` Uparta świeca
- `v7-lost` Dziewiąty płaszcz (Percy, krótki): `letter` Trzy linijki, `percy` Z komentarzem, `nine` Do dziewięciu
- `v7-wrappers` Smak, którego nie ma (Ginny, średni): `book` Książka w złotku, `recipe` Szczypta soli, `stool` Trzeci stopień
- `v7-branch` Gałąź na nową miotłę (Cedrik, krótki): `crooked` Znosi w lewo, `roof` Dach za dach, `council` Zapytany
- `v7-gate` Furtka otwierana od środka (Hagrid, średni): `stable` Stajnia od strony słońca, `latch` Na wysokość rogu, `known` Co cztery oddechy
- `v7-boat` Łódź numer siedem (Luna, średni): `seat` Miejsce czwarte, `friend` Korespondencja, `rest` Zwykła łódka
- `v7-lamplighter` Mapa z czwartą drogą (Hermiona, długi): `watch` Dobranoc, siódmy, `named` Strażnik Obchodu, `silent` Bez uwag

### Rok II (23)

- `ch3` Rozdział III: Cztery oddechy (Lupin, rozdział): `friends` Ktoś odpukał, `teacher` Zapis w rejestrze, `secret` Dwie strony drzwi
- `ch4` Rozdział IV: Obchód (Lupin, rozdział): `watch` Zmiana warty, `word` Dotrzymane słowo, `seal` Nowa pieczęć, `open` Otwarte drzwi
- `y2-small` Ktoś mniejszy (Percy, krótki): `count` Dwa stuknięcia za dużo, `lost` Klub Zgubionych
- `y2-plant` Doniczka zza szopy (Neville, średni): `honest` Augusta Druga, `quiet` Za szklarnią, `science` Profesor Longbottom
- `y2-hatch` Coś, co się wykluło (Hagrid, średni): `wall` Mur, który kicha, `crypt` Coś ciepłego, `hut` Prosta chata
- `y2-letters` Trzy listy bez nadawcy (Draco, długi): `ash` Od kogo dostaję listy, `warden` Druga para oczu, `reply` Pierwsza litera
- `y2-reserve` Miejsce na ławce (Ginny, średni): `flight` W obie strony, `own` Czwarty rzut, `band` Szarfa
- `y2-boggart` Szafa na trzecim piętrze (Lupin, średni): `staff` Asystent, `attic` Szafa z lustrem, `guard` Budzik nad kryptą
- `y2-flint` Krzesiwo (Luna, krótki): `lesson` Krócej, nie mocniej, `spark` Ktoś czwarty
- `y2-corridor` Mapa bez korytarza (Fred, średni): `march` Defilada, `ink` Czwarty autor, `gap` Szpara
- `y2-name` Imię na wierzbowej korze (Luna, średni): `baskets` Ktoś zna Oswalda?, `two` Piątkowe schody, `crypt` Czysta kora
- `y2-socks` Skarpety na kamienie (Zgredek, krótki): `warm` Dwie na siódmym, `pair` Dla stróżów
- `y2-bet` Zakład o wszystko (Ron, krótki): `tales` Trzydzieści sześć historii, `share` Bank zamknięty
- `y2-essay` Cudze zdanie (Hermiona, średni): `both` Dwoje autorów, `frame` Autor poszukiwany, `ream` Wieża cieknie
- `y2-night` Nocny dyżur (Pomfrey, krótki): `knock` Rozmowa przez rury, `list` Dyżury z nazwiskami
- `y2-nick` List do samego siebie (Nick, krótki): `dance` Pięćset trzy, `letter` Poczta za cegłą
- `y2-page` Strona, której brakuje (Snape, długi): `truth` Pomiędzy, `burn` Wybredne mole, `blank` Drzwi będą otwarte
- `y2-race` Dwa okrążenia (Cedrik, krótki): `view` Zachodnia wieża, `time` Dwie minuty i trzy
- `y2-draw` Strategia na remis (Cho, średni): `draw` Paragraf bez numeru, `win` Kto wygra, ten słucha, `quiet` Śmialiście się
- `y2-roots` Korzenie pod murem (Sprout, średni): `hole` Dzień dobry, `garden` Od piwnic po mur, `seeds` Słoik „bezcenne”
- `y2-harry` Rzeczy, które pamiętam dobrze (Harry, średni): `silver` Też mi ktoś stoi na stopie, `page` Można było wyjść, `evening` Dwie minuty nad wodą
- `y2-photo` Zdjęcie całej szkoły (Dumbledore, długi): `true` Kiedy nikt nie patrzy, `laugh` Dyniowy pasztet, `each` W lewo, w prawo
- `y2-promise` Trzeci stopień od góry (Draco, krótki): `given` Zwykłe słowo, `limit` Słowo z dziurą, `refused` Bez słowa

### Rok III (19)

- `ch5` Rozdział V: Izba Pożegnań (Lupin, rozdział): `open-book` Otwarta karta, `keeper` Szpara w regale, `threshold` Ślad na czole
- `ch6` Rozdział VI: Pierwszy głos (Lupin, rozdział): `hour` Godzina na jedno zdanie, `rest` Dość, `farewell` Do widzenia, `master` Trzynasta ławka
- `y3-lost` Klub Zgubionych, rocznik drugi (Percy, krótki): `statute` Nowy paragraf pierwszy, `game` Zgubieni do kolacji
- `y3-roof` Dach nad mandragorami (Sprout, średni): `open` Szklarnia bez środka, `cutting` Ten drugi, `both` Miejsce na jeden pęd
- `y3-shop` Sklep bez szyldu (Fred, średni): `licence` Rzetelne, `chair` Posiedzenie w ruchu, `later` Szyld w skarpecie
- `y3-sentence` Kara, która nie wygasła (Hermiona, długi): `unknown` Sala „nie wiem”, `museum` Miał rację, `register` Czterdzieści jeden
- `y3-friendly` Mecz towarzyski (Cedrik, średni): `shield` Ten, kto był tarczą, `sign` Otwarta dłoń, `bench` Kwadrans tyłem
- `y3-paper` Gazeta dla jednej osoby (Luna, krótki): `door` Brakuje Cię, `birds` Poczta skrzydlata
- `y3-quiet` Cichy kwadrans (Pomfrey, krótki): `quarter` Od dziewiątej do kwadrans po, `curtain` Pokój wielkości materaca
- `y3-first` Ten, kto mówi pierwszy (Neville, średni): `question` Dwadzieścia rąk, `hush` Było jej za głośno, `wait` Trzy minuty
- `y3-captain` Kapitan na tydzień (Ginny, średni): `pass` Plask i krzyk, `own` Tydzień pod nazwiskiem, `quiet` Najlepszy remis
- `y3-homes` Zwierzę z dwoma domami (Hagrid, średni): `between` Trzecia rubryka, `shelter` Trzy ściany, `guard` Taboret z klatki
- `y3-loud` Głos z trybun (Cho, krótki): `fair` Bez barw, `kind` Serwetka z jednym słowem
- `y3-seventh` Siódmy wieczór (Nick, średni): `said` Dziękuję, `kitchen` Sto razy, `eighth` Ósmy wieczór
- `y3-sock` Skarpeta bez pary (Zgredek, krótki): `birthday` Urodziny z wyboru, `odd` Pięta z przodu
- `y3-casket` Rzecz, którą trzeba przywieźć (Draco, długi): `own` Kasztan, `name` Dziura po kimś, `sealed` Szkło z kamienia
- `y3-vial` Fiolka z datą (Snape, długi): `asked` Od stycznia, `number` Numer siedem, `shelf` Najwyższa półka
- `y3-ahead` Dokąd dalej (Dumbledore, średni): `box` Na cztery lata, `nell` Czyj trzeci rok, `pocket` Ołówkiem
- `y3-burn` Tydzień dla Freda (Fred, krótki): `week` Siedem dni, `slip` Osiem stopni, `told` Dopisek na wieku, `share` Kociołek od wojny goblinów, `night` Druga strona zgłoszenia

### Rok IV (20)

- `ch7` Rozdział VII: Dziura po imieniu (Lupin, rozdział): `hers` Miesiąc na decyzję, `register` Piekarka. Matka., `locked` Rzecz w kieszeni
- `ch8` Rozdział VIII: Zaraz wracam (Lupin, rozdział): `returned` Głos wraca do domu, `named` Ktoś, `together` Kto wejdzie, niech wyjdzie, `owned` Niemy portret
- `y4-river` Rzeka oddaje pocztę (Luna, krótki): `postman` Zawsze akurat pada, `further` Na oku
- `y4-course` Kurs korespondencyjny (Flitwick, średni): `grey` Ziarno grochu, `match` Kto tu świeci, `again` Próba dwusetna
- `y4-doors` Szklarnia, której jeszcze nie ma (Neville, średni): `night` Świat stoi, `coats` Witraż z płaszczy, `bouquet` Dla wszystkich
- `y4-chess` Figury, które umieją przegrać (Ron, krótki): `rook` Wariant Marsh, `bow` Dziewięć przegranych
- `y4-practice` Czwartki po kolacji (Harry, średni): `trust` Liczę!, `shield` Dwa oddechy, `hand` Teraz idziemy
- `y4-table` Miejsce przy stole (Draco, długi): `stay` Zapasowe spinki, `guest` Gość, `chair` Krzesło, które się kiwa
- `y4-useful` Coś pożytecznego (Fred, średni): `gift` Pocałunek w czoło, `shop` Prawdziwy szyld, `fangs` Dziesięć minut sepleni
- `y4-mistake` Błąd kontrolowany (Hermiona, krótki): `snow` Śnieg w uchu, `floor` Wszystko widać
- `y4-umbrella` Różowy parasol (Hagrid, średni): `whole` Szesnaście cali, `porch` Światło nad progiem, `appeal` Podanie na dwie strony
- `y4-praise` Kto to napisał (Snape, krótki): `quiet` Stanowisko drugie i trzecie, `both` Niewystarczające
- `y4-standby` Drugi po Cedriku (Cedrik, średni): `whistle` Moja przegrana, `team` Osiem rąk, `pair` Remis
- `y4-next` Ławka przy drzwiach (Dumbledore, średni): `words` Tu jest miejsce, `nothing` Miodowe drewno, `pot` Druga ławka
- `y4-owl` Pytanie wprost (Harry, krótki): `silence` Słowo to słowo, `guard` Kubek bez ucha, `told` Poczta dla synka, `own` Jabłko na schodach, `three` Pod przymusem
- `y4-keys` Drugie krzesło (Lupin, krótki): `told` Trzydziesta druga linijka, `half` Raz, `denied` Zimna herbata
- `y4-house-thorn` Kto wpisał Wren (tylko Gryffindor, średni): `open` Nie, dziękuję, `closed` Klucz na gwoździu, `both` Dwa rodzaje atramentu
- `y4-house-veyr` Nazwisko pod kleksem (tylko Slytherin, średni): `swore` Dług w drugą stronę, `shoes` „Nie dzisiaj”, `list` Cztery stulecia na stole
- `y4-house-aster` Kto nie napisał swojej pracy (tylko Ravenclaw, średni): `silent` Pod szalikiem, `aloud` Odpowiedź na głos, `asked` Czy mogę o coś zapytać
- `y4-house-sol` Półki przed Gwiazdką (tylko Hufflepuff, średni): `work` Najrówniejsze kolumny, `trust` Klucz do niczego, `limit` Towarzystwo do jabłka

### Rok V (21)

- `ch9` Rozdział IX: Wypalone miejsce (Draco, rozdział): `lamp` Szalik w czwartek, `record` Sesja nadzwyczajna, `hold` Liczenie
- `ch10` Rozdział X: Światło na wyspie (Draco, rozdział): `name` Letycja, `own` Ada, za pozwoleniem, `stitch` Krzywy ścieg, `leash` Człowiek z papierem
- `y5-stand` Miejsce obok (Cedrik, krótki): `question` A gdzie Ty byś skręciła?, `once` Raz
- `y5-radio` Cisza na antenie (Cho, krótki): `rain` U nas pada, `talk` Owsianka, trzy
- `y5-saturday` Dowóz w soboty (Fred, średni): `jar` Chyba że, `label` Duże litery, `work` Trzy kubki
- `y5-hat` Tiara ma dziurę (McGonagall, średni): `reading` Karta numer jeden, `lend` Zły dzień, `window` Niżej, przy oknie
- `y5-binns` Zaległy egzamin (Binns, krótki): `people` Rzepa i śpiew, `study` Powyżej oczekiwań
- `y5-wednesday` Wolna środa (Hermiona, średni): `bell` Punktualnie nic, `club` Klub Niczego, `evening` Dwunasty raz
- `y5-career` Kim chcesz być? (Harry, średni): `teach` Łokieć niżej, `happy` Rubryka „plan”, `blank` Miejsce na wierzchu
- `y5-branch` List z zielnika (Neville, średni): `goes` Dlaczego on, `later` Lipiec ze śpiącą rośliną, `gran` Jaki kapelusz
- `y5-aid` Kurs opatrywania (Pomfrey, średni): `evening` Dla znajomego, `pairs` Nie bardziej niż wczoraj, `nurse` Poppy
- `y5-trial` Trzy minuty dla skautki (Ginny, średni): `team` Mam!, `own` Czwartki i tak, `rest` Czterdzieści dziewięć
- `y5-clock` Zegar z siedmioma wskazówkami (Ron, średni): `beside` Obok, `free` Puste miejsce, `mum` Przyjedź i zobacz
- `y5-found` Rzeczy, które się znajdują (Luna, krótki): `ring` Pozycja sto, `back` Znalezione, puszczone
- `y5-ticket` Cztery tygodnie w styczniu (Harry, krótki): `go` Walizka na styczeń, `stay` List w bucie, `chose` Uprzejmie i okropnie, `cover` Cztery daty na pomoście
- `y5-way-duelist` Czterdzieści lat bez porażki (tylko pojedynkowicz, średni): `won` Jeden do czterdziestu lat, `lost` Bardzo dobry prezent, `bow` Ukłon bez wyniku
- `y5-way-defender` Ktoś, kto chodzi do Lasu (tylko obrońca, średni): `whistle` Gwizdek pod szalikiem, `beside` Dziesięć kroków, `forbid` Zły, ale cały
- `y5-way-healer` Pacjent, którego nikt nie lubi (tylko uzdrowiciel, średni): `names` Czterdzieści jeden imion, `letters` Można nie otwierać, `walk` Pół godziny pod górę
- `y5-way-transmuter` Skrzypce w dwudziestu kawałkach (tylko mistrz transmutacji, średni): `gold` Trzy złote rysy, `pieces` Aż tak, `ducks` Kaczki w tonacji A
- `y5-way-scholar` Fałszywy testament (tylko badacz magii, średni): `both` Dwie teczki, `sealed` Otworzyć później, `heir` Guziki
- `y5-way-dark` Sen bez snów (tylko czarnoksiężnik, średni): `held` Drugi koniec nitki, `broke` Skutecznie, `shared` Po kwadransie na zmianę

### Rok VI (20)

- `ch11` Rozdział XI: O jedno krzesło za dużo (McGonagall, rozdział): `counted` Atramentem, `quiet` Jaki Rhys?, `favour` Zapasowe pióro
- `ch12` Rozdział XII: Pióro i Księga (McGonagall, rozdział): `chair` Krzesło z nazwiskiem, `gate` Sześć ławek, `letters` Sto dziewięć zdań, `blank` Uprzejmy nieznajomy
- `y6-skates` Rozmiar czterdzieści (Draco, długi): `scarf` Dwa końce szalika, `nine` Punkt dziesiąty, `shore` Najbrzydsze kółko
- `y6-office` Czwartki bez Lupina (Lupin, średni): `laugh` Klasówka z kokardką, `turns` Jedenaście sposobów wchodzenia, `door` Krzesło w progu
- `y6-splinch` Brew została w domu (Ron, krótki): `calm` Dobry pomysł, `mum` Ucho Billa
- `y6-banned` Dział ksiąg zdjętych (Hermiona, krótki): `shelf` Powód: pytanie, `safe` Klucz, który się nie przekręca
- `y6-waltz` Trzy czwarte (Nick, krótki): `knot` Trzy supły, `bow` Dama w pantofelkach
- `y6-seedling` Odnóżka z Irlandii (Sprout, średni): `root` Pod oknem szklarni, `twin` Dwie doniczki, `wait` Prawo jeszcze nie wiedzieć
- `y6-tobias` Droga na piechotę (Hagrid, średni): `back` Pojutrze też, `visit` Rozkład jazdy, `bridge` Deska z napisem
- `y6-brew` Eliksir bez nazwy (Snape, średni): `coffee` Osiem fiolek, `names` Dwa nazwiska, `teacher` Jabłko i atrament
- `y6-foal` Złoto na białe (Hagrid, średni): `edge` Bułeczka, `road` Sucha noc, `dark` Świeczka w oknie
- `y6-shop` Zwrot towaru (Fred, średni): `together` Dla kogoś obok, `name` „Miejsce”, `hazel` Punkt trzeci: zupa
- `y6-radio` Sobota bez Cho (Cho, krótki): `weather` U nas przestało, `truth` Miód z cytryną
- `y6-final` Ostatni mecz Ginny (Ginny, długi): `flight` Wszyscy widzieli lot, `hat` Minuta ciszy z kichnięciem, `both` Cztery ręce
- `y6-letters` Siódma wieczór (Neville, krótki): `write` Kwadrans, `thursday` Ślad w popiele, `half` Dwadzieścia jeden twarzy, `sorry` Róże w lipcu, `home` Pusta walizka
- `y6-oath` Puste miejsce w protokole (McGonagall, krótki): `truth` Pinezka, `amends` Kocia łapa, `blame` Granger, H., `mine` Bardzo ładne pismo
- `y6-house-thorn` Nikt nie ucieknie (tylko Gryffindor, średni): `name` Trzydziesty drugi, `pact` Kto wyjedzie, ma dokąd wrócić, `stay` Zostałem
- `y6-house-veyr` Smycz w dobrej sprawie (tylko Slytherin, średni): `burned` Własnymi słowami, `held` Pod nazwiskiem, `asked` Czterdzieste trzecie „nie wiem”
- `y6-house-aster` Czyj ojciec nosił maskę (tylko Ravenclaw, średni): `kept` Nie nasz sekret, `told` Dwa stopnie wyżej, `left` Miejsce przy oknie
- `y6-house-sol` Fundusz zimowy (tylko Hufflepuff, średni): `again` Piąty raz też, `repaid` Mąka we włosach, `closed` Puste miejsce

### Rok VII (16)

- `ch13` Rozdział XIII: Kto gasi świece (Dumbledore, rozdział): `council` Rada przy długim stole, `hunt` Pięć stłuczonych luster, `pact` Znak zapytania
- `ch14` Rozdział XIV: Noc siedmiu lat (McGonagall, rozdział): `legend` Najpotężniejsza magia wszech czasów, `dawn` Świt sześciuset, `mercy` Trzecie miejsce od końca, `mask` Podwójna gra, `price` Moje za jego, `morning` Zwykłe śniadanie, `serve` Drugie krzesło, `usurper` Imię, którego nikt nie mówi, `night` Długa noc
- `y7-neville` Miecz do połowy pokrzyw (Neville, krótki): `named` Augusta, `wand` Jedna na potem
- `y7-harry` Lustro na strychu (Harry, krótki): `both` Z lewej, `mine` Ostatnia kanapka
- `y7-hermione` Osiemdziesiąt dwa odstępy (Hermiona, krótki): `who` Mała czcionka, `how` Schemat na lodówkę
- `y7-weasleys` Zegar z ósmą wskazówką (Ron, krótki): `ninth` Lekki przeciąg, `pocket` Policzone sztućce
- `y7-luna` Drzwi na łące (Luna, krótki): `exit` Zupa z rzodkiewek, `frame` Inaczej
- `y7-teachers` Rada pedagogiczna (McGonagall, krótki): `return` Jeden przeciw, `keep` Koperta pod poduszką
- `y7-draco` Lista gości (Draco, średni): `door` Nie ma nas w domu, `dark` Pod stołem, `roses` Pudełko ciastek
- `y7-lupin` Pełnia w złym miejscu (Lupin, średni): `home` Prawdziwe drzwi, `pack` Szesnaście szalików, `dinner` Pietruszka
- `y7-voice` Kto ma pierwsze słowo (Dumbledore, krótki): `old` Basem, `name` Cicho, wszyscy naraz
- `y7-aunt` Lampa na jeziorze (Draco, krótki): `long` Sto dziewięć łokci i dalej, `boat` Akurat wypada
- `y7-rhys` Chłopak z wiadrami (McGonagall, średni): `beside` Krok w krok, `edge` Siedem lat praktyki, `turn` Dwadzieścia dwa guziki
- `y7-guardian` Kamień pamięta (Flitwick, krótki): `free` Co chcesz, `ask` Dopisek dłutem, `claim` Zobaczymy
- `y7-dark` Rozdział, którego nie wydano (Snape, średni): `ash` Pasek papieru, `blank` Co nam jednak powiedzieli, `keep` Na wszelki wypadek
- `y7-return` Trzy rzeczy z kieszeni (Hermiona, krótki): `all` Pusta kieszeń, `work` Podpisane na nowo, `none` Na guzik

## 11. Spis wypraw

Każda wyprawa ma trzy zakończenia: `warm` (ciepłe), `bold` (śmiałe) i `keen` (dociekliwe).

- Rok I, gru: `burrow` Ferie u Weasleyów. Dom, który trzyma się na słowo honoru, i więcej ludzi niż krzeseł.
- Rok I, gru: `home` Ferie w domu. Własne łóżko, własne pytania i ktoś, kto wpadnie z wizytą.
- Rok I, gru: `castle` Ferie w pustym zamku. Dwanaście choinek, garstka ludzi i korytarze, które mówią głośniej.
- Rok I, kwi: `alley` Dzień na Pokątnej. Wiosenne zakupy, krzywe szyldy i dziesięć sykli na świstoklik.
- Rok I, maj: `coast` Latarnia w Skerry. Weekend z Astronomią na wyspie, gdzie nocą nie wolno zgasnąć światłu.
- Rok II, lis: `round` Noc z latarnią. Hagrid szuka kogoś, kto przejdzie nocą dookoła zamku i niczego nie przegoni.
- Rok II, gru: `market` Zimowy jarmark. Jeden weekend w roku wioska sprzedaje wszystko, co w innym czasie tylko pokazuje.
- Rok II, lut: `archive` Archiwum stróżów. Sto metrów półek o ludziach, którzy pilnowali rzeczy, o których nikt nie słyszał.
- Rok II, maj: `lake` Noc na jeziorze. Zanim skończy się rok, dwie osoby i jedna łódź mogą nie wracać przed kolacją.
- Rok III, paź: `station` Stacja bez pociągu. Za wioską stoi peron, przy którym od czterdziestu lat nic się nie zatrzymuje. Ktoś go mimo to zamiata.
- Rok III, sty: `gran` Dom babci Longbottom. Babcia Neville’a zaprasza na weekend. Zaproszenie ma trzy strony, z czego dwie to zasady.
- Rok III, mar: `ferry` Ostatni prom przed sztormem. Na wyspę płynie się godzinę. Wraca się, kiedy morze pozwoli.
- Rok III, maj: `observatory` Gwiazda bez nazwy. Na wrzosowisku stoi teleskop, przez który nikt nie patrzył od lat. Raz w roku wolno nazwać gwiazdę.
- Rok IV, paź: `bakery` O jeden bochenek za dużo. Na rozstajach za Hogsmeade stoi piekarnia, która codziennie piecze o jeden bochenek więcej, niż sprzeda.
- Rok IV, sty: `icefair` Jarmark na lodzie. Raz na kilka lat staw za Hogsmeade zamarza tak mocno, że wioska przenosi się na niego ze straganami.
- Rok IV, mar: `ordinary` Muzeum Rzeczy Zwyczajnych. W Londynie jest muzeum, w którym za szkłem leżą guziki, czajniki i bilety. Przyjmuje jeden nowy eksponat dziennie.
- Rok IV, maj: `seanight` Noc nad morzem. Zaraz po egzaminach, przed ostatnimi dniami roku, można pojechać nad morze i niczego nie robić przez jedną noc.
- Rok V, paź: `tram` Ostatni tramwaj. Linia dziewiąta kursuje w nocy, choć w rozkładzie jej nie ma. Motorniczy szuka kogoś do sprzedawania biletów.
- Rok V, sty: `hives` Zimowe ule. Zimą w ulach nie ma czego robić. Dlatego pszczelarz zaprasza gości właśnie wtedy.
- Rok V, mar: `studio` Radio na strychu. Czarodziejska rozgłośnia mieści się na strychu i ma dwa pokoje. W jednym z nich od rana nie działa cisza.
- Rok V, maj: `lastline` Koniec linii. Po SUM-ach można wsiąść do pociągu i nie wysiąść, dopóki nie skończą się tory.
- Rok VI, paź: `mapmaker` Mapa z białą plamą. Kartografka rysuje góry od trzydziestu lat. Jedno miejsce na mapie zostaje białe i to tam trzeba iść.
- Rok VI, sty: `letters` Listy znikąd. Do biura trafia wszystko, co nie ma adresu. Raz w roku ktoś musi zdecydować, co dalej.
- Rok VI, mar: `puppets` Teatr na jedną osobę. Lalkarka ma sto lalek, scenę i zero widzów. Afisz drukuje mimo to.
- Rok VI, maj: `orchard` Noc zimnych ogrodników. W maju przychodzi ostatni przymrozek. Jednej nocy cały sad trzeba utrzymać przy życiu ogniskami.
- Rok VII, paź: `wandwood` Drzewo Twojej różdżki. Każda różdżka była kiedyś gałęzią. Drzewo, z którego zrobiono Twoją, jeszcze stoi. Ktoś chce je ściąć.
- Rok VII, sty: `orphanage` Pokój numer dwadzieścia siedem. W sobotę zburzą stary sierociniec. Mieszkał w nim kiedyś chłopiec, którego nikt dziś nie nazywa po imieniu.
- Rok VII, mar: `opensea` Ostatni kurs „Marysi”. Stary prom ma pójść na złom. Jego kapitanka obiecała kiedyś jeden kurs, którego nigdy nie odbyła.
- Rok VII, maj: `raft` Tratwa siódmorocznych. Każdy ostatni rocznik zostawia na jeziorze butelkę. Pierwsza, sprzed pięćdziesięciu lat, właśnie wypłynęła.
