# FixMyRoom – Prototype (Milestone 2, Itr2)


The Milestone 1 prototype, updated for the Itr2 SRS in [`../SRS.md`](../SRS.md). It demonstrates the five active features (F1–F4, F6) and all 21 active requirements.

**What changed since Itr1:** F5 (Management reports) was removed, so the *Reports* screen and the user Sabine Kraus are gone (R14, R15 deleted). F6 (Contractor work handling) was added: contractor job e-mail with a job link, a contractor job page (accept / decline / report completion), a *To verify* tab for the head caretaker, a "No contractor response" mark in the queue and job links that stop working (R17–R22). The resident now also gets an e-mail after an emergency entry into their room (R12). Requirement tags were updated (R16 for the urgency decision, R23 for GDPR).

## How to run


No installation, no server, no internet connection needed.

1. Download or clone the repository and check out branch `Itr2`.
2. Open `M2/prototype/index.html` in a current browser (Chrome, Edge, Firefox or Safari), e.g. by double-clicking it.

That's it. All data is demo data, stored in the browser's `localStorage`, which plays the role of the server database. **Demo tools → Reset demo data** restores the starting state.

Optional, if a browser blocks local files: run `python3 -m http.server 8000` inside `M2/prototype/` and open <http://localhost:8000>.

## How it is built

| File | Purpose |
|---|---|
| `index.html` | Page shell |
| `app.js` | Application logic and screens; comments name the requirement (Rxx) or business rule (BR-xx) |
| `data.js` | Demo users, locations (BR-04), categories (BR-05), on-call number (BR-06), requirement list for traceability |
| `i18n.js` | English and German texts (R04) |
| `styles.css` | Layout, responsive down to phone width |

Plain HTML, CSS and JavaScript, no frameworks and no build step, chosen so that the instructor and TA can run it by opening one file.

## What is simulated

| Real system (SRS) | Prototype |
|---|---|
| Sign-in (SRS 3.3) | "Signed in as" switcher in the header |
| E-mail notifications and contractor job e-mails (SRS 3.4) | **Outbox** tab collects every message that would be sent |
| Contractor opening the job link from the e-mail (R17) | **Open job link** button on the job e-mail in the Outbox |
| Server database | Browser `localStorage` |
| Caretaker phone losing signal in a basement (R10) | "Simulate no signal" switch on **My jobs** |
| Time passing / out-of-hours (R07, R13, R21) | **Demo tools** bar at the bottom (+1 hour, +8 hours, +1 day, +8 days) |
| Old or changed job links (R22) | **Demo tools → Open an old job link / Open a changed job link** |
| Storage failure (R02) | **Demo tools → Simulate storage failure** |

Public holidays are ignored when the prototype counts working days (BR-02, BR-06).

The **Outbox** and **Traceability** tabs and the **Demo tools** bar are demo aids, not part of the product, so they are visible to every demo user. In the real system nobody sees other people's e-mails (BR-09, R23). The housing office's read-only access (SRS 2.3, BR-09) is not shown in the prototype; no requirement depends on it.

## Requirement tags and traceability

Every screen shows small purple tags such as `R05` next to the element that implements a requirement. Hover a tag to see the requirement text. The **Traceability** tab lists all active requirements with the screen and a demo step for each. The same mapping is in SRS Appendix D.

## Demo users

| User | Role | Notes |
|---|---|---|
| Omar Haddad | Resident, room B-3-14 | Default user, English |
| Lena Fischer | Resident, room B-2-07 | English |
| Mei Chen | Resident, room C-1-05 | Receives notifications in German |
| Dariusz Nowak | Head caretaker | Triage and assignment |
| Jonas Weber, Leyla Aydin | Caretakers | My jobs, offline mode |
| Rohr-Express Berlin, Elektro Schulz GmbH | External contractors | No account; they use the job page opened from the Outbox |

All names, phone numbers and e-mail addresses are fictional.

## Demo script (about 15 minutes)

Start with **Demo tools → Reset demo data**.

| # | Sign in as | Do this | Shows |
|---|---|---|---|
| 1 | Omar Haddad | **Report a problem**: location *B-L1*, category *Appliances*. The existing request FMR-1101 is listed. Click **Follow this request**. | R03, R15 |
| 2 | Omar Haddad | Report: *My room*, *Heating*, a description, answer the two urgency questions (No / Yes), entry *No*, add photos (a 4th is refused). Switch **DE** and back: input is kept. | R01, R04, R05, R09 |
| 3 | Omar Haddad | **Demo tools → Simulate storage failure**, click **Submit**: error, no number, input kept. Untick it, submit again: request number shown. Reload the page and open **My requests**: it is there. | R02, R11 |
| 4 | Omar Haddad | **Demo tools → Pretend it is Saturday 22:00**, then answer *Yes* to the danger question: the on-call number appears. **Use the clock** afterwards. | R07 |
| 5 | Dariusz Nowak | **Queue**: Emergency first, then Urgent, then Normal; FMR-1104 is *Overdue*. | R06 |
| 6 | Dariusz Nowak | Open FMR-1102, set urgency *Urgent* (a reason is required), **Confirm urgency**. Assign to Jonas Weber with a date but no time: blocked (resident said No to entry). Add a time: assigned. | R16, R08, R09 |
| 7 | Dariusz Nowak | Open FMR-1107, **Confirm urgency**, assign to *Rohr-Express Berlin*. Open **Outbox**: the job e-mail has a job link and no resident name or contact. | R08, R17, R23 |
| 8 | Jonas Weber | **My jobs**: tick **Simulate no signal**, click **Start work**: "waiting to sync". Untick: it syncs. | R10 |
| 9 | anyone | **Outbox**: one notification per status change to the reporter and every follower, Mei Chen's in German. | R12, R04 |
| 10 | Mei Chen | **My requests → FMR-1105** (Resolved): **Confirm fixed** or **Not fixed – reopen**. Alternatively **Demo tools → +8 days**: it closes automatically. | R11, R13 |
| 11 | Dariusz Nowak | **Demo tools → +8 hours**, then **Queue**: FMR-1108 (sent to Elektro Schulz, no answer) is marked *No contractor response*. **Back to real time**. | R21 |
| 12 | anyone | **Outbox** → job e-mail for FMR-1108 → **Open job link**: no sign-in, no resident name or contact. Try **Decline job** without a reason (blocked), then with a reason: back to *Triaged*, marked *Declined by contractor* in the queue. Opening the same link again shows "This job is no longer available". | R17, R18, R22 |
| 13 | Dariusz Nowak | Assign FMR-1108 to *Rohr-Express Berlin*, open the new job link from the request (**Open the contractor's job page**), **Accept job**, write a note, add photos (a 4th is refused), **Report completion**. | R18, R19 |
| 14 | Dariusz Nowak | **To verify** → FMR-1108: **Send back to contractor** with a reason (contractor gets an e-mail), report again on the job page, then **Accept work**: *Resolved*. Mei Chen can now confirm it. | R20, R13 |
| 15 | Dariusz Nowak → Jonas Weber | Set FMR-1102 to *Emergency* with a reason, assign it to Jonas Weber (no slot needed), then as Jonas **Start work**. **Outbox**: Omar gets an "emergency entry" e-mail. | R12, R09 |
| 16 | anyone | **Demo tools → Open an old job link** and **Open a changed job link**: no job data is shown. | R22 |
