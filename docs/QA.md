# Raport QA 0.2.0

- TypeScript i Vite: build produkcyjny poprawny.
- Vitest: 22/22 testów silnika.
- Playwright/Chromium i WebKit: 393×852, dotyk, tworzenie postaci Ravenclaw, przejście obu rozdziałów, wydarzenie domu, relacje, automatyczny zapis, restart offline pod aktywnym service workerem, eksport/import do osobnego slotu, brak błędów JS i poziomego przewijania.
- Testy silnika: 4 osobne wydarzenia domów, jednorazowość nagród, ograniczenia czarów, legalna/sekretna/przyjacielska ścieżka rozdziału II, rzeczywiste zwycięstwo z użyciem Crucio oraz późniejszy szlaban i jego odpracowanie, legalność zapisów i stabilne ID z 0.1.0.
- Na realnych urządzeniach i w trybie PWA dodanej do ekranu głównego nie testowano.
- Nie przeprowadzono pełnego audytu balansu kampanii ani testów każdej sekwencji w UI.
- Zasoby lokalne są w pre-cache, nie ma zewnętrznych aplikacji, fontów ani API wymaganych podczas rozgrywki.
