# Audyt pojedynków, 1.5.0-beta.1

Turnieje rozegrane postaciami z lutego każdego roku, zapisanymi przez `scripts/personas.mjs`, za pomocą `scripts/duel-audit.mjs`. To pomiar botów, nie ludzi.

- **Ekspert** oblicza skutek każdego ruchu w bieżącej turze. Nie zna następnych zamiarów. To górna granica.
- **Przeciętny** osłania się przed impulsem, leczy się poniżej 40% i bije najmocniejszym według opisu czarem innym niż poprzedni.
- **Dwa czary** i **jeden czar** powtarzają najmocniejsze zaklęcia bez obrony.

## Rywale turniejowi: wygrane i długość walki (średnia ośmiu stylów)

| Rok | Rywal | ekspert | przeciętny | dwa czary | jeden czar |
| --- | --- | --- | --- | --- | --- |
| I | Perrin | 100% / 8 tur | 50% / 20 tur | 49% / 14 tur | 66% / 7 tur |
| I | Linnea | 100% / 6 tur | 50% / 20 tur | 50% / 15 tur | 100% / 5 tur |
| I | Cato | 93% / 11 tur | 14% / 14 tur | 27% / 7 tur | 40% / 5 tur |
| I | Draco (rok I) | 99% / 13 tur | 43% / 21 tur | 32% / 11 tur | 25% / 7 tur |
| II | Linnea | 100% / 5 tur | 88% / 10 tur | 66% / 7 tur | 88% / 5 tur |
| II | Ginny | 92% / 9 tur | 30% / 13 tur | 53% / 5 tur | 46% / 5 tur |
| II | Cedrik | 84% / 16 tur | 25% / 19 tur | 37% / 7 tur | 10% / 7 tur |
| II | Hermiona | 83% / 19 tur | 35% / 26 tur | 2% / 8 tur | 0% / 7 tur |
| III | Cho | 94% / 14 tur | 60% / 21 tur | 33% / 7 tur | 0% / 7 tur |
| III | Fred | 96% / 9 tur | 60% / 13 tur | 40% / 6 tur | 44% / 6 tur |
| III | Hermiona | 95% / 11 tur | 51% / 22 tur | 9% / 8 tur | 0% / 7 tur |
| III | Harry | 93% / 11 tur | 51% / 17 tur | 31% / 6 tur | 1% / 6 tur |
| IV | Ron | 88% / 9 tur | 38% / 16 tur | 49% / 6 tur | 2% / 5 tur |
| IV | Luna | 96% / 11 tur | 77% / 18 tur | 18% / 7 tur | 0% / 6 tur |
| IV | Neville | 88% / 12 tur | 71% / 14 tur | 55% / 6 tur | 0% / 6 tur |
| IV | Lupin | 88% / 15 tur | 54% / 20 tur | 4% / 6 tur | 0% / 5 tur |
| V | Percy | 94% / 9 tur | 48% / 19 tur | 7% / 6 tur | 0% / 6 tur |
| V | Draco (rok V) | 85% / 15 tur | 36% / 20 tur | 0% / 5 tur | 0% / 5 tur |
| V | McGonagall | 88% / 10 tur | 69% / 15 tur | 47% / 6 tur | 0% / 6 tur |
| V | Flitwick | 91% / 13 tur | 69% / 15 tur | 27% / 5 tur | 17% / 5 tur |
| VI | Hagrid | 88% / 11 tur | 9% / 19 tur | 2% / 6 tur | 22% / 6 tur |
| VI | Sprout | 91% / 9 tur | 74% / 13 tur | 54% / 6 tur | 15% / 6 tur |
| VI | Snape | 91% / 11 tur | 25% / 19 tur | 9% / 5 tur | 0% / 5 tur |
| VI | Dumbledore | 90% / 10 tur | 73% / 13 tur | 45% / 6 tur | 10% / 5 tur |
| VII | Tonks | 77% / 14 tur | 53% / 15 tur | 5% / 5 tur | 0% / 4 tur |
| VII | Bill | 88% / 9 tur | 41% / 16 tur | 7% / 6 tur | 0% / 5 tur |
| VII | Moody | 75% / 16 tur | 49% / 15 tur | 5% / 4 tur | 0% / 4 tur |
| VII | Odbicie | 75% / 14 tur | 27% / 21 tur | 1% / 5 tur | 0% / 4 tur |

## Według stylu rozgrywki: średnia wygranych czterech rund

| Styl | Sposób walki | I | II | III | IV | V | VI | VII |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| nauka | ekspert | 100% | 100% | 100% | 100% | 100% | 100% | 100% |
| nauka | przeciętny | 85% | 71% | 75% | 73% | 65% | 52% | 56% |
| nauka | dwa czary | 62% | 66% | 16% | 27% | 8% | 23% | 0% |
| nauka | jeden czar | 46% | 44% | 10% | 2% | 0% | 6% | 0% |
| pojedynki | ekspert | 100% | 100% | 100% | 100% | 100% | 100% | 100% |
| pojedynki | przeciętny | 90% | 60% | 62% | 65% | 75% | 56% | 38% |
| pojedynki | dwa czary | 100% | 75% | 38% | 48% | 34% | 39% | 0% |
| pojedynki | jeden czar | 92% | 54% | 15% | 0% | 4% | 10% | 0% |
| odkrywanie | ekspert | 94% | 100% | 100% | 100% | 100% | 100% | 100% |
| odkrywanie | przeciętny | 0% | 52% | 73% | 88% | 79% | 60% | 35% |
| odkrywanie | dwa czary | 0% | 36% | 22% | 27% | 9% | 22% | 0% |
| odkrywanie | jeden czar | 33% | 40% | 12% | 0% | 0% | 6% | 0% |
| towarzystwo | ekspert | 100% | 92% | 100% | 100% | 96% | 100% | 27% |
| towarzystwo | przeciętny | 0% | 31% | 4% | 4% | 0% | 4% | 0% |
| towarzystwo | dwa czary | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| towarzystwo | jeden czar | 29% | 6% | 0% | 0% | 0% | 0% | 0% |
| niejednoznaczny | ekspert | 100% | 100% | 100% | 100% | 100% | 100% | 100% |
| niejednoznaczny | przeciętny | 60% | 35% | 83% | 81% | 73% | 62% | 83% |
| niejednoznaczny | dwa czary | 53% | 53% | 66% | 58% | 45% | 58% | 9% |
| niejednoznaczny | jeden czar | 44% | 35% | 21% | 0% | 21% | 27% | 0% |
| czarna magia | ekspert | 100% | 100% | 100% | 100% | 100% | 100% | 100% |
| czarna magia | przeciętny | 77% | 75% | 83% | 83% | 85% | 60% | 94% |
| czarna magia | dwa czary | 100% | 80% | 72% | 70% | 56% | 56% | 25% |
| czarna magia | jeden czar | 98% | 62% | 23% | 2% | 8% | 38% | 0% |
| tylko fabuła | ekspert | 94% | 52% | 54% | 17% | 19% | 17% | 2% |
| tylko fabuła | przeciętny | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| tylko fabuła | dwa czary | 0% | 0% | 0% | 0% | 0% | 0% | 0% |
| tylko fabuła | jeden czar | 83% | 27% | 0% | 0% | 0% | 0% | 0% |
| cała zawartość | ekspert | 96% | 75% | 100% | 100% | 100% | 100% | 100% |
| cała zawartość | przeciętny | 0% | 31% | 65% | 85% | 67% | 67% | 33% |
| cała zawartość | dwa czary | 0% | 8% | 12% | 23% | 9% | 22% | 0% |
| cała zawartość | jeden czar | 35% | 19% | 8% | 0% | 0% | 6% | 0% |

## Ta sama postać, inne rozdanie punktów cech

Styl „nauka”, suma punktów bez zmian. „Kampania” to rozdanie bota (w siódmym roku 47 z 70 punktów w Kontroli). Każda liczba: ekspert / przeciętny.

### Dziś

| Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- |
| kampania | 100% / 81% | 100% / 75% | 100% / 72% | 100% / 59% |
| równo | 100% / 81% | 78% / 19% | 53% / 6% | 12% / 0% |
| moc | 100% / 94% | 88% / 34% | 66% / 28% | 12% / 0% |
| kontrola | 100% / 75% | 100% / 62% | 100% / 38% | 100% / 16% |
| intelekt | 94% / 47% | 62% / 12% | 47% / 22% | 19% / 0% |
| determinacja | 97% / 56% | 66% / 9% | 41% / 0% | 6% / 0% |

### Ciosy przeciwników +50%

| Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- |
| kampania | 94% / 59% | 100% / 34% | 100% / 25% | 100% / 6% |
| równo | 91% / 56% | 59% / 0% | 41% / 0% | 12% / 0% |
| moc | 100% / 62% | 66% / 19% | 47% / 9% | 0% / 0% |
| kontrola | 100% / 59% | 100% / 22% | 100% / 6% | 100% / 0% |
| intelekt | 72% / 16% | 59% / 0% | 50% / 6% | 12% / 0% |
| determinacja | 84% / 44% | 31% / 0% | 28% / 0% | 6% / 0% |

### Najwyższy spryt dla wszystkich

| Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- |
| kampania | 100% / 81% | 100% / 75% | 100% / 72% | 100% / 59% |
| równo | 97% / 81% | 78% / 19% | 44% / 6% | 6% / 0% |
| moc | 100% / 94% | 81% / 34% | 62% / 28% | 9% / 0% |
| kontrola | 100% / 75% | 100% / 62% | 100% / 38% | 100% / 16% |
| intelekt | 84% / 47% | 56% / 12% | 44% / 22% | 22% / 0% |
| determinacja | 97% / 56% | 62% / 9% | 41% / 0% | 3% / 0% |

### Słabszy przyrost cech powyżej 8 (40%)

| Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- |
| kampania | 97% / 81% | 100% / 34% | 100% / 12% | 100% / 0% |
| równo | 100% / 81% | 72% / 19% | 44% / 0% | 6% / 0% |
| moc | 100% / 75% | 59% / 22% | 31% / 3% | 0% / 0% |
| kontrola | 100% / 75% | 100% / 12% | 100% / 9% | 97% / 0% |
| intelekt | 94% / 47% | 47% / 0% | 31% / 6% | 0% / 0% |
| determinacja | 97% / 56% | 66% / 9% | 41% / 0% | 6% / 0% |

### Jak wyżej i zdrowie przeciwnika +10% na poziom zamiast 15%

| Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- |
| kampania | 100% / 84% | 100% / 53% | 100% / 41% | 100% / 16% |
| równo | 100% / 84% | 94% / 34% | 91% / 6% | 38% / 0% |
| moc | 100% / 94% | 81% / 34% | 72% / 25% | 12% / 0% |
| kontrola | 100% / 88% | 100% / 38% | 100% / 22% | 100% / 9% |
| intelekt | 94% / 56% | 75% / 22% | 50% / 12% | 9% / 0% |
| determinacja | 100% / 69% | 94% / 16% | 94% / 3% | 53% / 0% |

### Jak wyżej i zdrowie przeciwnika +7% na poziom

| Rozdanie | I | III | V | VII |
| --- | --- | --- | --- | --- |
| kampania | 100% / 94% | 100% / 75% | 100% / 69% | 100% / 56% |
| równo | 100% / 88% | 100% / 47% | 100% / 28% | 72% / 0% |
| moc | 100% / 94% | 100% / 47% | 100% / 38% | 41% / 0% |
| kontrola | 100% / 88% | 100% / 69% | 100% / 47% | 100% / 19% |
| intelekt | 94% / 62% | 91% / 28% | 72% / 22% | 28% / 0% |
| determinacja | 100% / 78% | 97% / 22% | 100% / 16% | 75% / 0% |

## Pozostali przeciwnicy pierwszego roku

Style: nauka, pojedynki, towarzystwo; postacie z lutego. Walki o wygranej 67% eksperta to zawsze wygrane dwóch stylów bojowych i przegrane stylu towarzyskiego.

| Przeciwnik | ekspert | przeciętny | jeden czar |
| --- | --- | --- | --- |
| Zaczarowana zbroja | 100% / 8 tur | 58% / 17 tur | 79% / 5 tur |
| Cień pieczęci | 100% / 7 tur | 67% / 16 tur | 46% / 6 tur |
| Bogin | 67% / 16 tur | 12% / 20 tur | 0% / 12 tur |
| Diabelskie Sidła | 67% / 15 tur | 58% / 17 tur | 0% / 12 tur |
| Wściekłe księgi | 67% / 30 tur | 62% / 13 tur | 67% / 12 tur |
| Akromantula | 67% / 33 tur | 17% / 14 tur | 0% / 8 tur |
| Echo pieczęci | 67% / 23 tur | 42% / 22 tur | 0% / 14 tur |
| Strażnik Drugiej Pieczęci | 58% / 21 tur | 0% / 21 tur | 0% / 11 tur |

## Voldemort (rok VII)

| Postać | ekspert | przeciętny |
| --- | --- | --- |
| nauka, kampania | 100% / 12 tur | 12% / 12 tur |
| nauka, równo | 50% / 23 tur | 0% / 24 tur |
| nauka, moc | 25% / 15 tur | 0% / 16 tur |
| nauka, intelekt | 50% / 17 tur | 0% / 10 tur |
| nauka, determinacja | 62% / 30 tur | 0% / 31 tur |
| tylko fabuła, kampania | 0% / 21 tur | 0% / 10 tur |
| towarzystwo, kampania | 100% / 28 tur | 0% / 25 tur |
| czarna magia, kampania | 100% / 10 tur | 0% / 4 tur |

Przegrana w finale nie kończy historii: ma własną scenę albo własne zakończenie.
