# Test Checklist — Repair and Recycle Decision Guide

- **Group:** Group 05 (Class CS2514A)
- **Course:** ITT588 Front-End Technologies (UiTM)
- **Date:** 17 December 2026

---

## 1. Acceptance Tests (`T01`–`T10`)

- [x] **T01 — Home page & fictional-data notice**
  - *Expected:* Home explains purpose, shows fictional-data notice, displays saved guides count, and includes Start a Guide button.
  - *Status:* Pass

- [x] **T02 — Catalogue search, filter & sort**
  - *Expected:* 20 items across 4 categories; case-insensitive search + category filter + A–Z/Z–A sort + result count + Clear Filters work together.
  - *Status:* Pass

- [x] **T03 — Invalid item ID handling**
  - *Expected:* Opening `questions.html?id=INVALID` shows a clear recovery message instead of crashing.
  - *Status:* Pass

- [x] **T04 — Condition Questions validation & draft**
  - *Expected:* Cannot calculate without answering all 3 questions; draft answers persist in `localStorage` on reload.
  - *Status:* Pass

- [x] **T05 — `R001 Desk Lamp` decision rule (`D3` vs `D1`)**
  - *Expected:* `Risk=No`, `Usable=No`, `Repair=Yes` gives `D3 – Repair Assessment`. Changing `Risk` to `Unknown` gives `D1 – Specialist Advice`.
  - *Status:* Pass

- [x] **T06 — Stale results cleared on answer change**
  - *Expected:* Changing any answer clears previous result and selected centre until user recalculates.
  - *Status:* Pass

- [x] **T07 — My Guides CRUD & max 10 limit**
  - *Expected:* Save (Create), View (Read), Replace with confirmation (Update), Delete with confirmation, and max 10 distinct guides enforced.
  - *Status:* Pass

- [x] **T08 — Centre matching & Directory filters**
  - *Expected:* Matches by both outcome service type AND item category; Directory filters by service type and zone; shows recovery message if none match.
  - *Status:* Pass

- [x] **T09 — Themes, keyboard & `320px` responsive**
  - *Expected:* Light & High-Contrast themes switch cleanly without flash; full keyboard navigation with visible focus; clean reflow at `320px`.
  - *Status:* Pass

- [x] **T10 — Print Report, Reset Demo & rule version**
  - *Expected:* Print Report prints saved guides (or empty notice); Reset Demo clears saved data; outdated rule versions recompute on load.
  - *Status:* Pass

---

## 2. Browser Engine & Accessibility Checks

- [x] **Chrome (Chromium)** — Verified all 6 pages, `fetch()` JSON loading, `localStorage`, and Print preview.
- [x] **Firefox (Gecko)** — Verified all 6 pages, `fetch()` JSON loading, `localStorage`, and High-Contrast theme.
- [x] **Lighthouse Accessibility Audit** — Checked colour contrast, form labels, landmarks, and keyboard focus.

---

## 3. External Peer Usability Testing

- **Peer 1 — Nur Alia Ilma binti Hassan**
  - *From:* Bachelor of Information Systems (Hons.) Information System Engineering

  - *Feedback:* Navigation and 3-step questionnaire were easy to follow; suggested clearer fictional-data notice.
  - *Action Taken:* Kept prominent Demo Notice banner on pages.

- **Peer 2 — Nor Nazreen Farhana binti Hussin**
  - *From:* Bachelor of Information Systems (Hons.) Information System Engineering
  
  - *Feedback:* High-Contrast mode is readable and Print Report layout is clean on mobile and desktop.
  - *Action Taken:* Verified no horizontal overflow at `320px`.