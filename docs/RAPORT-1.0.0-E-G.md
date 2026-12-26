# Raport 1.0.0, etapy E–G: fabuła drugiego roku

Zakres według zatwierdzonego [planu](PLAN-1.0.0.md), wariant „tylko kto pukał”. Wersja `1.0.0-beta.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry.

## Co doszło

- **Rozdział III „Cztery oddechy”** (wrzesień–styczeń). Zaczyna się inaczej dla każdego z trzech losów klucza i ma trzy zakończenia.
- **Rozdział IV „Obchód”** (luty–maj). Wyjaśnia, kto pukał. Ma cztery zakończenia, w tym jedno mroczne, dostępne tylko po umowie z Głosem.
- **20 questów:**
  - krótkie (7): „Ktoś mniejszy”, „List do samego siebie”, „Krzesiwo”, „Skarpety na kamienie”, „Zakład o wszystko”, „Nocny dyżur”, „Dwa okrążenia”;
  - średnie (10): „Doniczka zza szopy”, „Coś, co się wykluło”, „Miejsce na ławce”, „Szafa na trzecim piętrze”, „Mapa bez korytarza”, „Imię na wierzbowej korze”, „Cudze zdanie”, „Strategia na remis”, „Korzenie pod murem”, „Rzeczy, które pamiętam dobrze”;
  - długie (3): „Trzy listy bez nadawcy”, „Strona, której brakuje”, „Zdjęcie całej szkoły”.
- **Cztery wyprawy** i 12 pamiątek: „Noc z latarnią” (listopad), „Zimowy jarmark” (grudzień), „Archiwum stróżów” (luty), „Noc na jeziorze” (maj).
- **Pamięć o pierwszym roku.** Sceny i wybory czytają dawne zakończenia, a w relacjach postacie komentują to, co wydarzyło się w drugim roku.
- **Każde z dziewięciu nowych zaklęć** ma zastosowanie w queście, rozdziale albo wyprawie.

Razem: 22 nowe wątki, 92 sceny, 242 wybory i 60 zakończeń. Tożsamość Głosu i nadawcy listów Dracona pozostaje niewyjaśniona, tak jak ustaliliśmy. Zakazanego zaklęcia nie da się nauczyć ani użyć w fabule.

## Czy to mieści się w roku

Boty rozegrały oba lata wyłącznie przez akcje dostępne dla gracza. Pełne tabele: [year2.md](baseline/1.0.0-beta.1/year2.md).

| Styl | Rozdziały | Questy z 20 | Wyprawy z 4 | Nowe zaklęcia | Wolne pory |
| --- | --- | --- | --- | --- | --- |
| Fabuła | oba | 20 | 4 | 0–1 | ok. 70 |
| Uczeń | oba | 20 | 4 | 9 | ok. 40 |
| Ambitny | oba | 20 | 4 | 9 | ok. 40 |
| Eksplorator | oba | 20 | 4 | 9 | ok. 30 |

- **Wszystko mieści się w jednym roku** i zostaje zapas. W symulacji nie trzeba niczego pomijać.
- **Gracz idący samą fabułą prawie nie pozna nowych zaklęć.** Rozdziały i questy da się skończyć bez nich, ale traci ciekawsze wybory.
- **Boty wybrały zawsze zakończenie „Zmiana warty”** w rozdziale IV, bo utrzymują dobre relacje. Pozostałe trzy są sprawdzone osobnym testem, który przechodzi każdą drogę.
- **Pierwszy rok się nie zmienił.** Tabela `sim:year` jest identyczna z 0.9.0.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 740 z 740 |
| `npm run check:quests` | 84 wątki (82 questy i 2 rozdziały), zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build`, `npm audit` | poprawnie, 0 podatności |
| Test w Chromium 393×852, offline | poprawnie: dotychczasowa ścieżka, drugi rok i początek rozdziału III. Osobno sprawdzony ekran wyprawy do archiwum |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 52–57 |

W przeglądarce sprawdzona jest pierwsza scena rozdziału III i początek jednej wyprawy. Dalsze sceny, questy i wyprawy przechodzą testy silnika, a nie klikanie.

## Co dalej

Etap H: poprawki po Twoim graniu, a po odnowieniu limitu GitHuba (1 stycznia 2027) jedna duża publikacja 0.8.0, 0.9.0 i 1.0.0. Scalenie dopiero po Twojej zgodzie.
