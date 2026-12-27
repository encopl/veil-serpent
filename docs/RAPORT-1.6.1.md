# Raport 1.6.1: redakcja opowieści

Wersja `1.6.1-beta.1`, 27 grudnia 2026. Kod gry: commit `a98a17c` na gałęzi `feature/1.6.1-a-finale`. Po nim są tylko commity z dokumentami i skryptem pomiaru. Wersja istnieje **tylko lokalnie**, na GitHub nic nie wysłano. Punkt odniesienia: 1.6.0-beta.1, commit `18eb4a7`, zabezpieczona tagiem i paczką przed rozpoczęciem prac.

## Co się zmieniło

- **Rozdziały XIII i XIV** są napisane prawie od nowa: 159 tekstów. Voldemort mówi mniej i konkretniej, a sceny pokazują, kto co robi, zamiast ogłaszać, że chwila jest ważna.
- **Dziewięć zakończeń** ma własny ton i dłuższy epilog. Epilog mówi, co działo się w następnych dniach, co stało się z Hogwartem, co mówi o Tobie świat i co zostało z Twojej magii. Potem opowiada o najbliższej osobie, o kimś, kogo nie udało się odzyskać, i o najwyżej trzech dawnych decyzjach, których skutek wrócił.
- **Kronika siedmiu lat** opowiada, co postanowiono i co z tego wynikło. Każdy rok ma zdanie o charakterze, turnieju i egzaminach. Po ciemnym finale te same decyzje są opisane inaczej.
- **Kluczowe sceny rozdziałów III–XII** i **questy towarzyszy**: poprawione dialogi i usunięte powtarzane zwroty.
- **Sprzeczności z fabułą** usunięte przy okazji, na przykład kto podyktował wpis Hildy i jak nazywa się ciotka Dracona po różnych zakończeniach.

Razem: **394 teksty w 54 questach i 109 zdań kroniki**. [Zestawienie](REDAKCJA-1.6.1.md) podaje przy każdej zmianie w questach scenę, stary tekst, nowy tekst i powód, a przy kronice oba teksty i wspólny powód. Zestawienie zdradza całą fabułę.

| Epilog | Kronika |
| --- | --- |
| ![Epilog po przejęciu władzy](img/1.6.1/uzurpator-epilog.webp) | ![Siedem lat](img/1.6.1/dawn-lata.webp) |

Zwroty, których było za dużo, w latach II–VII łącznie ([pełna tabela](baseline/1.6.1-beta.1/prose.md)):

| Zwrot | 1.6.0 | 1.6.1 |
| --- | --- | --- |
| „jak ktoś, kto” | 18 | 8 |
| „pierwszy raz” | 63 | 36 |
| „To jest…” jako puenta | 26 | 11 |

## Zmiany balansu

**Nie ma żadnych.** Nagrody, progi, walki i warunki zakończeń są te same. Porównanie plików questów pokazało zero różnic poza tekstem.

## Testy

| Sprawdzenie | Wynik |
| --- | --- |
| Testy automatyczne (jednostkowe, zapisy z dawnych wersji, import i eksport, pełne lata) | 1330 z 1330 |
| Poprawność 159 questów i zgodność z wydanymi wersjami | przeszło |
| TypeScript i build produkcyjny | przeszło |
| Osiem scenariuszy w Chromium, także bez internetu | przeszło |
| Kronika na ekranie 430×932 i z tekstem większym o połowę, pięć finałów | nic nie wychodzi poza ekran |
| WebKit (silnik Safari) | **nie uruchomiono**, w tym środowisku nie da się go pobrać |
| Fizyczny iPhone | **nie sprawdzono** |

## Symulacje

32 przebiegi po siedem lat: osiem stylów gry w czterech domach, przed i po zmianach. Wszystkie doszły do końca i wszystkie mają ten sam finał co w 1.6.0. W 26 zgadza się każda porównywana liczba. W pozostałych sześciu są różnice o jeden punkt mocy lub jedno opanowane zaklęcie albo inny pojedynczy szczegół. Ich prawdopodobne źródło to losowy identyfikator postaci, nowy przy każdym uruchomieniu. [Pełna tabela](baseline/1.6.1-beta.1/personas.md).

Symulacje skończyły się przed ostatnimi poprawkami kroniki. Poprawki dotyczą tylko wyświetlania kroniki, więc przebiegów nie powtarzano, a kronikę odczytano ponownie z ich zapisów.

Boty trafiły do sześciu z dziewięciu zakończeń. Pozostałe trzy (zwykły poranek, służba, długa noc) sprawdzają osobne testy, a nie pełne rozgrywki.

## Znalezione problemy

- **Naprawione:** kronika opisywała nowego Czarnego Pana jako opiekuna pierwszorocznych, bo drobne uprzejmości przeważały nad decyzjami z rozdziałów. Teraz decyzja w rozdziale waży trzy razy więcej. Dotyczy to tylko opisu, nie zakończeń.
- **Naprawione:** epilog oddanej magii mówił o Rhysie jako nauczycielu także wtedy, gdy odebrano mu pamięć.
- **Naprawione:** to samo zdanie o egzaminach powtarzało się w każdym roku.
- **Zostaje:** ostatnie zdanie kroniki zależy od najsilniejszej cechy, a we wszystkich 32 przebiegach było nią współczucie, nawet na ciemnej drodze. Boty zobaczyły więc dwie wersje tego zdania z dwudziestu czterech.
- **Zostaje:** kto wygrywa wszystkie turnieje, przeczyta podobne zdania o finałach, po jednym na rok.

## Ograniczenia i rzeczy niedokończone

- Questów **roku I nie ruszono**. Ich treść jest już opublikowana.
- W questach pobocznych lat II–VI zmieniono głównie pojedyncze zdania, nie całe sceny.
- Nowych tekstów nie czytał nikt poza Claude. O tym, czy dobrze brzmią, rozstrzygnie dopiero lektura Enco.
- Pierwsze dwa lata nawet u bardzo ciemnej postaci kronika potrafi opisać jako lata troski, bo tak wyszło z sumy decyzji bota.

## Rekomendacje

1. Przeczytać dwa lub trzy epilogi w podglądzie i zaznaczyć zdania, które brzmią źle.
2. W 1.6.2 zacząć od tego, żeby wczesne decyzje mocniej zmieniały finał. Dziś kto gra dużo, zbiera 11–12 sojuszników i ma otwarte prawie wszystkie jasne zakończenia.
3. Po 1 stycznia 2027 uruchomić WebKit w GitHub Actions, zanim cokolwiek trafi do `main`.

## Scenariusz dla iPhone 15 Pro Max

Pełna lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 111–116. Najkrócej:

1. Otwórz podgląd i wybierz „Epilog: serce Hogwartu”. Przeczytaj „Co było dalej”.
2. Otwórz „Rok I” i „Rok IV”. Tekst ma się mieścić w szerokości ekranu.
3. Porównaj z postaciami „Epilog: łaska” i „Epilog: nowy Czarny Pan”.
4. Wybierz „Robin: noc finału, wśród swoich” i rozegraj finał.
5. Powiększ tekst w ustawieniach iPhone'a i otwórz kronikę jeszcze raz.

Trybu samolotowego (punkt 115) nie da się sprawdzić w podglądzie, bo wymaga gry zainstalowanej na ekranie początkowym. Trzeba z tym poczekać na publikację.
