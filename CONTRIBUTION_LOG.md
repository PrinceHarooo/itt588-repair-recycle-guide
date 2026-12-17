# Contribution Log — ITT588 Group 05 (Class CS2514A)

- **Project:** Repair and Recycle Decision Guide
- **Course:** ITT588 Front-End Technologies (UiTM)
- **Submission Date:** 17 December 2026
- **Canva Presentation:** [View Presentation](https://canva.link/lsep0gazamx3vhz)

---

## 1. Member Contributions

### Member 1 — Interface & Accessibility
- **Name:** Muhammad Haris bin Kamarul (`2026119941`)
- **Tasks:**
  - Built 6-page HTML layout (`index.html`, `catalogue.html`, `questions.html`, `results.html`, `directory.html`, `about.html`)
  - Set up Bootstrap 5.3.3 navigation
  - Implemented Light & UiTM Purple High-Contrast themes
  - Added keyboard focus styles, `320px` responsive layout, and `@media print` CSS

### Member 2 — Data & Catalogue
- **Name:** Nadratul Najwa binti Encik Ibrahim (`2026121447`)
- **Tasks:**
  - Created JSON seed data (`data/items.json`: 20 fictional items incl. `R001 Desk Lamp`; `data/centres.json`: 12 fictional centres; `data/rules.json`: `D1`–`D5`)
  - Built search, category filter, A–Z/Z–A sorting, result count, and Clear Filters
  - Implemented Centre Directory filters

### Member 3 — Core Logic & Questionnaire
- **Name:** Nur Damia Maisarah binti Dzulkarnain (`2026124357`)
- **Tasks:**
  - Built 3 Condition Questions (`questions.html`) with form validation
  - Added draft `localStorage` persistence
  - Implemented `D1`–`D5` decision engine (`evaluateRules`) and centre matching (`matchCentres`)
  - Added stale-result clearing when answers change

### Member 4 — Persistence, Testing & Packaging
- **Name:** Muhammad Sufi bin Shamsudin (`2026138281`)
- **Tasks:**
  - Built My Guides CRUD (`results.html`, max 10 distinct guides, replace/delete confirmation)
  - Added selected-centre persistence, rule-version recomputation, Reset Demo, `localStorage` error handling, and Print Report
  - Completed acceptance tests (`T01`–`T10`), `README.md`, `TEST_CHECKLIST.md`, and Canva presentation coordination

---

## 2. Peer Code Review Log

- **Muhammad Haris bin Kamarul** → reviewed *Member 4 (Persistence & Print)*
  - Verified My Guides CRUD, confirmation dialogs, and `@media print` output for both empty and saved states.

- **Nadratul Najwa binti Encik Ibrahim** → reviewed *Member 3 (Logic & Questionnaire)*
  - Verified `R001 Desk Lamp` returns `D3 – Repair Assessment` (`Risk=No`, `Usable=No`, `Repair=Yes`) and `D1` when `Risk=Unknown`.

- **Nur Damia Maisarah binti Dzulkarnain** → reviewed *Member 2 (Data & Catalogue)*
  - Verified all 20 items and 12 centres have valid IDs, categories, and eligibility flags, with recovery messages for invalid IDs.
  
- **Muhammad Sufi bin Shamsudin** → reviewed *Member 1 (Interface & Accessibility)*
  - Verified Light & High-Contrast themes, keyboard `Tab` navigation, `320px` mobile reflow, and consistent footer across all 6 pages.