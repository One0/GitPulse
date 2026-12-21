# Mission 001 na macOS

Rozpakuj ZIP do nowego katalogu. W Terminalu przejdź do folderu GitPulse z plikiem package.json. Użyj Node.js 24 i npm.

```sh
node --version
npm ci
npm run check
npx playwright install chromium
npm run test:e2e
npm run dev
```

Otwórz http://localhost:3000. Po sprawdzeniu aplikacji zatrzymaj serwer skrótem Control+C. Dane są przykładowe. Do uruchomienia projektu nie potrzebujesz tokenu.

## Pierwszy podpisany commit

W nowym folderze projektu, przy skonfigurowanym podpisywaniu SSH, wykonaj poniższe polecenia. Przejrzyj listę plików przed zatwierdzeniem.

```sh
git init -b main
git add .
git status --short
git diff --cached --check
git commit -S -m "feat: bootstrap GitPulse with SVG Card Studio and CI"
git verify-commit HEAD
```

## Publikacja

Po wybraniu licencji utwórz na GitHubie puste repozytorium One0/GitPulse bez inicjalizowania README. Jeśli nazwa jest już zajęta, wybierz nową i dostosuj adres. Nie nadpisuj istniejącego projektu.

```sh
git remote add origin git@github.com:One0/GitPulse.git
git push -u origin main
```

W zakładce Actions sprawdź wynik CI dla wysłanego commitu. Przy pierwszym uruchomieniu Playwright może pobrać dodatkowe pliki przeglądarki.
