# Raport 1.6.2: wybory i konsekwencje

Wersja `1.6.2-beta.1`, 27 grudnia 2026. Kod gry: commit `c955da1` na gałęzi `feature/1.6.2-a-bonds`, po nim są tylko dokumenty. Wersja istnieje **tylko lokalnie**, na GitHub nic nie wysłano. Punkt odniesienia: `1.6.1-beta.1`. Zakres: [PLAN-1.6.2.md](PLAN-1.6.2.md), zatwierdzony w całości przez Enco.

## Co się zmieniło

- **Sojusznicy pamiętają czyny.** Każda z dwunastu osób jest w jednym z pięciu stanów: zdecydowana, warunkowa, neutralna, nieufna, przeciwna. O stanie decyduje to, co wspólnie przeżyliście i co je zabolało. Sama sympatia nie przykryje krzywdy, a limitu sojuszników nie ma.
- **Panel „Dziedzictwo: kto przyjdzie i dlaczego”** pokazuje w roku VII stan każdej osoby, do trzech wspomnień z tej konkretnej gry i sprawę, w której można coś naprawić. Mówi też, gdy na naprawę jest za późno.
- **Osiem nowych krótkich questów** w sześciu wątkach. Każdy stawia dwie osoby albo dwie wartości przeciw sobie:

| Rok | Quest | O co chodzi |
|---|---|---|
| II | Trzeci stopień od góry | Draco prosi o słowo, że nikt się nie dowie o listach |
| III | Tydzień dla Freda | Fred prosi o czas, Hermiona o prawdę, a dziecko nie śpi |
| IV | Pytanie wprost | Harry pyta dokładnie o to, o czym obiecano milczeć |
| IV | Drugie krzesło | Lupin czeka, aż ktoś przyzna się do krypty |
| V | Cztery tygodnie w styczniu | Neville chce wyjechać, Harry go potrzebuje |
| VI | Siódma wieczór | Dwa miejsca, jedna godzina |
| VI | Puste miejsce w protokole | Prawda, która kogoś kosztuje, albo cudza wina wzięta na siebie |
| VII | Trzy rzeczy z kieszeni | Oddać to, co dawało przewagę |

- **Naprawa krzywd w roku VII ma trzy części:** prawda, miesiąc szkolny przerwy i czyn, którego koszt widać przed wyborem. Obok jest zawsze tańsza droga, która niczego nie naprawia. Hermiona nie wybacza wymazania Rhysa.
- **Finał:** Najpotężniejsza magia wszech czasów wymaga teraz potęgi 80 i cienia najwyżej 3. W walce pomagają tylko ci, którzy naprawdę przyszli, a przeciwnicy stoją pod ścianą.
- **Kronika i epilog** podają, dlaczego ktoś nie przyszedł, i wracają do nowych decyzji.
- **Reakcje:** 39 dawnych zakończeń, których nikt nie wspominał, dostało zdanie na ekranie osób, a do tego każde zakończenie nowych questów. Trzy dawne questy mają nowe początki zależne od tych decyzji.

| Podwójna gra | Życzliwa postać | Naprawa |
|---|---|---|
| ![Panel przy podwójnej grze](img/1.6.2/panel-podwojna-gra.webp) | ![Panel życzliwej postaci](img/1.6.2/panel-zyczliwa.webp) | ![Naprawa z widocznym kosztem](img/1.6.2/naprawa.webp) |

Pełne nowe teksty: [questy-1.6.2.md](questy-1.6.2.md). Zdradzają fabułę.

## Zmiany balansu

- Zasady sojuszników i próg cienia dla jednego finału, jak wyżej.
- Pozostałych progów finału, nauki, nagród i zasad walki nie zmieniono. Walka z Voldemortem bywa trudniejsza, bo pomaga w niej mniej osób.
- Wzięcie winy na siebie w roku VI kosztuje 8 punktów domu i zamyka Hogsmeade oraz wyprawy do lata.

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | 1363 z 1363. Pełny zestaw (1362) przeszedł przed ostatnią poprawką podpowiedzi w panelu. Po niej uruchomiono nowy test, testy sojuszników i roku VII oraz scenariusz roku VII |
| Poprawność 167 questów, wszystkie sceny i wybory nowych ścieżek, zgodność z wydanymi wersjami | przeszło |
| TypeScript i build produkcyjny | przeszło |
| Osiem scenariuszy w Chromium, także bez internetu, z importem i eksportem | przeszło |
| Panel i scena naprawy na ekranie 430×932 oraz z tekstem większym o połowę | nic nie wychodzi poza ekran |
| 32 ukończone gry z 1.6.1 otwarte w 1.6.2 | ci sami sojusznicy, ten sam cień, kronika działa |
| WebKit (silnik Safari) | **nie uruchomiono**, w tym środowisku nie da się go pobrać |
| Fizyczny iPhone | **nie sprawdzono** |

## Symulacje

32 przebiegi po siedem lat (osiem stylów, cztery domy). Wszystkie doszły do końca i wszystkie mają ten sam finał co w 1.6.1. [Pełna tabela](baseline/1.6.2-beta.1/personas.md).

| Styl gry | Sojusznicy w 1.6.1 | Sojusznicy w 1.6.2 | Cel z planu |
|---|---|---|---|
| Aktywny gracz (pięć stylów) | 9–12 | 7–10 | 7–10, osiągnięty |
| Podwójna gra | 12 | 2 | 3–6, **nieosiągnięty o jeden** |
| Ciemna droga | 4 | 0 | 0–3, osiągnięty |
| Sama fabuła | 6 | 4 | co najmniej 5, **nieosiągnięty o jeden** |

- **Podwójna gra:** ten bot odebrał Hildzie głos i wymazał Rhysa. Ta sama gra bez tych dwóch czynów daje 3 sojuszników.
- **Sama fabuła:** ten bot zataił pukanie przed Lupinem. Kto powie mu prawdę, ma 5.
- **Dwie życzliwe postacie z innymi decyzjami** miały po 10 sojuszników, ale innych: jednej nie wsparli Harry i Hermiona, drugiej Neville i grono nauczycielskie.
- **Wszystkie dziewięć finałów** osiągnięto w pełnych siedmioletnich grach. Skrypt: `scripts/finales.mjs`.

## Znalezione problemy

- **Błąd w planie, naprawiony:** podałem, że 286 z 477 zakończeń nigdy nie wraca. Audyt pominął reakcje na ekranie osób. Całkiem zapomnianych było 122. Po tej wersji zostają 83, głównie drobne sprawy, z tego 44 w roku I.
- **Naprawione:** panel zachęcał do naprawy także wtedy, gdy sprawa była już zamknięta.
- **Zmieniony test:** przebieg roku III dostaje na start 30 sykli. Bot trafiał na wyprawę bez pieniędzy, a test sprawdza kalendarz, nie portfel.

## Ograniczenia i rzeczy niedokończone

- W teście samej fabuły postać na poziomie 9 przegrywała z Voldemortem i kończyła na „Moje za jego”. To jasny finał, ale jedyny, do którego doszła.
- Krzywdę wyrządzoną nauczycielom przez ujawnioną czarną magię naprawia ta sama scena co inne ich krzywdy.
- Nowych tekstów nie czytał nikt poza Claude.
- Questy lat II–VII nie są jeszcze zamrożone. Stanie się to przy publikacji.

## Rekomendacje

1. Zostawić oba niedociągnięte cele. Wynikają z decyzji postaci, a nie z liczb.
2. Zagrać gotowe postacie „Rok II”, „Rok IV” i „Rok VII” z podglądu.
3. Następny etap w kolejności to 1.7.0 „Żywa szkoła”, zaczynając od projektu. **Nie rozpoczęto go** i czeka na decyzję Enco.

## Scenariusz dla iPhone 15 Pro Max

Punkty 117–122 w [TEST-IPHONE.md](TEST-IPHONE.md). Najkrótsza droga w podglądzie:

1. Otwórz postać „Rok VII: podwójna gra” i rozwiń w Wielkiej Sali panel dziedzictwa.
2. Otwórz „Rok VII: naprawa u Neville’a” i porównaj oba wybory.
3. Otwórz „Rok II: słowo dla Dracona” i zagraj krótki quest do końca.
4. Włącz tryb samolotowy, zamknij grę i otwórz ją ponownie. To działa dopiero w opublikowanej grze, nie w podglądzie.
