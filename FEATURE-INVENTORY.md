# Feature Inventory and Feature Reconciliation

Generated 2026-12-12. “File 1” is *Islamic-Finance-Learning* (modular learning engine); “File 2” is *Understanding-Islamic-Finance-STANDALONE* (structured product / reference layer). Both were read completely (all script blocks, data files and CSS) before merging.

Legend for **Action**: RETAINED · MERGED · IMPROVED · REPLACED WITH SUPERIOR IMPLEMENTATION · TRUE DUPLICATE REMOVED. **No feature is marked “not retained”.**

## Feature reconciliation table

| Feature | File 1 | File 2 | Final implementation | Action |
| --- | --- | --- | --- | --- |
| Application shell | Top bar, sidebar, drawer, bottom nav, skip link, modal + toast roots | Sidebar with collapse, mobile top bar, backdrop, streak pill, live search dropdown | One shell: F1 landmarks and accessibility + F2 collapsible sidebar, streak pill and search suggestions | MERGED |
| Navigation | 8 groups, Learn sub-menu | 5 groups, flat list | Learn → Practise → Apply → Calculate → Exam → Study → Reference → Personal | IMPROVED |
| Legacy deep links | — | Own route table (#/case-studies, #/crash-course/45 …) | 19 redirect rules keep every File 2 link and every File 1 link working | RETAINED |
| Dashboard | Hero, next-step recommendations, readiness, weak topics, heat map, planner card | Welcome, continue, stats, weak topics, bookmarks, activity, streak | F1 dashboard + streak pill + links to modes, glossary/acronyms, sources | MERGED |
| Chapters / topics | 311 topics, 3 explanation levels, “explain again”, tiers, quick check | 225 topics, Beginner/MBA/Exam levels, source citations | 311 topics; each shows F2’s treatment as level-aware “extended study notes”; F2 sections spanning several topics are cross-linked | MERGED |
| Teach me (guided lesson) | 9-step tutor walk-through | Step-by-step guided lesson | One 9-step Teach me (conditions/principles now include extended notes) | MERGED |
| Source citations | Chapter · section · pages, “view source context” | Section/page citations on records | Both + Sources page: full section/page map with PDF page numbers, appendices, back matter | IMPROVED |
| Glossary | 191 terms + chapter-defined terms | 180 terms + chapter definitions | One glossary (191 terms + chapter terms), both wordings, related terms, pages | MERGED |
| Acronyms | None | 119 (data present) | Acronyms tab with search, A–Z, bookmarks, global search | IMPROVED |
| Concept map | Spine map, concept pages with relationship graph, chapter concept maps | Stage columns, edges on selection, “show all” | Two views over one graph (Course map / Learning flow) and 85 concepts, 249 edges | MERGED |
| Concept hub | Concept pages (rapid-revision card + links) | Name-matched aggregation page | One concept page: card, relationship graph, connected learning (graph) and name-matched mentions | MERGED |
| Flashcards | 498 cards, deck picker, review session | 558 cards, category/chapter picker | 1,053 cards, one engine, decks by scope/chapter/category | MERGED |
| Spaced repetition | SM-2 style: reps, ease, interval, due, lapses, grade | Leitner boxes (5) | One SM-2 scheduler with guard rails (no NaN, negative or impossible values); Leitner history converted | REPLACED WITH SUPERIOR IMPLEMENTATION |
| Question engine | 11 question types incl. matching/ordering/multi/short, explanations, source, objective | mcq/tf/identify/comparison/scenario, multiselect, others self-graded | One engine, 11 types; File 2 ordering / matching converted to real interactive items where structured | MERGED |
| Quiz builder & runner | Presets, builder, results, retry missed | Chapter / mixed / by-type | Presets + builder + browse-by-type + chapter quizzes | MERGED |
| Adaptive practice / weak areas | Ranks by weak topics, missed, unseen | Weighted by chapter accuracy | F1 ranking over the canonical answer history | REPLACED WITH SUPERIOR IMPLEMENTATION |
| Mistakes review / retry | My mistakes page, retry missed | Missed ids in attempts | One mistakes list fed by every answer | MERGED |
| Case studies | 19 cases: 4-step lab with MCQs | 42 cases: prompts + textbook answer + why + takeaway | 61 cases, one lab supporting both formats; filters by kind, chapter, mode; completion tracked | MERGED |
| Comparisons | 25 pairs + any-to-any matrix (12 modes) | 16 comparisons with dimensions | 29 comparisons (12 merged, all rows kept) + 19-mode any-to-any matrix with 21 aspects and focus presets | MERGED |
| Financing modes | Comparison matrix rows, finder results | 19-mode “Products at a glance” matrix | Modes catalogue + a page per mode linked to products, diagrams, cases, numericals, calculators, comparisons, questions and flashcards | MERGED |
| Products / applications | 58 products: catalogue, finder, maps, compare, quiz, numericals | — | Retained; each product links to its financing modes | RETAINED |
| Transaction diagrams | 34 interactive diagrams (parties, steps, rules, pitfalls) | 18 step lists (no parties) | 34 diagrams kept as diagrams; step lists kept as “transaction steps” in extended notes; each diagram links to its mode and products | RETAINED |
| Which mode applies? | 9-node decision tree, 14 results | 10-question tree, 14 results | One finder with two pathways (need / purpose) and 28 results | MERGED |
| Numerical trainer | 33 problem types (12 with textbook figures) with practice variants | — | Retained; results feed the progress model; each numerical linked to topic, product and mode | RETAINED |
| Calculators | 23 calculators / checkers | 6 calculators | 25: F2 features folded in (Murabaha/Musawamah disclosure, sleeping-partner cap), 3 new (Salam discount, Sukuk distribution, Qard vs interest); tenure typo can no longer freeze the page | MERGED |
| Exam centre | Tabs: definitions, short, long, conceptual, difference, scenario, MCQ, viva, rapid, core | Browse by question type + trainer | F1 centre + Answer plans tab (F2 trainer sets) + type browsing on the quiz page | MERGED |
| Answer trainer | 110 prompts: structure, key concepts, points, mistakes | 26 trainer sets | 136 prompts, one trainer | MERGED |
| Rapid revision cards | 54 concept cards | Rapid revision (concept nodes) | One deck of the concepts that have revision cards | RETAINED |
| Timed mock exams | Mock builder, silent answers, timer, review by chapter and level | — | Retained over the merged pool | RETAINED |
| Exam planner | Day-by-day plan from exam date and progress | — | Retained | RETAINED |
| Guided study (45 / 90 / 180) | Item-driven player: countdown, pause, skip, saved position | Segment roadmaps + closing quiz | One player; File 2 segments shown as each plan’s roadmap; state migrated | MERGED |
| Study timer | Persistent Pomodoro / 45 / 60 / custom, header chip, logging | Pomodoro / 45 / 60 / custom | F1 timer (superset) | TRUE DUPLICATE REMOVED |
| Progress & achievements | 11 achievements, streak, heat map, readiness | 16 achievements, streak | 19 achievements (union), one progress model incl. cases, calculators, numericals | MERGED |
| Bookmarks / notes | Typed bookmarks and notes on any item | Bookmarks / notes on topics, concepts, glossary… | One store; File 2 items mapped to canonical ids and working routes | MERGED |
| Search | Full-text index over 10 content types | Live dropdown + results page | One index over 17 content types, hub card for concepts and modes, live dropdown | MERGED |
| Settings | Theme, text size, motion, level, daily goal, name, export/import/reset | Theme, level, reset, export/import | F1 settings + merge/replace import that accepts either earlier application’s export | MERGED |
| Themes | Light / dark / system, no-flash | Light / dark / system | F1 tokens; text-3 and gold tokens darkened to meet 4.5:1 contrast | IMPROVED |
| Accessibility | Skip link, focus trap modals, aria-current/expanded, reduced motion, keyboard flashcards | Skip link, reduced motion | All of F1’s; first Tab stop is the skip link; flashcard Space no longer flips twice; hidden file input labelled | IMPROVED |
| Mobile | Drawer, bottom nav, responsive grids | Backdrop drawer | No horizontal overflow at 375 / 768 px on 39 sampled routes; buttons wrap | IMPROVED |
| Persistence | localStorage “ifl.v1”, no migrations | localStorage “ifl_v1” | Versioned “ifl.v3” (APP_STATE_VERSION 3) with migrations from both, merge, sanitising, corrupt-record backup | REPLACED WITH SUPERIOR IMPLEMENTATION |
| Offline / standalone | Standalone flag + optional service worker over http | Standalone build with a data-URL manifest (start_url ./index.html, icon.svg — not deliverable from one file) | One file, no network requests; deliberately no manifest or service worker | REPLACED WITH SUPERIOR IMPLEMENTATION |
| Print | Printable chapter revision sheet | — | Retained | RETAINED |
| Data loader | Lazy per-chapter script injection | Global aggregation module | One registry (all inlined) + one canonical index / relationship graph (IFL.data) | REPLACED WITH SUPERIOR IMPLEMENTATION |

## Pre-merge inventory summary

| Area | File 1 | File 2 |
| --- | --- | --- |
| Structure | modular source built to one file; ~62 script blocks (18 chapter data files, 8 shared data sets, 26 view/engine modules) | modular source built to one file; 93 script blocks (data files per chapter/type, 22 view modules, 6 core modules) |
| Data | 311 topics, 498 flashcards, 771 questions, 110 exam prompts, 191 glossary terms, 54 concepts, 34 diagrams, 25 comparison pairs + 12-mode matrix, 19 cases, 58 products, 3 study plans | 225 topics, 558 flashcards, 572 questions, 26 trainer sets, 180 glossary terms, 119 acronyms, 64 concept nodes / 124 edges, 16 comparisons, 42 cases, 19 mode profiles, decision tree, 3 study modes, book index |
| Routes | 43 route patterns | 39 route patterns |
| State | `ifl.v1`: topics, answers, attempts, cards (SM-2), reviews, notes, bookmarks, activity, days, timer sessions, guided, exam | `ifl_v1`: progress.{topicsCompleted, questionHistory, quizAttempts, flashcardReviews (Leitner), …}, notes, bookmarks, achievements |
| Storage of PWA | service-worker registration only when served over http | manifest as data-URL with `start_url: "./index.html"` and `icon.svg` |

## Merge matrix for features

| Class | Features |
| --- | --- |
| FILE_1_UNIQUE | Numerical trainer, mock exams, planner, mistakes review, adaptive-practice ranking, transaction diagrams, product catalogue/finder/maps/compare/quiz, rapid revision, answer-trainer tabs, printable sheet, SM-2 scheduler, Teach-me steps as designed |
| FILE_2_UNIQUE | Acronyms data, financing-mode profiles (19), Salam-discount / Sukuk-distribution / Qard-vs-interest calculators, decision tree by purpose, learning-flow concept view, sidebar collapse, streak pill, live search dropdown, book section/page index |
| COMPLEMENTARY | Topics (two independent treatments), cases, comparisons, glossary wordings, exam prompts, study-mode roadmaps |
| TRUE_DUPLICATE | Study timer, dashboard recommendations, bookmarks/notes storage, theme handling, 5 questions, 3 flashcards |
| SAME_CONCEPT_DIFFERENT_IMPLEMENTATION | SRS (SM-2 vs Leitner), question runner, concept map, search, router, store, progress, calculators |
| CONFLICT | 16 data conflicts (chapter study-time estimates ×16; see MERGE-AUDIT-REPORT.md) |
| SHARED_DEPENDENCY | The book’s chapter/part structure, page numbers, terminology |
| LEGACY/COMPATIBILITY | Both storage formats, both route tables, F2 ids (topic, question, flashcard, concept, comparison, mode) |
| UNKNOWN_REQUIRES_REVIEW | none remaining |


## Improvements added after the merge

These are additions on top of the merged feature set. They read and write the same single state record (no new stored fields, APP_STATE_VERSION unchanged) and reuse the existing engines.

| Feature | Where | What it does |
|---|---|---|
| Today’s session | `#/today`, dashboard card, sidebar meter | Four steps derived from the student’s own state: review due flashcards, learn the next topics (count follows the daily goal), practise the weakest topics or missed questions, apply with one case or numerical. A step is ticked only by activity recorded today. |
| Daily goal ring and week chart | dashboard hero, `#/today` | Minutes studied today against the goal set in Settings; seven-day bar chart. |
| Mastery map | dashboard | One tile per chapter, shaded by a blend of topic completion and accuracy on that chapter’s questions. |
| Stat strip | dashboard | Six linked figures replace the eight separate stat cards. |
| Command palette | Ctrl/⌘ + K, or the ⌘K button | Jump to any page, chapter or action, and search all content through the one search index. |
| Lesson shortcuts | topic pages | N next topic, P previous, M mark complete. |
| Reading progress | topic and Teach-me pages | Thin bar under the top bar showing scroll position. |
| Animated transaction diagrams | every diagram (diagram pages, lessons, modes, products) | Play / Pause runs the deal step by step; a token travels along the active arrow and its shape shows what moves (money, goods, a document, ownership, risk). Honours reduced motion. |
| Calculator sliders and charts | `#/tools` and calculators inside lessons | Every numeric input has a slider; 14 calculators draw a live chart (part-to-whole bar, labelled bars, or a line chart with a scrubber) from the same formulas. Values are always printed as text beside the marks. |
| Build the deal | `#/play/build` | The steps of any of the 34 transaction diagrams are shuffled; the student rebuilds the order, then watches it play. |
| Term match | `#/play/match` | Six glossary terms against their definitions, by category; fewest wrong guesses wins. |
| Sort the instruments | `#/play/sort` | Classify financing modes by how the financier earns or by contract family; feedback is the mode’s own profile text. |

## Author credit, copyright and terms of use

Every page of both files ends with the same footer: the designer credit (Arslan Ahmad, with email), the academic affiliation (MBA (Finance) Student | Bahria University, Islamabad), the copyright line (© 2026 Arslan Ahmad. All rights reserved.) and the freeware terms (free to use, share and redistribute unmodified with all credits and notices kept; modification, rebranding, removal of credits or commercial resale need the author’s prior written permission). The footer sits outside the page view, so no route can drop it; it is kept in print. The same notice is written at the top of each built file’s source, with `author` and `copyright` meta tags.

## Companion build: Practice Lab

`Islamic-Finance-Practice-Lab.html` (about 0.7 MB) is a second single-file app containing only the transaction diagrams, the three games, the numericals trainer and the calculators. It is built from the same modules (`node tools/build-standalone.js --lab`, shell in `merged-src/lite/`), so both files stay in step. It ships only the diagram, glossary, mode, concept and course-index data; links to lessons and other pages of the full system are shown as plain text. It stores its scores under its own key (`ifl.lab.v3`) and never reads, converts or writes the full system’s record.

### Practice Lab design

The Lab has its own visual layer (`lite/lite.css`, `lite/lab-pre.js`, `lite/lab-art.js`, `lite/lab-views.js`). The full learning system now uses the same layer plus its own additions (see “Full learning system design” below), so the two files look like one family.

| Area | What the student sees |
|---|---|
| Header | “Practice Lab · Islamic Finance” with its own logo (the author’s name is not in the header; the book is cited at the foot of the home page and on each diagram). Five colour-coded sections; on phones and tablets they become a bottom tab bar. Light, dark and system themes. |
| Section colours | Home indigo, Diagrams teal, Games violet, Numericals orange, Calculators blue — used for the banner, buttons, focus rings and progress. Colour always sits next to a label, icon or shape. |
| Banners | Every page opens with a banner: title, short lede, live counts (structures, problem types, tools, what the student has done) and a small animated illustration. |
| Home | Hero, four progress rings, the four-step learning path (watch → build → work it out → experiment), “Up next for you” picked from unfinished work, and a legend for reading diagrams. |
| Diagrams | Gallery grouped into six families (Sales, Forward sales, Leasing, Partnerships, Capital markets & funds, Services & support) with miniature flow thumbnails, family filter and search. In the viewer, arrows and travelling tokens are coloured by what moves (money, goods, contract, ownership, risk), each party carries a role icon, step labels are moved clear of party boxes, and the page adds the mode’s profile “at a glance”, links to the matching game, calculators and numericals, and previous/next paging. |
| Games | Illustrated game cards with progress; the deal picker shows thumbnails, solved state and a family filter; score rings. |
| Numericals | Given figures as tiles, answer rows, numbered working, category filter with per-category progress, and a link to the structure behind each problem. |
| Calculators | Grouped and colour-coded tool cards (tried / chart badges), a highlighted result, numbered working, and sliders whose track fills as they move; “See the structure” links to the matching diagram. |
| Motion | Gentle page and card entrances, flowing arrows in illustrations; everything is switched off by the system “reduce motion” setting. |

### Full learning system design

The full system loads the Lab's design layer and adds `ui.css`, `modules/ui-pre.js`, `modules/ui-art.js` and `modules/ui-views.js`. These only add presentation: each page is first built by its own view (same content, routes, data and logic), then decorated with colour, icons and illustrations.

| Area | What the student sees |
|---|---|
| Header | “Islamic Finance · MBA Learning System” beside a new inline logo (open book, coin and gradient); the author’s name is no longer in the header or the dashboard eyebrow (the book is still cited in the sidebar foot, on the sources page and on every lesson). Rounded search pill with an icon, streak pill, and a theme button that shows a sun, moon or monitor for the current setting. On phones the idle timer button folds away so the search box keeps its width. |
| Section colours | Nine sections, each with its own colour in light and dark themes: Home indigo, Learn teal, Practise violet, Apply orange, Calculate blue, Exam rose, Study amber, Reference slate, Personal fuchsia. The colour drives the page banner, buttons, focus rings, tabs, chips and progress bars, and always sits next to a label, icon or shape. |
| Sidebar | Glass panel; each group has a coloured label dot, every link an icon in a tinted tile; the current page fills with its section colour and is scrolled into view; the three textbook parts carry their own colour dots. |
| Phone and tablet tab bar | A floating bar (Home, Learn, Apply, Cards, Quiz, Exam) with icon tiles, 44 px+ targets and the current tab in its section colour; the footer scrolls clear of it. |
| Banners | Every page opens with a banner: eyebrow, title, lede, actions and a small illustration chosen for the page (book, quiz card, flashcards, checklist, chart, network, letters, clock, or an icon composition for modes, products, cases, comparisons, finder, mock, planner, guided study, search, sources, settings and saved items). Chapter and Today pages use a coloured header card; topic pages a calm reading header without art. |
| Dashboard | Gradient hero with an illustration and progress rings; “Explore the course” launchers for the eight areas with live counts; icon statistics; the mastery map coloured by textbook part (I teal, II blue, III violet); study tools as icon tiles. |
| Learning | Part headers with numeral badges; chapter cards with a part-coloured number tile, bar and progress; lessons with a softer intuition panel, numbered steps, definition cards, colour-coded right/wrong panels and a frosted level switch. |
| Practice | Question cards with a gradient top edge and lettered option keys that turn green or red; flashcards with a tinted, shadowed face and coloured Again / Hard / Good / Easy buttons; game cards with gradient icons. |
| Apply and reference | Modes and products coloured by category (filter chips, badges and banners), striped tables with a tinted header, open accordions outlined in the section colour, glossary A–Z keys and hover rows. |
| Exam and study | Frosted mock and guided-study bars, gradient countdown and timer digits, revision cards with a coloured top edge. |
| Motion | Gentle page, card and tile entrances and floating illustrations; all of it stops under the system “reduce motion” setting or the app’s own Motion: Reduced setting. |
| Print | Banners and launchers lose their art and colour fills; the footer notice is kept. |

### Reference numbers, indexes and navigation

Every learning resource has one reference number, assigned by `modules/refs.js` from the fixed order of the course data (grouped the way each section lists it). Numbers never change with filters, progress or device, and the Practice Lab uses exactly the same D, G, N and T numbers, so teachers and study groups can say “open D07” or “answer Q9.12” in either file.

| Resource | Code | Count | Numbered by | Index lives on |
|---|---|---|---|---|
| Chapters | Ch 1–Ch 18 | 18 | book order | Contents and index; Learn |
| Transaction diagrams | D01–D34 | 34 | contract family (Sales, Forward sales, Leasing, Partnerships, Capital markets, Services) | /diagrams (both files) |
| Learning games | G01–G03 | 3 | Build the deal, Term match, Sort the instruments | /play (both files) |
| Numericals | N01–N33 | 33 | category | /numericals (both files) |
| Calculators and checkers | T01–T25 | 25 | tool group | /tools (both files) |
| Case studies | CS01–CS61 | 61 | chapter, then textbook → practice → scenario | /cases |
| Financing modes | M01–M19 | 19 | data order | /modes |
| Products | P01–P58 | 58 | catalogue category (Box 8.2 order) | /products |
| Comparisons | CP01–CP29 | 29 | data order | /compare |
| Concepts | CN01–CN85 | 85 | concept list order | /concepts |
| Exam questions | E1.1 … | 136 | within each chapter | /exam/trainer |
| Questions | Q1.1 … | 1338 | within each chapter | quiz hub ranges, chapter pages |
| Flashcards | F1.1 … | 1053 | within each chapter | flashcard hub ranges, chapter pages |

| Feature | What the student sees |
|---|---|
| Codes everywhere | A coloured code badge (one colour per kind) on every card, list row, table row, comparison, revision card, quiz question header, flashcard face and search result. |
| Section index | On each section page a collapsible “Index of …” panel: progress ring, done / to go counts, search by number or title (a bare number such as 7 opens item 7), group chips, All / To do / Done filter, every entry a link with its status mark. It opens from `?view=index` and remembers whether it was open. |
| Item pages | A reference bar under the heading (code, “Diagram 07 of 34”, previous / next, Index, and a jump list of every item), and at the end Previous / Back to index / Next cards with titles. Chapters page Ch 1 → Ch 18 the same way and list their own Q, F, E and CS ranges with progress. |
| Contents and index | A new page (sidebar → Reference, the Lab’s nav, the dashboard and Lab home, the command palette): a find box that understands codes (D07, d7, “diagram 7”, CS12, Q9.12, E9.3), one tile per kind with its range and progress, the textbook contents with each chapter’s ranges, every section index, and a legend of the codes. |
| Search | Typing a code in search or in the command palette opens that item directly; content results carry their codes; list search boxes (cases, modes, products, diagrams, deals) accept codes. |
| Progress | Done means: diagram watched to its last step (or deal rebuilt), game played, numerical solved, tool tried, case worked through, exam question attempted, question answered correctly, flashcard reviewed; modes, products, comparisons and concepts count once opened. |

The default theme is now **Light** for new visitors: dark text on a soft off-white (#f4f6fb) reads best for long textbook passages, projects well in classrooms and prints cleanly. Dark and System remain one click away (theme button or Settings). Records saved before this change held “System” only because it was the old default, so they move to Light once; a theme chosen from now on, including System, is kept (`settings.themeSet`).

The numbering adds one optional state field, `seen` (kind → id → {t, done}): when a numbered item was first opened and, for diagrams, watched to the end. It defaults to an empty object and is merged on import, so older records and exports load unchanged and APP_STATE_VERSION stays 3.

The games add one optional field to the state record, `games` (game → key → {best, n, ts}). It defaults to an empty object, so older saved records and exports load unchanged and APP_STATE_VERSION stays 3. No course content was added or altered: every game is generated from existing diagram, glossary and mode records.
