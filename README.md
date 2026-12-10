# KODEXX

A modern gematria and cipher research workspace.

## Development status

This repository is the new development version. The existing Base44 deployment remains separate and is not changed by commits here.

### Current foundation
- React + Vite application
- Responsive dark interface
- Modular cipher calculation engine
- Word/phrase calculation and multi-cipher comparison
- Searchable index foundation

### Planned phases
1. Core cipher engine and calculator
2. Import and validate the existing 42-cipher catalog and 2,100+ indexed terms from Base44
3. Master Index and private Personal Index
4. Authentication, saved history, and collections
5. Subscription checkout and server-side entitlement verification
6. Security, accessibility, testing, and deployment

## Important data and security notes
- Existing Base44 records are not copied into this repository. Export and validate them before migration.
- Authentication, private user data, and payments must be implemented server-side. The frontend must never be treated as the security boundary.
- Do not put API keys, payment secrets, or private credentials in source control.

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```
