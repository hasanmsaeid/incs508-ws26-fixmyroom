/* FixMyRoom prototype – demo data and fixed configuration.
   Values here mirror the business rules in M1/SRS.md Section 5.5 (BR-01 … BR-09).
   All people, phone numbers and e-mail addresses are fictional demo data. */
'use strict';

const USERS = {
  r1:  { id: 'r1',  role: 'resident',  name: 'Lena Fischer', room: 'B-2-07', lang: 'en', email: 'lena.fischer@mail.example', phone: '+49 151 0000 0101' },
  r2:  { id: 'r2',  role: 'resident',  name: 'Omar Haddad',  room: 'B-3-14', lang: 'en', email: 'omar.haddad@mail.example',  phone: '+49 151 0000 0102' },
  r3:  { id: 'r3',  role: 'resident',  name: 'Mei Chen',     room: 'C-1-05', lang: 'de', email: 'mei.chen@mail.example',     phone: '+49 151 0000 0103' },
  hc:  { id: 'hc',  role: 'head',      name: 'Dariusz Nowak' },
  c1:  { id: 'c1',  role: 'caretaker', name: 'Jonas Weber' },
  c2:  { id: 'c2',  role: 'caretaker', name: 'Leyla Aydin' },
  ops: { id: 'ops', role: 'ops',       name: 'Sabine Kraus' }
};

const CONTRACTORS = {
  k1: { id: 'k1', name: 'Rohr-Express Berlin (plumbing)',   email: 'jobs@rohr-express.example' },
  k2: { id: 'k2', name: 'Elektro Schulz GmbH (electrical)', email: 'auftrag@elektro-schulz.example' }
};

/* BR-04 – shared areas per building (K = kitchen, L = laundry, G = general areas) */
const SHARED_AREAS = {
  A: ['A-K1', 'A-K2', 'A-L1', 'A-G'],
  B: ['B-K1', 'B-K2', 'B-L1', 'B-G'],
  C: ['C-K1', 'C-L1', 'C-G']
};

/* BR-05 – request categories */
const CATEGORIES = ['plumbing', 'electrical', 'heating', 'appliances', 'furniture', 'doors', 'other'];

/* BR-01 / BR-02 */
const URGENCY_RANK = { emergency: 0, urgent: 1, normal: 2 };

/* BR-06 – on-call number for emergencies outside caretaker working hours (fictional) */
const ONCALL_NUMBER = '+49 30 555 0199';

/* BR-08 – days after which a resolved request closes automatically */
const AUTO_CLOSE_DAYS = 7;

/* Short requirement texts, used for the tag tooltips and the Traceability page. */
const REQS = {
  R01: { f: 'F1', type: 'FR',  text: 'Submit a request with location, category, description and up to 3 photos', where: 'Resident → Report a problem', demo: 'Sign in as Omar Haddad, fill in the form, add photos (a 4th photo is rejected), submit.' },
  R02: { f: 'F1', type: 'NFR', text: 'Request number shown only after the request is stored; input kept if storing fails', where: 'Report form → confirmation banner', demo: 'Tick Demo tools → "Simulate storage failure", submit: error, no number, fields kept. Untick, submit again: number shown; reload the page and find it in My requests.' },
  R03: { f: 'F1', type: 'FR',  text: 'Show open requests in the same shared area and category; follow instead of duplicating', where: 'Report form → duplicate box', demo: 'As Omar Haddad choose location B-L1 and category Appliances. FMR-1101 is listed; click "Follow this request".' },
  R04: { f: 'F1', type: 'C',   text: 'Resident screens and notifications in English and German', where: 'Header → EN / DE', demo: 'Switch EN/DE on any screen; typed form input is kept. Notifications to Mei Chen are sent in German.' },
  R05: { f: 'F2', type: 'FR',  text: 'System proposes urgency (BR-01); head caretaker confirms or changes it; change is logged', where: 'Head caretaker → Queue → request → Urgency', demo: 'Answer the two urgency questions on the report form and watch the proposal. As Dariusz Nowak open FMR-1102, change urgency with a reason; see the history.' },
  R06: { f: 'F2', type: 'FR',  text: 'Queue ordered by urgency, then deadline (BR-02); head caretaker sees all open requests, caretakers their own jobs; overdue requests marked', where: 'Head caretaker → Queue; Caretaker → My jobs', demo: 'As Dariusz Nowak open Queue: Emergency first, then Urgent, then Normal; FMR-1104 is marked Overdue.' },
  R07: { f: 'F2', type: 'FR',  text: 'Out-of-hours emergency shows the on-call number before submitting', where: 'Report form → on-call notice', demo: 'Demo tools → "Pretend it is Saturday 22:00", then answer Yes to the danger question: the on-call number appears. "Pretend it is Tuesday 10:00": it does not.' },
  R08: { f: 'F3', type: 'FR',  text: 'Assign a triaged request to a caretaker or a contractor with a visit date', where: 'Head caretaker → request → Assign', demo: 'As Dariusz Nowak open a triaged request and assign it to Jonas Weber, or to a contractor (job sheet appears in Outbox).' },
  R09: { f: 'F3', type: 'FR',  text: 'Record entry permission; apply BR-03 when assigning', where: 'Report form → entry choice; Assign panel; job card', demo: 'Confirm urgency of FMR-1102 (resident said No to entry), then try to assign without a time slot: blocked until an agreed slot is entered.' },
  R10: { f: 'F3', type: 'NFR', text: 'Caretaker can update jobs with no signal; queued updates sync within 60 s', where: 'Caretaker → My jobs → Simulate no signal', demo: 'As Jonas Weber tick "Simulate no signal", start a job: "waiting to sync". Untick: updates sync in about 2 seconds.' },
  R11: { f: 'F4', type: 'FR',  text: 'Resident sees status, visit date and dated history of own and followed requests', where: 'Resident → My requests → detail', demo: 'As Mei Chen open My requests and click FMR-1103.' },
  R12: { f: 'F4', type: 'FR',  text: 'Reporter and followers are notified on every status change', where: 'Outbox (simulated e-mail)', demo: 'Change any status, then open Outbox: one message per reporter and follower, in their language.' },
  R13: { f: 'F4', type: 'FR',  text: 'Resident confirms the fix or reopens; auto-close after 7 days (BR-08)', where: 'Resident → request detail', demo: 'As Mei Chen open FMR-1105 (Resolved): "Confirm fixed" or "Not fixed". Or Demo tools → "+8 days": it closes automatically.' },
  R14: { f: 'F5', type: 'FR',  text: 'Monthly report: opened, closed, median resolution time per urgency, % within target; CSV export', where: 'Ops head → Reports', demo: 'Sign in as Sabine Kraus, choose October 2026, click Export CSV.' },
  R15: { f: 'F5', type: 'C',   text: 'GDPR: role-based access (BR-09); no personal data in reports or contractor job sheets', where: 'Reports; Outbox job sheet; duplicate box', demo: 'Reports show aggregates only; contractor job sheets in Outbox have no resident name or contact; the duplicate box shows no names.' }
};
