# sql-python-prep

SQL Interview Lab is a mobile-friendly practice site for business analyst SQL interviews. It runs SQLite in your browser and stores progress locally. No sign-in or server-side data is required.

## Study path

| Level | Topics |
| --- | --- |
| Foundations (60 questions) | Rows, tables, keys, first SELECT and WHERE, sorting, NULL, text and dates, casts, CASE, grouping and rates |
| Intermediate (40 questions) | Join cardinality and fanout, subqueries, CTEs, recursion, set operations, pivots, totals and window functions |
| Analyst cases (40 questions) | Revenue, refunds, funnels, cohorts, retention, experiments, period comparisons, SLA, date spines and weighted metrics |
| Production SQL (50 questions) | Quality and freshness tests, deduplication, plans and indexes, partitioning, transactions, views, privacy, backfills and end-to-end cases |

Start with **Guided lessons** if you have never written a query. Six modules cover reading a table, filtering and sorting, combining rules, calculations, grouping, and joins. Each starts with plain-language notes and an example, follows with short drills, and ends with three new interview questions on skills taught in that module or earlier. Finish that module’s drills to unlock its interview. The 27 drills share progress with the question bank; the 18 module interview questions are tracked separately.

The 19 modules contain 190 practice questions: multiple choice, fill the blanks and full SQL. Each exercise includes an explanation or worked answer. Practice alongside the table schema and sample rows; review missed questions and bookmarks; then take a separate eight-question timed or untimed mock interview.

Full SQL and fill-in answers are judged by result shape, values and duplicate counts across two fictional datasets. Order is scored where requested; column aliases are not. SQL runs read-only in a Web Worker with a timeout. The grader checks the result rather than enforcing a specific syntax or proving correctness for every possible dataset. Production writes, access rules and warehouse settings appear as conceptual exercises.

## Run locally

Requires Node.js 22 or newer.

```sh
npm ci
npm test
npm run dev
```

Open `http://127.0.0.1:4173/`. Build a static copy with `npm run build`. The result is in `dist/`, including the bundled SQLite runtime.

With the dev server running and Google Chrome installed, run `npm run test:browser` for desktop and mobile end-to-end checks.

## Publish on GitHub Pages

In the repository, go to **Settings → Pages** and select **GitHub Actions** under **Build and deployment**. The checked-in workflow tests, builds and deploys on pushes to `main`. Run **Publish SQL Interview Lab** from the **Actions** tab if the first push happened before Pages was enabled.

## Browser data

Drafts, bookmarks, attempts and mock scores are saved in `localStorage` under `sql-python-prep:progress:v1`. They stay with that site and browser profile. Clearing site data or using another browser starts a new record. The Review screen can export your data as JSON or reset your progress.
