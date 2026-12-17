# Repair & Recycle Decision Guide (ITT588 Group Project)

A simple, responsive educational front-end project built with **HTML, CSS, JavaScript, and Bootstrap 5.3.3** for **ITT588 Front-End Technologies** (Semester 4, Universiti Teknologi MARA).

> **Educational & Fictional Data Notice:** All 20 items, eligibility flags, and 12 referral centres in this project are fictional classroom demo data. This app does not certify safety, diagnose electrical faults, provide repair/dismantling instructions, or confirm real-world waste acceptance.

- **Live Web App:** https://fixandcycle.haroapp.site
- **Canva Presentation:** https://www.canva.com/design/DAHd0WqN1ro/RwaPj06-ym0421Gj6ipplQ/edit

---

## Group Members

- **Group:** `Group 05 (Class CS2514A)`
- **Member 1:** MUHAMMAD HARIS BIN KAMARUL (`2026119941`) — HTML Structure, Bootstrap Layout & Themes
- **Member 2:** NADRATUL NAJWA BINTI ENCIK IBRAHIM (`2026121447`) — JSON Seed Data, Filters & Decision Rules
- **Member 3:** NUR DAMIA MAISARAH BINTI DZULKARNAIN (`2026124357`) — localStorage Persistence, Print CSS & Validation
- **Member 4:** MUHAMMAD SUFI BIN SHAMSUDIN (`2026138281`) — Testing, Accessibility Check & Canva Slides

---

## Technology Used

- **HTML5, CSS3 & JavaScript** (6 separate HTML pages, no build step or `npm` required)
- **Bootstrap `5.3.3`** (bundled locally in `css/bootstrap.min.css`)

---

## How to Run Locally

Because the app loads JSON files from `data/` using `fetch()`, open it through a local web server rather than double-clicking `.html` files directly:

- **Option 1 (VS Code Live Server):** Open this folder in VS Code, right-click `index.html`, and click **Open with Live Server**.
- **Option 2 (Python local server):**
  ```powershell
  python -m http.server 8000
  ```
  Then open `http://localhost:8000` in your browser.

---

## Hosting on Plesk Panel

1. Zip all site files and folders (`index.html`, `catalogue.html`, `questions.html`, `results.html`, `directory.html`, `about.html`, `css/`, `js/`, `data/`, `images/`, and `README.md`).
2. Log in to **Plesk Panel** -> **Files** -> open **`httpdocs/`** (or a subfolder inside `httpdocs/`, e.g., `httpdocs/itt588/`).
3. Click **Upload**, upload the ZIP, and click **Extract Files**.
4. Make sure `index.html` and the `css/`, `js/`, `data/`, and `images/` folders sit at the top of that target folder.
5. Open your domain/URL and check DevTools (`F12` -> Network) to confirm all `.html`, `.css`, `.js`, `.json`, and `.svg` files return `200 OK`.

---

## How to Reset Demo Data

- Click **Reset Demo** in the top navigation bar and confirm, **or**
- Open Browser DevTools -> Application -> Local Storage -> delete `itt588.repairguide.v1.preferences` and `itt588.repairguide.v1.guides`.

---

## Project Directory

```text
├── index.html          # Page 1: Home
├── catalogue.html      # Page 2: Item Catalogue (20 fictional items)
├── questions.html      # Page 3: Condition Questions (3 required questions)
├── results.html        # Page 4: Results, My Guides & Printable Report
├── directory.html      # Page 5: Centre Directory (12 fictional centres)
├── about.html          # Page 6: About & Help
├── README.md           # Setup, run, Plesk hosting & reset notes
├── css/
│   ├── bootstrap.min.css
│   └── styles.css
├── js/
│   └── main.js
├── data/
│   ├── items.json
│   ├── centres.json
│   └── rules.json
└── images/
    ├── favicon.svg
    ├── electrical-items.svg
    ├── paper-cardboard.svg
    ├── plastic-items.svg
    └── textiles.svg
```

