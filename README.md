# QA Quest

A story-driven browser game with separate career worlds. **QA World** teaches a manual tester SQL and database testing, API testing, UI automation with Selenium and Java, modern UI automation with Playwright and TypeScript, and performance testing with k6, from the basics to senior-level topics. **Data World** starts a data engineering path with real Python, and will grow into S3, Lambda, PySpark, AWS Glue and a data warehouse. A Dev World comes later. Every screen is in English with Marathi directly below. Full design: the "QA Quest — Learning Game PRD" doc.

## Run it

You need [Node.js](https://nodejs.org/) 22.6 or newer (it comes with npm) and Git. Everything runs in the browser: there is no server, database or account to set up.

```bash
git clone https://github.com/ShubhamDigole/learning-lab.git
cd learning-lab
npm install        # first time only, takes a minute or two
npm run dev        # then open http://localhost:5173 in Chrome, Edge or Firefox
```

Stop it with `Ctrl + C` in the terminal. Progress is saved in your browser, so you can close the tab and continue later on the same computer and browser.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds a production version into `dist/` |
| `npm run preview` | Serves that production build at http://localhost:4173 |
| `npm run check:content` | Runs every lesson's answers, scripts and tests to prove they still work (takes a few minutes) |
| `npm run check:content -- --only=pw1-,pf` | The same check for some lessons only (lesson ids starting with these) |

If `npm run dev` says the port is busy, it picks the next free one (for example 5174); use the address it prints.

## Every lesson, seven steps

1. **Real life**: an everyday example you play yourself (drag, sort, order or guess) or watch as an animation, no code
2. **How it solves the problem**: the client's problem, and how this SQL tool fixes it
3. **Lesson**: the idea in plain words
4. **Syntax**: template, what each part means, annotated example, common mistake
5. **Practice**: hands-on queries in a live in-browser Postgres
6. **Exam**: 4 graded questions, 3 to pass, shuffled on retake
7. **Recap**: saved to the Case Journal and reused in Daily Standups

## The testing basics track (7 lessons, no code)

| Level | Client | Topics |
| --- | --- | --- |
| Testing basics | FunFrontier | Test cases, equivalence classes, decision tables, smoke/retest/regression, bug reports, severity and priority, boss "The Grand Opening" |

Practice uses two extra task types: **bug hunt** (tap everything on a pretend page that breaks the spec) and **card sorting** (drag, or tap a card and then a box).

## The SQL track (30 lessons)

| Level | Client | Topics |
| --- | --- | --- |
| Prologue | Kestrel HQ | Boundary values |
| Start here | ShopSprout | What is a database? What is SQL, and why do testers use it? (no prior knowledge) |
| SQL 1 Foundations | ShopSprout | SELECT/WHERE, ORDER BY/LIMIT, DISTINCT/AS, COUNT/GROUP BY/HAVING, SUM/AVG/MIN/MAX, HAVING in depth, INNER JOIN, LEFT JOIN + IS NULL, boss |
| SQL 2 Intermediate | BazaarHub feed | NULL/COALESCE, IN/BETWEEN/LIKE, CASE, text functions, dates & intervals, subqueries/EXISTS, multi-table/FULL/self joins, duplicates & constraints, CREATE TABLE/ALTER/views, INSERT/UPDATE & transactions, boss |
| SQL 3 Advanced | Ledgerly Bank | CTEs, ROW_NUMBER/RANK, LAG/LEAD, running totals, UNION/INTERSECT/EXCEPT, EXPLAIN & indexes, boss |

## The API track (17 lessons)

| Level | Client | Topics |
| --- | --- | --- |
| Start here | TiffinGo | What is an API? Request, response and the URL |
| API 1 Foundations | TiffinGo | HTTP methods, status codes, reading JSON, path and query parameters, body and headers, tokens/401/403, boss |
| API 2 Like a Pro | TiffinGo Pay | Negative testing, automated checks with pm.test, chaining requests, schema/contract testing, idempotency, pagination and response time, cross-checking the API with SQL, boss |

Practice happens in a Postman-style console against a practice API that runs inside the browser (no network). It has 10 planted bugs for the learner to find: a broken veg filter, qty 0 accepted, a coupon that makes totals negative, other customers' orders readable, double charges without an idempotency key, a pagination repeat, a contract break, a slow search, a failing endpoint and an unprotected internal endpoint. Test-writing tasks grade your Postman tests by planting bugs in the response: your tests must pass on the real answer and catch every planted bug.

The practice API's orders and payments are mirrored into the in-browser Postgres (`tg_orders`, `tg_order_items`, `tg_payments`), so a lesson can prove with SQL what an API call really stored.

## The Selenium + Java track (15 lessons)

| Level | Client | Topics |
| --- | --- | --- |
| Start here | CareBridge | What test automation and Selenium are, just enough Java |
| Selenium 1 Foundations | CareBridge | First test, locators, XPath and stable locators, interactions, assertions, waits, boss |
| Selenium 2 Like a Pro | CareBridge Labs | Page Object Model, lists and loops, alerts and stale elements, TestNG setup and DataProvider, flaky tests and SoftAssert, boss |

She writes real Java in an editor next to a practice browser showing CareBridge, a small clinic web app. Run plays the script with a robot cursor that highlights each element it finds, clicks or types into, while a TestNG-style log shows every command. The Java is interpreted in the browser (a Selenium-sized subset: variables, loops, classes for page objects, TestNG annotations and data providers), and the WebDriver look-alike throws the real Selenium exceptions with their real messages. The app has 13 switchable bugs; Submit re-runs her test against buggy builds and it passes only if it catches them.

## The Playwright + TypeScript track

| Level | Client | Topics |
| --- | --- | --- |
| Start here | SkyHop Airlines | Meet Playwright, just enough TypeScript |
| Playwright 1 Foundations | SkyHop Airlines | First test, user-facing locators and strict mode, actions, web-first assertions and auto-waiting, lists and filters, boss "Lost Luggage" |
| Playwright 2 Like a Pro | SkyHop Ops | Hooks and Page Object Model, network watching and mocking, API testing with `request` plus UI, dialogs, debugging and CI, boss "The Release Gate" |

She writes real TypeScript (types are stripped with sucrase) beside a practice browser showing SkyHop, an airline site with search, seats, payment, trips, check-in and a baggage tracker. A Playwright look-alike runs the spec: locators auto-wait and are strict, assertions retry, `page.route` mocks the site's network, `request` calls its API, and errors use Playwright's real wording. A missing `await` is caught and explained. The site has 15 switchable bugs; Submit re-runs her test against buggy builds.

## The performance track (k6)

| Level | Client | Topics |
| --- | --- | --- |
| Start here | StageDoor | What performance testing is, reading the numbers (averages vs percentiles) |
| Performance 1 Foundations | StageDoor | First k6 script, checks, think time and stages, thresholds and tags, boss "The Flash Sale" |
| Performance 2 Like a Pro | StageDoor Live | Stress and spike tests, soak tests, real data and correlation, arrival-rate scenarios and JMeter, boss "Opening Night" |

She writes real k6 scripts. The lab simulates them against a model of the StageDoor ticketing server (a pool of web workers, a small payment-gateway pool, load shedding) in simulated time, so a 20-minute soak test finishes in about a second. Each k6 iteration replays its earlier responses so every request reaches the server in true time order, which makes queueing, slowdowns and errors behave realistically. The run plays back as a live chart, then shows the real k6 end-of-test summary with thresholds. Six switchable performance problems (no cache, slow seat map, small payment pool, memory leak, slow login, errors under load) must be caught by her thresholds.

After the prologue, every QA track can be played in any order.

## Data World

Switch worlds with the tabs in the top bar; each world has its own map, prologue and ranks.

| Level | Client | Topics |
| --- | --- | --- |
| Start here | Kestrel Data | What a data engineer does (pipelines, lakes, ETL, warehouses), your first Python program |
| Python 1 Foundations | ChaiCart | Values and f-strings, lists and loops, if and bad orders, dictionaries, functions with assert, boss "The Messy Order Book" |
| Python 2 Real Data | KisanMandi | Files and CSV, JSON, errors and quarantined rows, cleaning, grouping and summarising, boss "The Mandi Files" (a mini ETL) |
| S3 Data Lake | ChaiCart Cloud | Cloud storage and first bucket, keys/prefixes/pagination, data lake design (zones, Hive partitions, Parquet), security (IAM, bucket policies, Block Public Access, encryption, presigned URLs), versioning/storage classes/lifecycle, boss "The Lake of Receipts" |
| Serverless with Lambda | ChaiCart Cloud | First Lambda (handler, event, context, logs, limits), S3 events trigger Lambda, errors/retries/idempotency, configuration and performance (env vars, memory, cold starts, concurrency, IAM role), boss "The 2 a.m. File" |
| PySpark | ChaiCart Analytics | Driver, executors and partitions, select/filter/withColumn, reading files and schemas, groupBy, joins and broadcast, shuffles and windows, boss |
| Glue ETL | KisanMandi Cloud | Crawlers and the Data Catalog, first Glue job, DynamicFrames, bookmarks, triggers and failures, boss |
| Data warehouse | KisanMandi HQ | OLTP vs OLAP, facts/dimensions/grain, star queries, slowly changing dimensions, staging, upserts and reconciliation, boss |

The Python lab runs real Python 3.14 in the browser (Pyodide, served from this app so it works offline) inside a background worker, so an endless loop is stopped after 10 seconds instead of freezing the page. Data files appear above the editor. Submit checks the printed output and hidden checks on her variables, then re-runs the same code on hidden data sets (an empty row, a new market, a duplicate) so only general, robust code passes.

For the AWS chapters the lab also simulates an AWS account (`src/python/aws.ts`): real `boto3` code runs against an in-memory S3 (buckets, keys, listing and paginators, versioning and delete markers, lifecycle, bucket policies, Block Public Access, encryption, presigned URLs, event notifications) with AWS's real error codes, and a Lambda runtime that invokes her `lambda_handler(event, context)` with real-shaped S3 events and writes CloudWatch-style logs (cold and warm starts, billed duration, timeouts, async retries, on-failure destinations, recursive loop detection). An AWS console panel under the output shows the buckets as a folder tree, the Lambda logs and every API call.

The PySpark and Glue labs run real PySpark and `awsglue` style code against a look-alike written for this lab (`src/python/spark.ts`), following Spark 4.1 with ANSI mode on. It is a simulation: everything runs in one process, "Parquet" files are readable text, `explain()` plans and file sizes are simplified, and the date is fixed at 2026-11-24. Most Spark answers were compared with real PySpark; file writes and all of Glue follow the documentation only. Anything unsupported (most of the RDD API, pandas, pivot, streaming, Delta/Iceberg, Glue workflows, Data Quality, JDBC) stops with a "not in this lab" error instead of guessing.

The warehouse lessons are SQL on a small star schema in the in-browser Postgres (`src/db/dwh-seed.ts`).

**Interview corner:** every lesson ends with interview questions and model answers (bilingual). The Journal's **Interview prep** tab collects the answers from finished levels, with search. The S3 and Lambda answers were checked against AWS documentation as of November 2026; questions for the other older tracks are in `src/content/interviews-qa.ts` and `interviews-data.ts`.

Incident files: TSB 2018 (SQL), Optus 2022 (API), HealthCare.gov 2013 (Selenium), Citibank 2020 (Playwright), Ticketmaster 2022 (performance) and Capital One 2019 (S3 and IAM), each with an animated replay, then "rewind and catch it".

## Look and feel

Sound: short synthesized jingles for right and wrong answers, a fanfare when a level is passed, and soft generated background music. The top bar has Sound and Music switches.

The map is a quest map: each track's buildings sit on a winding trail with your avatar on it, and each building opens its own level trail (levels on a path, stars, a pulsing "you are here" level, the boss, incident files on side branches and a rank trophy at the end).


Every story moment plays on an illustrated background matching the topic (shop, bank, library, wedding hall, railway station and 9 more, drawn in `src/components/Backdrop.tsx`). The cast stands on stage and the speaker's mouth moves while the line types out. Lessons have a sticky action bar so Back and Next are always visible. Design guidance lives in `.claude/skills/frontend-design` (Anthropic's frontend-design skill, Apache 2.0).

## How it works

- `src/db/seed.ts`: deterministic data for all three clients, loaded into **PGlite** (Postgres in WebAssembly).
- `src/db/compare.ts`: grades by result set, so any correct query passes.
- `src/api/server.ts`: the TiffinGo practice API (data in `src/api/data.ts`), `src/api/grade.ts` grades requests, `src/api/pm.ts` runs Postman-style tests, `src/api/mutants.ts` plants bugs for test tasks.
- `src/selenium/`: the CareBridge app (`app.ts`), the Java interpreter (`java.ts`), the WebDriver look-alike and TestNG runner (`runner.ts`) and grading (`grade.ts`).
- `src/playwright/`: the SkyHop site and backend (`app.ts`), the Playwright look-alike and test runner (`runner.ts`) and grading (`grade.ts`).
- `src/perf/`: the StageDoor server model (`server.ts`), the k6 look-alike and simulator (`k6.ts`) and grading (`grade.ts`).
- `src/python/`: the Pyodide harness (`harness.ts`), the simulated AWS account (`aws.ts`), the browser worker and client (`worker.ts`, `client.ts`) and grading (`grade.ts`).
- `src/content/sql*.ts`, `api*.ts`, `sel*.ts`, `pw*.ts`, `pf*.ts`, `de*.ts`, `py*.ts`, `s3*.ts`, `lambda*.ts`: all lessons as bilingual data (`{ en, mr }`).
- `npm run check:content` (or `-- --only=pw1-,pf` for some lessons): runs every expected SQL answer, request, Postman test, Selenium script, Playwright spec (in jsdom), k6 script and Python program (in Pyodide), and checks every story number, exam answer and that every text has both languages.

Progress is saved in the browser's localStorage. The `मराठी` button in the top bar hides or shows Marathi.
