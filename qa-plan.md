# GitHub Pages migration QA

- Preserve original question text, scoring, normalization, ties, composite/exploratory outcomes, contradiction warnings and deterministic result IDs. Compare the HTTP engine and built browser engine for 1,041 answer sets, both confirmed and unconfirmed; include invalid submissions.
- Home: unchanged title, three animal cards, start button, explanation and eight-role catalog. Capture desktop and mobile above the fold; check horizontal overflow.
- Role selection: required choice, select and advance, return home.
- Quiz: random question/option orders, selection, next/previous, A–E/Enter keyboard control, progress review, incomplete submission. Reload midway and confirm selected text and orders persist.
- Submit: observe loading transition, warning modal for deliberately conflicting choices, return to review, confirm and proceed; verify result against baseline answers.
- Results: correct animal/color, eight radar values, dimensions dialog, role-card details, repeat-test confirmation and refresh recovery. Capture result card and radar after scrolling.
- Static hosting: open under `/aipti-assessment/`, block requests to `/api` and any third-party origin, verify no such requests occur; confirm JS, CSS, image and ECharts loads.
- Edge cases: all eight dimensions tied high, all zero, incomplete/invalid payloads and a legacy saved draft missing option orders.
- Publishing: validate workflow syntax and deployment permissions; build artifact contains only static assets and scoring modules. Online deployment must be checked after the user enables Pages and uploads the workflow.
