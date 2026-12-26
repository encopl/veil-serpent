# Handoff dla ChatGPT: Veil of the Serpent

Stan na 26 grudnia 2026, wersja 0.9.0 (0.8.0 i 0.9.0 czekają na wspólną publikację po 1 stycznia 2027 za zgodą Enco, opublikowana jest 0.7.0). Ten plik wystarczy do pracy i zastępuje wszystkie wcześniejsze instrukcje. Starsze dokumenty `HANDOFF-*` są archiwum.

- Gra: https://encopl.github.io/veil-serpent/
- Repozytorium: https://github.com/encopl/veil-serpent
- Decyzje o fabule i kierunku należą do Enco. Enco pisze po polsku.

**Podział pracy.** Ty proponujesz kierunek, plan i treść. Claude rozwija kod, sprawdza treść w silniku, testuje i otwiera Pull Requesty. Scala je wyłącznie Enco lub Claude za jego wyraźną zgodą, bo każde scalenie do `main` od razu publikuje grę.

## 1. Stan gry

Mobilna gra fabularna w przeglądarce, po polsku, bez serwera i bez internetu. Gracz jest uczniem pierwszego roku Hogwartu w alternatywnym roku 1993/94.

| Wersja | Zawartość |
|---|---|
| 0.2.0 | Rozdziały I i II, cztery domy, relacje, zapisy, działanie offline |
| 0.3.0 | Kalendarz, 6 przedmiotów, lekcje, egzaminy, Puchar Domów |
| 0.4.0 | 6 specjalizacji, 30 talentów, walka, drugi semestr, mentorzy, turniej, misja „Druga pieczęć” |
| 0.5.0 | Postacie kanoniczne, 40 questów, wieloetapowa nauka 24 zaklęć |
| 0.6.0 | 16 questów zależnych od rozwoju i wcześniejszych decyzji, walidator treści, symulacja roku |
| 0.7.0 | Pierwsze 40 questów napisane od nowa i rozgałęzione, zastosowania wszystkich 22 czarów pierwszego roku, relacje z każdą osobą, dziennik ze śledzeniem |
| 0.8.0 | Alchemia, 12 zamówień na eliksiry, kram, 6 rzeczy do noszenia, eliksiry jako wybory w 8 questach |
| 0.9.0 | Hogsmeade, skraj Zakazanego Lasu i brzeg jeziora, zgoda na wyjścia, 5 wyjazdów z towarzyszem, pamiątki, 6 questów poza zamkiem |

- **Czas:** dzień ma 4 pory, miesiąc szkolny to 7 dni, a rok od września do czerwca ma 280 pór. Jeden wybór w queście zajmuje jedną porę. Nic nie zależy od prawdziwego zegara.
- **Zaklęcia:** nowa postać zna tylko Lumos. Pozostałe poznaje przez lekcje i ćwiczenia według `content/spell-progression.json`. Quest nigdy nie uczy zaklęcia.
- **Relacje:** każda osoba ma własne zaufanie, respekt i strach. Dziennik pokazuje jej ostatnią istotną reakcję.
- **Raport z liczbami:** [RAPORT-0.9.0.md](RAPORT-0.9.0.md), wcześniejsze: [0.8.0](RAPORT-0.8.0.md), [0.7.0](RAPORT-0.7.0.md).

### Fabuła główna

1. **Rozdział I.** Lupin prosi o odnalezienie zaginionej księgi. Znak na dziedzińcu otwiera kryptę, w której drży pieczęć i kusi Głos.
2. **Rozdział II.** Uszkodzony rejestr dowodzi, że pod zamkiem jest druga, starsza pieczęć.
3. **„Druga pieczęć”.** Strażnik, klucz z czarnego kamienia i ktoś, kto puka od środka. Gracz zamyka pieczęć i oddaje klucz (`knot-sealed`), dzieli go z Neville’em i Draconem (`knot-shared`) albo zatrzymuje (`knot-kept`).

**Kim jest Głos, kto pukał i kto pisze do Dracona, pozostaje tajemnicą.** Można dodawać poszlaki, także sprzeczne.

## 2. Propozycje dalszego rozwoju

Wybór należy do Enco. **Nic z tej listy nie jest zatwierdzone.** Przygotuj plan dopiero po decyzji Enco.

1. **Redakcja prozy od 0.7.0 do 0.9.0.** Nowe teksty czytał dotąd tylko Claude. Najcenniejsza pomoc to lista konkretnych zdań do poprawy z podaniem questa i sceny. Teksty wolno zmieniać bez ryzyka dla zapisów.
2. **1.0.0: drugi rok nauki.** Wymaga planu lekcji, nowych zaklęć, przeniesienia postaci i osobnego projektu fabuły.
3. **Dalszy ciąg zakończeń, których jeszcze nic nie czyta:** wszystkie zakończenia `sealed`, `shared`, `kept`, `mark` i `memories`, trzy z `reputation` (`rebuild`, `distance`, `watch`), `v6-headmaster/own` i `v6-stone/public`. To naturalne wejścia do drugiego roku.

**Zamknięte tematy.** Nauka na lekcjach jako pierwsza sesja czaru została zbadana i Claude zaleca ją odrzucić ([wyniki](EKSPERYMENT-NAUKA-0.7.0.md)). Ścieżka fabularna poznaje 5–6 czarów, bo oddaje czas questom. Nie proponuj obniżania progów nauki bez decyzji Enco.

### Zmiany w istniejących questach

- Wolno zmieniać teksty, dodawać sceny, zakończenia, warianty oraz wybory **na końcu listy**.
- Nie wolno zmieniać identyfikatorów, kolejności wyborów, przejść, skutków ani warunków z wydanej wersji. Zapisy graczy przechowują numery wyborów. Pilnuje tego kontrakt, który zatrzymuje budowanie gry.

## 3. Jak pisać questy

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

### Limity, które sprawdza gra

| Element | Limit |
|---|---|
| Tytuł questa, sceny i zakończenia | 40 znaków |
| Tytuł wyboru / opis wyboru | 45 / 60 znaków |
| Tekst sceny i wariantu | 200–600 znaków |
| Wynik wyboru i zakończenie | 100–350 znaków |
| Streszczenie questa | 220 znaków |
| Sceny na jednej drodze | średni quest 3–4, długi 5–7 |
| Wybory w scenie | 2–4 |
| Zakończenia | co najmniej 3 |
| Punkty domu na jednej drodze | najwyżej 10 |

## 4. Format danych

Pakiet to plik `content/quests/pakiet-NN.json`: `{"package": 15, "quests": [ … ]}`. Pakiety 01–15 są zajęte. Nieznane pole, literówka lub zły identyfikator zatrzymują budowanie gry.

- **Quest:** `id`, `title`, `size` (`short`, `medium`, `long`), `giver`, `summary`, `start` (warunek), `first`, opcjonalnie `entries`, `steps`, `endings`, opcjonalnie `notes`. Identyfikator jest niezmienny. Dla następnej wersji użyj przedrostka `v8-`.
- **`entries`:** lista `{"when": warunek, "step": "id sceny"}`. Pierwszy spełniony wpis zastępuje `first`.
- **Scena:** `id`, `location`, `title`, `text`, opcjonalnie `variants` (lista `{"when": warunek, "text": "…"}`, wygrywa pierwszy spełniony), `choices`.
- **Wybór:** `title`, `desc`, `result`, `next` albo `fight`, opcjonalnie `need` (warunek), `spell`, `potion`, `effects`. `potion` zużywa jedną porcję eliksiru i, tak jak `spell`, zawsze pokazuje wybór z powodem blokady. `next` to id sceny lub `"end:<id zakończenia>"`.
- **Walka:** `{"enemy": "perrin", "win": "…", "lose": "…"}` zamiast `next`.
- **Zakończenie:** `id`, `title`, `text`, opcjonalnie `effects`.

### Warunki

Wszystkie podane pola muszą być spełnione. Alternatywę zapisuje `"any": [warunek, warunek]`.

| Pole | Przykład | Znaczenie |
|---|---|---|
| `stageMin` | `5` | Postęp fabuły: 1 po rozmowie z Lupinem, 3 krypta otwarta, 5 koniec rozdziału I, 10 koniec rozdziału II |
| `monthFrom` | `3` | Od miesiąca: 0 wrzesień, 9 czerwiec |
| `house` | `["sol"]` | Jeden z domów |
| `flagsAll`, `flagsAny`, `flagsNone` | `["reported"]` | Wszystkie, dowolna, żadna z flag |
| `quest` | `{"id": "clock", "ending": "off"}` | Quest skończył się tym zakończeniem |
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

Brakujący próg rozwoju (od `attr` w dół) gra pokazuje jako powód blokady. Pozostałe niespełnione warunki ukrywają wybór. Wybór z `spell` jest widoczny zawsze, więc jego opis nie może zdradzać tajemnicy.

### Skutki

`flags`, `points` (dom), `moral`, `rel`, `mentor`. Zmiany charakteru i relacji mieszczą się w zakresie od −3 do 3. Doświadczenie gra przydziela sama według `size`. Monet, przedmiotów, składników, zaklęć i śladu czarnej magii questy nie dają.

Nowa flaga ma postać `q-<id questa>-<nazwa>`. Ktoś musi ją czytać albo `notes` opisuje jej przeznaczenie. Do zakończeń nie potrzebujesz flag, wystarczy warunek `quest`.

## 5. Dozwolone identyfikatory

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
- **Przeciwnicy:** `duel` Draco, `cato`, `linnea`, `perrin`, `armour` zbroja, `boggart` bogin, `snare` Diabelskie Sidła, `books` wściekłe księgi, `acromantula`. Od bogina wzwyż gracz musi znać zaklęcie, które rani.

**Zaklęcia i miesiąc, od którego można je poznać:**

| Miesiąc | Zaklęcia |
|---|---|
| Wrzesień | `light` Lumos, `levitate` Wingardium Leviosa |
| Październik | `repair` Reparo, `unlock` Alohomora, `ward` Protego |
| Listopad | `spark` Stupefy, `tickle` Rictusempra |
| Grudzień | `bind` Expelliarmus, `mend` Episkey, `flame` Incendio |
| Styczeń | `dispel` Finite Incantatem, `silence` Silencio, `riddikulus` Riddikulus |
| Luty | `accio` Accio, `diffindo` Diffindo, `impede` Impedimenta |
| Marzec | `aguamenti` Aguamenti |
| Kwiecień | `petrify` Petrificus Totalus, `confundo` Confundo |
| Maj | `glacius` Glacius, `flagrate` Flagrate |
| Czerwiec | `reducto` Reducto |
| Rok II | `expulso` Expulso, `veil` Crucio. Niedozwolone w questach |

**Flagi fabuły głównej:** `reported`, `peaceful`, `shadow-defeated`, `council-truth`, `council-secret`, `chapter2-truth`, `chapter2-secret`, `chapter2-friend`, `house-virtue`, `house-temptation`, `dark-used`, `dark-exposed`, `detention-served`, `dorian-letter`, `second-sign`, `sentinel-name`, `rook-hint`, `library-arson`, `knot-rook`, `knot-alone`, `knot-friends`, `knot-done`, `knot-sealed`, `knot-shared`, `knot-kept`, `duel-win`, `tour-won`, `mentor-graduate`, `runes-read`, `permit-home`, `permit-teacher`, `permit-secret` (jak gracz zdobył zgodę na wyjścia). Quest może je czytać, ale nie może ich ustawiać.

Identyfikatory i zakończenia wszystkich 62 questów są w `content/quests`. Wzorem jakości są pakiety 01–14 w wersji 0.7.0. Dobry punkt odniesienia dla długiego questa to `v6-neville-trust`.

## 6. Jak oddać pracę

1. Najpierw plan: osoba, pragnienie, dylemat, odkrycie i powiązania każdego questa. Zatwierdza go Enco.
2. Potem pakiety po 4 questy, każdy w osobnej gałęzi i Pull Requeście z samym plikiem JSON. Niczego nie scalaj.
3. Do każdego nowego questa podaj kategorię dziennika: główna historia, tajemnice, towarzysze, dom albo poboczne, oraz po jednym zdaniu na zakończenie, które osoba zapamięta (ekran Relacje).
4. Sprawdzenie treści: `npm run check:quests`. Pełny test: `npm test`. Zestawienie: `npm run audit:quests`.

Przed oddaniem sprawdź:

- [ ] W każdej scenie jest wybór bez `need`, `spell`, `potion` i `fight`.
- [ ] Do każdej sceny i każdego zakończenia da się dojść w prawdziwym stanie gry.
- [ ] Tekst sceny zgadza się z każdą drogą, która do niej prowadzi.
- [ ] Wariant nie przeczy wyborom widocznym pod nim.
- [ ] Nigdzie nie widać płci gracza.
- [ ] Żadne dwa questy w pakiecie nie mają tego samego dylematu.
- [ ] Tajemnica Głosu, pukającego i nadawcy listów pozostaje nierozstrzygnięta.
