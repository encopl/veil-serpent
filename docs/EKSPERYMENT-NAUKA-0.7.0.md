# Eksperyment: pierwsza sesja czaru na lekcji

**Rekomendacja: odrzucić wariant B. Dla gracza jest wyłączony.** Włączenie wymaga osobnej, jednoznacznej zgody Enco.

## Co porównano

- **0.6.0**: wersja opublikowana.
- **A**: nowa treść 0.7.0, nauka magii bez żadnej zmiany.
- **B**: wzorowo wykonane ćwiczenie praktyczne na lekcji liczy się jako pierwsza sesja jednego czaru.

Warunki B: rok, miesiąc, liczba lekcji i wiedza spełnione po tej lekcji, podejście praktyczne wykonane wzorowo, czar nieznany, zero sesji, brak ćwiczeń tego dnia. Nie daje doświadczenia, praktyki ani opanowania ponad zwykłe nagrody lekcji. Dalsze sesje, dni i zaliczenie zostają.

Powiązania są jawne w danych lekcji i tylko tam, gdzie klasa naprawdę rzuca ten czar:

| Lekcja | Czar | Kiedy może zadziałać |
| --- | --- | --- |
| Ruch i intencja (pióro) | Wingardium Leviosa | od początku roku |
| Zamki i granice (szkatułki) | Alohomora | od października |
| Diabelskie Sidła (płomień) | Incendio | tylko przy lekcji odrobionej od grudnia |
| Dyptam i opatrunki | Episkey | tylko przy lekcji odrobionej od grudnia |
| Zaklęcia na dwa głosy (dzwon) | Silencio | drugi semestr |

„Postawa obronna” nie daje sesji Protego, bo Protego i Drętwota pod okiem nauczyciela mają pozostać pokazem. „Rozpraszanie czarów” też nie: to druga lekcja, a Finite wymaga trzech.

## Wynik

Liczba znanych czarów, kolejno Slytherin, Ravenclaw, Gryffindor, Hufflepuff:

| Styl | 0.6.0 | A | B |
| --- | --- | --- | --- |
| Fabuła | 6 / 4 / 6 / 6 | 6 / 5 / 6 / 6 | 6 / 6 / 6 / 6 |
| Uczeń | 22 / 22 / 22 / 22 | 22 / 22 / 22 / 22 | 22 / 22 / 22 / 22 |
| Eksplorator | 19 / 18 / 18 / 18 | 18 / 16 / 18 / 18 | 19 / 18 / 18 / 18 |
| Fabuła bez rozwoju cech | 4 / 4 / 4 / 4 | 4 / 4 / 4 / 4 | 4 / 4 / 4 / 4 |

Pełne tabele (pory, opanowanie, poziom, egzaminy, Puchar, questy, historia główna, otwarte opcje): [baseline/0.7.0/ab.md](baseline/0.7.0/ab.md).

## Dlaczego odrzucić B

1. Cel 7–9 czarów dla ścieżki fabularnej nie został osiągnięty ani w A (5–6), ani w B (6). B dodaje jeden czar w jednym domu.
2. Ograniczeniem jest czas, nie pierwsza sesja. Fabularny bot oddaje questom 128 z 280 pór, a nauce czarów 19. Zaoszczędzone dwie albo trzy sesje tego nie zmieniają.
3. Bez questów ten sam bot poznaje 14–16 czarów, więc nauka nie jest zablokowana. To wybór gracza, na co przeznacza rok.
4. B dokłada regułę do wyjaśnienia, a działa w praktyce na dwóch lub trzech lekcjach.

Bota nie zmieniano, żeby poprawić wynik. Dodano mu tylko licznik walk i tryb bez wydawania punktów rozwoju.

## Co mówi A

- Wszystkie style kończą rozdział II siódmego dnia i zdają oba egzaminy, także z samym Lumos i bez rozwoju cech.
- Eksplorator w A zna 16–18 czarów zamiast 18–19.
- Uczeń ma otwarte 83% opcji rozwojowych, fabuła 42%, postać bez rozwoju 35%. Różnice między stylami zostały.

## Ograniczenie

To symulacja jednego sposobu gry na styl, a nie pomiar prawdziwych graczy. Fabularny bot przeznacza na zaklęcia co drugą wolną chwilę, i to dopiero po questach. Gracz, który uczy się częściej, pozna ich więcej.
