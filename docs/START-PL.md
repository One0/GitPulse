# Mission 001 na macOS

Przejdź do lokalnego repozytorium GitPulse z plikiem package.json. Jeśli nie masz kopii, wykonaj `git clone https://github.com/One0/GitPulse.git` i `cd GitPulse`. Użyj Node.js 24 i npm.

```sh
node --version
npm ci --strict-peer-deps
npm run check
npx playwright install chromium
npm run test:e2e
npm run dev
```

Otwórz http://localhost:3000. Po sprawdzeniu aplikacji zatrzymaj serwer skrótem Control+C. Tryb Demo pokazuje dane przykładowe. Wpisz One0 i wybierz Search GitHub, aby pobrać publiczne dane. Do REST nie potrzebujesz tokenu. Opcjonalny ranking GraphQL opisuje GITHUB.md.

## Praca na osobnej gałęzi

Przed rozpoczęciem zmian sprawdź, czy katalog roboczy jest czysty. Poniższe polecenia zakładają uprawnienia do zapisu w repozytorium.

```sh
git status --short
git switch main
git pull --ff-only origin main
git switch -c docs/update-setup
```

Po edycji instrukcji sprawdź zmiany i podpisz commit skonfigurowanym kluczem.

```sh
git add docs/START-PL.md
git diff --cached --check
git diff --cached
git commit -S -m "docs: update local setup instructions"
git verify-commit HEAD
git push -u origin HEAD
```

Utwórz pull request do main i sprawdź wynik CI dla wysłanego commitu.
