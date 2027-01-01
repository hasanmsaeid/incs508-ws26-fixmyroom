# AI Use Log

This file records the use of AI tools in Milestone 1 and Milestone 2, as required by the project description: date, tool, team member, purpose and output, and how the output was verified, tested and modified.

Every team member adds their own entries, committed from their own GitHub account.

## Log

### 1. Reading the course material and planning the milestone

| Field | Entry |
|---|---|
| Date | 30 Nov 2026 |
| Tool | Claude (Anthropic), used through Claude Code |
| Team member | Mohamad Amr |
| Purpose | Read the milestone description, the FixMyRoom case, Lectures 1–8, PA1–PA7, the IEEE SRS template and the example SRSs, and propose a plan for the milestone. |
| Output | A plan: the PDRE rules from Lecture 8, the SRS structure from the Week 7 template, 5 proposed features, a draft list of 15 requirements with case traceability, decisions for the case's "deliberately left open" items, a prototype approach and a schedule. |
| Verification and changes | The plan was reviewed and approved by Mohamad Amr before any deliverable was produced. *TODO: add any changes the team made to the features or requirements.* |


### 2. Building the prototype (`M1/prototype/`)

| Field | Entry |
|---|---|
| Date | 30 Nov 2026 |
| Tool | Claude (Anthropic), used through Claude Code |
| Team member | Mohamad Amr |
| Purpose | Generate ("vibe-code") a prototype that demonstrates all 5 features and all 15 requirements of the SRS and that the instructor and TA can run without installing anything. |
| Prompting | The prototype was generated from the approved plan and the SRS: one plain HTML/CSS/JavaScript app with a role switcher, demo data, simulated e-mail outbox, simulated offline mode, demo clock tools, requirement tags on every screen and a Traceability tab. |
| Output | `index.html`, `app.js`, `data.js`, `i18n.js`, `styles.css`, `README.md` (run instructions and demo script). |
| Verification by the AI tool | The tool ran an automated browser test (Playwright, headless Chromium) that walked through the demo script for R01–R15 and checked the results: duplicate detection and following (R03), storage-failure handling and reload (R02), language switch keeping input (R04), on-call notice in and out of working hours (R07), queue order and overdue mark (R06), reason required for urgency change (R05), agreed slot required without entry permission (R09), contractor job sheet without personal data (R08, R15), offline queue and sync (R10), notifications to reporter and followers in their language (R12), confirm fix (R13), monthly report and CSV export (R14), no horizontal scrolling at phone width, and no JavaScript errors. |
| Problems found and fixed during testing | (1) The original "set clock to Saturday 22:00" demo moved the clock forward several days, which also auto-closed the resolved demo request needed for R13; replaced by a working-hours override that does not move the clock. (2) The assign form lost its entered values when a validation error was shown; values are now kept. (3) The open demo-tools bar covered the Submit button; extra page padding added. |
| Verification by the team | *TODO (each feature owner): run the demo steps for your feature, write what you checked and what you changed.* |

### 3. Consistency check before submission

| Field | Entry |
|---|---|
| Date | 30 Nov 2026 |
| Tool | Claude (Anthropic), used through Claude Code |
| Team member | Mohamad Amr |
| Purpose | Add `M1/` to the `Itr1` branch, then check the SRS against the case description and the milestone description, and the prototype against the SRS. |
| Output | Findings and small fixes. SRS: R06 now states that the head caretaker sees all open requests and each caretaker only their own jobs, which matches BR-09 and the prototype; prototype labels quoted in R02, R09 and R13 now match the prototype exactly; revision 1.0.1 added. Prototype: the Outbox hint states that it is a demo view, because it shows every user's e-mails, which the real system must not do (R15, BR-09); R06 text on the Traceability tab updated; demo script step 6 names the correct button (*Confirm urgency*); the prototype README notes which tabs are demo aids and that the housing office view is not shown. |
| Verification and changes | The tool read the case PDF, the milestone PDF, `M1/SRS.md` and all prototype source files and compared them requirement by requirement (statement, acceptance criteria, traceability rows, demo steps, on-screen labels). The milestone checklist was confirmed: 5 features, 15 requirements (11 FR, 2 NFR, 2 C), one feature per requirement, traceability to the case (Appendix D.2) and to the prototype (Appendix D.1 and the Traceability tab). The JavaScript files were syntax-checked after the change. Reviewed and approved by Mohamad Amr. |

## Entries by other team members

*Each member adds an entry here for any AI use of their own (date, tool, purpose and output, verification and changes).*

### 4. Checking F4 – Track and close (R11–R13)

| Field | Entry |
|---|---|
| Date | 1 Dec 2026 |
| Tool | Claude (Anthropic), used through the Claude app |
| Team member | Rawda Waffaey |
| Purpose | Check feature F4 (R11–R13) in the prototype against the SRS (Section 4.4, BR-07, BR-08) and demo steps 9–10 (Outbox notifications, *My requests*, *Confirm fixed* / *Not fixed – reopen*). |
| Output | A review of the F4 code in `app.js` and the F4 texts in `i18n.js`. *My requests* lists the resident's own and followed requests with status and planned visit date, and the detail view shows the dated history (R11). Every status change, including a reopen and the automatic close, notifies the reporter and all followers in their own language (R12, R04). Only the reporting resident sees *Confirm fixed* / *Not fixed – reopen*; reopening requires a reason and sets the request back to *Triaged*; a *Resolved* request closes automatically after 7 days (R13, BR-08). One bug found: after clicking *Not fixed – reopen* without a reason and then *Confirm fixed*, the red error message stayed on screen next to the success message. |
| Verification and changes | The AI compared the code with each acceptance criterion of R11–R13 and BR-08. The bug was fixed in `M1/prototype/app.js`: `residentConfirm` now clears the error message, as `residentReopen` already did. Open point for the team: after a reopen, the request keeps its old assignee and visit date, so *My requests* still shows the old visit date until it is reassigned. The change was committed by Rawda Waffaey from her own GitHub account. |

## Milestone 2 (Itr2)

### 5. Updating the prototype for Itr2 (`M2/prototype/`)

| Field | Entry |
|---|---|
| Date | 11 Dec 2026 |
| Tool | Claude (Anthropic), used through the Claude app |
| Team member | Rawda Waffaey |
| Purpose | Update the Milestone 1 prototype so it matches the Itr2 requirements: remove F5 (Reports screen, Ops head user, R14, R15), add F6 Contractor work handling (R17–R22), the emergency-entry e-mail of R12, and the new requirement tags (R16, R23). |
| Output | Changes to the M1 files, copied to `M2/prototype/`: `app.js` (contractor job e-mail and job link, contractor job page with accept / decline / report completion, *To verify* tab and completion-report panel for the head caretaker, "No contractor response" mark and sorting (BR-10), job links that stop working, emergency-entry e-mail, removed report code), `data.js` (Ops head user removed, requirement list R01–R13 and R16–R23), `i18n.js` (English and German texts for F6), `styles.css` (three new status chips), `README.md` (what changed, demo steps 11–16). `index.html` is unchanged. |
| Verification by the AI tool | The changed files were syntax-checked, then the prototype was run in a browser and an automated click-through checked 30 points: Ops head user gone, FMR-1108 marked after +8 hours (R21), job page opens and job page and job e-mail contain no resident data (R17), decline needs a reason and returns the request to the queue, old link stops working (R18, R22), reassigning creates a new job, accept → *In progress*, note shorter than 10 characters refused, completion report appears under *To verify* (R19), send back needs a reason and e-mails the contractor, accept work → *Resolved* (R20), urgency change needs a reason (R16), emergency without slot and emergency-entry e-mail to the resident (R09, R12), old and changed job links show no data (R22), Traceability tab updated, resident can confirm a contractor job (R13), German texts (R04). No JavaScript errors. |
| Verification by the team | *TODO (each member): run the demo steps for your feature in `M2/prototype/README.md` and write what you checked and what you changed.* |

### Checking F2 in Itr2 (Hasan Mahmoud)

| Field | Entry |
|---|---|
| Date | 11 Dec 2026 |
| Tool | Claude (Anthropic), used through Claude Code |
| Team member | Hasan Mahmoud |
| Purpose | Check feature F2 "Triage and prioritise" (R05, R06, R07, R16) in `M2/prototype/` by running demo steps 2, 4, 5, 6 and 15 of `M2/prototype/README.md`. |
| Output | At Hasan Mahmoud's request, the AI ran the steps in a browser after *Reset demo data*. Step 2 (R05): the two questions give *Normal* (No/No), *Urgent* (No/Yes) and *Emergency* (Yes); FMR-1109 was submitted. Step 4 (R07): **did not match the README.** With *Pretend it is Saturday 22:00* and only the danger question answered *Yes*, no proposed urgency and no on-call number appeared; they only appeared after the second question was also answered. With *Pretend it is Tuesday 10:00* the number did not appear, which is correct. Step 5 (R06): the queue showed Emergency, then Urgent, then Normal, sorted by deadline within each level; FMR-1104 was marked *Overdue*. Step 6 (R16): changing FMR-1102 from Normal to Urgent without a reason was blocked with an error; with a reason it was saved, and the history shows the old and new urgency, the reason, Dariusz Nowak and the time. Step 15: changing FMR-1102 to Emergency also needed a reason and was logged. As Jonas Weber, *My jobs* showed only his own three jobs (FMR-1102, 1103, 1104) with no Queue tab (R06). After *Start work* the Outbox had an "emergency entry" e-mail to Omar Haddad. |
| Verification and changes | Fix in `M2/prototype/app.js` (report form, one line): the proposed urgency is now shown as soon as the danger question is answered *Yes*, because a Yes alone already means Emergency. The on-call number now appears at that point. Step 4 was run again after the fix: Emergency and the on-call number appeared after the danger answer alone, and there were no console errors. Open point: step 15 says to assign FMR-1102 to Jonas Weber, but after step 6 it is already assigned to him and the assign panel is not shown. The step still works, but the README wording could be clearer. Hasan Mahmoud asked for the check and committed the result from his own GitHub account. |

### Checking F1 in Itr2 (Ahmed Dakroury)

| Field | Entry |
|---|---|
| Date | 11 Dec 2026 |
| Tool | Claude (Anthropic), used through Claude Code |
| Team member | Ahmed Dakroury |
| Purpose | Check feature F1 "Report a problem" (R01, R02, R03, R04, R23) in `M2/prototype/` using demo steps 1, 2, 3 and 9 of `M2/prototype/README.md`, starting from *Demo tools → Reset demo data*. |
| Output | At Ahmed Dakroury's request, the AI ran an automated click-through of the prototype in Chrome (19 checks, all passed, no JavaScript errors), on the latest Itr2 version including the F2 fix. Step 1: B-L1 + Appliances lists FMR-1101 without any reporter name, phone or e-mail; *Follow this request* works, and the reporter only sees "a resident" in the history (R03, R23). Step 2: a description under 10 characters is refused, a 4th photo is refused and 3 are kept, switching to DE shows German texts and keeps all input (R01, R04). Step 3: with *Simulate storage failure* the error appears, no request number is shown and the input and photos are kept; without it a request number (FMR-1109) is shown and the request is still in *My requests* after a page reload (R02). Step 9: the Outbox has one e-mail per person per change (reporter and follower get separate mails) and Mei Chen's e-mails are in German (R04). One error found: demo step 1 in the prototype README listed R15, which was deleted in Itr2; the screen is tagged R03 and R23. |
| Verification and changes | I downloaded branch Itr2, opened the prototype in my browser and ran *Reset demo data* myself; I reviewed the test results and the README line. To make Mei Chen's German e-mail appear in step 9, the test first assigned FMR-1101 as Dariusz Nowak and confirmed FMR-1105 as Mei Chen. I changed demo step 1 in `M2/prototype/README.md` from "R03, R15" to "R03, R23". No code was changed. Committed by Ahmed Dakroury from my own GitHub account. |                       ### Checking F3 in Itr2 (Yehia El Aassy)

| Field | Details |
|---|---|
| Date | 11 Dec 2026 |
| Tool | Claude, Anthropic |
| Team member | Yehia El Aassy |
| Purpose | To inspect and verify the F3 prototype scenarios, focusing on caretaker and contractor assignment, visit scheduling, room-entry restrictions, and offline job updates. |
| Output | Tested demo steps 6, 7, 8 and 15. Verified that FMR-1102 could be assigned to Jonas Weber after providing an agreed visit time, while assignment without the agreed time was blocked. Verified that emergency assignment was allowed without an agreed time slot. Assigned FMR-1107 to Rohr-Express Berlin and observed the generated contractor job email containing an Open job link without the resident's name or contact information. Tested offline work updates: the prototype displayed "Waiting to sync" while offline, and the indicator disappeared after restoring the signal. Also tested emergency work and observed an emergency-entry email addressed to Omar Haddad. |
| Verification and changes | Observed the expected behavior for the tested assignment, scheduling, emergency exception, contractor email, and offline synchronization scenarios. The exact 60-second synchronization limit was not measured. No prototype code was modified. Only the prototype behavior was inspected and tested. |

### Checking F6 in Itr2 (Mohamad Amr)

| Field | Entry |
|---|---|
| Date | 11 Dec 2026 |
| Tool | Claude (Anthropic), used through Claude Code |
| Team member | Mohamad Amr |
| Purpose | Check feature F6 "Contractor work handling" (R17, R18, R19, R20, R21, R22) in `M2/prototype/` by running demo steps 11, 12, 13, 14 and 16 of `M2/prototype/README.md`, starting from *Demo tools → Reset demo data*. |
| Output | At Mohamad Amr's request, the AI ran the steps in a browser (local copy of branch Itr2); no JavaScript errors appeared in the console. Step 11 (R21): FMR-1108 had no mark before the clock was moved; after *+8 hours* it showed *No contractor response* in the queue. Step 12 (R17, R18, R22): the job e-mail for FMR-1108 has a job link and no resident name or contact; *Open job link* opens the job page without sign-in; *Decline job* without a reason was blocked, with a reason the request went back to *Triaged* with *Declined by contractor* in the queue, and the same link then showed "This job is no longer available". Step 13 (R18, R19): FMR-1108 was assigned to Rohr-Express Berlin; the new job page offered *Accept job* and showed the completion form only after accepting; a note of 9 characters was refused, a 4th photo was refused (3 kept), and a valid note was accepted by *Report completion*. Step 14 (R20, R13): the report appeared under *To verify* with note and 3 photos; *Send back to contractor* without a reason was blocked, with a reason the contractor got a new e-mail with a job link; after a second report *Accept work* set the request to *Resolved* and Mei Chen could then use *Confirm fixed* / *Not fixed – reopen*. Step 16 (R22): *Open an old job link* showed "This job is no longer available" and *Open a changed job link* showed "Job not found"; no job data was shown. One error found: the messages for *Decline job* without a reason and *Send back* without a reason were the urgency text "Please give a reason when the urgency differs from the proposal or is changed", and a too short completion note said "Please describe the problem in at least 10 characters". |
| Verification and changes | Fix in `M2/prototype/app.js` and `M2/prototype/i18n.js` (three lines each, English and German): new messages "Please give a reason." and "Please write a note of at least 10 characters." are now used for declining, sending back and the completion note. The urgency messages were not changed. After the fix, the decline and short-note cases were run again and showed the new messages; the syntax of both files was checked and no console errors appeared. Not tested: reassigning a job to another contractor in a separate run (the code invalidates the old link, and the same invalid-link page was seen after decline), and the real 7-day expiry (only the demo shortcut was used). Mohamad Amr asked for the check and the commit was made from his GitHub account. |
