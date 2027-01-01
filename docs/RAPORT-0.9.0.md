# Raport 0.9.0: wyjazdy i nowe miejsca

Enco poprosił o dalszy rozwój gry lokalnie i jeden duży update, gdy odnowi się limit GitHub Actions. Zakres to następny punkt listy z [HANDOFF-CHATGPT.md](HANDOFF-CHATGPT.md). Wersja **nie jest opublikowana** i zawiera w sobie także 0.8.0.

## Co się zmieniło dla gracza

- **Trzy miejsca poza zamkiem.** Hogsmeade otwiera się w weekendy od października i wymaga zgody. Skraj Zakazanego Lasu zamyka się wieczorem. Brzeg jeziora jest otwarty zawsze.
- **Zgoda na wyjścia** ma trzy drogi: list do domu, podpis Lupina albo serwetka od Freda.
- **Pięć wyjazdów.** W grudniu jedne z trzech ferii: Nora, dom albo pusty zamek. W kwietniu Pokątna, w maju latarnia w Skerry. Przed drogą wybierasz towarzysza, a on inaczej komentuje każdy odcinek.
- **Piętnaście pamiątek.** Każdy wyjazd ma trzy zakończenia zależne od tego, jak go spędzono.
- **Herbata w Trzech Miotłach.** Raz w miesiącu szkolnym z kimś, z kim łączy Cię już wspólna sprawa. Dwanaście osób, dwanaście scen.
- **Sześć nowych questów** (28 scen, 84 wybory, 18 zakończeń).
- **Sześć nowych ilustracji**, renderowanych z autorskich scen 3D.

| Quest | Od kogo | Długość | Gdzie |
| --- | --- | --- | --- |
| Dziewiąty płaszcz | Percy Weasley | krótki | Hogsmeade |
| Smak, którego nie ma | Ginny Weasley | średni | Wielka Sala, Hogsmeade |
| Gałąź na nową miotłę | Cedrik Diggory | krótki | Las |
| Furtka otwierana od środka | Rubeus Hagrid | średni | Las, Dziedziniec |
| Łódź numer siedem | Luna Lovegood | średni | jezioro, Biblioteka |
| Mapa z czwartą drogą | Hermiona Granger | długi | wszystkie nowe miejsca |

Fabuła główna się nie zmieniła. Stukot spod ziemi pojawia się w kilku scenach jako poszlaka i nigdzie nie jest wyjaśniony.

## Symulacja roku

Pełne tabele: [baseline/0.9.0/year.md](baseline/0.9.0/year.md). Cztery domy, cały rok przez publiczne akcje.

| Styl | Zaklęcia bez wyjazdów | Z wyjazdami | Questy bez wyjazdów | Z wyjazdami | Sykle na koniec z wyjazdami |
| --- | --- | --- | --- | --- | --- |
| Fabuła | 3–7 | 2–3 | 48–49 | 51 | 1–31 |
| Uczeń | 22 | 22 | 28–33 | 24–26 | 1–11 |
| Eksplorator | 9–12 | 7 | 49 | 51 | 1–11 |

- **Rok jest pełny.** Bot fabularny, który robi wszystkie questy, alchemię i wyjazdy, zna na koniec roku tylko Lumos. Nadal kończy oba rozdziały i zdaje egzaminy. Nie da się zobaczyć wszystkiego jedną postacią i to zamierzone, ale kolejne treści warto przeznaczyć na drugi rok, a nie dokładać do pierwszego.
- **Sykle zaczęły mieć znaczenie.** Z alchemią i wyjazdami starcza na pięć z sześciu rzeczy, a na koniec zostaje 10–26 sykli. W 0.8.0 starczało na wszystko.
- Rozdział II kończy się siódmego dnia w każdym stylu.

## Zapisy

Doszło jedno opcjonalne pole `travel`. Trzy postacie wygenerowane kodem 0.8.0 (quest w toku, warzenie w toku, koniec roku) wczytują się bez zmian. Kontrakt questów zgadza się z 0.6.0, 0.7.0 i 0.8.0.

## Wyniki sprawdzeń

| Komenda | Wynik |
|---|---|
| `npm test` | 599 z 599 testów |
| `npm run check:quests` | 62 questy, zgodne z kontraktami |
| `npm run audit:quests` | 0 problemów |
| `npm run build` | poprawnie |
| `npm run test:smoke`, Chromium 393×852 | poprawnie, offline |
| `npm run test:smoke`, WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| `npm run sim` | bez różnic względem 0.8.0 |

Testy sprawdzają wszystkie 27 dróg każdego wyjazdu oraz każdą scenę i każde zakończenie nowych questów.

## Czego nie sprawdzono

- **Wersji 0.9.0 nie testowano na fizycznym iPhonie ani w WebKit.** Lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 38–44.
- Nowe teksty czytał dotąd tylko Claude.
