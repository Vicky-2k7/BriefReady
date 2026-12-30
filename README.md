# BriefReady | CodeOfDuty Round 2
Team Kanyarasi / SRM IST, Chennai

A freelancer receives a vague request. The most expensive mistake can be agreeing to a feature that the customer only mentioned as a possibility. The review links commitments to exact text and makes uncertainty visible before a quote is sent.

[Open the build](https://briefready-vicky2k7.vercel.app) · [Public GitHub repository](https://github.com/Vicky-2k7/BriefReady) · [Download source and original development history](https://briefready-vicky2k7.vercel.app/source/)

## Try it in a minute
1. Start with Website. The three-page website and contact form are included. The blog stays undecided and payments are excluded.
2. Select a quote to highlight its source. Uncheck a finding, open Brief and inspect the changed checklist.
3. Edit Questions and copy them. The two drafts are independent. Reset draft restores the generated version.
4. Choose Conflicting instructions. Neither search nor a launch day should be promised. Edit the source. Previous results are invalidated immediately.
5. Clear removes the tab's current review. Clipboard copies are outside the app.

## Implementation
React and TypeScript render an in-memory state machine. engine.ts segments an English request, matches a finite vocabulary, tracks text offsets, flags tentative and excluded terms, reconciles competing values and asks about omissions. main.tsx derives a positive checklist, evidence log and up to five distinct questions. Manual text is labelled. Editing the original discards both drafts. No client data is sent to a model or database. Vercel serves static assets and receives normal web request metadata. Use synthetic examples when testing.

## Reproduce
Use Node 24, npm and Bash. Run npm ci, npm test, npm run build and python -m http.server 8192 -d dist. Visit http://localhost:8192. No API credentials. Run python -m pip install playwright requests and set CHROME to your Chromium executable before python browser.py. The browser suite covers 1360px and 375px. Clipboard success and failure use test doubles. With an HTTPS URL argument the test uses a requests transport for real static resources. The hosted source viewer is separate from the local app.

## Evidence and boundaries
24 synthetic requests from the plan, 12 extra negative cases and one combined-scope check. Tests measure these fixtures only. Unrecognized wording, indirect negation, dates, multilingual text, omitted subjects and complex conjunctions require human review. No guarantee of scope or legal interpretation. No user study. No automatic approval, prices, or client messaging.

## Build disclosure
The earlier proposal and planned synthetic cases informed this build. OpenAI ChatGPT/Codex generated the implementation, automated tests, documentation and deployment materials during the competition window. No prior product code. React, TypeScript and esbuild are external libraries. Playwright is used for testing. There is no inference model or external dataset in the application.

## Round 3 commitments
1. Resolve contradictions individually with a recorded reason and evidence.
2. Compare revisions and show added, removed and changed commitments.
3. Add a dedicated keyboard-only review queue with next, previous, include and skip commands and progress announcements.

## Publication
This GitHub mirror contains the tested Round 2 source from local revision d92a0bcff9c09ec1724a6177e6e1550bbb7dc466. The original three development commits are preserved in the Git bundle linked above.
