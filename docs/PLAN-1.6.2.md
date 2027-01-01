# Projekt 1.6.2: Wybory i konsekwencje

**Stan: zatwierdzony w całości przez Enco 27 grudnia 2026.** Punkt odniesienia: 1.6.1-beta.1. Dokument zdradza fabułę.

## 0. W skrócie

- Gra pamięta wybory, ale rzadko z nich korzysta. **Prawie żaden wybór nie kosztuje przyjaźni**, więc aktywny gracz kończy z 10–12 sojusznikami.
- Sojusznik będzie pamiętał konkretne czyny, a nie tylko punkty zaufania. Dostanie jeden z **pięciu stanów**: od zdecydowanego sojusznika do przeciwnika.
- Samo liczenie nie wystarczy. Próba na 32 rozgrywkach pokazała, że zatrzymuje ono drogę w cień, ale nie zmienia nic u gracza dobrego dla wszystkich. Dlatego potrzeba **sześciu długich wątków**, w których dwie bliskie osoby chcą czegoś przeciwnego.
- Złą decyzję da się naprawić, ale trzeba coś oddać i zaczekać.
- Dziewięć zakończeń zostaje. Proponuję zmianę warunku jednego: legendy.

Decyzje dla Ciebie są w punkcie 8.

## 1. Co pokazał audyt

| Sprawdzone | Wynik |
| --- | --- |
| Sceny, w których jakikolwiek wybór psuje czyjeś zaufanie lub szacunek | **20 z 707** |
| Wybory, po których jedna osoba ufa bardziej, a inna mniej | **1 z 1926** (rok I, „Zakazana strona”) |
| Zakończenia questów, do których nic później nie wraca, poza zdaniem w kronice | **286 z 477**, z tego 122 bez żadnej reakcji |
| W tym w latach II–VI | około 144 z 227 (sprostowanie niżej) |
| Sprawy sojuszników w roku VII, w których pomoc dostaje się za jedną życzliwą odpowiedź | **wszystkie 12** |
| Finały otwarte na ostatnim ekranie po wygranej | 4 lub 5 u każdego stylu gry, także przy samej fabule |

**Sprostowanie z 27 grudnia 2026, po zatwierdzeniu planu.** Pierwsza wersja audytu pominęła reakcje osób na ekranie ludzi (`src/reactions.ts`). Bez późniejszej sceny, warunku i zdania w epilogu jest 286 z 477 zakończeń, ale 164 z nich mają krótką reakcję osoby. Całkiem zapomnianych było 122: 57 w roku I i 65 w latach II–VII. Kierunek planu się nie zmienił.

Liczby „około” pochodzą z automatycznego przeszukania warunków i kodu, które może pominąć nietypowe odwołania.

Najostrzejszy przykład: postać grająca na dwie strony zgadza się na wymazanie pamięci Rhysa, przez pół roku rozmawia z Voldemortem, a w noc finału ma **dwunastu sojuszników z dwunastu**. Troje z nich, w tym sam Rhys, wraca dzięki jednej rozmowie w roku VII.

Drugi przykład: postać z cieniem 13 na 14 może skończyć jako „legenda”, czyli w jasnym zakończeniu, bo liczy się tylko potęga.

## 2. Pięć stanów sojusznika

| Stan | Co znaczy w noc finału |
| --- | --- |
| **Zdecydowany** | Przychodzi i pomaga w walce |
| **Warunkowy** | Przychodzi, jeżeli jego jeden warunek jest spełniony |
| **Neutralny** | Broni zamku, ale nie staje obok Ciebie |
| **Nieufny** | Mówi Ci dlaczego i odchodzi do innych |
| **Przeciwnik** | Próbuje Cię powstrzymać |

Stan wynika z czterech rzeczy, które gra już zapisuje:

1. **Relacja:** zaufanie, szacunek i strach. Zaufanie daje najwyżej jedną trzecią wyniku, więc nie da się go wyklikać.
2. **Wspólne doświadczenia:** ukończone razem sprawy z różnych lat.
3. **Czyny przeciwko tej osobie** lub temu, w co wierzy.
4. **Zgodność wartości:** czego ta osoba nie przyjmie od nikogo.

Nie powstaje drugi system relacji. Skala 0–12 zostaje i liczy tych, którzy rzeczywiście przyjdą. **Nie ma limitu sojuszników.**

W panelu dziedzictwa przy każdej osobie zobaczysz stan i najwyżej trzy zdania, na przykład: „Pamięta, że list przeczytało się przy nim, a nie za jego plecami”. Punktów nie pokażę.

### Czego kto nie przyjmie

| Kto | Granica | Warunek, gdy jest niepewny |
| --- | --- | --- |
| Neville | Krzywdzenie kogoś, kto nie może się bronić | Trzeba przyznać się przy ludziach |
| Draco | Trzymanie kogoś jego tajemnicą | Tajemnica wraca do właściciela |
| Harry | Rozmowy z Voldemortem za jego plecami | Musi usłyszeć to od Ciebie przed finałem |
| Hermiona | Kłamstwo, przez które ktoś został skrzywdzony | Dowody trafiają na stół |
| Weasleyowie | Zysk z czyjegoś strachu | Naprawiona szkoda |
| Luna | Odebranie komuś głosu | Głos odzyskuje ten, komu go zabrano |
| Lupin | Tajemnice, które narażają uczniów | Cała prawda o krypcie |
| Nauczyciele | Zakazana magia przeciw uczniom | Wpis w rejestrze i kara przyjęta bez targów |
| Głos i Osmund | Rozkaz zamiast pytania | Zgoda, a nie polecenie |
| Ciotka z wysepki | Papier, na którym trzyma się rodzinę | Papier zniszczony |
| Rhys | Decyzja o nim bez niego | Sam wybiera, czy przyjdzie |
| Strażnik | Klucz zatrzymany dla siebie | Klucz oddany |

## 3. Próba na 32 rozgrywkach

Policzyłem stany dla zapisanych końcówek z symulacji 1.6.1, bez zmiany treści. Dla siedmiu bliskich osób użyłem próbnych wag, dla pozostałych pięciu obecnych zasad.

| Styl (po 4 domy) | Sojusznicy dziś | Zdecydowani w próbie | Warunkowi w próbie |
| --- | --- | --- | --- |
| Pilny uczeń | 12 | 11–12 | 0 |
| Pojedynkowicz | 9–11 | 8–11 | 1–3 |
| Odkrywca | 11 | 9–10 | 1–2 |
| Dusza towarzystwa | 12 | 12 | 0 |
| Wszystko naraz | 10–11 | 8–10 | 1–3 |
| Podwójna gra | **12** | **3–4** | 3 |
| Ciemna droga | 4 | 1 | 0 |
| Sama fabuła | 6 | 4 | 0 |

**Wniosek:** pamięć o czynach od razu naprawia podwójną grę. Życzliwy gracz nadal ma prawie wszystkich, bo gra nigdy nie kazała mu wybierać między przyjaciółmi. To mogą zmienić tylko nowe sytuacje.

**Uwaga:** gracz idący samą fabułą spada z 6 na 4 i straciłby „Świt”. Decyzje z rozdziałów muszą więc ważyć u niego więcej. Celem jest co najmniej 5 i jeden jasny finał z sojusznikami.

## 4. Sześć wątków przez lata

Każdy wątek ma cztery kroki: decyzja, próba, reakcja i wynik w roku VII. Żadna opcja nie jest oczywiście najlepsza. Ustalone odpowiedzi o Głosie, Osmundzie, Hildzie, Letycji, Rhysie i Voldemorcie się nie zmieniają.

### 1. Obietnica dla Dracona (Draco i Harry)

- **Rok II:** Draco prosi, żeby o listach bez podpisu nie mówić nikomu. Można obiecać, odmówić albo powiedzieć, w jakim przypadku obietnica przestanie obowiązywać.
- **Rok IV:** Harry słyszy, że Draco dostawał listy bez podpisu, i pyta wprost, czy komuś w zamku coś grozi. Nie wiesz tego na pewno.
- **Rok V:** Draco przynosi kolejny list Tobie albo Lupinowi, zależnie od tego, czy słowo zostało dotrzymane.
- **Rok VII:** przy liście od Voldemorta Draco pyta Cię o radę albo tylko informuje. Harry pamięta, czy odpowiedź wtedy była uczciwa.

### 2. Tydzień dla Freda (Fred i Hermiona)

- **Rok III:** ktoś źle znosi żart ze sklepu bliźniaków. Fred prosi o tydzień, żeby naprawić to samemu. Hermiona ma już gotowe zgłoszenie i pyta, co wiesz.
- **Rok IV:** wychodzi, czy tydzień wystarczył. Zależy to od tego, czy pilnujesz sprawy, czy tylko czekasz.
- **Rok VI:** przy „Zwrocie towaru” Fred albo sam woła Hermionę, albo ukrywa reklamację.
- **Rok VII:** Weasleyowie i Hermiona pracują razem albo osobno. Osobno pomagają słabiej.

### 3. Bilet Neville’a (Neville i Harry)

- **Rok V:** Neville ma ofertę z Irlandii, a Harry potrzebuje go w czwartki. Obaj pytają Cię o zdanie.
- **Rok VI:** jeśli Neville wyjechał, trzeba do niego pisać albo pozwolić, żeby kontakt osłabł. Jeśli został, widać, czego żałuje.
- **Rok VII:** Neville, który sam wybrał, wraca pewniejszy. Neville zatrzymany prośbą przychodzi, ale nie zapomina.

### 4. Zeznanie w sprawie Rhysa (nauczyciele i Hermiona)

- **Rok VI, zima:** szkoła ukrywa Rhysa, a McGonagall razem z nią. Jeśli Rhys został wpisany jawnie, dalsze pytanie dotyczy tego, kto złamał przepis.
- **Rok VI, wiosna:** urzędnik pyta Cię, kto za tym stał. Prawda kosztuje McGonagall naganę. Kłamstwo obciąża Hermionę, która prowadziła spis. Trzecia droga to wziąć winę na siebie i stracić funkcję, punkty domu oraz miesiąc wyjść.
- **Rok VII:** grono nauczycielskie i Hermiona zaczynają od tamtego dnia. Rhys też, bo chodziło o niego.

### 5. Klucze Lupina (Lupin i Twoja niezależność)

- **Rok II:** tajemnica pukania zostaje między Wami albo nie.
- **Rok IV:** Lupin wie, że ktoś schodzi do krypty, i czeka, aż to powiesz.
- **Rok VI:** wyjeżdża i zostawia klucze Tobie albo komuś innemu.
- **Rok VII:** w noc pełni pozwala Ci iść ze sobą albo zamyka drzwi od środka. Przyznanie się w roku IV wystarcza. W roku VII kosztuje więcej.

### 6. Rzecz w kieszeni (droga w cień i powrót)

- **Rok IV:** imię Hildy zatrzymane na karteczce daje dostęp do cudzych sekretów.
- **Rok V:** zdanie o Malfoyach dołącza do karteczki. Draco pyta dwa razy.
- **Rok VI:** Rhys odrabia za Ciebie lekcje. Hermiona rozpoznaje pismo.
- **Rok VII:** każdą z tych rzeczy można oddać, ale każda daje coś w finale. Kto odda wszystko, traci drogę do tronu.

**Rozmiar:** około 24 nowych scen i 15 wyborów dopisanych na końcu istniejących list. Osiem krótkich nowych questów niesie kroki, dla których nie ma miejsca w istniejących. Do tego około 40 krótkich reakcji na dziś zapomniane zakończenia. Rok I dostaje tylko nowe reakcje w późniejszych latach, jego questy się nie zmieniają.

## 5. Naprawianie

1. **Powiedzieć prawdę** osobie, której to dotyczy.
2. **Oddać korzyść** albo naprawić szkodę. Koszt jest pokazany przed wyborem.
3. **Zaczekać:** co najmniej miesiąc szkolny i jeden późniejszy czyn, który to potwierdza.

- Naprawa podnosi stan najwyżej do „warunkowego”. Do „zdecydowanego” prowadzi dopiero kolejna wspólna sprawa.
- Tej samej krzywdy nie da się naprawić dwa razy ani zagadać rozmowami i prezentami.
- Nie każdy wybacza. Hermiona po wymazaniu Rhysa może stanąć w obronie zamku, ale nie obok Ciebie. Rhys ma prawo odmówić.
- W roku VII jedna życzliwa odpowiedź nie wystarczy już komuś, kto został skrzywdzony. Nadal wystarczy komuś, kto był po prostu daleko.

## 6. Finał

| Zakończenie | Warunek dziś | Propozycja |
| --- | --- | --- |
| Legenda | potęga 80 | potęga 80 **i cień najwyżej 3** |
| Świt | 6 sojuszników | bez zmian, ale liczą się ci, którzy przyjdą |
| Łaska | 4 sojuszników, cień najwyżej 3, list | bez zmian |
| Maska | prawda powiedziana Dumbledore’owi albo 7 sojuszników | bez zmian |
| Nowy Czarny Pan | cień 4 | bez zmian |
| Cena, poranek, służba, długa noc | dostępne po właściwej decyzji | bez zmian |

Legenda jest jedyną zmianą, którą potwierdzają obecne dane. Wszystkie osiem przebiegów pilnego ucznia i pojedynkowicza, które do niej doszły, ma cień 1 lub 2, więc nic nie tracą. Straciłyby ją tylko podwójna gra i ciemna droga, gdzie cień wynosi od 6 do 13. Dla nich jest maska i tron.

Pozostałe progi zmienię tylko wtedy, gdy wymuszą to symulacje po wdrożeniu, i najpierw Cię zapytam.

**Cele do sprawdzenia:**

- aktywny, życzliwy gracz: 7–10 sojuszników zamiast 10–12, zależnie od decyzji,
- podwójna gra: 3–6, ciemna droga: 0–3, sama fabuła: co najmniej 5,
- dwie życzliwe postacie z różnymi decyzjami mają różnych sojuszników,
- wszystkie dziewięć zakończeń da się osiągnąć w pełnej rozgrywce, a nie tylko w teście jednostkowym.

## 7. Zapisy i kolejność prac

- Format zapisu się nie zmienia. Stany liczą się z historii questów, którą gra już przechowuje.
- **Ukończona gra** zachowuje finał, listę sojuszników i kronikę bez zmian.
- **Gra w toku:** dawne czyny zaczynają się liczyć. Sojusznik zdobyty już w roku VII zostaje sojusznikiem. Nowe kroki wątków pojawiają się tylko w latach, które są jeszcze przed Tobą.
- Ukończone questy nie dają nagród drugi raz.

| Krok | Zakres | Sprawdzenie |
| --- | --- | --- |
| 1 | Pamięć czynów i pięć stanów, jeszcze bez wpływu na finał | stare zapisy, 32 rozgrywki bez zmian |
| 2 | Panel „kto przyjdzie i dlaczego” | ekran 430×932, większy tekst |
| 3–5 | Wątki, po dwa w każdym kroku | każda ścieżka, zapis w połowie questa |
| 6 | Naprawianie i reakcje na zapomniane zakończenia | brak farmienia, brak podwójnych nagród |
| 7 | Finał, walka, epilogi i kronika czytają nowe stany | dziewięć zakończeń |
| 8 | Osiem stylów × cztery domy, przed i po, raport | porównanie z tabelą z punktu 3 |

Wszystko lokalnie i w osobnych commitach. Do 1 stycznia 2027 nic nie trafia na GitHub.

**Ryzyka:** osiem nowych questów zabiera czas, którego w latach II i III jest mniej niż później. Zmierzę to w kroku 8. Wagi z punktu 3 są próbne i na pewno się zmienią. WebKit i iPhone nadal czekają na sprawdzenie.

## 8. Decyzje dla Enco

Proponuję przyjąć wszystkie sześć.

1. **Pięć stanów sojusznika** wynikających z czynów, bez limitu sojuszników.
2. **Sześć wątków** z punktu 4, w tym osiem krótkich nowych questów.
3. **Zasady naprawiania** z punktu 5, z tym że nie każdy wybacza.
4. **Rok VII bez darmowych sojuszników:** skrzywdzona osoba nie wraca po jednej odpowiedzi.
5. **Legenda tylko z cieniem najwyżej 3.**
6. **Ukończone gry bez zmian**, a w grach w toku dawne czyny zaczynają się liczyć.
