# sql-python-prep

SQL Interview Lab is a mobile-friendly practice site for business analyst SQL interviews. It runs SQLite in your browser and stores progress locally. No sign-in or server-side data is required.

## Study path

| Level | Topics |
| --- | --- |
| Foundations | SELECT, filtering, NULLs, date boundaries, grouping and rates |
| Intermediate | Joins and fanout, subqueries, CTEs, recursion, set operations and window functions |
| Analyst cases | Gross and net revenue, AOV, funnels, cohorts, retention, SLA, date spines and inventory |
| Production SQL | Quality and freshness tests, deduplication, sargability, plans, partitioning, isolation, privacy and interview case studies |

The 13 modules contain 130 practice questions: multiple choice, fill the blanks and full SQL. Each includes an explanation or worked answer. Practice alongside the table schema and sample rows; review missed questions and bookmarks; then take a separate eight-question timed or untimed mock interview.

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
