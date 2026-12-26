# Raport 0.6.0: decyzje, zaklęcia i rozwój postaci w questach

Podstawa: [HANDOFF-CLAUDE-0.6.0.md](HANDOFF-CLAUDE-0.6.0.md). Wersja `0.6.0`, sprawdzony kod: commit `ca7a091`. Wersja nie jest wydana: cztery Pull Requesty (12–15) czekają na akceptację Enco.

## Co się zmieniło dla gracza

- **16 nowych questów, razem 56.** Każdy ma trzy zakończenia, które różnią się losem ludzi, a nie wielkością nagrody.
- **Zaklęcia rozwiązują sceny.** Jest 36 wyborów z zaklęciem. W pierwszych 40 questach był jeden.
- **Rozwój postaci otwiera drogi.** 26 wyborów zależy od cech, nauki, opanowania zaklęć, talentu, charakteru albo relacji. Gra pokazuje, czego brakuje, na przykład „Wymaga: Kontrola 5 albo opanowanie Protego 30”.
- **Sześć walk jest nieobowiązkowych.** Przegrana prowadzi do osobnej sceny.
- **Decyzje wracają.** Wszystkie 16 questów reaguje na zakończenia innych. Trzy zaczynają się od innej sceny zależnie od przeszłości.
- **Każdy quest da się skończyć** bez zaklęć, walki i rozwiniętych cech.

Nadawca listów do Dracona, Głos i osoba za pieczęcią pozostają nieznani.

## Arkusz questów

| Quest | Sceny (na drodze) | Warianty | Zakończenia | Wybory | Z zaklęciem | Z atrybutem | Zależne od rozwoju | Walki |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Zakazany korytarz (`v6-corridor`) | 6 (4) | 4 | 3 | 17 | 2 | 1 | 1 | 0 |
| Księgi, które szepczą (`v6-whisper-books`) | 6 (3) | 3 | 3 | 18 | 2 | 1 | 1 | 1 |
| Ślad na kamieniu (`v6-stone`) | 6 (3) | 5 | 3 | 18 | 2 | 1 | 1 | 0 |
| Strażnik bez rozkazu (`v6-guardian`) | 7 (3–4) | 4 | 3 | 19 | 3 | 1 | 1 | 1 |
| Pojedynek o reputację (`v6-duel-reputation`) | 7 (3) | 2 | 3 | 19 | 2 | 1 | 1 | 1 |
| Granice odwagi (`v6-courage-limit`) | 7 (3) | 4 | 3 | 19 | 3 | 1 | 1 | 1 |
| Nieuczciwe zwycięstwo (`v6-fair-win`) | 6 (3) | 4 | 3 | 16 | 2 | 1 | 1 | 1 |
| Dług wdzięczności (`v6-fred-debt`) | 5 (3) | 4 | 3 | 15 | 2 | 1 | 1 | 0 |
| Niebezpieczna receptura (`v6-potion`) | 5 (3–4) | 5 | 3 | 14 | 2 | 1 | 2 | 0 |
| Zaklęcie pod kontrolą (`v6-precision`) | 5 (3) | 6 | 3 | 15 | 3 | 1 | 2 | 0 |
| Zatrute korzenie (`v6-roots`) | 5 (3) | 2 | 3 | 18 | 3 | 1 | 3 | 1 |
| Cena przemiany (`v6-transmutation`) | 4 (3) | 3 | 3 | 13 | 3 | 1 | 1 | 0 |
| Obietnica Dracona (`v6-draco-promise`) | 12 (6–7) | 9 | 3 | 32 | 2 | 1 | 3 | 0 |
| Zaufanie Neville’a (`v6-neville-trust`) | 10 (5) | 4 | 3 | 25 | 2 | 1 | 3 | 0 |
| Wiedza, której nie powinno być (`v6-forbidden-knowledge`) | 5 (3) | 4 | 3 | 15 | 3 | 1 | 1 | 0 |
| Rozmowa z dyrektorem (`v6-headmaster`) | 7 (3) | 8 | 3 | 18 | 0 | 1 | 3 | 0 |
| **Razem 0.6.0** | 103 | 71 | 48 | 291 | 36 | 16 | 26 | 6 |
| Razem 40 questów z 0.5.0 | 106 | 73 | 110 | 252 | 1 | 0 | 0 | 1 |

Liczba w nawiasie to długość jednej drogi. Kolumna „Zależne od rozwoju” zawiera też wybory z atrybutem.

## Powiązania

| Quest | Reaguje na zakończenia |
| --- | --- |
| Zakazany korytarz | Siódme uderzenie zegara: „Zegar chodzi równo” |
| Księgi, które szepczą | Książka bez właściciela: „Zgoda przed kopią” |
| Ślad na kamieniu | Zaginione buty Luny: „Kącik rzeczy znalezionych” |
| Strażnik bez rozkazu | Zakazany korytarz: „Poniedziałki i czwartki”, „Czytelnia przy rurze”; Sekret zaklętej zbroi: „Nieruchoma rękawica”, „Zabezpieczony ślad” |
| Pojedynek o reputację | Pojedynek bez zwycięzcy: „Własny wynik” |
| Granice odwagi | Cena odwagi: „Odwaga bez widowni” |
| Nieuczciwe zwycięstwo | Sprawiedliwość dla wszystkich: „Wspólna relacja” |
| Dług wdzięczności | Żart, który poszedł za daleko: „Dowcip na własny koszt” |
| Niebezpieczna receptura | Błąd w recepturze: „Zapis w rejestrze” |
| Zaklęcie pod kontrolą | Dług wdzięczności: „Sprawca nieznany”, „Kwita, ale inaczej”, „Kolejka jest po lewej”; Zaklęcie doskonałe: „Własne słowa” |
| Zatrute korzenie | Ostatnie nasiono: „Dwie podpisane kartki”; Rośliny nie osądzają: „Rejestr w szklarni” |
| Cena przemiany | Granice przemiany: „Rejestr bez osądu”; Niemożliwa naprawa: „Kontrolowany efekt” |
| Obietnica Dracona | Nazwisko ma swoją cenę: „Własna granica”, „List bez znaku”, „Dwie kartki”; Pojedynek o reputację: „Ostatnie słowo”, „Twoja tarcza”, „Dwie kolumny” |
| Zaufanie Neville’a | Rośliny nie osądzają: „Własne obserwacje”, „Rejestr w szklarni”, „Doniczka na swoim miejscu”; Zatrute korzenie: „Pomyliłem się”, „Pół centymetra”, „Dwanaście pewnych” |
| Wiedza, której nie powinno być | Kiedy inni się boją: „Milczenie nie jest zgodą”; Księgi, które szepczą: „Trzydzieści przykładów”; Ślad na kamieniu: „Odbitka w książce”; Zakazana strona: „Odpis na półce”, „Niepewny symbol”, „Koperta Draco” |
| Rozmowa z dyrektorem | Obietnica Dracona: „Dobry początek”, „Pełnym nazwiskiem”, „Trzy kubki”; Wiedza, której nie powinno być: „Trzy rozsądne odpowiedzi”, „Obok czekolady”, „Wolno przestać”; Zaufanie Neville’a: „Piętnaście minut”, „Podniesiony kubek”, „Za duży płaszcz”; Nieuczciwe zwycięstwo: „Pamiętliwy uścisk” |

## Zmiany w silniku

- Nowe warunki: `attr`, `levelMin`, `moral`, `lessons`, `knowledge`, `practice`, `mastery`, `talent`, `affinity`, `mentorTrust`, `flagsNone`. Tylko czytają stan gry.
- Nowe pole questa `entries`: pierwsza scena zależna od przeszłości. Zlecenie wymagało takich początków, a wcześniejszy format ich nie przewidywał.
- Walidator `src/questCheck.ts` działa w testach i w `npm run build`. Błąd w danych zatrzymuje budowanie.
- Po rozstrzygnięciu Pucharu Domów questy nie dopisują punktów.
- Zapis postaci i baza na urządzeniu nie zmieniły formatu. 40 starszych questów pozostaje bez zmian.
- Program nauki zaklęć jest bez zmian. Żaden quest nie uczy zaklęcia ani nie wymaga Expulso lub Crucio.

## Symulacja roku

Bot rozgrywa cały rok zwykłymi czynnościami gracza. „Questy z 0.5.0” oznaczają ten sam silnik bez nowych pakietów. Liczby pokazują zachowanie bota, nie prawdziwych graczy.

### Pory według zajęć (średnia czterech domów, rok ma 280 pór)

| Styl | lekcje | ćwiczenia | zaklęcia | questy | historia | spotkania i mentorzy | egzaminy | odpoczynek i czekanie |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fabuła, questy z 0.5.0 | 30 | 0 | 41 | 71 | 14 | 55 | 5 | 60 |
| Fabuła, wszystkie questy | 30 | 0 | 19 | 127 | 14 | 44 | 5 | 34 |
| Fabuła, bez zaklęć | 30 | 0 | 0 | 127 | 14 | 44 | 6 | 57 |
| Fabuła, bez questów | 30 | 0 | 64 | 0 | 14 | 61 | 4 | 103 |
| Uczeń, questy z 0.5.0 | 30 | 0 | 96 | 83 | 14 | 34 | 4 | 19 |
| Uczeń, wszystkie questy | 30 | 0 | 95 | 87 | 14 | 31 | 4 | 20 |
| Uczeń, bez zaklęć | 30 | 30 | 0 | 127 | 14 | 38 | 6 | 29 |
| Uczeń, bez questów | 30 | 47 | 91 | 0 | 14 | 35 | 4 | 54 |
| Eksplorator, questy z 0.5.0 | 30 | 3 | 92 | 71 | 14 | 41 | 5 | 20 |
| Eksplorator, wszystkie questy | 30 | 0 | 76 | 126 | 14 | 14 | 4 | 15 |
| Eksplorator, bez zaklęć | 30 | 26 | 0 | 126 | 14 | 44 | 6 | 28 |
| Eksplorator, bez questów | 30 | 32 | 92 | 0 | 14 | 60 | 4 | 44 |

### Wynik (zakres czterech domów)

| Styl | Koniec rozdziału II (dzień) | Poziom | Zaklęcia | Średnie opanowanie | Punkty domu | Questy | w tym nowe | Otwarte opcje rozwojowe |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fabuła, questy z 0.5.0 | 7 | 11 | 9–10 | 23–38 | 241–246 | 29 | 0 | brak |
| Fabuła, wszystkie questy | 7 | 11–12 | 4–6 | 3–64 | 266–275 | 45 | 16 | 46% |
| Fabuła, bez zaklęć | 7 | 11 | 1 | 15 | 252–266 | 45 | 16 | 46% |
| Fabuła, bez questów | 7 | 9–10 | 14–16 | 15–20 | 224–230 | 0 | 0 | brak |
| Uczeń, questy z 0.5.0 | 7 | 11 | 22 | 25–26 | 222–239 | 33 | 0 | 100% |
| Uczeń, wszystkie questy | 7 | 11 | 22 | 25–28 | 247–263 | 30–34 | 12–14 | 82% |
| Uczeń, bez zaklęć | 7 | 11 | 1 | 15 | 252–269 | 45 | 16 | 46% |
| Uczeń, bez questów | 7 | 10 | 22 | 26–30 | 226–232 | 0 | 0 | brak |
| Eksplorator, questy z 0.5.0 | 7 | 11–12 | 22 | 28–30 | 230–237 | 29 | 0 | brak |
| Eksplorator, wszystkie questy | 7 | 11 | 18–19 | 14–16 | 226–232 | 45 | 16 | 50% |
| Eksplorator, bez zaklęć | 7 | 11 | 1 | 15 | 260–278 | 45 | 16 | 48% |
| Eksplorator, bez questów | 7 | 10 | 22 | 26–30 | 226–232 | 0 | 0 | brak |

„Otwarte opcje rozwojowe” to część napotkanych wyborów z zaklęciem lub progiem rozwoju, z których bot mógł skorzystać.

**Wnioski**

- Każdy styl kończy oba rozdziały, misję „Druga pieczęć”, 30 lekcji i oba egzaminy, także bez zaklęć i bez questów.
- Uczeń, który regularnie ćwiczy, otwiera 82% opcji rozwojowych. Bez zaklęć jest to 46–48%. Nauka ma więc widoczny wpływ na fabułę.
- Gracz, który zawsze wybiera quest przed nauką, poznaje 4–6 zaklęć zamiast 9–10. Progów nauki nie zmieniono. Jeżeli to za mało, proponuję liczyć jedną lekcję z danego przedmiotu jako pierwsze ćwiczenie zaklęcia. Taka zmiana wymaga osobnej symulacji.
- Punkty domu rosną u gracza fabularnego o około 27. Z nadwyżki powyżej 100 punktów do Pucharu liczy się jedna piąta, więc wpływ na wynik to około 5 punktów.

## Audyt 24 zaklęć

Miesiące pochodzą z `content/spell-progression.json`. Pełną drogę nauki każdego zaklęcia sprawdza `src/spellcraft.test.ts`.

| Zaklęcie | Dostępne od | Wybory w 0.5.0 | Wybory w 0.6.0 |
| --- | --- | --- | --- |
| Stupefy | listopad | 0 | 0 |
| Protego | październik | 0 | 2 |
| Lumos | wrzesień | 0 | 9 |
| Expelliarmus | grudzień | 0 | 1 |
| Episkey | grudzień | 0 | 1 |
| Crucio | rok II | 0 | 0 |
| Alohomora | październik | 0 | 2 |
| Reparo | październik | 1 | 7 |
| Wingardium Leviosa | wrzesień | 0 | 4 |
| Silencio | styczeń | 0 | 2 |
| Finite Incantatem | styczeń | 0 | 3 |
| Incendio | grudzień | 0 | 1 |
| Rictusempra | listopad | 0 | 0 |
| Accio | luty | 0 | 0 |
| Diffindo | luty | 0 | 2 |
| Impedimenta | luty | 0 | 0 |
| Aguamenti | marzec | 0 | 2 |
| Riddikulus | styczeń | 0 | 0 |
| Petrificus Totalus | kwiecień | 0 | 0 |
| Confundo | kwiecień | 0 | 0 |
| Glacius | maj | 0 | 0 |
| Flagrate | maj | 0 | 0 |
| Reducto | czerwiec | 0 | 0 |
| Expulso | rok II | 0 | 0 |

Dziesięć zaklęć dostępnych w pierwszym roku nadal nie ma zastosowania w questach: Stupefy, Rictusempra, Accio, Impedimenta, Riddikulus, Petrificus Totalus, Confundo, Glacius, Flagrate i Reducto. Większość działa w walce, a część także w spotkaniach.

## Wyniki sprawdzeń

| Komenda | Wynik |
|---|---|
| `npx vitest run` | 445 z 445 testów |
| `npm run build` | poprawnie, 56 questów bez błędów w danych |
| `npm run test:smoke`, Chromium 393×852 | poprawnie |
| `npm run test:smoke`, WebKit | uruchamia go GitHub Actions; w PR 12, 13 i 14 poprawnie, wynik ostatniego podaje PR 15 |
| `npm run sim` | wykonano; zasady walki i Pucharu bez zmian |
| `npm run sim:year` | wykonano, 48 lat gry |
| `npm run audit:quests` | 0 problemów |

Testy questów sprawdzają:

- każdą scenę, opcję, wariant i zakończenie wszystkich 56 questów w poprawnym stanie gry, a osobno drogę postaci bez zaklęć i rozwoju,
- oba wyniki każdej walki oraz wycofanie się,
- każdy próg: poniżej, dokładnie na nim i powyżej,
- jednorazowe naliczenie energii i opanowania, także po podwójnym dotknięciu i ponownym uruchomieniu,
- dwa zapisy z oryginalnej wersji 0.5.0: w połowie questa i w połowie walki.

Test w przeglądarce działa offline. Zamyka grę po rzuceniu zaklęcia, w trakcie walki i po niej, eksportuje postać w połowie questa i sprawdza, że kilka postaci istnieje obok siebie.

## Ograniczenia

- Wersji 0.6.0 nie sprawdzono na fizycznym iPhonie. Lista dla iPhone’a 15 Pro Max: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 18–23.
- Automaty sprawdzają dane, ścieżki i limity długości. Nie oceniają jakości tekstów, dlatego warto je przeczytać w grze.
- Gracz, który długo pomija questy, może zobaczyć nawet 10 czekających w jednym miejscu. Zlecenie wykluczało przebudowę interfejsu, więc listy nie zmieniono.
- Zakończenia rozmowy z dyrektorem i część flag czekają na dalszy ciąg w następnej wersji. Opisują je pola `notes`.
