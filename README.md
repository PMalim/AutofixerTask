# Moje auto

Ekran główny aplikacji dla kierowcy: po otwarciu widać auto, najbliższą czynność serwisową z terminem w kilometrach i krótki plan serwisowy. Przycisk „Podsumowanie auta” otwiera dolny panel z przebiegiem tygodnia, najbliższym serwisem i losową wskazówką.

Expo SDK 58 · React Native 0.88 · TypeScript · Android (Expo Go). Bez backendu i logowania, dane są lokalne.

| Ekran główny | Panel „Podsumowanie auta” | Po wykonaniu wszystkich zadań |
| --- | --- | --- |
| <img src="docs/screenshots/home.png" width="240" alt="Ekran główny" /> | <img src="docs/screenshots/drawer.png" width="240" alt="Otwarty panel" /> | <img src="docs/screenshots/all-done.png" width="240" alt="Stan Wszystko na bieżąco" /> |

Nagranie demo (44 s, Pixel 8): [demo-moje-auto.mp4](demo-moje-auto.mp4)

## Uruchomienie w emulatorze Androida (Windows)

### Wymagania
- **Node.js** `^22.13.0` albo `^24.3.0` (wymóg Expo SDK 58; sprawdzone na 22.23.2).
- **Android Studio** z Android SDK i co najmniej jednym emulatorem (AVD). Sprawdzone na Pixel 8, API 36.
- Expo Go nie trzeba instalować ręcznie: `expo start --android` sam zainstaluje wersję zgodną z SDK 58.

### Kroki
1. Uruchom emulator z Android Studio (Device Manager → ▶) albo z terminala:
   ```powershell
   & "$env:LOCALAPPDATA\Android\Sdk\emulator\emulator.exe" -avd Pixel_8_API_36
   ```
   (nazwę swojego AVD sprawdzisz przez `emulator -list-avds`).
2. Sklonuj repozytorium, zainstaluj zależności i uruchom aplikację:
   ```powershell
   git clone https://github.com/PMalim/AutofixerTask.git
   cd AutofixerTask
   npm install
   npx expo start --android
   ```
   Aplikacja otworzy się w Expo Go na emulatorze. Kolejne zmiany w kodzie przeładowują się same.

### Uwagi do środowiska
- **`ANDROID_HOME` jest opcjonalne** przy standardowej instalacji Android Studio: Expo CLI sprawdza `ANDROID_HOME`, potem `ANDROID_SDK_ROOT`, a na końcu domyślną ścieżkę `%LOCALAPPDATA%\Android\Sdk`. Jeśli SDK jest gdzie indziej, ustaw zmienną przed startem:
  ```powershell
  $env:ANDROID_HOME = "D:\Android\Sdk"
  ```
- Po zmianie zależności lub gdy coś wygląda na stary bundle: `npx expo start --android --clear`.
- Uruchamiaj przez `npx expo start --android`, a nie otwierając projektu z listy w Expo Go: wtedy Expo Go nie pokazuje swojego pływającego przycisku narzędzi nad nagłówkiem aplikacji.
- Haptyka działa na telefonie; emulator nie wibruje. W trybie deweloperskim każde wywołanie trafia do logu Metro jako `[haptics] …`.

### Kontrola jakości
```powershell
npx tsc --noEmit
npm run lint
npx expo-doctor
```

## Co pokazuję na ekranie głównym i dlaczego

Kierowca otwiera aplikację z jednym pytaniem: „czy coś muszę zrobić przy aucie?”, więc pierwszy ekran odpowiada na nie bez przewijania. Na górze jest auto (nazwa, rocznik, przebieg i miniatura), a pod nim plan serwisowy posortowany po kilometrach do terminu. Najbliższe zadanie ma wyróżnioną kartę z czarnym obrysem, w której największym elementem jest termin w kilometrach („za 450 km”), bo to liczba, którą kierowca porównuje z tym, ile jeździ; kolejne zadania są w lżejszych kartach. Każde zadanie można oznaczyć jako wykonane dużym przyciskiem w zasięgu kciuka, a plan przelicza się aż do stanu „Wszystko na bieżąco”. Paleta jest neutralna (czerń, biel, szarości), a czerwień zarezerwowana dla najbliższego serwisu i postępu, więc od razu widać, co jest pilne. Rzeczy „miło wiedzieć” (tygodniowy przebieg, wskazówka) są w osobnym panelu, żeby nie konkurowały z terminem.

## Jak to działa

- **Dane** są w `src/data/` (auto, zadania serwisowe, przebieg z tygodnia, wskazówki). Stan „wykonane” trzymany jest w pamięci, więc przeładowanie aplikacji przywraca dane demo.
- **Logika** jest oddzielona od widoku w `src/domain/`: termin = ostatnie wykonanie + interwał, km do terminu względem przebiegu, sortowanie od najbliższego terminu (zadania po terminie na górze), formatowanie km.
- **Losowanie wskazówki** (`src/domain/tips.ts`) wybiera przesunięcie 1…n−1 od poprzedniego indeksu, więc dwa kolejne otwarcia nigdy nie pokażą tej samej wskazówki.
- **Panel** (`src/components/bottom-sheet.tsx`) jest zbudowany na Reanimated 4 i Gesture Handler 3: otwiera się sprężyną, zamyka gestem w dół (od połowy drogi, z uwzględnieniem prędkości), przyciskami × i „Zamknij”, tapnięciem w tło albo systemowym Wstecz. Gdy treść nie mieści się (duże pismo, niski ekran), panel przewija się, a ciągnie się go za nagłówek. Wszystkie sposoby zamknięcia przechodzą przez jedną funkcję z blokadą, więc haptyka zamknięcia odpala się dokładnie raz, a puszczony w połowie panel wraca na miejsce bez haptyki.
- **Haptyka** (`src/lib/haptics.ts`): otwarcie i zamknięcie panelu oraz „Oznacz jako wykonane”; na Androidzie natywne typy (`performAndroidHapticsAsync`).
- **Wygląd**: font Inter (4 odmiany przez `@expo-google-fonts/inter`, ładowane przed pokazaniem ekranu), kolory, typografia i odstępy w `src/theme/tokens.ts`, ikony SVG w `src/components/icons.tsx`. Ta sama miniatura auta (`assets/images/corolla-sedan.png`, render 3D z przezroczystym tłem) na ekranie głównym i w panelu.
- **Dostępność**: obszary dotyku min. 48 dp, skalowanie tekstu włączone (przy dużym piśmie elementy przechodzą do następnej linii, miniatura i wykres schodzą niżej), etykiety TalkBack z nazwą zadania przy każdym przycisku i pełnym odczytem dni wykresu, fokus przenoszony do panelu i z powrotem na przycisk, tło ukryte przed czytnikiem przy otwartym panelu, animacje respektują ograniczenie ruchu.

```
App.tsx                    GestureHandlerRootView + SafeAreaProvider
src/screens/home-screen    ekran główny, stan panelu, wskazówki, haptyka
src/components/            nagłówek auta, karty zadań, panel, wykres, podsumowanie, ikony
src/domain/                typy i czysta logika (terminy, losowanie)
src/data/                  dane przykładowe
src/hooks/                 stan zadań w pamięci
src/theme/                 kolory i tokeny
```

## Co bym zrobił dalej

- Zapis stanu na urządzeniu (SQLite / AsyncStorage) i wpisywanie aktualnego przebiegu, żeby terminy liczyły się z realnych danych.
- „Cofnij” po oznaczeniu zadania (snackbar) i data wykonania w historii serwisu.
- Przewijanie treści panelu połączone z gestem zamykania (teraz przy przewijanej treści panel ciągnie się za nagłówek).
- Testy jednostkowe logiki z `src/domain/` (terminy, sortowanie, losowanie bez powtórki).
- Tryb ciemny i przypomnienia o zbliżającym się terminie.
- Śledzenie zgłoszeń `npm audit` dla `react-native-svg` (podatny moduł CSS nie jest używany przez aplikację, która rysuje tylko ścieżki ikon).
