# Spend

[![CI](https://github.com/OccupiedPorcupine/spending-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/OccupiedPorcupine/spending-tracker/actions/workflows/ci.yml)

A small, phone-first purchase tracker that writes every entry straight into a Google Sheet. Live at
[spending.munyau.space](https://spending.munyau.space).

- **Quick entry:** type or dictate "lunch 5.20 and coffee 1.10" and AI fills in draft entries for you to check and save
- **Favourites:** one tap for things you buy often
- **Works offline:** entries queue on the device and sync when you're back online
- **Passkey sign-in:** no passwords

## Stack

- **Frontend:** React + Vite (TypeScript), installable as a PWA (`frontend/`)
- **Backend:** FastAPI on Python 3.12 with SQLite for sessions, favourites and the ledger (`backend/`)
- **Storage:** Google Sheets via a service account; the sheet stays the source of truth
- **Deploy:** one Docker container behind Caddy, nightly SQLite backups via systemd (`deploy/`)

## Run locally

```bash
cp .env.example .env        # fill in the sheet IDs and keys

# backend (port 8001, which the Vite dev server proxies /api to)
cd backend
pip install -r requirements.txt -r requirements-dev.txt
set -a; . ../.env; set +a   # the app reads plain environment variables
DB_PATH=./spend.db GOOGLE_SA_FILE=/path/to/google-sa.json uvicorn app.main:app --port 8001

# frontend (http://localhost:5184)
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend && pytest
cd frontend && npm test && npm run typecheck
```

CI runs both on every push to `main` and every pull request.

## Deploy

`./deploy.sh` ships HEAD (or any commit you pass it) to the server, rebuilds, migrates, restarts and checks
health. Use `docker compose exec app spend enroll` on the server to get a one-time code for registering a
new passkey.
