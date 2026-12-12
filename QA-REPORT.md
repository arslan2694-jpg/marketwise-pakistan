# QA Report

Generated 2026-12-12. All suites live in `merged-src/tools/qa/` and run against the built single file in headless Chromium (`file://`). Result files (`*-result.json`) sit next to the scripts.

| Suite | What it checks | Result |
| --- | --- | --- |
| Reference integrity (`tools/check-integrity.js`) | ids, dangling references, question / flashcard / case / diagram / comparison / finder / study-plan structure, alias targets, graph endpoints | **0 problems** |
| Static QA (`static.js`) | markup balance, duplicate ids, aria targets, script syntax, external dependencies, duplicate routes, single engines | **13/13 pass** |
| Lint (ESLint, `no-undef` etc.) | undefined variables, redeclarations, dead code, duplicate keys/cases over 49 source files | **0 errors** |
| Route crawler (`crawl.js`) | every route and every record page (1151 visited: all topics, chapters × tabs, cases, modes, products, diagrams, concepts, comparisons, exam prompts, numericals, calculators, plans), plus every internal link found on them | **0 problem pages; 3148 unique internal links found, 2097 extra visited, 0 broken; 0 JS/console errors** |
| Interactive flows 1 (`flows.js`) | search (21 terms incl. all required), all 11 question types answered correctly through the UI, flashcards, SRS fuzz (20,000 grades), mock exam, both case formats, both finder pathways, all 3 guided plans, all 25 calculators (default/zero/negative), all 33 numerical generators (textbook + 40 seeds), bookmarks/notes/theme, persistence, **no network requests** | **75/75 pass** |
| Interactive flows 2 (`flows2.js`) | learning journey, extended notes and level switch, Teach me, diagram stepping, modes catalogue/compare, both concept-map views, glossary/acronyms, settings, export/import UI, skip link, modal focus trap, Escape/focus return, single flashcard flip | **33/33 pass** |
| Interactive flows 3 (`flows3.js`) | daily session (each step completes from real activity; yesterday’s work does not count), mastery map, stat strip, command palette (open, filter, content search, arrow keys, Enter, Escape, focus return, actions), lesson shortcuts N / P / M, reading-progress bar, 390 px overflow | **34/34 pass** |
| Interactive flows 4 (`flows4.js`) | animated diagrams (token motion, Play/Pause, reduced motion, all 34 render), calculator sliders and charts (two-way sync, textbook figures intact, no NaN on edge inputs), the three games (wrong and right paths, scoring, storage, export/import), 390 px overflow in dark theme | **39/39 pass** |
| Practice Lab (`lab.js`) | the companion file `Islamic-Finance-Practice-Lab.html`: all 168 pages render, no link leaves the lab, diagrams play, the three games, numericals and calculators work, own storage key, reload persistence, no overflow at 390 / 768 px, bottom tab bar on phones, header without the author’s name, section banners and accents, diagram role icons and paging, gallery / picker / numerical filters, slider fill, text contrast ≥ 4.5:1 on every Lab page in light and dark, reduced motion, no network requests | **28/28 pass** |
| Author credit and terms (`footer.js`) | both files: the designer credit, academic affiliation, copyright line and freeware terms are under every page (40 routes of the full system, 101 of the Lab), complete, in order and visible; inside the screen and readable at 320 / 390 / 768 / 1024 / 1440 px in light and dark; kept in print; also written in each file’s source (top comment, author and copyright meta tags) | **10/10 pass** |
| Full-system design (`design.js`) | header without the author’s name, brand and logo; nine section colours (35 routes) and distinct accents; every page opens with a banner or header card; illustrations hidden from assistive technology; current sidebar link in view; eight dashboard launchers with live counts and working targets; part colours; theme-button icons; WCAG AA text contrast measured on rendered pages (light and dark, desktop and phone, including text on gradients, every mode-category colour and filter state); reduced motion (system and app setting); phone tab bar targets; footer clear of the tab bar; no overflow at 320–1440 px | **22/22 pass** |
| Migration (`migrate.js`) | File 2 state, File 1 state, both, imports of raw/own exports, unknown-file rejection, corrupt record, blocked storage | **32/32 pass** |
| Calculations (`calc.js`) | 27 independently computed expected values (formulas re-derived in the test, not read from the app) + edge inputs (0, −1, 1e12, 0.005; non-numeric input is coerced to 0 by the input handler) on every calculator | **27/27 values correct; edge inputs: 0 problems** |
| Responsive / accessibility (`responsive.js`) | horizontal overflow at 375 / 768 / 1280 px (light + dark) on 39 routes, unlabeled controls, tap targets, drawer, contrast of 13 token pairs in both themes | **overflow 0 · unlabeled 0 · small targets 0 · contrast all ≥ 4.5:1** |
| Zero-loss (`zero-loss.js`) | every string of every File 1 and File 2 record found in the canonical data | **52813 strings, 0 unexplained** |

## Coverage against the requested runtime checklist
Home/dashboard ✓ · navigation ✓ · search ✓ · chapters ✓ · topics ✓ · glossary ✓ · acronyms ✓ · concept map ✓ (two views) · flashcards ✓ · SRS ✓ · questions (MCQ, true/false, multi-select, short answer, scenarios, matching, ordering, definition, identify, comparison, application) ✓ · cases ✓ · products ✓ · financing modes ✓ · diagrams ✓ · numericals ✓ · calculators ✓ · comparisons ✓ · guided study ✓ · adaptive practice ✓ (route crawler + question flows) · mistakes ✓ · rapid revision ✓ · mock exams ✓ · exam timer ✓ (mock timer; auto-submit path exercised via the submit path) · exam planner ✓ (route crawl) · progress ✓ · bookmarks ✓ · notes ✓ · settings ✓ · themes ✓ · mobile navigation ✓ · responsive layout ✓ · offline loading ✓ (zero network requests).

## Search integrity (representative terms)
Murabaha, Musharakah, Mudarabah, Ijarah, Salam, Istisna'a, Sukuk, Takaful, Tawarruq, Kafalah, Qard Hasan, AAOIFI, SPV, Hamish Jiddiyah, sleeping partner, weightage, Wakalah, Hawalah, Rahn, Gharar, Riba all return results. The “Murabaha” search returns Topic, Financing mode, Product, Transaction diagram, Case study, Numerical, Calculator, Comparison, Question, Flashcard, Concept and Glossary hits and opens the connected-learning hub (mode → products, diagrams, cases, numericals, calculators, comparisons, questions, flashcards).

## Console error audit
Zero `pageerror` / `console.error` events across the crawler, both interactive suites, migration and responsive runs.

## Performance
First render 272 ms (DOMContentLoaded 240 ms) for a 5.96 MB file; search index build 24 ms, query 4 ms; topic page 41 ms; JS heap 31.6 MB; 1349 DOM nodes on the dashboard. Optimisations: indexes built once, question pool cached, glossary renders 100 entries at a time, all data synchronous (no lazy script injection).

## Known limitations of the QA
Chromium only; no manual screen-reader or real-device testing; the calculators’ *rules* (e.g. tradability thresholds) are the book’s as encoded in File 1 and were not re-litigated — only the arithmetic and structure were verified independently.
