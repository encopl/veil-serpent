# Etap 0: audyt wersji 1.5.0-beta.1

Punkt odniesienia dla Fazy Rozwoju II, 27 grudnia 2026. Podstawa: lokalna gałąź `feature/1.5.0-a-year7` (`c3e6e6c`). Kod gry nie został zmieniony, doszły tylko narzędzia pomiarowe. Nic nie trafiło na GitHub.

Pełne tabele: [osiem stylów gry](baseline/1.5.0-beta.1/personas.md), [pojedynki](baseline/1.5.0-beta.1/duels-audit.md). Projekt następnego kroku: [PLAN-1.6.0.md](PLAN-1.6.0.md).

## 1. Najważniejsze wnioski

1. **Gra jest stabilna.** Przeszło 1264 z 1264 testów. Wszystkie 32 rozgrywki przez siedem lat doszły do końca, bez zablokowanych sytuacji.
2. **Turnieje nie są po prostu za łatwe. Są łatwe dla jednych postaci i prawie niemożliwe dla innych.** Bot, który oblicza skutek każdego ruchu, wygrywa niemal wszystko. Bot grający jak zwykły gracz wygrywa zależnie od roku 38–90% walk postacią uczącą się lub pojedynkującą, a postacią towarzyską od trzeciego roku prawie żadnej.
3. **O wyniku decyduje rozdanie punktów, a nie taktyka.** Cechy nie mają malejącego przyrostu. Ta sama postać w siódmym roku wygrywa 100% walk z punktami w Kontroli i 12% z punktami rozłożonymi po równo, przy najlepszej możliwej grze.
4. **Przeciwnicy różnią się liczbami, ale nie sposobem myślenia.** Wszyscy korzystają z tych samych reguł, a powtórkę zauważają tylko wtedy, kiedy jest dosłowna. Dwa czary na zmianę omijają cały ich spryt z wyjątkiem kontrzaklęć.
5. **Wybory zbyt łatwo się nasycają.** Każdy aktywny styl kończy grę z niemal maksymalnym współczuciem, uczciwością, lojalnością, prawem i poświęceniem, także czarna magia. To temat na 1.10.0.
6. **Od czwartego roku style wyglądają podobnie.** Aktywne style wydają prawie tyle samo czasu na to samo, a 60–90 pór rocznie zostaje pustych. To temat na 1.7.0–1.9.0.

## 2. Co sprawdzono

| Sprawdzenie | Wynik |
| --- | --- |
| Pełny zestaw testów, jeden przebieg | 33 pliki, 1264 z 1264 |
| Testy korzystające z bota po dodaniu stylów | kampanie, finał, lata 2–7, lekcje, questy, walka: wszystkie przeszły |
| `check:quests` | 159 questów poprawnych |
| Kontrola typów | bez błędów |
| Podgląd w Chromium | uruchomiony wcześniej dla tej wersji, działa |
| WebKit | **nie uruchomiono** (brak możliwości pobrania w tym środowisku) |
| Fizyczny iPhone | **nie sprawdzono** |

## 3. Osiem stylów gry

Osiem stylów, cztery domy, siedem lat. Wartości z końca siódmego roku.

| Styl | Poziom | Zaklęcia | Sojusznicy | Potęga | Cień | Zakończenie |
| --- | --- | --- | --- | --- | --- | --- |
| Nauka | 25 | 71 | 11–12 | 95–97 | 1–2 | legend |
| Pojedynki | 25 | 71 | 10–11 | 98–99 | 1 | legend |
| Odkrywanie | 26 | 71 | 11 | 95–98 | 1–2 | mercy |
| Towarzystwo | 25 | 24–26 | 12 | 71–75 | 0 | dawn |
| Moralnie niejednoznaczny | 25 | 71 | 12 | 97 | 6 | mask |
| Czarna magia | 24 | 71 | 4 | 90–94 | 12–13 | usurper |
| Tylko fabuła | 9 | 1 | 6 | 11 | 0 | price |
| Cała zawartość | 26 | 71 | 10–11 | 97–98 | 0–2 | mercy |

- Style kończą sześcioma z dziewięciu zakończeń. Boty celowały w zgodne ze stylem, więc to nie jest pomiar częstości u ludzi.
- **Sojuszników zdobywa się prawie automatycznie:** 10–12 na 12 w każdym stylu poza czarną magią i samą fabułą.
- **Specjalizacja nie specjalizuje.** Pod koniec prawie każda postać ma 82–100 punktów w niemal każdej ścieżce. Postać czarnomagiczna ma 100 w uzdrawianiu i 57 w swojej ścieżce.
- **Samą fabułę da się ukończyć** bez lekcji i nauki, ale główna historia zajmuje wtedy od drugiego roku 10–15 pór z 280. Resztę trzeba przeczekać.

### Na co idzie rok

Siedem aktywnych stylów mieści się w podobnych granicach. Dokładne liczby każdego stylu i roku są w tabeli bazowej.

| Rok | Co dominuje | Puste pory (aktywne style) |
| --- | --- | --- |
| I | questy (42–146 pór) i nauka zaklęć | 9–22 |
| II | questy (72–76), zaklęcia i pierwsze ćwiczenia | 21–78 |
| III | ćwiczenia i questy po około 60 | 53–92 |
| IV–VI | ćwiczenia 59–84, questy 43–50, zaklęcia około 35 | 59–80, towarzystwo 132–138 |
| VII | ćwiczenia 59–72, questy 42–45 | 71–91, towarzystwo 116 |

Styl towarzyski ma najwięcej pustego czasu, bo po questach nie ma dla niego osobnych zajęć. To najsilniejszy argument za klubami (1.8.0) i relacjami (1.9.0).

## 4. Pojedynki

Pomiar trzema sposobami gry na postaciach z lutego każdego roku. Każda komórka to średnia czterech rund.

| Styl i sposób walki | I | II | III | IV | V | VI | VII |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Nauka, ekspert | 100% | 100% | 100% | 100% | 100% | 100% | 100% |
| Nauka, przeciętny | 85% | 71% | 75% | 73% | 65% | 52% | 56% |
| Nauka, jeden czar | 46% | 44% | 10% | 2% | 0% | 6% | 0% |
| Pojedynki, przeciętny | 90% | 60% | 62% | 65% | 75% | 56% | 38% |
| Pojedynki, jeden czar | 92% | 54% | 15% | 0% | 4% | 10% | 0% |
| Towarzystwo, ekspert | 100% | 92% | 100% | 100% | 96% | 100% | 27% |
| Towarzystwo, przeciętny | 0% | 31% | 4% | 4% | 0% | 4% | 0% |

- **Turniej wygrywa się prędzej czy później**, bo rundę można powtarzać codziennie. Stąd wcześniejszy wynik „bot wygrywa 100%”.
- **Pierwszy rok da się przejść jednym czarem**, jeżeli punkty idą w Moc: 92% walk.
- **Krzywa jest nierówna.** W szóstym roku Hagrid w pierwszej rundzie jest dla przeciętnego gracza trudniejszy (9%) niż Dumbledore w finale (73%).
- **Finał z Voldemortem jest bardzo trudny dla zwykłej gry:** przeciętny bot wygrał od 0 do 12%, ekspert 100% dobrze rozdaną postacią. Przegrana ma własną scenę albo zakończenie, więc nie blokuje historii. 1.6.0 nie ruszy tego bez Twojej decyzji.

Przyczyny i liczby rozdania punktów są w projekcie 1.6.0, punkt 3.

## 5. Stan kodu i zapisów

| System | Stan | Co z tego wynika |
| --- | --- | --- |
| Walka | zwarta, dobrze przetestowana, losowość z ziarna w zapisie | rozszerzać, nie przepisywać |
| Sztuczna inteligencja | jedna funkcja dla 35 przeciwników | naturalne miejsce na profile |
| Koncentracja | skala 0–3, już zapisywana i sprawdzana | wystarczy ją rozbudować, nowy pasek jest zbędny |
| Zapis | pola opcjonalne uzupełniane przy starych walkach | nowe pola też muszą być opcjonalne |
| Rozmiar zapisu po siedmiu latach | około 32 KB, limit importu 300 KB | miejsca wystarczy na całą Fazę II |
| Nauka i egzaminy | wspólny mechanizm wszystkich lat | 1.7.0 ma na czym budować |
| Relacje i dziedzictwo | liczone z flag i questów | nie wymagają migracji |

## 6. Znane problemy

| Problem | Kiedy |
| --- | --- |
| Cechy bez malejącego przyrostu | 1.6.0, decyzja w projekcie |
| Nierówna trudność rund | 1.6.0 |
| Około 29 wpisów w kodzie w rodzaju męskim („Pomogłeś”, „Zachowałeś”) mimo zasady neutralności; teksty questów nie były jeszcze pod tym kątem sprawdzone | 1.6.0 jako osobna drobna poprawka, questy w 1.11.0 |
| Puste pory od trzeciego roku | 1.7.0–1.9.0 |
| Wiele zaklęć bojowych różni się tylko liczbą | częściowo 1.6.0, pełny przegląd 71 zaklęć w 1.9.0 |
| Nasycone cechy moralne, specjalizacje i sojusznicy | 1.10.0, za Twoją zgodą |

## 7. Ograniczenia pomiaru

- Boty nie są ludźmi. „Przeciętny” to prosta zasada postępowania, a „ekspert” liczy dokładniej niż człowiek. Liczby służą do porównań przed i po zmianie.
- Bot kampanii wkłada większość punktów w jedną cechę (w stylu nauki 47 z 70 w Kontrolę). Gracz, który rozkłada punkty, ma dziś trudniej, niż pokazuje tabela stylów.
- Próby wariantów balansu liczono na 8 walkach na rundę. Różnice poniżej około 15 punktów procentowych mogą być przypadkowe.

Powtórzenie: `node scripts/personas.mjs '' <plik>`, potem `node scripts/duel-audit.mjs <plik> 1,2,3,4,5,6,7`.
