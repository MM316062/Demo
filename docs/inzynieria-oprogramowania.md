# Neon Tower Defence – dokumentacja z inżynierii oprogramowania

Wersja demo. Dokumenty powiązane: [aplikacja webowa](aplikacje-webowe.md), [plan projektu](plan-projektu.md), [instrukcja gracza](instrukcja-gracza.md).

## 1. Cel i zakres

Przeglądarkowa gra typu tower defence: gracz broni rdzenia w cyfrowym świecie, stawiając wieże obok ścieżki, którą nadciągają wrogie bryły. Demo pokazuje kierunek projektu i działa lokalnie.

**Poza zakresem demo:** konta użytkowników, gra wieloosobowa, dźwięk, obsługa dotykowa.

## 2. Model cyklu życia i metodyka

Pracujemy **przyrostowo i zwinnie**: każdy etap kończy się działającą grą, którą można ocenić i poprawić.

| Iteracja | Wynik | Zmiany po ocenie |
|---|---|---|
| 1 | szkielet i mapa 3D | – |
| 2 | wrogowie i fale | przycisk startu zastąpiony odliczaniem nad portalem |
| 3 | wieże i ekonomia | nakładanie fal, ulepszenia i sprzedaż; rezygnacja z punktacji; nowe kursory |
| 4 | menu i ranking | – |
| 5 | porządki i dokumentacja | – |
| 6 | strona startowa, wybór trybu, bestiariusz i opis wież | menu jako osobna strona, w grze okno pauzy |
| 7 | tryb rozbudowy z losowymi elementami mapy, osobne rankingi | – |

Model kaskadowy odrzuciliśmy, bo wymagania (np. punktacja) zmieniały się po zobaczeniu działającej gry. Dla pełnej wersji proponujemy lekki Scrum z dwutygodniowymi sprintami.

## 3. Wymagania

### 3.1 Funkcjonalne

| Id | Wymaganie | Priorytet |
|---|---|---|
| F1 | Wrogowie trzech typów idą ścieżką od portalu do rdzenia | musi |
| F2 | Gracz stawia wieże trzech typów na polach poza ścieżką | musi |
| F3 | Wieże same atakują wroga w zasięgu, który jest najbliżej rdzenia | musi |
| F4 | Zniszczenie wroga daje złoto; dojście do rdzenia odbiera mu zdrowie | musi |
| F5 | Obrona rdzenia: 5 fal; wygrana po ostatniej, przegrana przy zdrowiu 0 | musi |
| F6 | Po fali odliczanie 10 s; falę można wypuścić wcześniej za premię | powinno |
| F7 | Falę można dołożyć, gdy z poprzedniej zostało do wyjścia najwyżej 10% | powinno |
| F8 | Każdą wieżę można dwa razy ulepszyć i sprzedać za 70% włożonego złota | powinno |
| F9 | Menu, pauza, restart | musi |
| F10 | Zapis wyniku i ranking 10 najlepszych | powinno |
| F11 | Strona startowa z wyborem trybu gry | powinno |
| F12 | Bestiariusz spotkanych wrogów i katalog wież ze statystykami | może |
| F13 | Tryb rozbudowy: co 3 fale wybór jednego z maks. 3 losowych elementów 3×3 | powinno |
| F14 | Żaden wybór nie może odciąć drogi do rdzenia; najwyżej dwie bramy | musi |
| F15 | Fale bez końca, z rosnącą liczbą i wytrzymałością wrogów; osobny ranking | powinno |
| F16 | Przesuwanie i przybliżanie widoku mapy | powinno |

### 3.2 Niefunkcjonalne

| Id | Wymaganie | Jak sprawdzamy | Stan |
|---|---|---|---|
| N1 | Działa w aktualnym Chrome, Edge i Firefox z WebGL 2 | ręcznie w każdej przeglądarce | sprawdzone tylko w przeglądarce opartej na Chromium |
| N2 | Płynność min. 30 kl./s na laptopie ze zintegrowaną grafiką | narzędzia deweloperskie | do zmierzenia |
| N3 | Zasady gry testowalne bez przeglądarki | testy automatyczne | spełnione |
| N4 | Serwer odrzuca niepoprawne dane | testy API | spełnione |
| N5 | Uruchomienie na nowym komputerze według README | próba na czystym komputerze | do sprawdzenia |

### 3.3 Historyjki użytkownika

- Jako gracz chcę widzieć zasięg wieży, żeby wybrać dla niej dobre miejsce.
  *Kryterium:* po wybraniu typu pole pod kursorem pokazuje okrąg zasięgu i kolor mówiący, czy można budować.
- Jako gracz chcę podjąć ryzyko i przyspieszyć falę, żeby zarobić więcej.
  *Kryterium:* przycisk pokazuje wysokość premii przed kliknięciem.
- Jako gracz chcę cofnąć złą decyzję. *Kryterium:* sprzedaż oddaje 70% włożonego złota.
- Jako gracz chcę porównać się z innymi. *Kryterium:* po grze mogę zapisać imię i zobaczyć ranking.

### 3.4 Przypadki użycia

```mermaid
flowchart LR
  G([Gracz])
  G --> A(Rozpocznij grę)
  G --> B(Zbuduj wieżę)
  G --> C(Ulepsz lub sprzedaj wieżę)
  G --> D(Wypuść falę wcześniej)
  G --> E(Wstrzymaj grę)
  G --> F(Zapisz wynik)
  G --> H(Zobacz ranking)
  F --> S([Serwer])
  H --> S
```

## 4. Projekt

### 4.1 Architektura

Podejście strukturalne z modułami ES: dane gry to zwykłe obiekty, a zasady to funkcje, które je zmieniają. **Warstwa zasad nie zależy od grafiki ani DOM.**

```mermaid
flowchart TD
  main[main.js – pętla gry] --> game[game/ – zasady]
  main --> render[render/ – grafika 3D]
  main --> ui[ui/ – interfejs HTML]
  render --> game
  ui --> game
  ui --> api[api.js]
  api -- HTTP/JSON --> server[server/ – API]
  server --> db[(SQLite)]
  server --> game
```

Serwer importuje z `game/` tylko stałe (liczbę fal i zdrowie rdzenia), więc limity walidacji nie rozjadą się z grą.

### 4.2 Struktury danych

```mermaid
classDiagram
  class Game {
    status
    lives
    gold
    wave
    countdown
    clearedWaves
  }
  class Enemy {
    id
    type
    wave
    hp
    distance
    slowFor
  }
  class Tower {
    type
    col
    row
    cooldown
    invested
    upgrades
  }
  class QueueItem {
    type
    at
    wave
  }
  Game "1" o-- "*" Enemy
  Game "1" o-- "*" Tower
  Game "1" o-- "*" QueueItem
```

- Pozycja wroga to **jedna liczba** (przebyty dystans), a nie para współrzędnych. Wybór celu „najbliżej rdzenia” to porównanie dystansów.
- Pola ścieżki trzymamy w tablicy (pozycja w czasie stałym) i w zbiorze `Set` (sprawdzenie „czy to ścieżka” w czasie stałym).
- Kolejka wrogów jest posortowana po czasie wyjścia; przy nakładaniu fal sortujemy ją ponownie algorytmem bibliotecznym.

### 4.3 Stany gry

```mermaid
stateDiagram-v2
  [*] --> ready
  ready --> wave : start fali lub koniec odliczania
  wave --> wave : dołożenie fali
  wave --> ready : mapa pusta
  wave --> won : mapa pusta po ostatniej fali
  wave --> lost : zdrowie rdzenia = 0
  won --> ready : nowa gra
  lost --> ready : nowa gra
```

Pauza nie jest osobnym stanem: otwarte menu po prostu wstrzymuje wywołania `update`.

### 4.4 Przebieg jednej klatki

```mermaid
sequenceDiagram
  participant P as Pętla (main.js)
  participant S as state.js
  participant C as combat.js
  participant V as render/
  participant H as ui/
  P->>S: update(game, dt)
  S->>S: wypuść i przesuń wrogów
  S->>C: fireTowers(game, dt)
  C-->>S: obrażenia i złoto
  P->>V: dopasuj bryły do stanu
  P->>H: odśwież liczniki
  P->>V: narysuj scenę
```

### 4.5 Wzorce i dobre praktyki

| Wzorzec | Gdzie |
|---|---|
| Pętla gry (Game Loop) | `main.js` |
| Rozdzielenie modelu i widoku | `game/` kontra `render/` i `ui/` |
| Sterowanie danymi | fale, wrogowie i wieże opisane w tablicach |
| Funkcje fabrykujące | `createGame`, `createScene`, `createHud` |
| Prototyp | modele wrogów i wież są klonowane ze wzorców |
| Wstrzykiwanie zależności | `createApp(db)` pozwala testować API na bazie w pamięci |

Konwencje: nazwy w kodzie po angielsku, komentarze i interfejs po polsku, moduły ES, jedna odpowiedzialność na plik.

Obie mapy (statyczna i rozbudowywana) mają ten sam zestaw funkcji, więc walka i rysowanie nie muszą wiedzieć, który tryb trwa (wzorzec **Strategia**).

**Algorytm rozbudowy.** Klocki tworzą drzewo z rdzeniem w korzeniu, a każda otwarta krawędź to brama. Ułożenie jest dozwolone, gdy z pól za bramami da się wyjść poza mapę (przeszukiwanie grafu). Przy dwóch bramach żadne pojedyncze pole nie może być jedynym wyjściem dla obu (twierdzenie Mengera), więc zawsze istnieje kolejny dozwolony ruch.

### 4.6 Interakcja człowiek–komputer

- **Model użytkownika:** student lub gracz okazjonalny na komputerze z myszą, który zna ogólną ideę tower defence; gra trwa kilka minut.
- **Informacja zwrotna:** kolor pola i kształt kursora mówią, czy można budować; okrąg pokazuje zasięg; ranny wróg maleje; licznik nad portalem zapowiada falę.
- **Zapobieganie błędom:** kliknięcie obok menu wieży tylko je zamyka; po zakupie wybór wieży znika.
- **Znane braki:** wież nie można stawiać klawiaturą; rozróżnienie pól opiera się na kolorze i kształcie kursora, a samo podświetlenie tylko na kolorze.

## 5. Narzędzia i praca zespołowa

| Obszar | Narzędzie |
|---|---|
| Edytor | Visual Studio Code |
| Kontrola wersji | Git i GitHub |
| Uruchamianie i budowanie | Node.js, Vite |
| Testy | Vitest |
| Analiza statyczna | ESLint |
| Diagramy | Mermaid (w plikach Markdown) |

Proponowany przepływ: gałąź na każde zadanie → pull request → przegląd przez inną osobę → scalenie z `main`.

## 6. Testowanie i niezawodność

| Zestaw | Co sprawdza |
|---|---|
| `map.test.js` | ciągłość ścieżki, pola do budowania, przeliczanie współrzędnych |
| `state.test.js` | fale, odliczanie, wygrana i przegrana |
| `towers.test.js` | budowanie, strzelanie, spowalnianie, premie |
| `upgrades.test.js` | nakładanie fal, ulepszenia, sprzedaż |
| `bestiary.test.js` | zapamiętywanie spotkanych wrogów, uszkodzony zapis |
| `expand.test.js` | 300 losowych rozbudów po 30 elementów, fale i wybór w trybie rozbudowy |
| `server.test.js` | walidacja, sortowanie rankingu, odporność na wstrzyknięcie SQL |

Razem 42 testy (`npm test`). Interfejs i grafikę sprawdzamy ręcznie. Pokrycia kodu testami jeszcze nie mierzymy.

Test losowych rozbudów wykrył, że pierwsza wersja reguły pozwalała przy dwóch bramach zamknąć obie drogi.

Balans trybu rozbudowy dobraliśmy symulacją: prosty bot przetrwał w 30 grach od 23 do 27 fal. To nie zastępuje testów z graczami.

Błąd wykryty przez test: zwrot za sprzedaż liczony jako `90 * 0.7` dawał 62 zamiast 63 (liczby zmiennoprzecinkowe); teraz mnożymy przed dzieleniem.

Zabezpieczenia przed awariami: ograniczenie kroku czasu do 0,1 s, komunikat przy niedostępnym serwerze, walidacja danych po stronie serwera.

## 7. Refaktoring i optymalizacja

- Walkę przeniesiono z `state.js` do `combat.js`, a obsługę myszy z `main.js` do `ui/boardInput.js`; testy potwierdziły, że zasady działają jak przedtem.
- Ścieżkę liczymy raz zamiast w każdej klatce.
- Modele 3D są klonowane i współdzielą geometrię; jednorazowe promienie zwalniają pamięć.
- DOM zmieniamy tylko po zmianie stanu.

**Złożoność:** wybór celów kosztuje O(wieże × wrogowie) na klatkę. Przy tej skali (dziesiątki obiektów) wystarcza; przy setkach warto podzielić mapę na obszary.

**Znany koszt:** paczka JavaScript ma ok. 590 kB (150 kB po kompresji), głównie przez Three.js.

## 8. Jakość

- ISO/IEC 25010 jako lista cech do oceny: funkcjonalność i niezawodność (testy), utrzymywalność (moduły, ESLint), użyteczność (testy z graczami), wydajność (N2), bezpieczeństwo (walidacja).
- Rozmiar: ok. 1700 linii kodu razem z testami.
- „Definicja ukończenia” zadania: testy i `npm run lint` przechodzą, funkcja sprawdzona w grze, dokumentacja uaktualniona, przegląd wykonany.

## 9. Wdrożenie i utrzymanie

`npm run build`, a potem `npm start` uruchamia jeden serwer z grą i API. Utrzymanie: aktualizacje zależności (`npm audit`), kopia pliku `data/ranking.db`, zgłoszenia błędów w GitHub Issues.
