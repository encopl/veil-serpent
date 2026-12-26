# Raport 0.4.0: specjalizacje, talenty i walka

Wersja 0.4.0, 26 grudnia 2026. Praca powstała w trzech etapach, każdy w osobnej gałęzi i PR.

| Etap | Wersja | Gałąź | PR | CI (Chromium i WebKit) |
|---|---|---|---|---|
| A | 0.4.0-alpha.1 | `feature/0.4.0-alpha.1-talents` | [#2](https://github.com/encopl/veil-serpent/pull/2) | zaliczone |
| B | 0.4.0-alpha.2 | `feature/0.4.0-alpha.2-combat` | [#3](https://github.com/encopl/veil-serpent/pull/3) | zaliczone |
| C | 0.4.0 | `feature/0.4.0-second-semester` | [#4](https://github.com/encopl/veil-serpent/pull/4) | stan bieżący widać w PR |

Commit wydania to ostatni commit gałęzi etapu C. PR należy scalać w kolejności #2, #3, #4. Żaden nie został scalony, a gra nie została opublikowana: obie decyzje należą do właściciela projektu.

## Ukończone
- Audyt 0.3.0 i usunięcie 3 podatności `npm audit` (Vitest 5). Teraz: 0.
- 6 specjalizacji i 30 talentów z wymaganiami i wyborami wykluczającymi się.
- 24 działające zaklęcia oraz 8 negatywnych efektów z czasem trwania i sposobem usunięcia.
- Inicjatywa, koncentracja, unik, dystans, kontrzaklęcia, osłony i odporności. AI zapowiada ruch przed decyzją gracza, więc nie może oszukiwać.
- 12 przeciwników w trzech grupach trudności, w tym boss Strażnik Drugiej Pieczęci. 6 spotkań fabularnych, każde z dwoma wyjściami bez walki.
- Drugi semestr: 12 lekcji, 16 wydarzeń (4 z nich to po jednym na dom), 6 zajęć specjalizacyjnych, 4 wyzwania, turniej z czterema rundami i misja „Druga pieczęć” z trzema zakończeniami.
- 6 mentorów: rozmowy, zaufanie zależne od zachowania, po dwa zadania i trening.
- Zakazana magia z osobną wiedzą, śladem, podejrzeniami, świadkami i dochodzeniem bez podwójnych kar.
- Nowy balans Pucharu Domów.
- Ekrany: ścieżki i drzewka, księga zaklęć, pojedynek, wydarzenia, mentorzy, turniej.
- Nowe ilustracje Sali Zaklęć, Szklarni i Sali Eliksirów, wyrenderowane z autorskich scen 3D.

## Częściowo
- **Portrety nauczycieli.** Rook zachował malowany portret. Pozostała piątka ma stylizowane sylwetki pod światło, prostsze od reszty postaci.
- **Relacje.** Mira i Dorian mają nowe wspólne sceny, ale nie mają własnych rozbudowanych wątków.

## Odłożone
- Rok II, wielki finał bossa Głosu i dźwięk. Nie były częścią tej fazy.
- Test na fizycznym iPhonie. Lista czynności: [TEST-IPHONE.md](TEST-IPHONE.md).

## Zaklęcia (24)
Stupefy, Protego, Lumos, Expelliarmus, Episkey, Crucio, Alohomora, Reparo, Wingardium Leviosa, Silencio, Finite Incantatem, Incendio, Accio, Riddikulus, Petrificus Totalus, Impedimenta, Confundo, Reducto, Diffindo, Aguamenti, Glacius, Rictusempra, Flagrate, Expulso.

## Specjalizacje i talenty
- **Pojedynkowicz**: Pierwszy ruch, Kontrzaklęcie, Przełamanie, Rytm pojedynku, Przejęta inicjatywa.
- **Obrońca**: Trwała osłona, Pewna garda, Odbicie, Opiekun słabszych, Niezłomny.
- **Uzdrowiciel**: Kojące dłonie, Oczyszczenie, Droga pokoju, Polowy uzdrowiciel, Dar życia.
- **Mistrz transmutacji**: Zmysł materii, Ożywione przedmioty, Kamienna bariera, Klucz z niczego, Wielka przemiana.
- **Badacz magii**: Czytanie intencji, Szybkie notatki, Dawne runy, Umysł wykładowcy, Synteza.
- **Czarnoksiężnik**: Zastraszenie, Cena krwi, Wyssanie sił, Zatarte ślady, Groza.

## Symulacje walki
Postacie na poziomie 5, z 7 punktami talentów. Ruchy wybiera prosty program, który ocenia tylko bieżącą turę. Człowiek planujący naprzód powinien radzić sobie z bossem lepiej, a w zwykłych walkach pewnie częściej popełni błąd.

### Specjalizacje a przeciwnicy (200 walk; wygrane / tury / pozostałe zdrowie)

| Postać | Dorian Vale | Cato Merrin | Linnea Frost | Perrin Sloane | Zaczarowana zbroja | Cień pieczęci | Bogin | Diabelskie Sidła | Wściekłe księgi | Młoda akromantula | Echo pieczęci | Strażnik Drugiej Pieczęci |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bez specjalizacji | 100% / 4 / 81% | 100% / 4 / 57% | 100% / 4 / 83% | 100% / 4 / 79% | 100% / 3 / 59% | 100% / 5 / 62% | 100% / 3 / 79% | 100% / 4 / 57% | 100% / 3 / 77% | 100% / 7 / 50% | 100% / 9 / 71% | 4% / 23 / 21% |
| Pojedynkowicz | 100% / 3 / 76% | 100% / 3 / 86% | 100% / 2 / 98% | 100% / 3 / 88% | 100% / 3 / 65% | 100% / 3 / 69% | 100% / 2 / 100% | 100% / 3 / 74% | 100% / 3 / 80% | 100% / 4 / 59% | 100% / 4 / 83% | 100% / 7 / 69% |
| Obrońca | 100% / 5 / 91% | 100% / 6 / 83% | 100% / 5 / 81% | 100% / 4 / 89% | 100% / 6 / 87% | 100% / 6 / 79% | 100% / 3 / 81% | 100% / 5 / 71% | 100% / 4 / 88% | 100% / 8 / 86% | 100% / 10 / 87% | 100% / 19 / 83% |
| Uzdrowiciel | 100% / 5 / 100% | 100% / 6 / 96% | 100% / 5 / 93% | 100% / 4 / 98% | 100% / 6 / 81% | 100% / 7 / 94% | 100% / 3 / 99% | 100% / 5 / 77% | 100% / 3 / 95% | 100% / 7 / 78% | 100% / 11 / 93% | 83% / 26 / 75% |
| Mistrz transmutacji | 100% / 3 / 91% | 100% / 4 / 74% | 100% / 3 / 85% | 100% / 3 / 84% | 100% / 3 / 71% | 100% / 5 / 68% | 100% / 3 / 78% | 100% / 3 / 69% | 100% / 3 / 76% | 100% / 4 / 60% | 100% / 7 / 75% | 79% / 14 / 47% |
| Badacz magii | 100% / 5 / 78% | 100% / 5 / 55% | 100% / 4 / 77% | 100% / 4 / 77% | 100% / 3 / 53% | 100% / 6 / 60% | 100% / 2 / 100% | 100% / 3 / 67% | 100% / 3 / 73% | 100% / 6 / 50% | 94% / 12 / 56% | 5% / 22 / 22% |
| Czarnoksiężnik | 100% / 5 / 90% | 100% / 3 / 74% | 100% / 4 / 83% | 100% / 3 / 89% | 100% / 3 / 72% | 100% / 4 / 78% | 100% / 3 / 81% | 100% / 3 / 81% | 100% / 3 / 84% | 100% / 4 / 64% | 100% / 8 / 85% | 64% / 17 / 43% |

### Powtarzanie jednego zaklęcia (najlepszy wynik ze wszystkich postaci)

| Zaklęcie | Dorian Vale | Cato Merrin | Linnea Frost | Perrin Sloane | Zaczarowana zbroja | Cień pieczęci | Bogin | Diabelskie Sidła | Wściekłe księgi | Młoda akromantula | Echo pieczęci | Strażnik Drugiej Pieczęci |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Stupefy | 100% | 100% | 100% | 100% | 100% | 100% | 0% | 0% | 100% | 100% | 0% | 0% |
| Incendio | 100% | 100% | 100% | 100% | 0% | 100% | 0% | 100% | 100% | 100% | 0% | 0% |
| Expelliarmus | 0% | 100% | 0% | 0% | 0% | 10% | 0% | 0% | 100% | 0% | 0% | 0% |
| Crucio | 0% | 0% | 0% | 0% | 0% | 100% | 0% | 100% | 100% | 100% | 0% | 0% |
| Petrificus Totalus | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Reducto | 100% | 100% | 100% | 100% | 100% | 100% | 0% | 0% | 100% | 35% | 0% | 0% |
| Glacius | 100% | 100% | 100% | 100% | 90% | 50% | 0% | 0% | 100% | 100% | 0% | 0% |
| Wingardium Leviosa | 100% | 100% | 100% | 100% | 100% | 100% | 0% | 75% | 100% | 80% | 40% | 0% |
| Protego | 0% | 0% | 5% | 90% | 0% | 0% | 0% | 0% | 5% | 0% | 0% | 0% |
| Silencio | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| Confundo | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% | 0% |

**Wnioski**
- Żadne pojedyncze zaklęcie nie wygrywa z bossem. W słabszych starciach jest inaczej: postać o wysokiej Mocy może samym Stupefy pokonać wszystkich uczniów, a także Cień i akromantulę. Bogin, Diabelskie Sidła i Echo wymagają innego podejścia.
- Znaleziona i usunięta dominacja: Protego z talentem Odbicie wygrywało z bossem w 100% walk. Teraz Odbicie nie działa dwa razy z rzędu.
- Znaleziony i usunięty pat: przy samej obronie walka mogła trwać bez końca. Od 11. tury przeciwnik nabiera rozpędu.
- Boss jest trudny dla Badacza magii i postaci bez specjalizacji. Badacz ma drogę pokojową przez imię strażnika, a tę drogę może otworzyć także każda inna postać.
- Zwykli przeciwnicy są raczej łatwi dla rozwiniętej postaci: program wygrywa niemal zawsze, tracąc od kilku do 50% zdrowia.

## Puchar Domów przed zmianą i po niej
| Punkty gracza | 0.3.0 | 0.4.0 | 0.4.0 Slytherin | 0.4.0 Ravenclaw | 0.4.0 Gryffindor | 0.4.0 Hufflepuff |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 25.3% | 25.2% | 24.3% | 24.9% | 25.5% | 25.9% |
| 30 | 46.0% | 35.0% | 34.1% | 35.1% | 35.3% | 35.6% |
| 60 | 67.0% | 42.2% | 41.6% | 42.4% | 42.1% | 42.6% |
| 90 | 84.2% | 48.2% | 47.8% | 48.5% | 48.1% | 48.3% |
| 120 | 94.1% | 51.6% | 51.2% | 51.5% | 51.7% | 51.8% |
| 160 | 99.0% | 54.7% | 54.3% | 54.8% | 54.9% | 54.8% |
| 200 | 99.9% | 57.7% | 57.3% | 57.6% | 58.1% | 58.0% |
| 250 | 100.0% | 61.3% | 61.0% | 60.6% | 61.7% | 61.7% |

Domy różnią się między sobą najwyżej o około 1,5 punktu procentowego, czyli w granicach błędu losowania. Aktywna postać zdobywa w ciągu roku około 215–230 punktów, co daje niespełna 60% szans. Puchary rozstrzygnięte w 0.3.0 nie są przeliczane.

## Wyniki testów
| Test | Wynik |
|---|---|
| Vitest | 196 z 196 |
| TypeScript i build | bez błędów |
| Chromium, 393×852 i 430×932 | zaliczony, także pod ścieżką podkatalogu w CI |
| WebKit | tylko w CI, wynik w PR |
| Ponowne uruchomienie offline | zaliczone |
| Eksport i import | zaliczone |
| Zamknięcie gry w trakcie walki, turnieju, lekcji i egzaminu | zaliczone |
| Aktualizacja 0.3.0 → 0.4.0 pod tym samym adresem | baza identyczna co do znaku, start offline działa |
| Cały rok rozegrany przez program każdym z czterech domów | 30 lekcji, oba egzaminy, dwa rozdziały, 6 spotkań, misja i mentorzy, bez ślepych zaułków |
| Fizyczny iPhone | **niesprawdzony** |

Z 56 testów wersji 0.3.0 zmieniono jeden: test nagród za lekcje obejmuje teraz 30 lekcji zamiast 18. Pozostałe przechodzą bez zmian.

## Zgodność zapisów
Zapisy z 0.1.0, 0.2.0 i 0.3.0 wczytują się bez migracji, a schemat zapisu i bazy pozostał ten sam. Nowe pola są opcjonalne. Talenty i biegłości wylicza się z tego, co postać już zrobiła, więc stary zapis dostaje dokładnie tyle punktów, ile nowy po tych samych osiągnięciach. Zapis 0.1.0 użyty w testach jest rekonstrukcją. Zapisu z 0.4.0 nie należy przenosić do starszej wersji gry.

## Znane ograniczenia
- W roku rozpoczętym w 0.3.0 tabela Pucharu może się zmienić po aktualizacji, bo obowiązuje nowa zasada.
- Tekst czasem zwraca się do postaci w rodzaju męskim, tak jak w poprzednich wersjach.
- Walka nie ma animacji ani dźwięku.

## Co dalej
Najpierw test na iPhonie według listy, potem scalenie PR i decyzja o publikacji. Kolejny etap proponuję poświęcić wątkom Miry i Doriana, malowanym portretom nauczycieli i trudności spotkań w drugiej połowie roku.
