# Handoff dla ChatGPT: Veil of the Serpent

> **Aktualizacja po wersji 0.5.0.** Zlecenie na pierwsze 40 questów jest wykonane, a questy działają w grze. Przy następnych pakietach obowiązują te zmiany:
>
> - **Postacie kanoniczne** zastąpiły dawne. Klucze zostają: `mira` Neville, `dorian` Draco, `rook` i `warden` Lupin, `marrin` Flitwick, `wray` McGonagall, `brant` Sprout, `crewe` Snape, `quill` Binns. Zakaz używania postaci z książek już nie obowiązuje. Pozostałe osoby, które mogą zacząć quest, są w `src/people.ts`.
> - **Obsługiwane warunki:** `stageMin`, `monthFrom`, `suspicionMin`, `house`, `flagsAll`, `flagsAny`, `quest`, `rel`, `any`. **Obsługiwane skutki:** `flags`, `points`, `moral`, `rel`, `mentor`. Pozostałe pola z części 5 wymagają rozszerzenia silnika, więc zgłoś je Claude'owi przed użyciem.
> - **Zaklęcia:** nowa postać zna tylko Lumos. Inne poznaje w ciągu roku, a miesiące podaje `content/spell-progression.json`. Quest nie może nauczyć zaklęcia.
> - **Czego brakuje:** w pierwszych 40 questach jest jeden wybór z zaklęciem, jedna walka i żadnego sprawdzianu cech. Warianty scen powinny zmieniać sytuację, a nie dopisywać zdanie.

Stan na 26 grudnia 2026, wersja 0.4.0. Ten plik wystarczy do pracy, nawet bez dostępu do repozytorium.

**Twoje zadanie:** napisz około 40 nowych questów, wyraźnie lepszych od obecnych. Oddajesz treść w formacie JSON z części 5. Kod gry, testy i wdrożenie robi Claude. Zacznij od pakietu 1 (część 7) i poczekaj na opinię Enco.

- Gra: https://encopl.github.io/veil-serpent/
- Repozytorium: https://github.com/encopl/veil-serpent
- Właściciel projektu: Enco. Pisze po polsku i do niego należą decyzje o kierunku fabuły.

## 1. Co już zrobiono

| Wersja | Zawartość |
|---|---|
| 0.2.0 | Rozdziały I i II, cztery domy, relacje, zapisy, działanie offline |
| 0.3.0 | Kalendarz szkolny, 6 przedmiotów, lekcje, egzaminy, Puchar Domów |
| 0.4.0 | 6 specjalizacji, 30 talentów, 24 zaklęcia, nowa walka, 12 przeciwników, drugi semestr, 6 mentorów, zakazana magia, turniej, misja „Druga pieczęć” |

Wszystko jest scalone w gałęzi `main` (PR 1–5) i opublikowane na GitHub Pages. Przeszło 196 testów jednostkowych oraz testy w Chromium i WebKit. Enco sprawdził grę na swoim iPhonie i potwierdził, że działa poprawnie.

Każde scalenie do `main` samo publikuje grę. Dlatego nowa treść trafia najpierw do osobnego PR, a scala się go dopiero za zgodą Enco.

## 2. Gra w skrócie

To mobilna gra fabularna w przeglądarce. Gracz jest uczniem pierwszego roku Hogwartu. Czyta krótkie sceny, wybiera, uczy się i walczy w turach. Nic nie zależy od prawdziwego zegara ani od internetu.

- **Czas:** dzień ma 4 pory, tydzień 7 dni, a jeden tydzień to jeden miesiąc szkolny. Rok od września do czerwca ma 280 pór. Drugi semestr zaczyna się w lutym.
- **Pokonanie sceny:** gracz idzie do lokacji, czyta tekst i wybiera jedną z 2–4 odpowiedzi. Każda scena zajmuje 1 porę dnia.
- **Pamięć świata:** wybory zapisują się na stałe i mogą zmieniać późniejsze sceny.

### Dotychczasowa fabuła

1. **Rozdział I.** Profesor Rook prosi gracza o odnalezienie zaginionej księgi. W bibliotece gracz pomaga Mirze, zawiera układ z Dorianem albo szuka sam. Znak na dziedzińcu otwiera kryptę, w której drży pieczęć i kusi Głos. Gracz zawiadamia Rooka, ukrywa odłam runiczny albo przyjmuje ofertę Głosu. Potem pokonuje Cień lub zamyka pieczęć pokojowo.
2. **Rozdział II.** Uszkodzony rejestr dowodzi, że pod zamkiem jest druga, starsza pieczęć. Gracz oddaje dowód Rookowi, zatrzymuje go albo powierza Mirze.
3. **Misja „Druga pieczęć”.** Znak w Wielkiej Sali, imię strażnika, echo w krypcie, kamienny strażnik i klucz z czarnego kamienia. Ktoś puka zza drzwi od środka. Gracz zamyka pieczęć, dzieli klucz z Mirą i Dorianem albo zatrzymuje go dla siebie.

Kim jest Głos i kto pukał, pozostaje tajemnicą. **Nie rozstrzygaj tego.** Możesz dodawać poszlaki, także sprzeczne.

## 3. Dlaczego obecne questy nie wystarczają

Poza rozdziałami i „Drugą pieczęcią” gra ma 16 wydarzeń, 6 zajęć specjalizacyjnych, 4 wyzwania i 6 spotkań. Ich słabości:

- Prawie każde to jedna scena. Gracz wybiera, dostaje dwa zdania i temat znika.
- Wybory różnią się głównie nagrodą, a nie tym, co stanie się dalej.
- Mira i Dorian nie mają własnych historii, choć są najważniejszymi rówieśnikami gracza.
- Pierwszy semestr poza rozdziałami jest prawie pusty.
- Siedem decyzji zapisuje się i nigdy nie wraca. To gotowe zaczepy dla Ciebie:

| Flaga | Co zrobił gracz |
|---|---|
| `library-arson` | Odkrył, że ogień w bibliotece był zaklęty, więc ktoś go podłożył |
| `rook-hint` | Usłyszał od Rooka, że strażnicy pieczęci mają imiona |
| `knot-rook` | Zawiadomił Rooka o znaku w Wielkiej Sali |
| `knot-alone` | Starł znak i nikomu nie powiedział. Ma go teraz na dłoni |
| `knot-sealed` | Zamknął drugą pieczęć i oddał klucz |
| `knot-shared` | Podzielił klucz na trzy części |
| `knot-kept` | Zatrzymał klucz. Zza drzwi dobiegło coś jak śmiech |

## 4. Jak mają wyglądać nowe questy

### Wymagania

1. **Ktoś czegoś chce.** Każdy quest zaczyna się od osoby z konkretnym pragnieniem i przeszkodą, nie od zadania do odhaczenia.
2. **Wybór między wartościami.** Unikaj podziału na dobrą i złą odpowiedź. Najlepszy wybór to taki, przy którym rozsądny gracz się waha.
3. **Skutek widoczny później.** W queście średnim i długim co najmniej jedna decyzja zmienia późniejszą scenę, a nie tylko zakończenie.
4. **Różne zakończenia.** Krótki quest ma co najmniej 2, średni i długi co najmniej 3. Różnią się tym, co stało się z ludźmi, nie wielkością nagrody.
5. **Zwrot albo odkrycie** w każdym queście średnim i długim. Uważny gracz może go przewidzieć.
6. **Brak ślepych zaułków.** W każdej scenie co najmniej jeden wybór nie ma żadnych wymagań ani kosztu zaklęcia i nie prowadzi do walki.
7. **Porażka to też historia.** Przegrana walka lub zła decyzja prowadzi dalej, do innej sceny lub zakończenia.
8. **Dom nie jest charakterem.** Ślizgon może być dobry, a Gryfon okrutny. Dom nie daje lepszej nagrody.
9. **Różnorodność.** Śledztwo, przysługa, spór, sekret, żart, żałoba, rywalizacja, opieka nad stworzeniem, zagadka. Nie więcej niż co trzeci quest o pieczęciach.

### Język

- Polski, druga osoba, czas teraźniejszy: „Otwierasz drzwi”.
- **Nie zdradzaj płci gracza.** Gra jej nie zna. Zamiast „zrobiłeś” pisz „masz to za sobą” albo opisz skutek. To samo dotyczy przymiotników: zamiast „jesteś gotowy” napisz „możesz zaczynać”. Zwracaj się słowami „Ty”, „Cię”, „Twój” wielką literą.
- Krótkie zdania, konkretne szczegóły, suchy humor. Pokazuj uczucia przez zachowanie. Bez patosu i bez morału na końcu.
- Bez długich myślników w narracji. Kwestie dialogowe w cudzysłowie „…”.
- Długość: tekst sceny 200–600 znaków, wynik wyboru i zakończenie 100–350, tytuł wyboru do 45, opis wyboru do 60, tytuł questa i sceny do 40.

Wzór tonu z gry: „Siedem stłuczeń, jeden złamany nos i jedno złamane serce. Na to ostatnie nie było zaklęcia”.

### Granice

- Postacie są uczniami w wieku szkolnym. Przyjaźń, zazdrość i lojalność tak. Bez romansów i podtekstów seksualnych, bez drastycznej przemocy.
- Nazwy świata zgodne z polskim kanonem: Hogwart, Gryffindor, Slytherin, Ravenclaw, Hufflepuff, sykle, skrzat domowy.
- Nie wprowadzaj postaci z książek i filmów i nie cytuj ich. Nowe postacie muszą być Twoje.
- Nie zmieniaj faktów z części 2 i nie zabijaj postaci z listy poniżej.
- Gracz nie zostaje wybrańcem z przepowiedni.

### Postacie

| Kto | Charakter |
|---|---|
| Mira Fen (`mira`) | Uczennica, przyrodniczka. Uważna, serdeczna, nieustępliwa w sprawach bezpieczeństwa. Wybrała rośliny zamiast ludzi i powoli zmienia zdanie |
| Dorian Vale (`dorian`) | Uczeń, badacz run. Ambitny, sceptyczny, lubi ryzyko. Dobry w szachach. Dostał list: „Nie pokazuj nikomu drugiego znaku”. Nadawca jest nieznany |
| Prof. Elian Rook (`rook`, w relacjach `warden`) | Obrona. Dawny auror. Mało mówi, nie znosi popisów |
| Prof. Isolde Marrin (`marrin`) | Zaklęcia. Cichy głos, precyzja, ceni lojalność |
| Prof. Cassian Wray (`wray`) | Transmutacja. Elegancki, niecierpliwy, ceni ambicję, nudzi go regulamin |
| Prof. Odila Brant (`brant`) | Zielarstwo. Głośny śmiech, ziemia za paznokciami. Kiedyś straciła pacjenta |
| Prof. Halden Crewe (`crewe`) | Eliksiry. Chłodny, dowcipny, zna się na truciznach. Czegoś żałuje |
| Prof. Tobias Quill (`quill`) | Historia Magii. Roztargniony archiwista, uczciwy wobec źródeł |
| Cato Merrin, Linnea Frost, Perrin Sloane | Rywale z pojedynków: Cato atakuje bez przerwy, Linnea czeka i liczy na zmęczenie, Perrin woli upokorzyć niż zranić |
| Edda | Uczennica z innego domu, stała pod ścianą na wiosennym wieczorze. Świetnie tańczy |

## 5. Format danych

Jeden pakiet to jeden plik JSON: `{"package": 1, "quests": [ … ]}`. Używaj wyłącznie pól i identyfikatorów z tej i następnej części. Gdy czegoś brakuje, dopisz propozycję w polu `notes`, zamiast wymyślać nowe pole.

Gra nie obsługuje jeszcze tego formatu. Claude doda jego obsługę razem z pierwszym zaakceptowanym pakietem.

**Quest:** `id` (małe litery, cyfry i łączniki, niezmienne na zawsze), `title`, `size` (`short`, `medium`, `long`), `giver` (kto zaczyna), `summary` (jedno zdanie do dziennika), `start` (warunek), `first` (id pierwszego kroku), `steps`, `endings`, opcjonalnie `notes`.

**Krok:** `id`, `location`, `title`, `text`, opcjonalnie `variants`, `choices` (2–4). `variants` to lista `{"when": warunek, "text": "…"}`. Pierwszy spełniony wariant zastępuje `text`.

**Wybór:** `title`, `desc`, `result`, `next`, opcjonalnie `need` (warunek), `spell` (gracz musi znać zaklęcie i zużywa energię), `effects`, `fight`. `next` to id kroku albo `"end:<id zakończenia>"`.

**Walka:** `"fight": {"enemy": "perrin", "win": "…", "lose": "…"}` zastępuje `next` w tym wyborze. `result` opisuje wtedy początek starcia. Najwyżej jedna walka w queście.

**Zakończenie:** `id`, `title`, `text`, opcjonalnie `effects`.

**Warunek:** wszystkie podane pola muszą być spełnione jednocześnie. Alternatywę zapisuje `"any": [warunek, warunek]`. Pusty obiekt `{}` oznacza brak wymagań.

| Pole | Przykład | Znaczenie |
|---|---|---|
| `flagsAll`, `flagsAny`, `flagsNone` | `["reported"]` | Wszystkie, dowolna, żadna z flag |
| `semester`, `monthFrom` | `1`, `6` | Semestr; miesiąc od 0 (wrzesień) do 9 (czerwiec) |
| `stageMin`, `levelMin` | `5`, `4` | Postęp fabuły; poziom postaci |
| `house`, `origin` | `["sol"]` | Jeden z podanych |
| `attr` | `{"empathy": 5}` | Cecha co najmniej (start 3–4, wysoka 6+) |
| `moral` | `{"honesty": 5}` | Charakter co najmniej (od −20 do 20) |
| `rel` | `{"mira": {"trust": 4}}` | Zaufanie, szacunek (`respect`) lub strach (`fear`) co najmniej |
| `mentorTrust` | `{"brant": 6}` | Zaufanie nauczyciela co najmniej |
| `lessons`, `knowledge`, `practice` | `{"potions": 2}` | Lekcje 0–5; wiedza i praktyka 0–100 |
| `mastery` | `{"mend": 30}` | Opanowanie zaklęcia 0–100 |
| `affinity` | `{"healer": 25}` | Biegłość w specjalizacji; 25 to Adept, 40 Znawca |
| `talent` | `"peacemaker"` | Poznany talent |
| `suspicionMin` | `6` | Podejrzenia o czarną magię; 10 wywołuje dochodzenie |
| `quest` | `{"id": "…", "ending": "…"}` | Wcześniejszy quest skończył się w ten sposób |

`stageMin`: 1 po rozmowie z Rookiem, 3 krypta otwarta, 5 koniec rozdziału I, 10 koniec rozdziału II. Quest w lokacji `crypt` musi mieć `stageMin` co najmniej 3.

**Efekty**, wszystkie opcjonalne:

| Pole | Przykład | Zakres |
|---|---|---|
| `points` | `3` | Punkty domu, razem najwyżej 10 na jedno przejście questa |
| `coins` | `6` | Sykle, razem najwyżej 15 |
| `tonic` | `1` | Napoje regeneracyjne, najwyżej 1 na quest |
| `moral` | `{"honesty": 1}` | Od −3 do 3 |
| `rel` | `{"dorian": {"trust": -2}}` | Od −3 do 3 |
| `mentor` | `{"quill": 2}` | Od −3 do 3 |
| `mastery` | `["repair"]` | Stałe +15 do opanowania znanego zaklęcia, najwyżej 2 zaklęcia |
| `trace`, `suspicion` | `2` | Ślad czarnej magii i podejrzenia, 0–4 |
| `flags` | `["q-ash-keeper"]` | Pamięć świata. Nowe flagi zawsze z przedrostkiem `q-` |

Doświadczenia nie podajesz. Claude przydzieli je według `size`, żeby nie zepsuć balansu.

## 6. Dozwolone identyfikatory

- **Lokacje:** `hall` Wielka Sala, `library` Biblioteka, `court` Dziedziniec, `crypt` Krypta pod wieżą, `dorm` Pokój wspólny, `classroom` Sala Zaklęć, `greenhouse` Szklarnie, `dungeon` Sala Eliksirów. Innych miejsc użyj w tekście tylko jako wzmianki.
- **Domy:** `veyr` Slytherin, `aster` Ravenclaw, `thorn` Gryffindor, `sol` Hufflepuff.
- **Pochodzenie:** `ordinary` mugolskie, `ancient` czysta krew, `wanderer` półkrwi.
- **Cechy:** `power` Moc, `control` Kontrola, `mind` Intelekt, `resolve` Determinacja, `empathy` Empatia, `perception` Percepcja.
- **Charakter:** `compassion` współczucie, `ambition` ambicja, `honesty` uczciwość, `loyalty` lojalność, `cruelty` okrucieństwo, `law` szacunek dla zasad, `power` żądza władzy, `sacrifice` poświęcenie.
- **Relacje:** `mira`, `dorian`, `warden` (Rook). **Nauczyciele:** `rook`, `marrin`, `wray`, `brant`, `crewe`, `quill`.
- **Przedmioty:** `charms`, `defence`, `transfiguration`, `herbology`, `potions`, `history` (Historia Magii nie ma praktyki).
- **Zaklęcia znane od początku:** `spark` Stupefy, `ward` Protego, `light` Lumos.
- **Zaklęcia do poznania w grze:** `bind` Expelliarmus, `mend` Episkey, `unlock` Alohomora, `repair` Reparo, `levitate` Wingardium Leviosa, `silence` Silencio, `dispel` Finite Incantatem, `flame` Incendio, `accio` Accio, `riddikulus` Riddikulus, `petrify` Petrificus Totalus, `impede` Impedimenta, `confundo` Confundo, `reducto` Reducto, `diffindo` Diffindo, `aguamenti` Aguamenti, `glacius` Glacius, `tickle` Rictusempra, `flagrate` Flagrate, `expulso` Expulso, `veil` Crucio (zakazane; nigdy jako jedyna ani najlepsza droga).
- **Specjalizacje:** `duelist` Pojedynkowicz, `defender` Obrońca, `healer` Uzdrowiciel, `transmuter` Mistrz transmutacji, `scholar` Badacz magii, `dark` Czarnoksiężnik.
- **Talenty przydatne w fabule:** `peacemaker` Droga pokoju, `old-runes` Dawne runy, `makeshift` Klucz z niczego, `soothing` Kojące dłonie, `guardian` Opiekun słabszych, `insight` Czytanie intencji, `menace` Zastraszenie, `covered-tracks` Zatarte ślady.
- **Przeciwnicy:** `duel` Dorian, `cato`, `linnea`, `perrin`, `armour` zaczarowana zbroja, `boggart` bogin, `snare` Diabelskie Sidła, `books` wściekłe księgi, `acromantula` młoda akromantula.

**Istniejące flagi** poza tabelą z części 3:

| Flaga | Znaczenie |
|---|---|
| `reported`, `peaceful`, `shadow-defeated` | Rozdział I: zawiadomiono Rooka; pieczęć zamknięta pokojowo; Cień pokonany |
| `council-truth`, `council-secret` | Rozdział II: gracz powiedział radzie prawdę albo ją zataił |
| `chapter2-truth`, `chapter2-secret`, `chapter2-friend` | Dowód ma Rook, gracz albo Mira |
| `house-virtue`, `house-temptation` | Próba domu: pomoc albo własna korzyść |
| `dark-used`, `dark-exposed`, `detention-served` | Użyto Crucio; wykryto to; odbyto szlaban |
| `dorian-letter` | Gracz przeczytał cudzy list do Doriana |
| `second-sign`, `sentinel-name` | Gracz zna drugi znak; zna imię strażnika |
| `knot-friends`, `knot-done` | Znak badany z Mirą i Dorianem; misja zakończona |
| `duel-win`, `tour-won` | Wygrany pojedynek z Dorianem; wygrany turniej |
| `mentor-graduate` | Ukończona nauka u mentora |

## 7. Plan questów

Rozmiary: krótki 1–2 sceny, średni 3–4, długi 5–7. Liczy się droga jednego gracza, a sceny alternatywne są mile widziane. Rozkład to propozycja, Enco może go zmienić.

| Grupa | Liczba | Rozmiar | Punkt wyjścia |
|---|---|---|---|
| Wątek Miry | 1 | długi | Dlaczego wybrała rośliny zamiast ludzi i kto ją zawiódł |
| Wątek Doriana | 1 | długi | Kto przysłał list o drugim znaku i czego za to chce |
| Domy | 4 | średni | Po jednym na dom. Konflikt wewnątrz domu, który podważa jego dumę |
| Nauczyciele | 6 | średni | Pacjent Brant, żal Crewe'a, blizna Rooka, książka Quilla, przemiana, z której Wray ledwie wrócił, rekord Marrin |
| Specjalizacje | 6 | średni | Każda staje przed problemem, którego jej główny talent nie rozwiązuje |
| Tajemnice zamku | 8 | średni | Między innymi: kto podłożył ogień w bibliotece i co znaczy znak na dłoni |
| Codzienność | 10 | krótki | Humor, drobne spory, zwierzęta, listy z domu, kuchnia, zgubione rzeczy |
| Konsekwencje | 4 | średni | Po jednym dla `knot-sealed`, `knot-shared`, `knot-kept` i dla gracza, którego inni się boją |
| **Razem** | **40** | | |

Co najmniej 18 questów da się zacząć w pierwszym semestrze. Co najmniej 6 wraca do decyzji z innego questa.

### Kolejność pracy

1. **Najpierw plan:** lista 40 questów, po jednym zdaniu na quest z osobą, pragnieniem i dylematem. Enco ją zatwierdza.
2. **Pakiet 1, próbny:** 4 questy. Pierwszy quest z grupy „Tajemnice zamku”, jeden dom, jeden nauczyciel i jeden krótki.
3. Po opinii Enco kolejne pakiety, po 4–6 questów. Wątki Miry i Doriana oddaj jako osobne pakiety.

### Jak oddać pakiet

- Masz dostęp do zapisu na GitHubie: utwórz gałąź `content/quests-01`, dodaj plik `content/quests/pakiet-01.json` i otwórz PR. Nie zmieniaj innych plików i niczego nie scalaj.
- Nie masz dostępu: oddaj plik JSON. Enco przekaże go Claude'owi.

## 8. Przykład

Pokazuje format, nie oczekiwaną długość. Nie używaj go w pakiecie.

```json
{
  "package": 0,
  "quests": [
    {
      "id": "example-ash-letter",
      "title": "Popiół między stronami",
      "size": "short",
      "giver": "quill",
      "summary": "Quill znalazł w spalonym herbarzu list, którego nie chce czytać w pojedynkę.",
      "start": {"semester": 2, "flagsAll": ["library-arson"]},
      "first": "desk",
      "steps": [
        {
          "id": "desk",
          "location": "library",
          "title": "Osmalona koperta",
          "text": "Quill kładzie przed Tobą nadpaloną kopertę. Trzyma ją przez chustkę, jakby mogła ugryźć. „Leżała w miejscu, od którego zaczął się ogień” — mówi. — „Ktoś palił list, nie bibliotekę. Reszta to był wypadek”. Na skrawku widać dziecinne pismo i jedno słowo: „przepraszam”.",
          "variants": [
            {
              "when": {"mentorTrust": {"quill": 6}},
              "text": "Quill czeka, aż bibliotekarka odejdzie, i dopiero wtedy wyjmuje nadpaloną kopertę. „Pokazuję to tylko Tobie” — mówi. — „Ktoś palił list, nie bibliotekę. Reszta to był wypadek”. Na skrawku widać dziecinne pismo i jedno słowo: „przepraszam”."
            }
          ],
          "choices": [
            {
              "title": "Odtwórz list",
              "desc": "Reparo. Poznasz całą treść",
              "spell": "repair",
              "result": "Popiół układa się w zdania. Pierwszoroczniak Tobin przeprasza matkę, że nie jest dość zdolny, by tu zostać. Pod spodem jest data pożaru i ślad po łzie, której Reparo też nie pominęło.",
              "effects": {"mastery": ["repair"], "flags": ["q-tobin-known"]},
              "next": "bench"
            },
            {
              "title": "Zostaw list w spokoju",
              "desc": "Poczekaj, aż ktoś po niego wróci",
              "result": "Siadasz za regałem. Przed kolacją zjawia się Tobin z pierwszego roku i długo patrzy na puste miejsce po herbarzach. Nie ucieka, kiedy Cię zauważa. Chyba czekał, aż ktoś go znajdzie.",
              "effects": {"moral": {"compassion": 1}},
              "next": "bench"
            }
          ]
        },
        {
          "id": "bench",
          "location": "court",
          "title": "Chłopiec z walizką",
          "text": "Tobin siedzi na spakowanej walizce i liczy okna zamku. „Dwie księgi” — mówi, zanim pada pytanie. — „Dwieście ocalało, ale tamte dwie śnią mi się co noc. Jeśli się przyznam, wyrzucą mnie. Jeśli nie, będę o tym myślał do końca życia. Co jest gorsze?”",
          "variants": [
            {
              "when": {"flagsAll": ["q-tobin-known"]},
              "text": "Tobin poznaje kopertę w Twojej dłoni i blednie. „Przeczytane?” — pyta. Siedzi na spakowanej walizce, a obok leży drugi list, tym razem pusty. „Chciałem spalić tylko jeden. Teraz nie wiem, komu mam przepraszać najpierw”."
            }
          ],
          "choices": [
            {
              "title": "Idź z nim do Quilla",
              "desc": "Prawda i jej koszt",
              "result": "Tobin mówi sam. Ty tylko stoisz obok. Quill zdejmuje okulary, przeciera je i zakłada z powrotem, zanim odpowie.",
              "effects": {"moral": {"honesty": 2}, "mentor": {"quill": 1}},
              "next": "end:amends"
            },
            {
              "title": "Obiecaj, że zachowasz sekret",
              "desc": "Quill zostanie bez odpowiedzi",
              "result": "Tobin rozpakowuje walizkę. Zostaje w zamku i od tej pory kłania Ci się na korytarzu odrobinę za nisko.",
              "effects": {"moral": {"loyalty": 2, "honesty": -1}, "flags": ["q-tobin-secret"]},
              "next": "end:secret"
            }
          ]
        }
      ],
      "endings": [
        {
          "id": "amends",
          "title": "Przypis na końcu",
          "text": "Tobin co sobotę przepisuje osmalone strony. Quill twierdzi, że to kara, ale przynosi mu herbatę. Pierwsza odtworzona księga ma na końcu przypis z podziękowaniem dla osoby, która stała obok.",
          "effects": {"points": 3}
        },
        {
          "id": "secret",
          "title": "Pusta półka",
          "text": "Quill przestaje pytać. Na półce po herbarzach stawia tabliczkę: „Miejsce zajęte przez pytanie”. Tobin omija ją szerokim łukiem, a Ty łapiesz się na tym, że robisz to samo.",
          "effects": {"mentor": {"quill": -1}}
        }
      ]
    }
  ]
}
```

## 9. Sprawdź przed oddaniem

- [ ] JSON się wczytuje, a każde `next`, `win` i `lose` wskazuje istniejący krok lub zakończenie.
- [ ] Do każdego kroku i zakończenia da się dojść i nie ma pętli.
- [ ] W każdej scenie jest wybór bez `need`, `spell` i `fight`.
- [ ] Każda flaga `q-` ustawiona w pakiecie jest gdzieś użyta albo opisana w `notes`.
- [ ] Nigdzie nie ma formy zdradzającej płeć gracza, także w kwestiach innych postaci do gracza.
- [ ] Długości tekstów mieszczą się w limitach.
- [ ] Żadne dwa questy w pakiecie nie mają tego samego dylematu.
