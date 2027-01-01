# Raport 1.0.0, etapy A–D: grywalny drugi rok szkolny

Zakres według zatwierdzonego [planu](PLAN-1.0.0.md), wariant „tylko kto pukał”. Wersja `1.0.0-alpha.1` istnieje **tylko lokalnie**. Nie ma jej na GitHubie ani na stronie gry.

## Co możesz zrobić w grze

- **Zakończyć rok.** Po czerwcu, rozdziale II i „Drugiej pieczęci” w Wielkiej Sali czekają kufry. Gra pokazuje, co przepadnie i co jedzie z Tobą, a potem odkłada kopię postaci.
- **Spędzić wakacje.** Trzy krótkie sceny: dom zależny od pochodzenia, list od najbliższej osoby i cicha noc zależna od losu klucza.
- **Zacząć drugi rok.** 30 nowych lekcji, nowe pytania na egzaminach, Puchar od zera, nowa drabinka turnieju z Ginny, Cedrikiem i Hermioną oraz sześć zamówień na eliksiry.
- **Używać starych zaklęć na nowych lekcjach.** Każda lekcja ma czwarte podejście oparte na czarze z pierwszego roku.
- **Poznać dziewięć zaklęć:** Impervius, Depulso, Relashio, Engorgio, Reducio, Locomotor, Revelio, Expulso i Expecto Patronum. Patronus ma jedną z ośmiu postaci zależnych od charakteru.
- **Obejrzeć świadectwo** pierwszego roku (Szkoła → Egzaminy).

Fabuły drugiego roku, nowych questów i wypraw jeszcze nie ma. To etapy E–G.

## Symulacja

Boty rozegrały oba lata wyłącznie przez akcje dostępne dla gracza. Pełne tabele: [year2.md](baseline/1.0.0-alpha.1/year2.md), [duels2.md](baseline/1.0.0-alpha.1/duels2.md).

| Styl | Lekcje | Teoria | Praktyka | Nowe zaklęcia | Wolne pory |
| --- | --- | --- | --- | --- | --- |
| Fabuła | 30 | 81–82 | 70–73 | 2–3 | ok. 150 |
| Uczeń | 30 | 80–83 | 70–74 | 9 | ok. 85 |
| Ambitny | 30 | 81–83 | 72–81 | 9 | ok. 80 |
| Eksplorator | 30 | 81–82 | 71–74 | 9 | ok. 80 |

- **Jest miejsce na fabułę, ale nie na wszystko.** Plan zakłada ok. 100 pór na fabułę, questy i wyprawy. Spokojny gracz ma na to czas. Kto chce też dziewięciu zaklęć, będzie musiał wybierać albo mniej ćwiczyć.
- **Gracz, który niczego się nie uczy poza lekcjami, pozna 2–3 nowe czary.** To celowe.
- **Pierwszy rok się nie zmienił.** Tabela `sim:year` jest identyczna z 0.9.0, a w `sim` doszły tylko kolumny trojga nowych rywali.
- **Turniej.** Pierwsza wersja rywali padała w dwie tury, więc dostali więcej zdrowia. Teraz walka trwa zwykle 3–10 tur. Bot grający rozsądnie wygrywa prawie zawsze. Wyjątkiem jest bot Ravenclawu nastawiony na samą fabułę: 63% z Ginny i 67% ze Strażnikiem.

## Zapisy

Doszły cztery opcjonalne pola: `years`, `summer`, `patronus`, `copy`. Zapisy od 0.1.0 wczytują się i zostają w pierwszym roku. Uszkodzone dane drugiego roku są odrzucane przy imporcie.

## Wyniki sprawdzeń

| Sprawdzenie | Wynik |
|---|---|
| Testy | 676 z 676 |
| `npm run check:quests` | 62 questy, zgodne z kontraktami 0.6.0–0.9.0 |
| `npm run build`, `npm audit` | poprawnie, 0 podatności |
| Test w Chromium 393×852, offline | poprawnie: dotychczasowa ścieżka oraz koniec roku, wakacje i pierwsza lekcja |
| WebKit | **nie uruchomiono**, dostępny tylko na GitHubie |
| Fizyczny iPhone | **nie testowano**, lista: [TEST-IPHONE.md](TEST-IPHONE.md), punkty 45–51 |

## Co dalej

Etapy E–G: rozdziały III i IV, 20 questów, cztery wyprawy i reakcje na pierwszy rok. Zaczną się dopiero po akceptacji.
