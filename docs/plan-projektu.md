# Plan pełnej wersji (propozycja dla grupy)

## Co pokazuje demo

Jedna mapa 3D, 3 typy wrogów, 3 wieże z ulepszeniami, 5 fal z nakładaniem, menu i ranking przez REST API.

## Kierunki rozwoju

| Priorytet | Funkcja |
|---|---|
| musi | publiczne wdrożenie, testy w trzech przeglądarkach, ciągła integracja (GitHub Actions) |
| musi | wyważenie trudności na podstawie testów z graczami |
| powinno | 2–3 mapy i wybór poziomu |
| powinno | nowe typy wrogów, boss, dźwięk i efekty zniszczenia |
| może | konta użytkowników, weryfikacja wyników na serwerze |
| może | przyspieszanie gry, obsługa dotyku i klawiatury |

## Szacowana pracochłonność

Wstępne założenie do dyskusji w grupie, w roboczogodzinach. Po pierwszym sprincie warto je porównać z rzeczywistym czasem.

| Zadanie | Godziny |
|---|---|
| Analiza i specyfikacja wymagań | 12 |
| Wspólny przegląd i przebudowa architektury demo | 10 |
| Mapy i wybór poziomu | 20 |
| Wrogowie, boss, wyważenie | 24 |
| Grafika, efekty, dźwięk | 28 |
| Interfejs i dostępność | 20 |
| Serwer: konta, weryfikacja wyników | 28 |
| Testy i ciągła integracja | 18 |
| Wdrożenie | 8 |
| Dokumentacja obu przedmiotów i prezentacja | 24 |
| **Razem** | **192** (ok. 48 na osobę) |

## Podział pracy na 4 osoby

| Osoba | Obszar w kodzie | Zadania | Dokumentacja |
|---|---|---|---|
| A – logika gry | `src/game/` | zasady, fale, wyważenie, testy logiki | wymagania, algorytmy |
| B – grafika | `src/render/` | mapy, modele, efekty, wydajność | projekt i optymalizacja |
| C – interfejs | `src/ui/`, CSS | menu, dostępność, testy z graczami | interakcja, instrukcja gracza |
| D – serwer i jakość | `server/`, `tests/` | API, baza, CI, wdrożenie | aplikacja webowa, testowanie |

Zasada: każdy pull request przegląda inna osoba, żeby wiedza nie zostawała u jednej.

## Harmonogram (sprinty po 2 tygodnie)

1. Wymagania, repozytorium, przegląd demo, CI.
2. Mapy i nowe mechaniki.
3. Serwer, grafika, dźwięk.
4. Testy z graczami, wyważenie, wdrożenie.
5. Dokumentacja końcowa i prezentacja.

Daty wpiszemy po poznaniu terminu oddania.

## Ryzyka

| Ryzyko | Jak ograniczamy |
|---|---|
| Nieznane oczekiwania prowadzących | potwierdzić zakres na początku |
| Nierówna znajomość JavaScriptu i 3D | demo jako materiał do nauki, praca w parach |
| Za duży zakres | priorytety „musi / powinno / może” |
| Konflikty w Git | małe gałęzie, częste scalanie |

## Scenariusz pokazu demo (ok. 5 minut)

1. Menu i krótko o pomyśle.
2. Postawienie dwóch wież, pierwsza fala.
3. Ulepszenie i sprzedaż wieży.
4. Dołożenie fali w trakcie poprzedniej i premia.
5. Koniec gry, zapis wyniku, ranking.
6. Kod: `npm test`, podział na zasady, grafikę, interfejs i serwer.
7. Ten plan i pytania do grupy.
