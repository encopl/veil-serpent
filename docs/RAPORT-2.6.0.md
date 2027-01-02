# Raport 2.6.0: nocny spacer

Wersja `2.6.0-beta.1`, 2 stycznia 2027. Powstała lokalnie na prośbę Enco, a na GitHub trafiła w jednej aktualizacji z wersjami 2.5.0–2.8.0.

![Filch na korytarzu, Snape w bibliotece i kryjówka za zbroją](img/2.6.0/noc.webp)

## Jak to działa

1. Wieczorem w pokoju wspólnym podejdź do kominka i otwórz „Nocny spacer”. Działa od drugiego roku, raz w miesiącu.
2. Podpowiedź mówi, gdzie coś czeka. Trzeba tam dojść i wrócić.
3. Patrole chodzą z latarniami. W ich świetle rośnie pasek czujności. Pełny pasek kończy noc.
4. W kryjówkach z niebieskim kręgiem nikt Cię nie widzi.
5. Lumos pokazuje więcej, ale widać je z daleka.
6. Pani Norris nie karze, tylko wzywa Filcha.

| Noc | Kto pilnuje |
|---|---|
| 1–4 | Filch i Pani Norris |
| 5 i 9 | także Snape w bibliotece |
| 6 i 8 | także Hagrid na Dziedzińcu |
| 7 | także McGonagall w Wielkiej Sali |
| 10 | Filch i Pani Norris, cel na końcu korytarza |

## Zasady do oceny

- **Nagroda:** znalezisko, 10 doświadczenia i 5 opanowania Lumos. Dziesięć znalezisk na całą grę.
- **Kara:** ta sama co w regulaminie. Pierwsza wpadka w roku to −5 punktów domu, kolejne prowadzą do szlabanu. Hagrid zaczyna od upomnienia.
- **Koszt:** jedna pora dnia, także po powrocie bez znaleziska.
- [Wszystkie nowe teksty](TEKSTY-2.6.0.md).

## Jak sprawdzono trudność

Test przechodzi plan w czasie i szuka drogi, na której nikt nie widzi postaci. Wszystkie dziesięć nocy da się przejść bez wpadki, nawet krokiem wolniejszym o 15%. Najkrótsza bezpieczna droga tam i z powrotem trwa od 21 do 40 sekund. To nie mówi, jak trudne jest to dla człowieka.

## Czego nie sprawdzono

- Gry na fizycznym iPhonie i trudności dla człowieka. Punkty 193–196 w [TEST-IPHONE.md](TEST-IPHONE.md).
- WebKit ruszy dopiero w CI, po wysłaniu na GitHub.
