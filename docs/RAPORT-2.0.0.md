# Raport 2.0.0: wydanie ostateczne

Wersja `2.0.0-beta.1`, 28 grudnia 2026, gałąź `feature/2.0.0-e-final` (na niej razem kroki 1–6). Istnieje **tylko lokalnie**. Zrobiony jest cały [plan 2.0.0](PLAN-2.0.0.md) poza portretami, które powstają u Enco, i publikacją.

## Co się zmieniło

- **Zapisy:** jeden plik z kopią wszystkich postaci. Wczytanie niczego nie nadpisuje. Co trzy miesiące szkolne spokojne przypomnienie, do wyłączenia.
- **Aktualizacja:** nowa wersja czeka na zgodę, a otwarta gra działa dalej, także bez sieci.
- **Wygoda:** księga zaklęć ma 5 ekranów zamiast 18, dziennik trzy zakładki zamiast 21 ekranów, a menu przycisk „Graj dalej”. Tekst ma trzy wielkości i najmniej 12 pikseli.
- **Miejsca:** każdy dom ma własny pokój wspólny. Hogsmeade, jezioro, Las i Pokątna powstały od nowa, a sześć innych miejsc dostało ten sam malarski wygląd.
- **Postacie:** rama portretu w kolorach domu z odznakami prefekta, drogi i drużyny. Ośmioro rywali ma obraz zamiast znaku, a odbicie ma twarz gracza.
- **Portrety od Enco:** wstawione są Harry, Ron, Neville, Luna, Snape, McGonagall, Lupin, Hagrid, Ginny, Fred, Percy, Cho, Cedrik, Flitwick, Sprout, Binns i pani Pomfrey. Brakuje Prawie Bezgłowego Nicka, Zgredka i ośmiu młodszych wersji bohatera. Gra przyjmuje je pojedynczo, a do tego czasu zostają obecne obrazy.
- **Dźwięk:** 14 krótkich efektów i tło trzech miejsc, bez plików i bez muzyki. Domyślnie wyłączony.
- **Dumbledore w roku VI:** jego słabości widać przed finałem, a zdrowie spadło z 98 na 78.
- **Teksty:** automat przejrzał całą treść gry pod kątem literówek, powtórzeń, cudzysłowów i form „-łeś/-łaś”. Poprawiono kilkanaście miejsc. **Nie był to pełny odczyt wszystkich 181 questów zdanie po zdaniu.**

## Cele z planu

| Cel | Wynik |
|---|---|
| Żaden ekran poza kroniką nie ma więcej niż 8 ekranów przewijania | osiągnięty u czterech mierzonych postaci (lata I, V i VII): najwięcej 6,9 |
| Tekst co najmniej 12 pikseli, przyciski co najmniej 44×44 | osiągnięty na 84 mierzonych ekranach |
| Całość poniżej 9 MB | 5,3 MB |
| Start nie wolniejszy niż o jedną piątą | 0,7 s, wcześniej 1,0 s (komputer spowolniony czterokrotnie, 42 zapisy) |
| Aktualizacja w trakcie gry bez sieci niczego nie psuje | osiągnięty w Chromium |
| Zapisy od 0.2.0 się wczytują | osiągnięty |
| Te same finały i zaklęcia co w 1.9.1 | te same finały w 32 z 32 przebiegów; jedna postać poznaje 28 zaklęć zamiast 29 w 1.9.0 |
| Godzina gry bez rosnącej pamięci | sprawdzono **w skrócie**: 1590 czynności w 70 sekund, pamięć z 17,4 do 19,9 MB, liczba elementów strony stała |
| Dumbledore: 25–50% wygranych za pierwszym razem | średnio 41%, ale nierówno, patrz niżej |

Finały porównano z 1.9.0, a tam, gdzie wynik był inny, uruchomiono też 1.9.1 i wynik był ten sam.

## Balans finału roku VI

Przeciętny gracz z połową punktów w głównej cesze, 48 walk na drogę:

| Droga | Pierwsze podejście | Drugie |
|---|---|---|
| Pojedynkowicz | 77% | 92% |
| Obrońca | 77% | 83% |
| Uczony | 50% | 73% |
| Czarnoksiężnik | 27% | 48% |
| Mistrz Transmutacji | 10% | **0%** |
| Uzdrowiciel | 6% | 73% |

Średnia mieści się w celu, ale Mistrz Transmutacji nadal prawie nie ma szans, także za drugim razem. Turniej można pominąć, więc nie zmieniałem tego dalej bez Twojej decyzji. **Poprawione w [2.0.1](RAPORT-2.0.1.md).**

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | 1966 z 1966 |
| Poprawność questów, TypeScript, build | przeszło |
| Jedenaście scenariuszy w Chromium, także bez internetu | przeszło |
| 32 siedmioletnie przebiegi | bez błędów |
| Wszystkie dziewięć finałów | osiągalne ([tabele](baseline/2.0.0-beta.1/personas.md)) |
| WebKit i fizyczny iPhone | **nie sprawdzono** |

Dźwięku nikt jeszcze nie słyszał. Sprawdzono, że się włącza, gra bez sieci, nie przesterowuje i wyłącza się do końca. Czy brzmi dobrze, musi ocenić człowiek.

## Ograniczenia

- Tonks, Bill, Moody i kilkoro mniejszych rywali nadal mają znak zamiast obrazu.
- Dwa opisy wyborów mówią „Levitate” zamiast „Wingardium Leviosa”. Treść wydanych wyborów jest zamrożona, więc zostały.
- Na iPhonie zapisy może usunąć tylko sam system albo skasowanie gry, dlatego kopia w pliku nadal jest ważna.

## Następne kroki

1. Kolejne portrety od Enco, wstawiane na bieżąco.
2. Próba na iPhonie: punkty 155–167 w [TEST-IPHONE.md](TEST-IPHONE.md), po publikacji.
3. Po 1 stycznia: zamrożenie questów, po jednym Pull Requeście na wersję od 0.8.0, WebKit w GitHubie i publikacja dopiero po zgodzie Enco.
