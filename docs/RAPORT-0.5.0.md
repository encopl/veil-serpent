# Raport 0.5.0: questy, postacie kanoniczne i nauka magii

Podstawa: `docs/HANDOFF-QUESTS-0.5.0.md`, `content/quests` i `content/spell-progression.json`.

## Ukończone

**Postacie.** Neville, Draco, Lupin, Flitwick, McGonagall, Sprout, Snape i Binns zastąpili dotychczasowe postacie w całej grze, nie tylko w dzienniku. Klucze zapisów są bez zmian. Doszło 14 osób, które zaczynają questy, i 18 własnych portretów. Cato, Linnea, Perrin i Edda pozostają postaciami tej gry.

**Questy.** 40 historii, 106 scen, 110 zakończeń. Ładują się razem z grą i działają offline. Stan questa (bieżąca scena, decyzje, zakończenie, dni gry) jest opcjonalnym polem postaci. Każdy wybór zajmuje jedną porę dnia i rozlicza się raz. Walka kończy się dalszym ciągiem po wygranej, porażce i wycofaniu się. Dziewięć powiązań między questami działa jako dodatkowe opcje. Opcji z niespełnionym warunkiem gra nie pokazuje, żeby nie zdradzać fabuły. Questy widać w lokacji, w Planie i w Dzienniku.

**Nauka magii.** Każdy czar przechodzi drogę: teoria, ćwiczenia, zaliczenie, poznanie. Progi pochodzą wprost z `spell-progression.json`. Jedne ćwiczenia zajmują jedną porę, najwyżej raz dziennie na dany czar. Zaliczenie nie zajmuje pory.

- Nowa postać zna tylko Lumos, po rozmowie z Lupinem. Lekcje, fabuła, questy i mentorzy mogą zaklęcie odkryć, ale nie nauczyć. Jedynym miejscem, które nadaje czar, jest `src/spellcraft.ts`.
- Stupefy i Protego działają od początku w szkolnych pojedynkach, w turnieju, przy Cieniu, w walce z questa i przed komisją egzaminacyjną. To pomoc nauczyciela, do księgi nic nie trafia.
- Głos daje wiedzę zakazaną, nie zaklęcie. Crucio i Expulso wymagają drugiego roku, którego gra jeszcze nie ma, i tak są opisane.
- Stare postacie zachowują wszystkie poznane zaklęcia i ich opanowanie.
- Nie ma ślepych zaułków: każde spotkanie ma opcję „Zawołaj profesora Lupina”, a rejestr w krypcie może naprawić Lupin.

## Symulacja roku

Bot gra cały rok zwykłymi czynnościami. Zakresy z czterech domów:

| Styl | Poziom | Zaklęcia (z 22 dostępnych w roku I) | Ćwiczenia | Questy | Mentorzy | Turniej |
|---|---|---|---|---|---|---|
| Spokojny | 11 | 9–10 | 40–43 | 29 | 2 | 4 rundy |
| Uczący się | 11 | 22 | 65 | 33 | 0 | 0–1 runda |
| Ambitny | 11 | 22 | 65 | 21–25 | 2 | 0 rund |

Każdy styl kończy oba rozdziały i misję „Druga pieczęć”, 30 lekcji i oba egzaminy. Nikt nie zdąży zrobić wszystkiego. Przed lutym na postać czeka 20 questów, a na pierwszy dzień najwyżej 5.

## Testy

- Vitest: 295/295. Między innymi wszystkie drogi we wszystkich 40 questach, każdy próg każdego czaru osobno, pierwszy dzień bez obejść, uszkodzone zapisy, zapisy 0.1.0–0.4.0.
- Playwright, Chromium: PASS, w tym quest i nauka zaklęcia z przerwą na ponowne uruchomienie offline.
- WebKit: uruchamia go GitHub Actions, wynik podaje Pull Request.
- Fizyczny iPhone: 0.5.0 jeszcze nie sprawdzono. Lista: `docs/TEST-IPHONE.md`.

## Uwagi do treści i balansu

- Tylko jeden wybór w 40 questach korzysta z zaklęcia i tylko jeden prowadzi do walki. Żaden nie sprawdza atrybutów. W następnym pakiecie warto to zmienić.
- Wiele wariantów scen dopisuje jedno zdanie zamiast zmieniać sytuację.
- W treści poprawiono trzy błędy językowe. Pola `notes` nie trafiają na ekran.
- Uczący się gracz poznaje wszystkie 22 czary. Jeżeli to za dużo, najprościej podnieść liczbę ćwiczeń w JSON.
