# Practice #12 – Compare code-based and low-code solutions

**Student:** Akshabayev Emil, 24B031615 · AI-Driven Software Engineering, Wednesday 15:00–18:00

Smart Campus Room Availability Checker implemented twice against the same contract (AC1–AC6, tests T1–T8):

| | Code-based | Low-code |
|---|---|---|
| Platform | React 18 + TypeScript + Vite (Bolt.new project from Practice #11) | Appsmith Cloud, free plan (private app) |
| Shared tests T1–T8 | 8/8 | 8/8 |
| Same decisions on 16 inputs | 16/16 | 16/16 |

**Recommendation:** code-based for the campus product, low-code for quick internal prototypes.

## Contents
- `report/` – report (.docx and .pdf)
- `source/project/` – code-based solution: Practice #11 export + `src/contract.ts`, `tests/contract.test.ts`, reason-code line in `src/App.tsx`. Run `npm ci && npm run verify` (41/41 tests).
- `evidence/code/` – raw `npm run verify`, unit-test, `npm audit` output; automated UI and DAST logs and screenshots
- `evidence/lowcode/` – Appsmith export `My_first_application.json` and screenshots
- `evidence/equivalence_output.txt` – Appsmith JS logic vs. code contract (16/16)
- `evidence/comparison_context.md`, `evidence/gemini_review.txt` – AI comparison input and full answer
- `evidence/*.py`, `evidence/*.mjs` – scripts used for the automated runs

Live demo (Practice #11 version): https://smart-campus-room-av-yutz.bolt.host

Only fictional data is used. No secrets, no API keys, no personal data.
