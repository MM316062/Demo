# Neon Tower Defence – dokumentacja z aplikacji sieciowych i webowych

## 1. Model klient–serwer

Gra działa w całości w przeglądarce. Serwer przechowuje ranking i w wersji produkcyjnej wydaje pliki gry.

```mermaid
flowchart LR
  subgraph Przeglądarka
    A[HTML i CSS] --- B[JavaScript] --- C[WebGL / Three.js]
  end
  B -- "HTTP + JSON" --> D[Express]
  D --> E[(SQLite)]
```

| Tryb | Gra | API |
|---|---|---|
| programowanie (`npm run dev`) | Vite, port 5173 | Express, port 3000; Vite przekazuje tam `/api` |
| produkcja (`npm run build`, `npm start`) | Express, port 3000 | ten sam serwer |

Dzięki przekazywaniu przeglądarka widzi jedno pochodzenie (origin), więc konfiguracja CORS nie jest potrzebna.

## 2. Frontend

- **HTML** – układ strony, menu i formularz zapisu wyniku.
- **CSS** – neonowy styl, kursory SVG, zawijanie paneli w wąskim oknie.
- **JavaScript (moduły ES)** – zasady gry i interfejs, bez frameworka.
- **WebGL przez Three.js** – bryły, krawędzie i efekt poświaty (bloom); kamera dopasowuje się do rozmiaru okna.
- **API przeglądarki:** `fetch`, `requestAnimationFrame` (przez `setAnimationLoop`), `ResizeObserver`, `localStorage` (zapamiętane imię), atrybut `inert` (blokada interfejsu pod menu).

## 3. REST API

### `GET /api/ranking`

Zwraca `200` i najwyżej 10 wyników, posortowanych po falach, zdrowiu rdzenia i złocie.

```json
[{ "id": 1, "name": "Ala", "waves": 5, "lives": 12, "gold": 140 }]
```

### `POST /api/results`

```json
{ "name": "Ala", "waves": 5, "lives": 12, "gold": 140 }
```

| Pole | Zasada |
|---|---|
| `name` | tekst 1–16 znaków po obcięciu spacji |
| `waves` | liczba całkowita 0–5 |
| `lives` | liczba całkowita 0–20 |
| `gold` | liczba całkowita 0–100000 |

Odpowiedzi: `201` z `{ "id": 7 }` albo `400` z `{ "error": "opis" }`. Treść żądania nie może przekraczać 1 kB.

## 4. Baza danych

| Kolumna | Typ | Uwagi |
|---|---|---|
| `id` | INTEGER | klucz główny |
| `name` | TEXT | imię gracza |
| `waves`, `lives`, `gold` | INTEGER | wynik |
| `created_at` | TEXT | data zapisu |

Korzystamy z modułu `node:sqlite` wbudowanego w Node.js, więc nie trzeba instalować serwera bazy.

## 5. Bezpieczeństwo

| Zagrożenie | Zabezpieczenie |
|---|---|
| Wstrzyknięcie SQL | zapytania z parametrami |
| XSS przez imię gracza | wstawianie tekstu przez `textContent` |
| Niepoprawne lub za duże dane | walidacja i limit 1 kB |
| Dostęp z sieci | domyślnie serwer słucha tylko na `127.0.0.1` |

**Czego brakuje przed publicznym wdrożeniem:** HTTPS, ograniczenie liczby żądań, uwierzytelnianie, weryfikacja wyników po stronie serwera (dziś można je sfałszować), nagłówki bezpieczeństwa.

## 6. Wdrożenie

Demo nie jest opublikowane w internecie. Do publikacji potrzebny jest hosting obsługujący Node.js z trwałym dyskiem na plik bazy. Przy `npm start` serwer przyjmuje zmienne `PORT` i `HOST`.
