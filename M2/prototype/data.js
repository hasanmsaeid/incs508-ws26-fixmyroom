/* FixMyRoom prototype – demo data and fixed configuration.
   Values here mirror the business rules in M2/SRS.md Section 5.5 (BR-01 … BR-10).
   All people, phone numbers and e-mail addresses are fictional demo data. */
'use strict';

const USERS = {
  r1:  { id: 'r1',  role: 'resident',  name: 'Lena Fischer', room: 'B-2-07', lang: 'en', email: 'lena.fischer@mail.example', phone: '+49 151 0000 0101' },
  r2:  { id: 'r2',  role: 'resident',  name: 'Omar Haddad',  room: 'B-3-14', lang: 'en', email: 'omar.haddad@mail.example',  phone: '+49 151 0000 0102' },
  r3:  { id: 'r3',  role: 'resident',  name: 'Mei Chen',     room: 'C-1-05', lang: 'de', email: 'mei.chen@mail.example',     phone: '+49 151 0000 0103' },
  hc:  { id: 'hc',  role: 'head',      name: 'Dariusz Nowak' },
  c1:  { id: 'c1',  role: 'caretaker', name: 'Jonas Weber' },
  c2:  { id: 'c2',  role: 'caretaker', name: 'Leyla Aydin' }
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

/* Short requirement texts (Itr2), used for the tag tooltips and the Traceability page.
   R14 and R15 were deleted in Itr2 together with F5 (Management reports). */
const REQS = {
  R01: { f: 'F1', type: 'FR',  text: 'Submit a request with location, category, description and up to 3 photos', where: 'Resident → Report a problem', demo: 'Sign in as Omar Haddad, fill in the form, add photos (a 4th photo is rejected), submit.' },
  R02: { f: 'F1', type: 'NFR', text: 'Request number shown only after the request is stored; input kept if storing fails', where: 'Report form → confirmation banner', demo: 'Tick Demo tools → "Simulate storage failure", submit: error, no number, fields kept. Untick, submit again: number shown; reload the page and find it in My requests.' },
  R03: { f: 'F1', type: 'FR',  text: 'Show open requests in the same shared area and category; follow instead of duplicating', where: 'Report form → duplicate box', demo: 'As Omar Haddad choose location B-L1 and category Appliances. FMR-1101 is listed; click "Follow this request".' },
  R04: { f: 'F1', type: 'NFR', text: 'Resident screens and notifications in English and German (usability)', where: 'Header → EN / DE; Outbox', demo: 'Switch EN/DE on any screen; typed form input is kept. Notifications to Mei Chen are sent in German.' },
  R05: { f: 'F2', type: 'FR',  text: 'System proposes an urgency level from the resident\'s answers (BR-01)', where: 'Report form → urgency questions', demo: 'Answer the two urgency questions on the report form: Yes/– gives Emergency, No/Yes gives Urgent, No/No gives Normal.' },
  R06: { f: 'F2', type: 'FR',  text: 'Queue ordered by urgency, then deadline (BR-02); head caretaker sees all open requests, caretakers their own jobs; overdue requests marked', where: 'Head caretaker → Queue; Caretaker → My jobs', demo: 'As Dariusz Nowak open Queue: Emergency first, then Urgent, then Normal; FMR-1104 is marked Overdue.' },
  R07: { f: 'F2', type: 'FR',  text: 'Out-of-hours emergency shows the on-call number before submitting', where: 'Report form → on-call notice', demo: 'Demo tools → "Pretend it is Saturday 22:00", then answer Yes to the danger question: the on-call number appears. "Pretend it is Tuesday 10:00": it does not.' },
  R08: { f: 'F3', type: 'FR',  text: 'Assign a triaged request to a caretaker or a contractor with a visit date', where: 'Head caretaker → request → Assign', demo: 'As Dariusz Nowak open a triaged request and assign it to Jonas Weber, or to a contractor (the job e-mail of R17 appears in Outbox).' },
  R09: { f: 'F3', type: 'FR',  text: 'Record entry permission; apply BR-03 when assigning', where: 'Report form → entry choice; Assign panel; job card; contractor job page', demo: 'Confirm urgency of FMR-1102 (resident said No to entry), then try to assign without a time slot: blocked until an agreed slot is entered.' },
  R10: { f: 'F3', type: 'NFR', text: 'Caretaker can update jobs with no signal; queued updates sync within 60 s', where: 'Caretaker → My jobs → Simulate no signal', demo: 'As Jonas Weber tick "Simulate no signal", start a job: "waiting to sync". Untick: updates sync in about 2 seconds.' },
  R11: { f: 'F4', type: 'FR',  text: 'Resident sees status, visit date and dated history of own and followed requests', where: 'Resident → My requests → detail', demo: 'As Mei Chen open My requests and click FMR-1103.' },
  R12: { f: 'F4', type: 'FR',  text: 'Reporter and followers are notified on every status change; the resident is told after an emergency entry into their room', where: 'Outbox (simulated e-mail)', demo: 'Change any status, then open Outbox: one message per reporter and follower, in their language. Emergency in a room → In progress: the resident also gets an "emergency entry" e-mail.' },
  R13: { f: 'F4', type: 'FR',  text: 'Resident confirms the fix or reopens; auto-close after 7 days (BR-08)', where: 'Resident → request detail', demo: 'As Mei Chen open FMR-1105 (Resolved): "Confirm fixed" or "Not fixed". Or Demo tools → "+8 days": it closes automatically.' },
  R16: { f: 'F2', type: 'FR',  text: 'Head caretaker confirms or changes the urgency; every change is logged with person, time and reason', where: 'Head caretaker → Queue → request → Urgency', demo: 'As Dariusz Nowak open FMR-1102, change the urgency without a reason (blocked), then with a reason; see the history.' },
  R17: { f: 'F6', type: 'FR',  text: 'Contractor gets a job e-mail with a job link; the job page needs no account and shows no resident personal data', where: 'Outbox → job e-mail → Open job link', demo: 'Outbox → open the job e-mail for FMR-1108 → "Open job link". No resident name, e-mail or phone on the e-mail or the page.' },
  R18: { f: 'F6', type: 'FR',  text: 'Contractor accepts or declines the job (decline needs a reason and returns it to the queue)', where: 'Contractor job page → Accept / Decline', demo: 'On the FMR-1108 job page click "Accept job" (status In progress), or "Decline job" with a reason (back to Triaged, marked in the Queue).' },
  R19: { f: 'F6', type: 'FR',  text: 'Contractor reports completion with a note (min. 10 characters) and up to 3 photos', where: 'Contractor job page → Report completion', demo: 'After accepting, write a note, add photos and click "Report completion". The request appears under "To verify".' },
  R20: { f: 'F6', type: 'FR',  text: 'Head caretaker accepts the contractor\'s work (Resolved) or sends it back with a reason', where: 'Head caretaker → To verify → request', demo: 'As Dariusz Nowak open "To verify", open the request, click "Accept work" or "Send back" with a reason.' },
  R21: { f: 'F6', type: 'FR',  text: 'Job marked "No contractor response" when the contractor has not answered in time (BR-10)', where: 'Head caretaker → Queue', demo: 'Reset, then Demo tools → "+8 hours": FMR-1108 is marked "No contractor response" in the Queue.' },
  R22: { f: 'F6', type: 'NFR', text: 'A job link only opens its own job and stops working after decline, reassignment or 7 days after closing (security)', where: 'Contractor job page', demo: 'Demo tools → "Open an old job link" and "Open a changed job link": no request data is shown. A declined job\'s link also stops working.' },
  R23: { f: 'F1', type: 'C',   text: 'GDPR: data stored in the EU; each role sees only the personal data allowed by BR-09', where: 'Duplicate box; My jobs; contractor job page', demo: 'The duplicate box shows no names; caretakers only see their own jobs; the contractor job page and job e-mail show no resident name or contact.' }
};
