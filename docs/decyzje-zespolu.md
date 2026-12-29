# Decyzje zespołu

Lista wyborów do podjęcia przed pełną wersją gry. Przy każdym: co mamy w demie, jakie są opcje i nasza propozycja.
Nakład pracy (mały / średni / duży) to wstępne oszacowanie, nie pomiar. Wyniki wpisujemy w tabeli na końcu.

## 1. Jak gracz widzi poziom

| Opcja | Opis | Nakład | Za / przeciw |
|---|---|---|---|
| **A. Stała kamera 3D pod kątem** (demo) | cała plansza na jednym ekranie | gotowe | czytelne i efektowne / mapa musi być mała |
| B. Widok z góry | płaska plansza | mały | najłatwiej celować / gubimy wrażenie brył |
| C. Kamera obracana i przybliżana | gracz sam ogląda planszę | średni | duże mapy / trudniejsze sterowanie, menu wież musi nadążać |
| D. Widok izometryczny | rzut bez perspektywy | mały | klasyczny wygląd / mniej głębi niż A |

**Propozycja:** A, a C dopiero gdy pojawią się mapy większe niż ekran.

## 2. Układ drogi wrogów

| Opcja | Opis | Nakład |
|---|---|---|
| **A. Jedna stała ścieżka** (demo) | wieże stoją obok | gotowe |
| B. Kilka map ze stałymi ścieżkami | ta sama logika, nowe dane | mały |
| C. Kilka wejść lub rozwidlenia | gracz dzieli obronę | średni |
| D. Gracz buduje labirynt z wież | wrogowie sami szukają drogi (np. algorytm A*) | duży |
| E. Mapy losowane | za każdym razem inna | duży |

**Propozycja:** B, potem C. D to praktycznie inna gra, ale daje mocny temat „algorytmy” do dokumentacji.

## 3. Tryby gry

W demie jest tylko **Obrona rdzenia**. Kandydaci:

| Tryb | Na czym polega | Nakład |
|---|---|---|
| Kampania | kolejne poziomy, rosnąca trudność | średni (potrzebne mapy) |
| Nieskończony | fale bez końca, liczy się, jak daleko dojdziesz | mały |
| Wyzwania | ograniczenia, np. tylko dwa typy wież | mały |
| Piaskownica | nieograniczone złoto, do testowania | mały |

**Propozycja:** kampania i tryb nieskończony. Uwaga: ranking trzeba wtedy prowadzić osobno dla każdego trybu.

## 4. Wybór poziomu (dla kampanii)

| Opcja | Opis | Nakład |
|---|---|---|
| A. Lista kart | jak obecny wybór trybu | mały |
| B. Mapa sieci | węzły połączone liniami, odblokowywane po kolei; pasuje do cyfrowego świata | średni |
| C. Świat 3D do zwiedzania | kamera przelatuje między poziomami | duży |

**Propozycja:** B.

## 5. Postęp i odkrywanie

| Pytanie | Opcje | Teraz w demie |
|---|---|---|
| Kiedy wróg trafia do bestiariusza? | po spotkaniu / po pierwszym pokonaniu | po spotkaniu |
| Czy wieże są od początku? | wszystkie / odblokowywane w kampanii | wszystkie |
| Gdzie trzymamy postęp? | w przeglądarce / na serwerze z kontami | w przeglądarce |
| Czy są stałe ulepszenia między grami? | nie / tak | nie |

**Propozycja:** zostawić obecne odpowiedzi poza odblokowywaniem wież w kampanii. Konta to dużo pracy (bezpieczeństwo haseł).

## 6. Trudność

Opcje: jeden poziom (demo) · łatwy / normalny / trudny · trudność rosnąca tylko z postępem kampanii.

**Propozycja:** trzy poziomy, jako mnożniki w danych. Najpierw trzeba poprawić balans.

## Ustalenia

| Temat | Decyzja | Data |
|---|---|---|
| 1. Widok | | |
| 2. Ścieżki | | |
| 3. Tryby | | |
| 4. Wybór poziomu | | |
| 5. Postęp | | |
| 6. Trudność | | |
