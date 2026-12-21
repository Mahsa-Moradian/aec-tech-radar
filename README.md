# AEC Tech Radar

A sourced radar, reviewed every two weeks, of BIM and AEC technology topics for the Italian market, by Mahsa Moradian.

Live site: https://mahsa-moradian.github.io/aec-tech-radar/

## What it does

Visitors choose their role (BIM modeler ARC/STR/MEP, BIM specialist, coordinator, manager, CDE manager, BIM data manager), their level and their goal. The page then shows:

- the radar of all topics, scored for the target role;
- an overview with the five most important topics and the Italian context;
- a 9-month roadmap that pairs one method or standard with one hands-on skill per phase;
- every topic with its verified status, next step and sources;
- the latest review's changes and the full change history.

Everything runs in the visitor's browser. Nothing is sent to a server.

## Scoring

Score = 2 × Role value + 2 × Italy demand + Maturity − Effort

- Role value (1–5): how much the topic matters for the target role (author's judgment, one weight per role).
- Italy demand (1–5): evidence from Italian law and tenders (D.Lgs. 36/2023 art. 43), UNI 11337 roles and Italian job ads. With only foreign evidence the maximum is 3.
- Maturity: Standard or Established +3, Emerging +2, Experimental 0.
- Effort: Low 0, Medium −1, High −2.
- Verdict: Learn now ≥ 18, Learn later 13–17, Watch 7–12, Ignore ≤ 6.

## Files

| File | What it is |
|---|---|
| `index.html` | Page layout and design |
| `app.js` | Scoring, roadmap and rendering logic |
| `radar.json` | The data: topics, facts, sources, role weights and change history |
| `radar-core.js` | Shared, testable scoring and roadmap logic |
| `scripts/validate-radar.js` | JSON schema, source, date and role-weight validation |
| `tests/radar-core.test.js` | Scoring, threshold and roadmap tests |

## Development

Use Node.js 20 or newer:

```bash
npm run check
```

`npm run validate` checks `radar.json` for required fields, valid enum values,
role weights, HTTPS sources and basic change-history structure.
It warns about topics with only one source or weak evidence. `npm test`
runs the scoring and roadmap unit tests. GitHub Actions runs both checks on
pushes, pull requests and the scheduled review dates.

## Update (every two weeks, on the 1st and 15th)

1. Research the past 14 days by area: standards and regulation, openBIM, data and automation, cloud data and AI, Italian job market.
2. For each topic, change the row only if something changed that a BIM data manager should act on (new version, standard stage, law change, real adoption evidence, clear change in demand).
3. Update `status`, `sources`, `sourceDate` and `reviewed` for that topic, and add an entry to `changes`.
4. A fix to an older fact is a correction, logged with kind `Correction`.
5. Set `lastReview` to the review date and upload the new `radar.json`.

Rules: never invent news, dates, versions or figures; write "not verified" when a fact cannot be checked. Facts and judgments stay separate.
