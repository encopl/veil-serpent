# Plan 2.0.0: Wydanie ostateczne

Stan: **projekt do zatwierdzenia**, 28 grudnia 2026. Kod 2.0.0 nie powstał. Audyt dotyczy wersji `1.9.1-beta.1`.

## 0. W skrócie

- Treści jest dość. Wersja 2.0.0 **nie dodaje questów, lat ani mechanik**. Poprawia wygląd, wygodę, bezpieczeństwo zapisów i dźwięk.
- Największy brak to **portrety**: 7 z 26 jest malowanych, a 19 to sylwetki narysowane kodem.
- Największa niewygoda to **przewijanie**: księga zaklęć i lista ukończonych questów mają po około 20 ekranów.
- Gra jest szybka i lekka. Tu wystarczy pilnować, żeby się nie pogorszyło.
- Osiem decyzji do podjęcia jest w rozdziale 9.

## 1. Co pokazał audyt

### Grafika

| Co | Stan |
|---|---|
| Portrety gracza (4), Draco, Hermiona, Dumbledore | malowane, dobre |
| Harry, Ron, Neville, Luna, Snape i 14 innych osób | sylwetki z profilu, bez rysów twarzy, wyraźnie słabsze |
| Zamek, Wielka Sala, biblioteka, krypta, Dziedziniec, pokój wspólny | malowane, dobre, ale jeden pokój wspólny służy wszystkim domom |
| Sala Zaklęć, loch, szklarnie | wyrenderowane, przyzwoite |
| Hogsmeade, Pokątna, jezioro, Las, latarnia, dom | proste modele 3D, widać różnicę stylu |
| Rywale spoza szkoły, stwory, Voldemort | znak zamiast obrazu |
| Wygląd gracza | ten sam portret od pierwszej do ostatniej klasy, wygląda na kilkanaście lat |

### Wygoda na ekranie 430 × 932

| Ekran | Problem |
|---|---|
| Księga zaklęć | 18 ekranów przewijania w roku V, 23 przy „Wszystkie” |
| Dziennik, ukończone questy | 21 ekranów i 106 przycisków |
| Dziennik | questy są dopiero pod reputacją, a pod nimi relacje i zapiski |
| Mentorzy | 6 ekranów |
| Menu główne z wieloma postaciami | 5 ekranów |
| Najmniejszy tekst | 10 pikseli; 9–22% tekstu na głównych ekranach ma poniżej 12 |
| Przycisk powrotu | 32 × 30 pikseli, zalecane minimum to 44 |
| Plus przy cechach | 40 × 35 pikseli |

Nic nie wychodzi poza szerokość ekranu, także przy powiększonym tekście. Ograniczenie animacji z ustawień telefonu już działa.

### Aplikacja i zapisy

| Co | Wynik |
|---|---|
| Rozmiar całości | 5 MB, z tego 1,3 MB kodu i tekstów po kompresji |
| Start przy procesorze spowolnionym czterokrotnie i 42 zapisach | około 1 sekundy |
| Przełączenie zakładki, zapis po wyborze | poniżej 0,12 sekundy |
| Zapis ukończonej postaci | około 38 KB |
| Kopia zapasowa | tylko po jednej postaci, ręcznie |
| Trwałość zapisów | gra **nie prosi telefonu o trwałe przechowywanie**, więc przy braku miejsca system może usunąć zapisy |
| Aktualizacja w trakcie gry | nowa wersja od razu kasuje stare pliki, bez informacji. Bez sieci otwarta gra może stracić obrazki do ponownego uruchomienia |

Pomiary pochodzą z Chromium na komputerze. Zużycia baterii i pamięci na iPhonie nie da się tu zmierzyć.

### Balans

- Dumbledore w finale turnieju roku VI: 0–6% wygranych przeciętnego gracza za pierwszym razem.
- Towarzyski uczeń poznaje 28–29 zaklęć, plan zakładał najwyżej 26.
- Aktywne postacie w symulacjach kończą szkołę z 18–43 niezużytymi napojami.

### Dźwięk

Nie ma żadnego.

## 2. Portrety

Nie potrafię tu namalować portretów na poziomie Draco i Hermiony. Są dwie uczciwe drogi:

1. **Ty generujesz, ja przygotowuję i wstawiam.** Dostajesz gotowe opisy do wklejenia w ChatGPT, po jednym na postać, wszystkie w tym samym stylu. Ja kadruję, wyrównuję kolory, sprawdzam rozmiar i podmieniam. To najlepszy efekt.
2. **Zostają sylwetki, ale lepsze.** Przerysowuję je z rysami twarzy, w jednym stylu. Będzie spójniej, lecz nadal słabiej niż siedem malowanych.

Praca nie czeka na obrazy: każdy portret można podmienić osobno, a brakujący pozostaje sylwetką. Opisy będą dotyczyć postaci z książek, bez podobieństwa do aktorów filmowych.

**Kolejność:** Harry, Ron, Neville, Luna, Snape, McGonagall, Lupin, Hagrid, Ginny, a potem reszta.

## 3. Dorastanie i dom

- **Trzy wieki bohatera:** lata I–II, III–V i VI–VII. Dla czterech portretów to osiem nowych obrazów, tą samą drogą co w rozdziale 2.
- **Szata mówi, kim jesteś:** kolory domu, odznaka prefekta, znak głównej drogi i odznaka drużyny jako delikatna rama portretu. To robię sam.
- **Cztery pokoje wspólne** zamiast jednego, w stylu gry.
- **Hogsmeade, jezioro, Las i Pokątna** poprawione tak, żeby pasowały do malowanych miejsc.
- **Rywale i stwory:** osiem najważniejszych, w tym Voldemort i odbicie, dostaje obraz zamiast znaku.

## 4. Wygoda

- **Księga zaklęć:** zwarta lista z wyszukiwaniem i filtrem według rodzaju. Szczegóły otwierają się po dotknięciu. Cel: najwyżej 6 ekranów.
- **Dziennik:** trzy zakładki, „Questy”, „Ludzie” i „Zapiski”. Ukończone questy grupują się według lat i są zwinięte. Cel: najwyżej 5 ekranów.
- **Menu główne:** ostatnio grana postać na górze z przyciskiem „Graj dalej”, a reszta zwinięta, jeśli jest ich więcej niż cztery.
- **Czytelność:** najmniejszy tekst 12 pikseli i wybór wielkości tekstu w grze: zwykły, większy, największy.
- **Dotyk:** każdy przycisk co najmniej 44 × 44 piksele.
- **Ustawienia:** jeden nowy ekran na wielkość tekstu, dźwięk, animacje, dopiski o innych postaciach i kopie zapasowe.

Żadna funkcja nie znika.

## 5. Zapisy i aktualizacje

- Gra prosi telefon o trwałe przechowywanie i mówi, czy je dostała.
- **Jedna kopia wszystkich postaci** w jednym pliku, z importem, który niczego nie nadpisuje. Co kilka tygodni szkolnych spokojne przypomnienie, do wyłączenia.
- **Nowa wersja czeka**, aż zamkniesz grę albo dotkniesz „Odśwież teraz”. Stare pliki znikają dopiero wtedy.
- Sprawdzian: zamknięcie gry w walce, w meczu, w zagadce i na egzaminie, a także godzinna sesja bez rosnącej pamięci.

## 6. Dźwięk

- Krótkie, własne odgłosy tworzone przez samą grę, bez plików: rodzaje zaklęć, trafienie, kociołek, strona kroniki, dzwon na nowy rok.
- Ciche tło dla trzech miejsc: deszcz w zamku, ogień w pokoju wspólnym, las nocą.
- **Domyślnie wyłączony.** Bez muzyki.

## 7. Balans i ostatnie szlify

- Dumbledore w roku VI: słabości widać przed walką jak w roku VII, a zdrowie spada tak, by przeciętny gracz wygrywał 25–50% pierwszych podejść.
- Zaklęcia towarzyskiego ucznia i zapasy napojów zostawiam. To skutek dobrej gry, a nie błąd.
- Przegląd tekstów: powtórzenia, literówki i ton w 181 questach. Zmieniam zdania, nigdy identyfikatory, wybory ani skutki.

## 8. Kroki i cele

1. Zapisy, kopie i aktualizacje.
2. Księga zaklęć, dziennik, menu, ustawienia i czytelność. **Podgląd dla Ciebie, praca idzie dalej.**
3. Pokoje wspólne, miejsca, ramy portretów i rywale. Opisy portretów dostajesz na początku tego kroku.
4. Dźwięk.
5. Balans roku VI i przegląd tekstów.
6. Pełne testy, 32 siedmioletnie przebiegi, raport i przerwa na Twoją decyzję.
7. Po 1 stycznia: testy WebKit w GitHub, zamrożenie questów i publikacja według Twojej decyzji.

**Cele do sprawdzenia:**

- żaden ekran nie ma więcej niż 8 ekranów przewijania poza czytaniem kroniki,
- zero tekstu poniżej 12 pikseli i zero przycisków poniżej 44 × 44,
- całość poniżej 9 MB, a start nie wolniejszy niż dziś o więcej niż jedną piątą,
- aktualizacja w trakcie gry bez sieci nie psuje niczego,
- wczytują się zapisy ze wszystkich wersji od 0.2.0,
- te same boty kończą z tymi samymi finałami i zaklęciami co w 1.9.1.

## 9. Decyzje dla Enco

1. **Zakres:** żadnej nowej treści, tylko wygląd, wygoda, zapisy, dźwięk i szlif. *Polecam.*
2. **Portrety:** Ty generujesz z moich opisów, a ja wstawiam. *Polecam.* Bez obrazów od Ciebie poprawiam sylwetki.
3. **Trzy wieki bohatera**, tą samą drogą. *Polecam.* Bez nich zostaje sama rama z domem i odznakami.
4. **Nowy układ księgi zaklęć, dziennika i menu.** *Polecam.*
5. **Kopia wszystkich postaci z przypomnieniem** i aktualizacja, która czeka na zgodę. *Polecam.*
6. **Dźwięk domyślnie wyłączony, bez muzyki.** *Polecam.*
7. **Łatwiejszy Dumbledore w roku VI.** *Polecam.*
8. **Publikacja po 1 stycznia:** po jednym PR na wersję od 0.8.0, scalane jednego dnia po Twojej zgodzie, żeby strona zaktualizowała się raz. *Polecam.*

## 10. Czego to nie zmieni

- Fabuła, wybory, progi nauki i dziewięć finałów zostają takie same.
- Bez fizycznego iPhone'a nie potwierdzę baterii, instalacji ani działania po zminimalizowaniu. To będzie w scenariuszu dla Ciebie.
- Tekstów nadal nie przeczyta nikt poza mną, dopóki Ty ich nie przeczytasz.
