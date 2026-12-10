# KODEXX Feature Map

This is an original implementation plan based on the feature set visible on the user's KODEXX app and the public Gematria Numbers reference service. It does not copy third-party source code, page text, visual branding or proprietary database records.

## From the existing KODEXX app

| Feature | Current status |
|---|---|
| Forty-two cipher systems | Implemented in the local calculation engine |
| Word and phrase calculator | Implemented |
| Multi-cipher result grid | Implemented |
| Reverse number lookup | Connected to external reference API; external cipher coverage is limited |
| Master Index | Search UI connected to live reference API |
| Thirty categories | Taxonomy implemented |
| Thirty topics | Taxonomy implemented |
| Analyzer | Multi-phrase comparison implemented |
| Category/topic browsing | Taxonomy controls implemented; some categories need a local KODEXX dataset |
| 2,100+ original indexed terms | Not migrated; public library/search pages currently return zero records |

## From Gematria Numbers feature patterns

| Feature | Current status |
|---|---|
| Multi-cipher calculator | Implemented using KODEXX's 42 systems |
| Text search and reverse lookup | API integration added |
| Player and team lookup | Sports Lab API calls added |
| Dated game slate | Sports Lab API calls added |
| Research notes | Sports Lab API calls added |
| MLB model picks | API call added; informational only |
| Historical patterns | API call added |
| Eleven sport/league sections | Navigation and API integration added |
| Date calculator | KODEXX Date Lab implemented |
| Saved calculations | Local-device storage implemented |
| Saved searches and saved words | Local-device storage implemented |
| Advanced filter groups and saved filters | Planned |
| Player offense/defense/pitching decodes | Planned; needs provider endpoint mapping and report UI |
| Sport cheat sheets | Planned |
| Trending numbers | Planned |
| Prop/note/result grading and performance dashboard | Planned; data source and methodology review required |
| Appearance and dashboard customization | Planned |
| Text export and shareable research reports | Planned |
| Account login and cloud sync | Planned |
| Private Personal Index | Planned |
| Secure subscription billing and premium access | Planned |
| Full data import from Base44 | Blocked until the original data is exported and validated |
| Publish replacement to the existing Base44 URL | Not done; requires a deliberate Base44 GitHub connection/deployment step |

## Data expansion strategy

1. Export the existing Base44 tables and validate the advertised 2,100+ term set.
2. Keep KODEXX-owned index records in a distinct dataset with category, topic, source, spelling variants and timestamps.
3. Use the Gematria Numbers API as an attributed live reference source, within its published anonymous quota. Do not scrape or bulk-copy its database.
4. Add other openly licensed datasets for public names, places, events, organizations and historical entities. Store source and license metadata for every import.
5. Deduplicate by normalized name plus record type and preserve alternate spellings rather than silently overwriting them.

## Quality and safety rules

- Every number must state the cipher and exact text/spelling used.
- Distinguish a calculated match from an evidenced relationship. A shared number is not proof of causation.
- Time-sensitive sports facts must carry an as-of date and source.
- Predictions and historical pattern reports must not be presented as guarantees.
- Private user entries must never become public index entries automatically.
