# Context: Smart Campus Room Availability Checker – code-based vs low-code (Practice #12)

## Shared contract
User story: As a student, I want to check whether Room B-204 is free for a future start time and duration, so that I can choose a valid booking time without changing existing bookings.
Inputs: start time (minutes after midnight, text), duration (minutes, text), blocked flag (boolean), fictional bookings [{start:600,end:660}] (10:00–11:00). Fixed scenario time now = 540 (09:00).
Outputs: isAvailable (boolean), reasonCode (AVAILABLE | OVERLAP | BLOCKED | INVALID_INPUT | INVALID_DURATION | PAST_TIME), visible message.
AC1 start must be in the future; AC2 0 < duration <= 120; AC3 overlap -> unavailable (touching endpoints allowed); AC4 blocked room -> unavailable; AC5 clear decision, bookings unchanged; AC6 understandable feedback for invalid input.

## Implementation A – code-based
React 18 + TypeScript + Vite, originally built in Bolt.new (Practices #05–#11). Rules in src/availability.ts (pure function, unchanged), new src/contract.ts maps start+duration to the shared output, UI in src/App.tsx (the UI still takes start and end minutes; contract.ts is covered by unit tests, not yet wired into the UI). Bolt monthly tokens were exhausted, so the Practice #12 change was made and tested locally on the exported project, not in Bolt.
Evidence: npm run verify (typecheck, lint, 41/41 Vitest tests, production build) exit 0; UI T1–T8 run in headless Chrome 8/8; narrow screen 375 px, no horizontal scroll. Source is in Git-compatible text files; dependencies are in package.json/package-lock.json.
Security: no dangerouslySetInnerHTML/innerHTML/eval in src; React escapes output. XSS payload in the free-text "Question" field rendered as text (0 injected elements, no dialogs). npm audit: 0 vulnerabilities in production dependencies; 23 in dev/build tooling (2 critical: vitest UI server, tinypool; 13 high, including vite dev server and rollup). No secrets, no backend, no external API.

## Implementation B – low-code
Appsmith Cloud, free plan. Widgets: 2 Input (text), Switch, Button, 2 Text. Rules in one JS Object "Rules" (about 30 lines of JavaScript), result stored with storeValue() and shown by a Text binding. No datasources (export: datasourceList = []), app not public (export: isPublic = false). Version control: Git connect is available on the free plan (up to 3 repos) but was not connected; portability = JSON export that only Appsmith can import.
Evidence: T1–T8 executed manually in the deployed app, 8/8 matched. The Appsmith JS logic, taken from the exported JSON and run in Node on 16 inputs (T1–T7 + 9 edge cases), gave the same isAvailable/reasonCode as the code-based contract in 16/16 cases.
Observed defects during build (fixed): (1) JS Object kept the default name JSObject1, so bindings to "Rules" failed ("Rules is not defined"); (2) a long binding expression was truncated on paste and was shown as raw text; (3) label text was typed into "Default value" instead of "Label"; (4) the deployed view showed an old version until Deploy was pressed again. Remaining: the result line shows "UNAVAILABLE" also for validation errors (code-based UI shows "Check failed"); the bookings line shows escaped quotes.

## Measured time (minutes)
Low-code (human, this practice): setup 8, implementation 5, debugging 7, testing 7 = 27.
Code-based (this practice, performed by an AI assistant on the existing project): setup ~2 (install + baseline run), implementation ~1, testing ~2 (unit + automated UI) = ~5. The original code-based build across Practices #05–#11 was not timed.
Cost: both $0 here (Bolt free tokens are now exhausted; Appsmith free plan limited to 5 cloud users and 3 Git repos).
