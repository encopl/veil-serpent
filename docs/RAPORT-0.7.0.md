# Raport 0.7.0: Living World

Podstawa: [HANDOFF-CLAUDE-0.7.0.md](HANDOFF-CLAUDE-0.7.0.md). Wersja `0.7.0`, sprawdzony kod: commit `69dfe9a`. Wersja **nie jest wydana**: Pull Requesty 17–25 czekają na akceptację Enco.

## Co się zmieniło dla gracza

- **Wszystkie 40 pierwszych questów ma nową treść.** Każda ze 106 dawnych scen jest napisana od nowa, a 71 scen, 283 wybory i 31 zakończeń to dodatki.
- **Zaklęcia mają zastosowanie.** 51 nowych wyborów używa czarów. Każdy z 22 czarów pierwszego roku działa w co najmniej jednym queście.
- **Decyzje wracają.** Pierwsze questy reagują na zakończenia questów z 0.6.0, a nowe reakcje i wybory zależą od wcześniejszych scen, relacji i zakończeń.
- **Każda osoba ma własną pamięć.** Zaufanie, respekt i strach liczą się osobno dla uczniów i dorosłych. Ekran Relacje pokazuje ostatnią istotną reakcję.
- **Dziennik jest uporządkowany.** Trzy nowe sprawy na miejsce, śledzenie, kategorie i filtry.
- **Każdy quest da się skończyć** z samym Lumos, bez walki i bez rozwiniętych cech.

Nadawca listów do Dracona, Głos i osoba za pieczęcią pozostają nieznani. Fabuła główna się nie zmieniła.

## Zakres według etapów

| Etap | PR | Zawartość |
| --- | --- | --- |
| A | [17](https://github.com/encopl/veil-serpent/pull/17) | Punkt odniesienia 0.6.0, zamrożony kontrakt questów, osiem zapisów kontrolnych |
| E1 | [18](https://github.com/encopl/veil-serpent/pull/18) | Zapis relacji z każdą osobą |
| B | [19](https://github.com/encopl/veil-serpent/pull/19) | Tajemnice, 10 questów |
| C | [20](https://github.com/encopl/veil-serpent/pull/20) | Domy, opieka i rywalizacja, 20 questów |
| D | [21](https://github.com/encopl/veil-serpent/pull/21) | Życie szkolne i sekrety, 10 questów |
| E2 | [22](https://github.com/encopl/veil-serpent/pull/22) | Reakcje postaci i ekran Relacje |
| F | [23](https://github.com/encopl/veil-serpent/pull/23) | Dziennik, śledzenie, filtry |
| G | [24](https://github.com/encopl/veil-serpent/pull/24) | Eksperyment z nauką na lekcjach, wyłączony dla gracza |
| H | [25](https://github.com/encopl/veil-serpent/pull/25) | Wersja, testy końcowe, dokumentacja |

Etap E podzielono na dwie części, bo nowe questy potrzebowały zapisu relacji, zanim powstał ekran.

## Pierwsze 40 questów

| Quest | Rodzaj | Nowe sceny | Nowe wybory | Zaklęcia w nowych wyborach | Nowe zakończenia | Pozostałe zmiany |
| --- | --- | --- | --- | --- | --- | --- |
| Popiół w bibliotece (`ash`) | rozbudowa | 2 | 8 | Lumos | „Dwie igły” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2 |
| Cena odwagi (`courage`) | rozbudowa | 2 | 8 | Lumos | „Kartka w pokoju wspólnym” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2 |
| Nie każdą ranę widać (`wound`) | rozbudowa | 2 | 8 | Lumos | „Dwie rubryki” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2; walka |
| Żart, który poszedł za daleko (`prank`) | rozbudowa | 1 | 3 | Rictusempra | „W cis-moll” | przepisane sceny: 1 z 1 |
| Dług rodu Malfoyów (`privilege`) | rozbudowa | 2 | 8 | Alohomora, Leviosa | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 1 |
| Wiedza dla wybranych (`knowledge`) | rozbudowa | 2 | 8 | Lumos | „Siódme krzesło” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 1 |
| Sprawiedliwość dla wszystkich (`justice`) | rozbudowa | 2 | 8 | Reparo | „Podpisane po przeczytaniu” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 1 |
| Ostatnie nasiono (`seed`) | rozbudowa | 2 | 8 | Protego | „Dwie doniczki” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2 |
| Błąd w recepturze (`recipe`) | rozbudowa | 2 | 8 | Reparo | „Podeszwa profesora” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2 |
| Zaklęcie doskonałe (`flitwick`) | rozbudowa | 2 | 8 | Leviosa | „Supeł Patil i Finnigana” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2 |
| Granice przemiany (`transfiguration`) | rozbudowa | 2 | 8 | Reparo | „Coś chlapnęło” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 2 |
| Historia napisana na nowo (`chronicle`) | rozbudowa | 2 | 8 | Lumos | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 2; walka; pamięta: Księgi, które szepczą |
| Pojedynek bez zwycięzcy (`duel`) | rozbudowa | 2 | 8 | Stupefy | „Miejsce na ławce” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 2; walka |
| Tarcza dla rywala (`shield`) | rozbudowa | 2 | 9 | Protego, Stupefy | „Kreska przez dwie rubryki” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 7; progi rozwoju: 2; pamięta: Nieuczciwe zwycięstwo |
| Trudna diagnoza (`diagnosis`) | rozbudowa | 2 | 7 | Protego, Reparo | „Pranie, para pierwsza” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 1 |
| Niemożliwa naprawa (`repair`) | rozbudowa | 2 | 8 | Glacius (2) | „Dom, do którego ktoś wraca” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 1 |
| Przypis na marginesie (`margin`) | rozbudowa | 2 | 9 | Diffindo | „Gwiazdka” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 7; progi rozwoju: 1; pamięta: Wiedza, której nie powinno być |
| Władza nad strachem (`fear`) | rozbudowa | 3 | 14 | Riddikulus, Rictusempra, Confundo, Petrificus | „Wczoraj: czternaście” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 6; progi rozwoju: 2; walka; pamięta: Niebezpieczna receptura |
| Portret, który zapomniał (`portrait`) | rozbudowa | 2 | 8 | Accio, Reparo | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 1 |
| Zakazana strona (`page`) | rozbudowa | 2 | 8 | Diffindo | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 1 |
| Znak pod skórą (`mark`) | rozbudowa | 2 | 8 | Flagrate | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 5; progi rozwoju: 2; pamięta: Ślad na kamieniu |
| Siódme uderzenie zegara (`clock`) | rozbudowa | 2 | 8 | Glacius | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 5; progi rozwoju: 1; pamięta: Dług wdzięczności |
| Sekret zaklętej zbroi (`armour`) | rozbudowa | 2 | 8 | Impedimenta, Petrificus | brak | przepisane sceny: 5 z 5; nowe lub zmienione reakcje: 5; progi rozwoju: 1 |
| Imię wymazane z kamienia (`name`) | rozbudowa | 2 | 8 | Lumos, Flagrate | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 1 |
| Dwa różne wspomnienia (`memories`) | rozbudowa | 1 | 5 | Lumos | brak | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 4; progi rozwoju: 1; pamięta: Historia napisana na nowo |
| Zaginiony Parszywek (`rat`) | rozbudowa | 1 | 3 | brak | „Szal z lokatorem” | przepisane sceny: 1 z 1; progi rozwoju: 1 |
| List, którego nie wysłano (`letter`) | rozbudowa | 1 | 4 | Accio, Reparo | „Listy bez adresu” | przepisane sceny: 1 z 1; progi rozwoju: 1 |
| Nieproszony gość (`creature`) | rozbudowa | 1 | 4 | Protego, Impedimenta | „Łyżką w kolano” | przepisane sceny: 1 z 1; progi rozwoju: 1 |
| Szachowa zniewaga (`chess`) | rozbudowa | 1 | 3 | brak | „Dobrze przegrana partia” | przepisane sceny: 1 z 1; nowe lub zmienione reakcje: 1; progi rozwoju: 1 |
| Książka bez właściciela (`book`) | rozbudowa | 1 | 3 | Accio | „Dwa charaktery pisma” | przepisane sceny: 1 z 1 |
| Zaginione buty Luny (`shoes`) | rozbudowa | 1 | 3 | Leviosa | „Flota na kałuży” | przepisane sceny: 1 z 1 |
| Za dużo obowiązków (`prefect`) | rozbudowa | 0 | 1 | brak | „Dwa wolne wieczory” | przepisane sceny: 1 z 1; progi rozwoju: 1 |
| Przysługa dla Zgredka (`dobby`) | rozbudowa | 1 | 3 | Aguamenti | „Wazon na Edynburgu” | przepisane sceny: 1 z 1 |
| Miejsce przy stole (`table`) | rozbudowa | 1 | 3 | Leviosa | „Koniec niczyj” | przepisane sceny: 1 z 1 |
| Rośliny nie osądzają (`plants`) | rozbudowa | 3 | 12 | Incendio | „Podlewane z dołu” | przepisane sceny: 5 z 5; nowe lub zmienione reakcje: 9; progi rozwoju: 1; walka; pamięta: Zaufanie Neville’a |
| Nazwisko ma swoją cenę (`surname`) | rozbudowa | 3 | 11 | Diffindo | „Odcisk kciuka” | przepisane sceny: 5 z 5; nowe lub zmienione reakcje: 9; progi rozwoju: 1; walka |
| Strażnik po drugiej stronie (`sealed`) | rozbudowa | 2 | 8 | Reducto, Silencio | „Wiemy, że słuchasz” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 3; progi rozwoju: 1; walka |
| Trzy części, jedna tajemnica (`shared`) | rozbudowa | 2 | 9 | Flagrate | „Landrynka na talerzu” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 6; progi rozwoju: 1; pamięta: Obietnica Dracona |
| Cena posiadania (`kept`) | rozbudowa | 2 | 9 | Reducto | „Nocna zmiana” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 6; progi rozwoju: 2; pamięta: Rozmowa z dyrektorem |
| Kiedy inni się boją (`reputation`) | rozbudowa | 2 | 8 | Confundo, Petrificus | „Pięć minut” | przepisane sceny: 3 z 3; nowe lub zmienione reakcje: 5; progi rozwoju: 1; pamięta: Zaufanie Neville’a |

Liczba reakcji to warianty scen dodane lub zmienione od 0.6.0. W 40 questach jest ich łącznie 135 (było 73), w tym 15 zależnych wprost od relacji. Progi rozwoju ma 48 nowych wyborów, a nowych walk jest siedem, każda z drogą bez walki. 16 questów z 0.6.0 pozostaje bez zmian w treści. Cała gra ma 56 questów i 189 zakończeń.

## Dziesięć pomijanych zaklęć

„Pierwsze użycie” to najwcześniejsza pora roku (z 280), w której bot, który uczy się zwykłą drogą i czeka z questem na dany czar, rzucił go w queście.

| Zaklęcie | Dostępne od | Gdzie działa | Pierwsze użycie |
| --- | --- | --- | --- |
| Stupefy | listopad | Pojedynek bez zwycięzcy; Tarcza dla rywala | 65–70 |
| Rictusempra | listopad | Żart, który poszedł za daleko; Władza nad strachem | 72–78 |
| Riddikulus | styczeń | Władza nad strachem | około 215 |
| Accio | luty | Portret, który zapomniał; List, którego nie wysłano; Książka bez właściciela | około 216 |
| Impedimenta | luty | Sekret zaklętej zbroi; Nieproszony gość | 214–219 |
| Petrificus Totalus | kwiecień | Władza nad strachem; Sekret zaklętej zbroi; Kiedy inni się boją | potwierdza osobny test |
| Confundo | kwiecień | Władza nad strachem; Kiedy inni się boją | 213–218 |
| Glacius | maj | Niemożliwa naprawa (2); Siódme uderzenie zegara | około 240 |
| Flagrate | maj | Znak pod skórą; Imię wymazane z kamienia; Trzy części, jedna tajemnica | około 242 |
| Reducto | czerwiec | Strażnik po drugiej stronie; Cena posiadania | 269–270 |

Impedimenty i Confundo bot użył w queście w dwóch z czterech domów. Reducto zostawia graczowi około trzech dni.

## Zmiany w silniku

- Relacje: opcjonalne pole `social`. Neville, Draco i Lupin zachowują dotychczasowe wartości.
- Warunek `relMax` (najwyżej tyle) oraz relacje z każdą osobą, nie tylko z trzema.
- Dziennik: opcjonalne pole `tracked` i osobny rejestr kategorii `src/questJournal.ts`.
- Kontrakt questów: `tests/fixtures/contract-*.json`. Build zatrzymuje się, gdy zmieni się identyfikator, kolejność wyborów, przejście albo skutek z wydanej wersji.
- Program nauki, koszty energii, kalendarz i zasady walki bez zmian. Wynik `npm run sim` jest identyczny z 0.6.0.

## Nauka i fabuła: 0.6.0, A i B

Pełny opis: [EKSPERYMENT-NAUKA-0.7.0.md](EKSPERYMENT-NAUKA-0.7.0.md), tabele: [baseline/0.7.0/ab.md](baseline/0.7.0/ab.md).

| Styl | Znane czary 0.6.0 | A (0.7.0) | B (eksperyment) | Pory na questy A | Pory na zaklęcia A |
| --- | --- | --- | --- | --- | --- |
| Fabuła | 4–6 | 5–6 | 6 | 128 | 19 |
| Uczeń | 22 | 22 | 22 | 87 | 94 |
| Eksplorator | 18–19 | 16–18 | 18–19 | 127 | 75 |

**Rekomendacja: odrzucić B.** Dodaje najwyżej jeden czar w jednym domu ścieżce fabularnej, bo ogranicza ją czas, a nie pierwsza sesja.

Wszystkie style, także z samym Lumos, bez questów i bez rozwoju cech, kończą rozdział II siódmego dnia i zdają oba egzaminy.

## Wyniki sprawdzeń

| Komenda | Wynik |
|---|---|
| `npm test` | 547 z 547 testów |
| `npm run check:quests` | 56 questów, zgodne z kontraktem 0.6.0 i 0.7.0 |
| `npm run audit:quests` | 0 problemów |
| `npm run build` | poprawnie |
| `npm run test:smoke`, Chromium 393×852 | poprawnie, offline |
| `npm run test:smoke`, WebKit | uruchamia go GitHub Actions; w PR 17–23 poprawnie, wyniki 24 i 25 są przy tych PR |
| `npm run sim` | bez różnic względem 0.6.0 |
| `npm run sim:year` | wykonano, 48 lat gry |
| `npm run sim:ab` | wykonano, 144 lata gry |

Zgodność zapisów: osiem zapisów z 0.6.0 (nowa postać, przed wyborem i po nim, wiele questów, w walce, w trakcie nauki, po Pucharze, zbroja) wczytuje się do tej samej sceny, z tą samą walką i postępem. Nowe pola nie są dopisywane przy wczytaniu.

## Regresje znalezione i naprawione w trakcie prac

- Test talentów czytał nowy plik z zapisami jako pojedynczą postać i zatrzymał CI w PR 17.
- Próg zaufania Snape’a w jednym powitaniu był spełniony przez każdego pilnego ucznia, więc podniesiono go z 4 do 9.
- Dziennik po skończeniu wszystkich questów otwierał pustą zakładkę „W toku”.
- Kilka nowych tekstów zdradzało płeć gracza albo za dużo o pieczęciach. Poprawiono je przed oddaniem.

Nieznanych regresji nie wykluczam: automaty nie oceniają jakości prozy.

## Cele, których nie osiągnięto

- **7–9 czarów na ścieżce fabularnej.** Jest 5–6. Wariant B tego nie zmienia, a progów nauki nie obniżano bez zgody.
- **Eksplorator** zna nieco mniej czarów niż w 0.6.0 (16–18 zamiast 18–19).
- **Otwarte opcje rozwojowe** w stylu fabularnym spadły z 46% do 42%, bo nowych wyborów z wymaganiami przybyło szybciej niż umiejętności bota. Uczeń ma 83%.
- **Test na prawdziwym iPhonie** nie został wykonany.

## Ograniczenia

- WebKit w CI to nie iPhone. Nie sprawdzono 0.7.0 ani 0.6.0 na iPhonie 15 Pro Max. Lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 18–30.
- Teksty napisał i sprawdził Claude. Nie czytał ich jeszcze nikt poza nim.
- Ostatnia reakcja w Relacjach powstaje z zakończeń, więc osoba bez wspólnego questa pokazuje „Nie macie jeszcze za sobą sprawy, którą by zapamiętano”.
