# Neon Tower Defence (demo)

Przeglądarkowa gra typu tower defence w cyfrowym, neonowym świecie z trójwymiarowych brył.
Projekt zaliczeniowy z przedmiotów **Aplikacje sieciowe i webowe** oraz **Inżynieria oprogramowania**.

**Stan:** demo ukończone (5 z 5 etapów).

**Dokumentacja:** [inżynieria oprogramowania](docs/inzynieria-oprogramowania.md) ·
[aplikacja webowa](docs/aplikacje-webowe.md) · [plan projektu](docs/plan-projektu.md) ·
[instrukcja gracza](docs/instrukcja-gracza.md) ·
[decyzje zespołu](docs/decyzje-zespolu.md)

## 1. Czego potrzebujesz

| Narzędzie | Wersja | Po co |
|---|---|---|
| [Node.js](https://nodejs.org/) | 24 LTS (minimum 22.13) | uruchamia serwer deweloperski i testy; zawiera `npm` |
| [Git](https://git-scm.com/) | dowolna aktualna | pobranie kodu i kontrola wersji |
| Przeglądarka | Chrome, Edge lub Firefox z WebGL 2 | wyświetla grę |
| [Visual Studio Code](https://code.visualstudio.com/) | opcjonalnie | edytor kodu |

Three.js, Express, Vite i Vitest **nie wymagają osobnej instalacji**, a baza SQLite jest wbudowana w Node.js – biblioteki pobierze `npm` w kroku 4.

## 2. Instalacja narzędzi (Windows)

Otwórz PowerShell i wykonaj po kolei:

```powershell
winget install OpenJS.NodeJS.LTS
```

```powershell
winget install Git.Git
```

Zamiast `winget` możesz pobrać instalatory ze stron z tabeli i zostawić domyślne opcje.

**Po instalacji zamknij i otwórz PowerShell ponownie**, żeby nowe polecenia były widoczne.

Na macOS lub Linuksie zainstaluj Node.js i Git menedżerem pakietów lub ze stron powyżej.
Kroki 3–6 wyglądają tak samo.

### Sprawdzenie

```powershell
node --version
```

```powershell
npm --version
```

```powershell
git --version
```

Każde polecenie powinno wypisać numer wersji. `node` musi pokazać co najmniej `v22.13.0`.

## 3. Pobranie projektu

W folderze, w którym chcesz trzymać projekt:

```powershell
git clone https://github.com/MM316062/Demo.git
```

```powershell
cd Demo
```

Jeśli w folderze jest tylko plik `README.md`, kod znajduje się na osobnej gałęzi.
Listę gałęzi pokaże pierwsze polecenie, a drugie przełącza na wybraną (w miejsce `nazwa-galezi`):

```powershell
git branch -r
```

```powershell
git switch nazwa-galezi
```

## 4. Instalacja bibliotek

```powershell
npm ci
```

Polecenie instaluje dokładnie te wersje, które zapisano w `package-lock.json`, do folderu `node_modules`.
Wymaga internetu. Wykonaj je po sklonowaniu i po każdej zmianie zależności.

## 5. Uruchomienie gry

```powershell
npm run dev
```

Polecenie uruchamia dwa programy naraz: grę (Vite) i serwer rankingu (port 3000).
W konsoli pojawi się adres gry, zwykle <http://localhost:5173>. Otwórz go w przeglądarce.
Zmiany w kodzie są widoczne od razu po zapisaniu pliku. Serwer zatrzymasz skrótem `Ctrl+C`.

Nie otwieraj `index.html` dwuklikiem – bez serwera gra się nie załaduje.

**Co powinno być widać:** neonową planszę ze świecącą ścieżką, płynącymi po niej impulsami,
różowym portalem (start) i zielonym rdzeniem (meta). Po wybraniu wieży pole pod kursorem świeci na zielono
(można tu budować) albo na czerwono (nie można).

W menu wybierz **Nowa gra**, a potem kliknij **Start fali 1**. Klawisz `P` lub przycisk **Menu** wstrzymuje grę.
Po zakończeniu możesz wpisać imię i zapisać wynik w rankingu. Po każdej fali nad portalem odlicza się 10 sekund do następnej;
przyciskiem można wypuścić ją wcześniej. Każdy, który dotrze do rdzenia, zabiera mu punkty.
Wieżę wybierasz przyciskiem lub klawiszem **1–3**, a stawiasz kliknięciem na wolnym polu. Okrąg pokazuje zasięg.
Po zakupie wybór znika. Z budowania rezygnujesz klawiszem `Esc` lub prawym przyciskiem myszy.

| Wieża | Koszt | Działanie |
|---|---|---|
| Sześcian | 50 | szybkie, słabe strzały |
| Ostrosłup | 90 | wolne, mocne strzały, duży zasięg |
| Pierścień | 70 | spowalnia trafionych |

Kliknięcie postawionej wieży otwiera koliste menu: dwa ulepszenia (każde można kupić raz)
i sprzedaż za 70% włożonego złota. Menu zamkniesz kliknięciem obok lub klawiszem `Esc`.

Liczą się tylko dwie rzeczy: zdrowie rdzenia i złoto. Za zniszczone bryły dostajesz złoto,
a za pośpiech premię:
- w przerwie: 1 złota za każdą sekundę pozostałą na liczniku,
- w trakcie fali (gdy wychodzi jej ostatnie 10%): 15 złota i 1 za każdego niepokonanego wroga.
  Fale się wtedy nakładają, więc obrona ma trudniej. Wygrywasz, gdy rdzeń przetrwa 5 fal.

## 6. Testy i wersja produkcyjna

| Polecenie | Działanie |
|---|---|
| `npm test` | testy logiki gry i API |
| `npm run lint` | analiza kodu (ESLint) |
| `npm run build` | gotowa wersja w folderze `dist/` |
| `npm start` | serwer z API i zbudowaną grą na <http://localhost:3000> (najpierw `npm run build`) |

Ostrzeżenie `Some chunks are larger than 500 kB` przy budowaniu wynika z rozmiaru Three.js i nie jest błędem.

## Serwer i ranking

| Zapytanie | Działanie |
|---|---|
| `GET /api/ranking` | 10 najlepszych wyników: przetrwane fale, potem zdrowie rdzenia, potem złoto |
| `POST /api/results` | zapis wyniku; treść JSON: `{ "name", "waves", "lives", "gold" }` |

- Baza to plik `data/ranking.db`, tworzony przy pierwszym uruchomieniu. Nie trafia do Gita.
  Żeby wyczyścić ranking, zatrzymaj serwer i usuń ten plik.
- Zmienne `PORT` i `HOST` zmieniają adres serwera przy `npm start` (w `npm run dev` port 3000 jest ustawiony w `package.json`). Domyślnie jest dostępny tylko z tego komputera.
  Po zmianie portu popraw też `vite.config.js`.
- Ograniczenie demo: serwer sprawdza zakresy wartości, ale wynik przysyła przeglądarka,
  więc da się go sfałszować. Pełne zabezpieczenie wymagałoby liczenia rozgrywki po stronie serwera.

## 7. Najczęstsze problemy

| Objaw | Rozwiązanie |
|---|---|
| `node` lub `npm` „nie jest rozpoznawane” | Otwórz PowerShell ponownie; jeśli to nie pomoże, zainstaluj Node.js jeszcze raz. |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Wpisuj `npm.cmd` zamiast `npm`, np. `npm.cmd run dev`. |
| `npm ci` zgłasza błąd wersji (`EBADENGINE`) lub Vite nie startuje | Zaktualizuj Node.js do 24 LTS. |
| `npm ci` kończy się błędem `EPERM` | Zatrzymaj działający `npm run dev` (`Ctrl+C`) i powtórz polecenie. |
| „Serwer jest niedostępny” w rankingu | Uruchamiaj przez `npm run dev` i sprawdź w konsoli, czy wystartował też serwer `api`. |
| `EADDRINUSE` przy starcie serwera | Port 3000 jest zajęty – zamknij drugie uruchomienie gry. |
| Port 5173 jest zajęty | Vite wybierze następny – użyj adresu z konsoli. |
| Czarny ekran | Włącz akcelerację sprzętową w przeglądarce i zaktualizuj sterownik karty graficznej. |
| Gra się tnie | Zmniejsz okno przeglądarki; na laptopie podłącz zasilanie. |

## Struktura projektu

```
index.html           strona z grą
server/
  index.js           start serwera
  app.js             REST API i sprawdzanie danych
  db.js              baza SQLite
src/
  main.js            punkt wejścia i pętla animacji
  style.css          wygląd interfejsu
  api.js             komunikacja z serwerem
  ui/screens.js      menu, ranking, koniec gry
  game/map.js        logika mapy (bez grafiki, testowalna)
  game/state.js      stan rozgrywki: fale, ruch wrogów, ekonomia
  game/combat.js     strzały wież
  game/waves.js      opis fal
  game/enemies.js    rodzaje wrogów
  game/towers.js     rodzaje wież
  render/scene.js    scena, kamera, efekt poświaty
  render/mapView.js  rysowanie mapy
  render/neon.js     kolory i neonowe bryły
  render/enemyView.js  bryły wrogów
  render/towerView.js  wieże, promienie i zasięg
  render/countdownView.js  licznik nad portalem
  ui/hud.js          panel ze stanem gry i przyciskami
  ui/towerMenu.js    koliste menu wieży
  ui/boardInput.js   mysz na planszy
tests/               testy logiki mapy i rozgrywki
```

## Plan prac

- [x] 1. Szkielet projektu i neonowa mapa
- [x] 2. Wrogowie i fale
- [x] 3. Wieże, strzelanie, złoto i życia, premia za wcześniejsze wypuszczenie fali
- [x] 4. Menu, koniec gry i ranking (Node.js, Express, SQLite)
- [x] 5. Testy, porządki i dokumentacja
