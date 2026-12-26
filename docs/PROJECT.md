# Dokument projektowy: Veil of the Serpent

## 1. Fundament kreatywny
Hogwart jest kanonicznym miejscem rozgrywki. Własny wątek dotyczy dawnych, wcześniej nieznanych pieczęci pod zamkiem i nowych postaci. Bohater nie jest wybrańcem z góry ustalonym przez proroctwo. Historia wynika z jego czynów, przyjaźni, błędów i kompetencji. Gryffindor, Slytherin, Ravenclaw i Hufflepuff zapewniają predyspozycje, nie moralne przeznaczenie.

## 2. Pętla
Wybór czynności → koszt czasu i zasobów → decyzja lub wyzwanie → skutki i wiedza → zapis → nowe możliwości i reakcje. Nieobecność nie powoduje postępu; brak mechanik codziennych nagród. Czas fabularny jest całkowicie niezależny od czasu rzeczywistego.

## 3. Zasady systemów
- Każde zaklęcie ma zastosowanie, koszt i kontrę; wiedza nie jest równoznaczna z mistrzostwem. W przyszłości osobne ścieżki w nauce i praktyce.
- Atrybuty wpływają na obrażenia, osłony, odporność, leczenie, pojemność energii, dostęp do odkryć i pokojowych rozwiązań.
- Moralność to osobne zmienne, nie suma dobro–zło; relacje oddzielają zaufanie, respekt i strach. Ciemna magia ma koszt społeczny.
- Walkę projektujemy wokół telegraphów, kontrakcji, kosztów i alternatywnych rozwiązań.
- Nagrody za jednorazowe kamienie milowe; budżety zasobów mają zapobiegać grindom.
- Sprzęt wspiera styl, nie zastępuje umiejętności.
- Tagowanie narracji: warunki, efekty, flagi, historia i treść. Sceny rozdziałów I–II wydzielone są do modułu danych; dalsza rozbudowa wymaga walidatora grafu i testów osiągalności.

## 4. Plan rozwoju
| Faza | Zakres | Kryterium odbioru |
|---|---|---|
| 0.1 | Samodzielny rozdział I, silnik, zapisy i PWA | ukończenie rozdziału, alternatywne rozwiązania, restart i offline |
| 0.2 | Rozdział II, reputacja, unikalne zdarzenia domów, nauka zaklęć użytkowych | walidacja warunków, co najmniej 3 spójne drogi do finału |
| 0.3 | Kalendarz szkolny, plan lekcji, egzaminy, rozwój umiejętności | konsekwencje wyboru zajęć, żadnych timerów rzeczywistych |
| 0.4 | Specjalizacje, talenty, rozszerzenie walki i kontr | symulacje balansu i różnorodność rozwiązań |
| 0.5 | Ekonomia, alchemia, ekwipunek, zdobywanie składników | ograniczenie nadużyć, testy progresji zasobów |
| 0.6 | Rozdziały III–IV, mentorzy, tajemnice i reputacja frakcji | skutki wcześniejszych wydarzeń i alternatywne zakończenia |
| 0.7 | Portrait system, grafiki lokacji, dostępność, lokalizacja językowa | test dotyku, kontrastu, pamięci i Safari |
| 1.0 | Domknięta kampania roku I, migracje i pełne testy | wszystkie zapisy zgodne, fizyczne urządzenia i offline |

## 5. Dane i wersjonowanie
Zapis jest osobną strukturą danych z polem schema. Import nie nadpisuje istniejącej postaci (nowe ID). Dexie zapisuje transakcyjnie pojedynczy stan. Kolejne wersje wprowadzą jawne migratory 1→2 itd. Przy zmianach wykonanie kopii przed migracją i test odczytu starych zapisów. Zmiany w treściach nie mogą zmieniać stabilnych identyfikatorów.

## 6. Status projektu
0.2 — dwa grywalne rozdziały, nie kampania. Architektura silnika oddzielona od UI i zapisu; system narracji, ekwipunku i walki wymaga rozdzielenia na moduły w następnym etapie. Oprawa artystyczna wykorzystuje autorskie wygenerowane ilustracje i znaki, nie istniejące zasoby licencjonowanego uniwersum.

## 7. Decyzje 0.2
Nazwy kanoniczne są w lore.ts. Klucze danych 0.1 pozostają stabilne, co zapewnia wczytanie starych zapisów; nowe etapy 6–10 rozszerzają historię. Punkty domu są osobistym wkładem, nie pełnym rankingiem Pucharu Domów. Reputacja jest pochodną pamięci świata i relacji. Konsekwencja użycia Crucio rozlicza się raz przy rozpoczęciu drugiego rozdziału. Samo poznanie zaklęcia nie powoduje szlabanu. Wykryte użycie obniża punkty domu i zaufanie, a szlaban ogranicza legalny dostęp do dokumentów. Zaklęcia użytkowe mają rzeczywiste działania fabularne.
