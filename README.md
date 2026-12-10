# KODEXX — Numerical Research Workspace

KODEXX is a React + Vite research application for gematria, cipher comparison, reverse lookup, date analysis, and sports-related number research.

## Current build

- 42 cipher systems reconstructed from the public KODEXX cipher reference page.
- 30 KODEXX index categories and 30 research topics.
- Responsive dark graphite / emerald interface.
- Multi-cipher word and phrase calculator.
- Reverse number lookup and text search through a public external reference API.
- Sports Lab covering MLB, NBA, NFL, NHL, WNBA, NCAAM, NCAAF, Soccer, NASCAR, Golf and UFC.
- Date Lab, multi-phrase Analyzer, Cipher Library, local saved calculations, saved reference terms and saved searches.
- GitHub Actions workflow configured to run smoke tests and a production build.

## Reference data

The Master Index can query the public read-only API at `https://gematrianumbers.com/api/v1`. Its published coverage snapshot on 2026-12-10 reported 19,748 dictionary terms, 16,066 players, 1,322 teams and 8,292 games. The anonymous API quota is documented as 30 requests per minute and 1,000 requests per day.

KODEXX uses this service as an attributed, live reference source. Its database is not copied into this repository, and KODEXX does not claim ownership of that provider's records. The external service supports nine cipher IDs; KODEXX calculates its own 42 systems locally.

## Original Base44 app and data migration

The live Base44 app remains separate and has not been overwritten. Its homepage advertises 2,100+ indexed terms, but the publicly readable `/library` and `/search` pages returned zero records during inspection on 2026-12-10. The actual Base44 data therefore still needs to be exported from the app's Data area and validated before migration. Do not treat GitHub source files as a backup of Base44 database records or users.

## Run locally

```bash
npm install
npm test
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Security and data rules

- Do not put API keys, payment secrets, or private credentials in source control.
- Saved calculations currently use this browser's local storage; they are not synced between devices or accounts.
- Authentication, personal indexes, cloud history, payment checkout and server-side premium entitlements are not implemented yet.
- Any future public/private index split must enforce ownership and authorization on the server, not only in the UI.

## Feature plan

See [docs/feature-map.md](docs/feature-map.md) for the source-to-feature checklist and remaining work.
