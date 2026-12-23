# Neon Tower Defence (demo)

Przeglądarkowa gra typu tower defence w cyfrowym, neonowym świecie z trójwymiarowych brył.
Projekt zaliczeniowy z przedmiotów **Aplikacje sieciowe i webowe** oraz **Inżynieria oprogramowania**.

**Stan:** etap 1 z 5 – szkielet projektu i mapa. Nie ma jeszcze wrogów, wież ani serwera.

## 1. Czego potrzebujesz

| Narzędzie | Wersja | Po co |
|---|---|---|
| [Node.js](https://nodejs.org/) | 24 LTS (minimum 22.12) | uruchamia serwer deweloperski i testy; zawiera `npm` |
| [Git](https://git-scm.com/) | dowolna aktualna | pobranie kodu i kontrola wersji |
| Przeglądarka | Chrome, Edge lub Firefox z WebGL 2 | wyświetla grę |
| [Visual Studio Code](https://code.visualstudio.com/) | opcjonalnie | edytor kodu |

Three.js, Vite i Vitest **nie wymagają osobnej instalacji** – pobierze je `npm` w kroku 4.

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

Każde polecenie powinno wypisać numer wersji. `node` musi pokazać co najmniej `v22.12.0`.

## 3. Pobranie projektu

W folderze, w którym chcesz trzymać projekt:

```powershell
git clone https://github.com/MM316062/Demo.git
```

```powershell
cd Demo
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

W konsoli pojawi się adres, zwykle <http://localhost:5173>. Otwórz go w przeglądarce.
Zmiany w kodzie są widoczne od razu po zapisaniu pliku. Serwer zatrzymasz skrótem `Ctrl+C`.

Nie otwieraj `index.html` dwuklikiem – bez serwera gra się nie załaduje.

**Co powinno być widać:** neonową planszę ze świecącą ścieżką, płynącymi po niej impulsami,
różowym portalem (start) i zielonym rdzeniem (meta). Po najechaniu myszą pole świeci na zielono
(można tu budować) albo na czerwono (ścieżka).

## 6. Testy i wersja produkcyjna

| Polecenie | Działanie |
|---|---|
| `npm test` | testy logiki mapy |
| `npm run build` | gotowa wersja w folderze `dist/` |
| `npm run preview` | podgląd zbudowanej wersji |

Ostrzeżenie `Some chunks are larger than 500 kB` przy budowaniu wynika z rozmiaru Three.js i nie jest błędem.

## 7. Najczęstsze problemy

| Objaw | Rozwiązanie |
|---|---|
| `node` lub `npm` „nie jest rozpoznawane” | Otwórz PowerShell ponownie; jeśli to nie pomoże, zainstaluj Node.js jeszcze raz. |
| `npm.ps1 cannot be loaded because running scripts is disabled` | Wpisuj `npm.cmd` zamiast `npm`, np. `npm.cmd run dev`. |
| `npm ci` zgłasza błąd wersji (`EBADENGINE`) lub Vite nie startuje | Zaktualizuj Node.js do 24 LTS. |
| `npm ci` kończy się błędem `EPERM` | Zatrzymaj działający `npm run dev` (`Ctrl+C`) i powtórz polecenie. |
| Port 5173 jest zajęty | Vite wybierze następny – użyj adresu z konsoli. |
| Czarny ekran | Włącz akcelerację sprzętową w przeglądarce i zaktualizuj sterownik karty graficznej. |
| Gra się tnie | Zmniejsz okno przeglądarki; na laptopie podłącz zasilanie. |

## Struktura projektu

```
index.html           strona z grą
src/
  main.js            punkt wejścia i pętla animacji
  style.css          wygląd interfejsu
  game/map.js        logika mapy (bez grafiki, testowalna)
  render/scene.js    scena, kamera, efekt poświaty
  render/mapView.js  rysowanie mapy
  render/neon.js     kolory i neonowe bryły
tests/map.test.js    testy logiki mapy
```

## Plan prac

- [x] 1. Szkielet projektu i neonowa mapa
- [ ] 2. Wrogowie i fale
- [ ] 3. Wieże, strzelanie, złoto i życia
- [ ] 4. Menu, koniec gry i ranking (Node.js, Express, SQLite)
- [ ] 5. Testy, porządki i dokumentacja
