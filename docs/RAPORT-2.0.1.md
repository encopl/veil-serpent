# Raport 2.0.1: Mistrz Transmutacji i Uzdrowiciel

Wersja `2.0.1`, 1 stycznia 2027, gałąź `feature/2.0.1-balance`. Czeka w Pull Requeście na zgodę Enco. Mała poprawka wybrana przez Enco po 2.0.0.

## Co było nie tak

- Talenty Mistrza Transmutacji wzmacniały w walce tylko Wingardium Leviosę i dawały jedną barierę. Od piątego roku są lepsze czary, więc jego droga prawie nie pomagała.
- Talenty Uzdrowiciela wzmacniały Episkey, a w starszych latach leczy się innymi czarami.
- Część wyniku „0% za drugim razem” z raportu 2.0.0 brała się z samego pomiaru: symulowany gracz zawsze leczył się przy tym samym progu zdrowia i nigdy nie używał bariery. Pomiar poprawiono, więc liczb poniżej nie należy porównywać z tabelą w raporcie 2.0.0.

## Co się zmieniło

| Talent | Było | Jest |
|---|---|---|
| Ożywione przedmioty | Wingardium Leviosa działa w walce | dodatkowo 10 czarów, które tną, kruszą, ożywiają i poruszają przedmioty, zadaje o 4 obrażenia więcej |
| Kamienna bariera | zatrzymuje jeden atak | zatrzymany potężny impuls dodaje też koncentrację i odsłania rywala, jak każda pełna osłona |
| Oczyszczenie | tylko Episkey | każdy czar leczący |
| Dar życia | Skupienie leczy 5 PŻ | Skupienie leczy 8 PŻ, a czar leczący dodaje koncentrację |

Progi nauki, fabuła, Dumbledore i pozostałe cztery drogi są bez zmian. Walki ze Strażnikiem i Voldemortem toczą się po dawnemu, więc te talenty nie zmieniają finałów.

## Wynik z Dumbledore'em

Przeciętny gracz z połową punktów w głównej cesze, 112 walk na pole. Ta sama metoda przed zmianą i po niej:

| Droga | Pierwsze podejście, było | Jest | Drugie, było | Jest |
|---|---|---|---|---|
| Mistrz Transmutacji z barierą | 18% | 50% | 20% | 65% |
| Mistrz Transmutacji z Kluczem z niczego | 14% | 30% | 12% | 31% |
| Uzdrowiciel, Polowy uzdrowiciel | 12% | 29% | 57% | 77% |
| Uzdrowiciel, Droga pokoju | 33% | 54% | 72% | 90% |

„Klucz z niczego” pomaga w fabule, a nie w walce, dlatego ten wariant zostaje słabszy.

## Pozostałe turnieje

Wygrane rundy, pierwsze podejście, 112 walk na pole:

| Rok | Transmutacja, było | Jest | Uzdrowiciel, było | Jest | Pozostałe drogi |
|---|---|---|---|---|---|
| I | 74% | 84% | 99% | 100% | 67–86% |
| II | 97% | 98% | 100% | 100% | 88–100% |
| III | 86% | 97% | 69% | 77% | 56–80% |
| IV | 43% | 54% | 36% | 57% | 30–59% |
| V | 28% | 37% | 53% | 65% | 43–78% |
| VI, bez znanych słabości | 52% | 75% | 58% | 61% | 66–90% |
| VII | 62% | 81% | 68% | 89% | 68–82% |

W roku III Mistrz Transmutacji wygrywa teraz prawie zawsze, a w roku VII Uzdrowiciel jest najmocniejszy. Różnice są niewielkie, więc zostawiam to do oceny w grze.

## Testy

| Sprawdzenie | Wynik |
|---|---|
| Testy automatyczne | 1971 z 1971 (jeden sprawdzał dawne 5 PŻ i został poprawiony) |
| Poprawność questów, TypeScript, build | przeszło |
| Cztery scenariusze w Chromium (gra, pojedynek, rok VI, aktualizacja) | przeszło |

WebKit, fizyczny iPhone i siedmioletnie przebiegi stylów: **nie uruchomiono**. Zmiana dotyczy tylko walki.

## Dołączone do wydania

- Malowane portrety od Enco: wszystkie 19 osób, nowa Hermiona i Voldemort.
- Kontrakt questów zamrożony dla 2.0.1 (181 questów): od publikacji nie wolno zmieniać identyfikatorów, kolejności i treści wyborów.
