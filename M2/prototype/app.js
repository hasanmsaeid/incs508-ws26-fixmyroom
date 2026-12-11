/* FixMyRoom prototype – application logic.
   Plain JavaScript, no build step. State is kept in the browser's localStorage,
   which plays the role of the server database in this prototype.
   Comments name the requirement (Rxx) or business rule (BR-xx) from M2/SRS.md (Itr2). */
'use strict';

const STORE_KEY = 'fixmyroom-prototype-itr2';
const HOUR = 3600 * 1000;
const DAY = 24 * HOUR;

let S = null;            // persisted state ("server")
const UI = {             // screen state, not persisted
  view: null,
  sel: null,
  draft: null,
  form: null,
  banner: null,
  errors: [],
  syncing: false,
  demoOpen: false,
  tags: true,
  job: null,          // F6: token of the contractor job page that is open
  prevView: null,
  jobPhotos: [],
  jobNote: ''
};

/* ---------- state ---------- */

function now() { return Date.now() + (S ? S.clockOffset : 0); }

function load() {
  try { S = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (e) { S = null; }
  if (!S || S.v !== 1) { S = seed(); persist(); }
}

function persist() { localStorage.setItem(STORE_KEY, JSON.stringify(S)); }

function me() { return USERS[S.user]; }

function newDraft() {
  return { location: '', category: '', description: '', danger: '', unusable: '', entry: '', photos: [] };
}

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function seed() {
  const st = { v: 1, clockOffset: 0, lang: 'en', user: 'r2', seq: 1109, requests: [], outbox: [], jobs: {}, pending: [], offline: false, failStore: false, lastSync: null, whOverride: null };
  const real = Date.now();

  // Historical, already closed requests (Oct–Nov 2026), so the demo has some history.
  const rnd = mulberry32(508);
  const start = new Date(2026, 9, 1, 0, 0).getTime();
  const buildings = ['A', 'B', 'C'];
  for (let i = 0; i < 70; i++) {
    const created = start + Math.floor(rnd() * 56) * DAY + Math.floor(7 + rnd() * 10) * HOUR + Math.floor(rnd() * 60) * 60000;
    const x = rnd();
    const u = x < 0.12 ? 'emergency' : x < 0.42 ? 'urgent' : 'normal';
    const hrs = u === 'emergency' ? 1 + rnd() * 6 : u === 'urgent' ? 6 + rnd() * 70 : 20 + rnd() * 330;
    const resolved = created + hrs * HOUR;
    const closed = resolved + (0.5 + rnd() * 6.5) * DAY;
    if (closed > real) continue;
    const b = buildings[Math.floor(rnd() * 3)];
    const shared = rnd() < 0.35;
    const loc = shared ? SHARED_AREAS[b][Math.floor(rnd() * SHARED_AREAS[b].length)] : `${b}-${1 + Math.floor(rnd() * 5)}-${String(1 + Math.floor(rnd() * 40)).padStart(2, '0')}`;
    const cat = CATEGORIES[Math.floor(rnd() * CATEGORIES.length)];
    st.requests.push({
      id: 'FMR-' + (900 + i), reporter: null, followers: [], location: loc, isShared: shared, category: cat,
      description: '(imported demo history)', photos: [], answers: {}, proposedUrgency: u, urgency: u,
      entryPermitted: shared ? null : true, status: 'closed', assignee: { type: 'caretaker', id: rnd() < 0.5 ? 'c1' : 'c2' },
      visitDate: null, slot: '', createdAt: created, resolvedAt: resolved, closedAt: closed,
      history: [{ t: created, by: null, type: 'submitted' }, { t: resolved, by: 'c1', type: 'status', to: 'resolved' }, { t: closed, by: null, type: 'status', to: 'closed' }]
    });
  }

  const ymd = ts => { const d = new Date(ts); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const mk = (o) => Object.assign({ followers: [], photos: [], answers: {}, assignee: null, visitDate: null, slot: '', resolvedAt: null, closedAt: null, history: [] }, o);

  // Open demo requests, relative to the current time.
  let t;
  t = real - 1 * DAY;
  st.requests.push(mk({ id: 'FMR-1101', reporter: 'r1', location: 'B-L1', isShared: true, category: 'appliances',
    description: 'Washing machine no. 2 does not spin; clothes come out soaking wet.', answers: { danger: 'no', unusable: 'no' },
    proposedUrgency: 'normal', urgency: 'normal', entryPermitted: null, status: 'triaged', createdAt: t,
    history: [{ t, by: 'r1', type: 'submitted' }, { t: t + 2 * HOUR, by: 'hc', type: 'urgency', from: 'normal', to: 'normal', reason: '' }, { t: t + 2 * HOUR, by: 'hc', type: 'status', to: 'triaged' }] }));
  t = real - 3 * HOUR;
  st.requests.push(mk({ id: 'FMR-1102', reporter: 'r2', location: 'B-3-14', isShared: false, category: 'plumbing',
    description: 'Bathroom tap drips constantly, also at night.', answers: { danger: 'no', unusable: 'no' },
    proposedUrgency: 'normal', urgency: null, entryPermitted: false, status: 'submitted', createdAt: t,
    history: [{ t, by: 'r2', type: 'submitted' }] }));
  t = real - 20 * HOUR;
  st.requests.push(mk({ id: 'FMR-1103', reporter: 'r3', location: 'C-1-05', isShared: false, category: 'heating',
    description: 'Radiator stays cold, room is about 14 °C.', answers: { danger: 'no', unusable: 'yes' },
    proposedUrgency: 'urgent', urgency: 'urgent', entryPermitted: true, status: 'assigned', createdAt: t,
    assignee: { type: 'caretaker', id: 'c1' }, visitDate: ymd(real + DAY),
    history: [{ t, by: 'r3', type: 'submitted' }, { t: t + HOUR, by: 'hc', type: 'urgency', from: 'urgent', to: 'urgent', reason: '' }, { t: t + HOUR, by: 'hc', type: 'status', to: 'triaged' },
      { t: t + 2 * HOUR, by: 'hc', type: 'assigned', who: 'Jonas Weber', visit: ymd(real + DAY), slot: '' }, { t: t + 2 * HOUR, by: 'hc', type: 'status', to: 'assigned' }] }));
  t = real - 16 * DAY;
  st.requests.push(mk({ id: 'FMR-1104', reporter: 'r1', location: 'B-G', isShared: true, category: 'electrical',
    description: 'Corridor light on floor 2 flickers all the time.', answers: { danger: 'no', unusable: 'no' },
    proposedUrgency: 'normal', urgency: 'normal', entryPermitted: null, status: 'assigned', createdAt: t,
    assignee: { type: 'caretaker', id: 'c1' }, visitDate: ymd(real - 2 * DAY),
    history: [{ t, by: 'r1', type: 'submitted' }, { t: t + DAY, by: 'hc', type: 'urgency', from: 'normal', to: 'normal', reason: '' }, { t: t + DAY, by: 'hc', type: 'status', to: 'triaged' },
      { t: t + 2 * DAY, by: 'hc', type: 'assigned', who: 'Jonas Weber', visit: ymd(real - 2 * DAY), slot: '' }, { t: t + 2 * DAY, by: 'hc', type: 'status', to: 'assigned' }] }));
  t = real - 5 * DAY;
  st.requests.push(mk({ id: 'FMR-1105', reporter: 'r3', location: 'C-K1', isShared: true, category: 'appliances',
    description: 'Oven in kitchen C-K1 does not heat up.', answers: { danger: 'no', unusable: 'no' },
    proposedUrgency: 'normal', urgency: 'normal', entryPermitted: null, status: 'resolved', createdAt: t,
    assignee: { type: 'caretaker', id: 'c2' }, visitDate: ymd(real - 2 * DAY), resolvedAt: real - 2 * DAY,
    history: [{ t, by: 'r3', type: 'submitted' }, { t: t + HOUR, by: 'hc', type: 'urgency', from: 'normal', to: 'normal', reason: '' }, { t: t + HOUR, by: 'hc', type: 'status', to: 'triaged' },
      { t: t + DAY, by: 'hc', type: 'assigned', who: 'Leyla Aydin', visit: ymd(real - 2 * DAY), slot: '' }, { t: t + DAY, by: 'hc', type: 'status', to: 'assigned' },
      { t: real - 2 * DAY - HOUR, by: 'c2', type: 'status', to: 'in_progress' }, { t: real - 2 * DAY, by: 'c2', type: 'status', to: 'resolved' }] }));
  t = real - 2 * DAY;
  st.requests.push(mk({ id: 'FMR-1106', reporter: 'r1', location: 'B-2-07', isShared: false, category: 'doors',
    description: 'Window handle broke off; window cannot be closed completely.', answers: { danger: 'no', unusable: 'yes' },
    proposedUrgency: 'urgent', urgency: 'urgent', entryPermitted: true, status: 'in_progress', createdAt: t,
    assignee: { type: 'caretaker', id: 'c2' }, visitDate: ymd(real),
    history: [{ t, by: 'r1', type: 'submitted' }, { t: t + HOUR, by: 'hc', type: 'urgency', from: 'urgent', to: 'urgent', reason: '' }, { t: t + HOUR, by: 'hc', type: 'status', to: 'triaged' },
      { t: t + 3 * HOUR, by: 'hc', type: 'assigned', who: 'Leyla Aydin', visit: ymd(real), slot: '' }, { t: t + 3 * HOUR, by: 'hc', type: 'status', to: 'assigned' },
      { t: real - 2 * HOUR, by: 'c2', type: 'status', to: 'in_progress' }] }));
  t = real - 30 * 60000;
  st.requests.push(mk({ id: 'FMR-1107', reporter: 'r2', location: 'B-K2', isShared: true, category: 'plumbing',
    description: 'Water is leaking from under the sink and spreading across the kitchen floor.', answers: { danger: 'yes', unusable: 'yes' },
    proposedUrgency: 'emergency', urgency: null, entryPermitted: null, status: 'submitted', createdAt: t,
    history: [{ t, by: 'r2', type: 'submitted' }] }));

  // F6 demo: an urgent job sent to a contractor 2 hours ago that has not been answered yet (R18, R21).
  t = real - 3 * HOUR;
  const j1 = mk({ id: 'FMR-1108', reporter: 'r3', location: 'C-1-05', isShared: false, category: 'electrical',
    description: 'Socket next to the desk sparks when something is plugged in.', answers: { danger: 'no', unusable: 'yes' },
    proposedUrgency: 'urgent', urgency: 'urgent', entryPermitted: true, status: 'assigned', createdAt: t,
    assignee: { type: 'contractor', id: 'k2' }, visitDate: ymd(real + DAY),
    history: [{ t, by: 'r3', type: 'submitted' }, { t: t + 30 * 60000, by: 'hc', type: 'urgency', from: 'urgent', to: 'urgent', reason: '' }, { t: t + 30 * 60000, by: 'hc', type: 'status', to: 'triaged' },
      { t: real - 2 * HOUR, by: 'hc', type: 'assigned', who: CONTRACTORS.k2.name, visit: ymd(real + DAY), slot: '' }, { t: real - 2 * HOUR, by: 'hc', type: 'status', to: 'assigned' }] });
  j1.job = { token: 'job-demo-1108', contractor: 'k2', state: 'pending', assignedAt: real - 2 * HOUR, reports: [], sentBack: '' };
  st.jobs[j1.job.token] = { req: j1.id, valid: true };
  st.requests.push(j1);
  st.outbox.push(jobMail(j1, CONTRACTORS.k2, real - 2 * HOUR));

  // R22 demo: the old job link of a request that was closed more than 7 days ago.
  const old = st.requests.find(r => r.closedAt && r.closedAt < real - 8 * DAY);
  if (old) {
    old.assignee = { type: 'contractor', id: 'k1' };
    old.job = { token: 'job-demo-old', contractor: 'k1', state: 'accepted', assignedAt: old.createdAt, reports: [], sentBack: '' };
    st.jobs['job-demo-old'] = { req: old.id, valid: true };
  }
  return st;
}

/* ---------- business rules ---------- */

// BR-01: first matching row wins.
function proposeUrgency(answers) {
  if (answers.danger === 'yes') return 'emergency';
  if (answers.unusable === 'yes') return 'urgent';
  return 'normal';
}

function urgencyOf(r) { return r.urgency || r.proposedUrgency; }

function addWorkingDays(ts, n) {
  const d = new Date(ts);
  let added = 0;
  while (added < n) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (w !== 0 && w !== 6) added++;   // prototype ignores public holidays
  }
  return d.getTime();
}

// BR-02: target deadline = time of report + target.
function deadlineOf(r) {
  const u = urgencyOf(r);
  if (u === 'emergency') return r.createdAt + 4 * HOUR;
  return addWorkingDays(r.createdAt, u === 'urgent' ? 2 : 10);
}

// BR-06: Mon–Fri 07:30–16:00.
function isWorkingHours(ts) {
  if (S && S.whOverride) return S.whOverride === 'in';   // demo tool only
  const d = new Date(ts);
  const w = d.getDay();
  const m = d.getHours() * 60 + d.getMinutes();
  return w >= 1 && w <= 5 && m >= 450 && m < 960;
}

function isOpen(r) { return r.status !== 'resolved' && r.status !== 'closed'; }
function isOverdue(r) { return isOpen(r) && deadlineOf(r) < now(); }

// BR-10: time a contractor has to accept or decline a job.
function contractorDue(r) {
  const a = r.job.assignedAt;
  const u = urgencyOf(r);
  if (u === 'emergency') return a + HOUR;
  if (u === 'urgent') return a + 8 * HOUR;
  return addWorkingDays(a, 2);
}

// R21: contractor has not answered in time.
function noContractorResponse(r) { return !!(r.job && r.job.state === 'pending' && isOpen(r) && contractorDue(r) < now()); }

// R19 / R20: completion report waiting for the head caretaker.
function openReport(r) { return r.job ? r.job.reports.find(x => x.open) : null; }

// R06: urgency first, then earliest deadline.
function queueSort(a, b) {
  const d = URGENCY_RANK[urgencyOf(a)] - URGENCY_RANK[urgencyOf(b)];
  if (d !== 0) return d;
  const n = noContractorResponse(b) - noContractorResponse(a);   // R21: unanswered contractor jobs first
  return n !== 0 ? n : deadlineOf(a) - deadlineOf(b);
}

// BR-03, shown on the assign panel and the caretaker job card (R09).
function entryRule(r) {
  if (r.isShared) return t('entry.shared');
  if (urgencyOf(r) === 'emergency') return t('entry.emergency');
  if (r.entryPermitted) return t('entry.yes');
  return t('entry.no') + (r.slot ? ` – ${t('entry.agreed')}: ${fmtDay(r.visitDate)} ${r.slot}` : '');
}

/* ---------- actions ---------- */

// R12: notify reporter and followers, each in their own language (R04).
function notifyResidents(r, kind) {
  const ids = [r.reporter, ...r.followers].filter(Boolean);
  ids.forEach(id => {
    const u = USERS[id];
    const L = u.lang;
    const subject = kind === 'created'
      ? tl(L, 'mail.createdSubject', { id: r.id })
      : tl(L, 'mail.statusSubject', { id: r.id, status: tl(L, 'status.' + r.status) });
    const body = tl(L, 'mail.hello', { name: u.name.split(' ')[0] }) + '\n\n' +
      (kind === 'created' ? tl(L, 'mail.createdBody', { id: r.id }) : tl(L, 'mail.statusBody', { id: r.id, status: tl(L, 'status.' + r.status) })) +
      (r.visitDate && r.status === 'assigned' ? '\n' + tl(L, 'mail.visit', { date: r.visitDate + (r.slot ? ' ' + r.slot : '') }) : '') +
      (r.status === 'resolved' ? '\n' + tl(L, 'mail.resolvedHint', { days: AUTO_CLOSE_DAYS }) : '') +
      '\n\n' + tl(L, 'mail.footer');
    S.outbox.push({ t: now(), kind: 'resident', to: `${u.name} <${u.email}>`, lang: L, reqId: r.id, subject, body });
  });
}

function setStatus(r, to, by) {
  r.status = to;
  if (to === 'resolved') r.resolvedAt = now();
  if (to === 'closed') r.closedAt = now();
  if (to === 'triaged') { r.resolvedAt = null; }
  r.history.push({ t: now(), by, type: 'status', to });
  notifyResidents(r, 'status');
  // R12 / BR-03 rule 4: after an emergency entry into a resident's room, the resident is told afterwards.
  if (to === 'in_progress' && !r.isShared && urgencyOf(r) === 'emergency' && r.reporter) {
    const u = USERS[r.reporter];
    const L = u.lang;
    S.outbox.push({ t: now(), kind: 'resident', to: `${u.name} <${u.email}>`, lang: L, reqId: r.id,
      subject: tl(L, 'mail.entrySubject', { id: r.id }),
      body: tl(L, 'mail.hello', { name: u.name.split(' ')[0] }) + '\n\n' + tl(L, 'mail.entryBody', { id: r.id, loc: r.location }) + '\n\n' + tl(L, 'mail.footer') });
  }
}

// BR-08: auto-close resolved requests after 7 days without resident response.
function runAutoClose() {
  let changed = false;
  S.requests.forEach(r => {
    if (r.status === 'resolved' && r.resolvedAt + AUTO_CLOSE_DAYS * DAY <= now()) {
      r.history.push({ t: now(), by: null, type: 'autoclose' });
      setStatus(r, 'closed', null);
      changed = true;
    }
  });
  if (changed) persist();
}

function submitReport() {
  const d = UI.draft;
  const u = me();
  const errs = [];
  if (!d.location) errs.push(t('err.location'));
  if (!d.category) errs.push(t('err.category'));
  if (d.description.trim().length < 10) errs.push(t('err.description'));
  if (!d.danger || !d.unusable) errs.push(t('err.questions'));
  if (d.location === 'ROOM' && !d.entry) errs.push(t('err.entry'));
  UI.banner = null;
  if (errs.length) { showErrors(errs); return; }

  // R02: never show a number unless the request is really stored; keep the draft on failure.
  const fail = () => showErrors([t('err.store')]);
  if (S.failStore) { fail(); return; }
  const id = 'FMR-' + S.seq;
  const shared = d.location !== 'ROOM';
  const answers = { danger: d.danger, unusable: d.unusable };
  const r = {
    id, reporter: u.id, followers: [], location: shared ? d.location : u.room, isShared: shared, category: d.category,
    description: d.description.trim(), photos: d.photos.slice(0, 3), answers, proposedUrgency: proposeUrgency(answers), urgency: null,
    entryPermitted: shared ? null : d.entry === 'yes', status: 'submitted', assignee: null, visitDate: null, slot: '',
    createdAt: now(), resolvedAt: null, closedAt: null, history: [{ t: now(), by: u.id, type: 'submitted' }]
  };
  const outboxLen = S.outbox.length;
  S.requests.push(r);
  S.seq++;
  notifyResidents(r, 'created');
  try {
    persist();
    const back = JSON.parse(localStorage.getItem(STORE_KEY));
    if (!back.requests.some(x => x.id === id)) throw new Error('not stored');
  } catch (e) {
    S.requests.pop(); S.seq--; S.outbox.length = outboxLen;
    fail(); return;
  }
  UI.errors = [];
  UI.draft = newDraft();
  UI.banner = { kind: 'ok', html: t('ok.submitted', { id: `<strong>${id}</strong>` }) };
  render();
}

function follow(id) {
  const r = byId(id);
  if (!r.followers.includes(S.user)) {
    r.followers.push(S.user);
    r.history.push({ t: now(), by: S.user, type: 'follow' });
    persist();
  }
  UI.banner = { kind: 'ok', html: t('ok.following', { id: `<strong>${id}</strong>` }) };
  render();
}

function saveUrgency(id) {
  const r = byId(id);
  const sel = document.getElementById('urg-sel').value;
  const reason = document.getElementById('urg-reason').value.trim();
  const from = urgencyOf(r);
  // A reason is required when the head caretaker deviates from the proposal or changes an earlier decision.
  const needsReason = r.status === 'submitted' ? sel !== r.proposedUrgency : sel !== from;
  UI.form = Object.assign(UI.form || {}, { urg: sel, reason });
  if (needsReason && !reason) { showErrors([t('err.reason')]); return; }
  r.urgency = sel;
  r.history.push({ t: now(), by: S.user, type: 'urgency', from, to: sel, reason });
  if (r.status === 'submitted') setStatus(r, 'triaged', S.user);
  persist();
  if (UI.form) { delete UI.form.urg; delete UI.form.reason; }
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('ok.saved') };
  render();
}

function saveAssign(id) {
  const r = byId(id);
  const who = document.getElementById('as-who').value;
  const visit = document.getElementById('as-date').value;
  const slot = document.getElementById('as-slot').value;
  const errs = [];
  if (!who) errs.push(t('err.assignee'));
  if (!visit) errs.push(t('err.visit'));
  // R09 / BR-03: no permission and not an emergency -> agreed slot required.
  if (!r.isShared && !r.entryPermitted && urgencyOf(r) !== 'emergency' && !slot) errs.push(t('err.slot'));
  UI.form = Object.assign(UI.form || {}, { who, visit, slot });
  if (errs.length) { showErrors(errs); return; }
  UI.form = null;
  const [type, aid] = who.split(':');
  if (r.job && S.jobs[r.job.token]) S.jobs[r.job.token].valid = false;   // R22: old job link stops working
  r.job = null;
  r.declined = null;
  r.assignee = { type, id: aid };
  r.visitDate = visit;
  r.slot = slot;
  const name = type === 'caretaker' ? USERS[aid].name : CONTRACTORS[aid].name;
  r.history.push({ t: now(), by: S.user, type: 'assigned', who: name, visit, slot });
  setStatus(r, 'assigned', S.user);
  if (type === 'contractor') sendJobMail(r, CONTRACTORS[aid]);
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('ok.assigned', { who: esc(name) }) };
  render();
}

// R17 / BR-09: job e-mail with a job link and without any resident personal data.
function jobMail(r, c, at) {
  const body = [
    `New job from CampusLiving Berlin / FixMyRoom`,
    ``,
    `Request:    ${r.id}`,
    `Location:   ${r.location}`,
    `Category:   ${tl('en', 'cat.' + r.category)}`,
    `Urgency:    ${tl('en', 'urg.' + urgencyOf(r))}`,
    `Visit date: ${r.visitDate}${r.slot ? ' ' + r.slot : ''}`,
    `Entry:      ${S ? entryRuleIn('en', r) : entryRule(r)}`,
    ``,
    `Description:`,
    r.description,
    ``,
    `Please accept or decline the job, and later report completion, on your job page:`,
    `https://fixmyroom.campusliving.example/job/${r.job.token}`
  ].join('\n');
  return { t: at, kind: 'contractor', to: `${c.name} <${c.email}>`, lang: 'en', reqId: r.id, token: r.job.token, subject: `Job ${r.id} – ${r.location}`, body };
}

function sendJobMail(r, c) {
  const token = 'job-' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 8);
  r.job = { token, contractor: c.id, state: 'pending', assignedAt: now(), reports: [], sentBack: '' };
  S.jobs[token] = { req: r.id, valid: true };
  S.outbox.push(jobMail(r, c, now()));
}

function entryRuleIn(L, r) {
  const keep = S.lang; S.lang = L;
  const s = entryRule(r);
  S.lang = keep;
  return s;
}

// R18: the contractor accepts or declines on the job page.
function jobAccept(token) {
  const r = byId(S.jobs[token].req);
  r.job.state = 'accepted';
  r.history.push({ t: now(), by: r.job.contractor, type: 'jobaccept' });
  setStatus(r, 'in_progress', r.job.contractor);
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('job.acceptedOk') };
  render();
}

function jobDecline(token) {
  const r = byId(S.jobs[token].req);
  const reason = document.getElementById('job-reason').value.trim();
  if (!reason) { showErrors([t('err.jobReason')]); return; }
  r.job.state = 'declined';
  S.jobs[token].valid = false;   // R22
  r.history.push({ t: now(), by: r.job.contractor, type: 'jobdecline', reason });
  r.declined = reason;
  r.assignee = null;
  r.visitDate = null;
  r.slot = '';
  setStatus(r, 'triaged', r.job.contractor);
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('job.declinedOk') };
  render();
}

// R19: the contractor reports completion with a note and up to 3 photos.
function jobReport(token) {
  const r = byId(S.jobs[token].req);
  const note = document.getElementById('job-note').value.trim();
  UI.jobNote = note;
  if (note.length < 10) { showErrors([t('err.jobNote')]); return; }
  r.job.reports.push({ t: now(), note, photos: UI.jobPhotos.slice(0, 3), open: true });
  r.job.sentBack = '';
  r.history.push({ t: now(), by: r.job.contractor, type: 'jobreport' });
  UI.jobPhotos = [];
  UI.jobNote = '';
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('job.reportOk') };
  render();
}

// R20: the head caretaker accepts the contractor's work or sends it back.
function workAccept(id) {
  const r = byId(id);
  r.job.reports.forEach(x => { x.open = false; });
  r.history.push({ t: now(), by: S.user, type: 'workaccept' });
  setStatus(r, 'resolved', S.user);
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('ok.saved') };
  render();
}

function workSendBack(id) {
  const r = byId(id);
  const reason = document.getElementById('sb-reason').value.trim();
  if (!reason) { showErrors([t('err.jobReason')]); return; }
  r.job.reports.forEach(x => { x.open = false; });
  r.job.sentBack = reason;
  r.history.push({ t: now(), by: S.user, type: 'worksentback', reason });
  const c = CONTRACTORS[r.job.contractor];
  S.outbox.push({ t: now(), kind: 'contractor', to: `${c.name} <${c.email}>`, lang: 'en', reqId: r.id, token: r.job.token,
    subject: `Job ${r.id} – please check again`,
    body: `Your completion report for ${r.id} was sent back by the head caretaker:\n\n"${reason}"\n\nPlease fix it and report completion again on your job page:\nhttps://fixmyroom.campusliving.example/job/${r.job.token}` });
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('ok.saved') };
  render();
}

// R10: caretaker updates go to a local queue while offline.
function caretakerAction(id, to) {
  if (S.offline) {
    S.pending.push({ id, to, by: S.user, t: now() });
  } else {
    setStatus(byId(id), to, S.user);
  }
  persist();
  render();
}

function setOffline(off) {
  S.offline = off;
  persist();
  if (!off && S.pending.length) {
    UI.syncing = true;
    render();
    setTimeout(syncNow, 1500);
  } else {
    render();
  }
}

function syncNow() {
  const n = S.pending.length;
  S.pending.forEach(op => {
    const r = byId(op.id);
    if (r) setStatus(r, op.to, op.by);
  });
  S.pending = [];
  S.lastSync = { t: now(), n };
  UI.syncing = false;
  persist();
  render();
}

function residentConfirm(id) {
  const r = byId(id);
  r.history.push({ t: now(), by: S.user, type: 'confirm' });
  setStatus(r, 'closed', S.user);
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('ok.closed') };
  render();
}

function residentReopen(id) {
  const r = byId(id);
  const reason = document.getElementById('reopen-reason').value.trim();
  if (!reason) { showErrors([t('err.reopen')]); return; }
  r.history.push({ t: now(), by: S.user, type: 'reopen', reason });
  setStatus(r, 'triaged', S.user);
  persist();
  UI.errors = [];
  UI.banner = { kind: 'ok', html: t('ok.reopened') };
  render();
}

/* ---------- helpers ---------- */

function showErrors(errs) { UI.banner = null; UI.errors = errs; render(); }

function byId(id) { return S.requests.find(r => r.id === id); }

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function locale() { return S.lang === 'de' ? 'de-DE' : 'en-GB'; }
function fmtTime(ts) { return new Date(ts).toLocaleString(locale(), { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); }
function fmtDay(ymd) {
  if (!ymd) return '—';
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(locale(), { weekday: 'short', day: '2-digit', month: 'short' });
}
function fmtDuration(h) {
  if (h == null) return '—';
  return h < 48 ? t('dur.hours', { n: h.toFixed(1) }) : t('dur.days', { n: (h / 24).toFixed(1) });
}

function locName(code) {
  const m = /^([ABC])-(K|L)(\d)$/.exec(code);
  if (m) return `${code} · ${t(m[2] === 'K' ? 'loc.kitchen' : 'loc.laundry')} ${m[3]}`;
  if (/^[ABC]-G$/.test(code)) return `${code} · ${t('loc.general')}`;
  return `${code} · ${t('loc.room')}`;
}

function tag(id) { return `<span class="rb" title="${esc(id + ': ' + REQS[id].text)}">${id}</span>`; }
function chipUrg(u) { return u ? `<span class="chip u-${u}">${t('urg.' + u)}</span>` : ''; }
function chipStatus(s) { return `<span class="chip s-${s}">${t('status.' + s)}</span>`; }

function personName(id) {
  if (!id) return t('hist.system');
  if (USERS[id]) return USERS[id].name;
  return CONTRACTORS[id] ? CONTRACTORS[id].name : id;
}

/* ---------- views ---------- */

function navFor(role) {
  const v = {
    resident: [['report', 'nav.report'], ['mine', 'nav.mine']],
    head: [['queue', 'nav.queue'], ['verify', 'nav.verify']],
    caretaker: [['jobs', 'nav.jobs']]
  }[role];
  return v.concat([['outbox', 'nav.outbox'], ['trace', 'nav.trace']]);
}

function render() {
  runAutoClose();
  const u = me();
  const nav = navFor(u.role);
  if (UI.job) UI.view = 'job';
  else if (!UI.view || !nav.some(n => n[0] === UI.view)) UI.view = nav[0][0];
  if (!UI.draft) UI.draft = newDraft();
  document.documentElement.lang = S.lang;
  document.body.classList.toggle('notags', !UI.tags);
  document.body.classList.toggle('demo-open', UI.demoOpen);

  const users = Object.values(USERS).map(x =>
    `<option value="${x.id}" ${x.id === S.user ? 'selected' : ''}>${esc(x.name)} – ${t('role.' + x.role)}${x.room ? ' (' + x.room + ')' : ''}</option>`).join('');

  let main;
  switch (UI.view) {
    case 'report': main = viewReport(); break;
    case 'mine': main = UI.sel ? viewResidentDetail(UI.sel) : viewMine(); break;
    case 'queue': main = UI.sel ? viewHeadDetail(UI.sel) : viewQueue(); break;
    case 'jobs': main = viewJobs(); break;
    case 'verify': main = UI.sel ? viewHeadDetail(UI.sel) : viewVerify(); break;
    case 'job': main = viewJob(UI.job); break;
    case 'outbox': main = viewOutbox(); break;
    case 'trace': main = viewTrace(); break;
  }

  document.getElementById('app').innerHTML = `
    <header class="top">
      <div class="brand"><span class="logo">⚒</span> FixMyRoom <small>CampusLiving Berlin</small></div>
      <div class="tools">
        <label class="who">${t('signedInAs')} <select data-act="user">${users}</select></label>
        <span class="lang">${tag('R04')}
          <button class="${S.lang === 'en' ? 'on' : ''}" data-act="lang" data-v="en">EN</button><button class="${S.lang === 'de' ? 'on' : ''}" data-act="lang" data-v="de">DE</button>
        </span>
      </div>
    </header>
    <nav class="tabs">${nav.map(n => `<button class="${UI.view === n[0] ? 'on' : ''}" data-act="nav" data-v="${n[0]}">${t(n[1])}${n[0] === 'outbox' ? ` <span class="count">${S.outbox.length}</span>` : ''}</button>`).join('')}</nav>
    <main>
      ${UI.banner ? `<div class="banner ${UI.banner.kind}">${UI.banner.html}</div>` : ''}
      ${UI.errors.length ? `<div class="banner err" role="alert">${UI.errors.map(esc).join('<br>')}</div>` : ''}
      ${main}
    </main>
    ${viewDemo()}`;
}

function viewReport() {
  const u = me();
  const d = UI.draft;
  const b = u.room[0];
  const proposed = d.danger === 'yes' || (d.danger && d.unusable) ? proposeUrgency({ danger: d.danger, unusable: d.unusable }) : null;
  const out = !isWorkingHours(now());
  const opt = (v, label, cur) => `<option value="${v}" ${cur === v ? 'selected' : ''}>${esc(label)}</option>`;
  const radio = (field, v) => `<label class="radio"><input type="radio" name="${field}" data-field="${field}" value="${v}" ${d[field] === v ? 'checked' : ''}> ${t(v === 'yes' ? 'yes' : 'no')}</label>`;

  let dup = '';
  if (d.location && d.location !== 'ROOM' && d.category) {
    const list = S.requests.filter(r => r.location === d.location && r.category === d.category && isOpen(r));
    dup = `<div class="dup">${tag('R03')} ${tag('R23')}
      <strong>${list.length ? t('dup.found', { n: list.length }) : t('dup.none')}</strong>
      ${list.map(r => `<div class="duprow">
        <div><b>${r.id}</b> ${chipStatus(r.status)} <span class="muted">${fmtTime(r.createdAt)}</span><br>${esc(r.description)}</div>
        <div>${r.reporter === u.id ? `<span class="muted">${t('dup.yours')}</span>` : r.followers.includes(u.id) ? `<span class="muted">${t('dup.following')}</span>` :
          `<button class="btn" data-act="follow" data-id="${r.id}">${t('dup.follow')}</button>`}</div></div>`).join('')}
      ${list.length ? `<p class="muted small">${t('dup.hint')}</p>` : ''}</div>`;
  }

  return `
  <section class="card">
    <h2>${t('report.title')} ${tag('R01')}</h2>
    <p class="notice">${t('report.112')}</p>
    <div class="grid2">
      <label>${t('f.location')}
        <select data-field="location">
          ${opt('', t('choose'), d.location)}
          ${opt('ROOM', t('loc.myRoom') + ' (' + u.room + ')', d.location)}
          <optgroup label="${t('loc.shared')}">${SHARED_AREAS[b].map(c => opt(c, locName(c), d.location)).join('')}</optgroup>
        </select>
      </label>
      <label>${t('f.category')}
        <select data-field="category">${opt('', t('choose'), d.category)}${CATEGORIES.map(c => opt(c, t('cat.' + c), d.category)).join('')}</select>
      </label>
    </div>
    ${dup}
    <label>${t('f.description')}
      <textarea data-field="description" rows="3" placeholder="${t('f.descriptionPh')}">${esc(d.description)}</textarea>
    </label>
    <fieldset>
      <legend>${t('q.legend')} ${tag('R05')}</legend>
      <div class="q"><span>${t('q.danger')}</span>${radio('danger', 'yes')}${radio('danger', 'no')}</div>
      <div class="q"><span>${t('q.unusable')}</span>${radio('unusable', 'yes')}${radio('unusable', 'no')}</div>
      <p>${t('q.proposed')}: ${proposed ? chipUrg(proposed) : '<span class="muted">—</span>'} <span class="muted small">${t('q.decides')}</span></p>
    </fieldset>
    ${proposed === 'emergency' && out ? `<div class="oncall">${tag('R07')} <strong>${t('oncall.title')}</strong><br>${t('oncall.text')} <a href="tel:${ONCALL_NUMBER.replace(/\s/g, '')}" class="big">${ONCALL_NUMBER}</a></div>` : ''}
    ${d.location === 'ROOM' ? `<fieldset><legend>${t('entry.legend')} ${tag('R09')}</legend>
      <div class="q"><span>${t('entry.question')}</span>${radio('entry', 'yes')}${radio('entry', 'no')}</div>
      <p class="muted small">${t('entry.hint')}</p></fieldset>` : ''}
    <fieldset>
      <legend>${t('f.photos')} (${d.photos.length}/3) ${tag('R01')}</legend>
      <div class="thumbs">${d.photos.map((p, i) => `<div class="thumb"><img src="${p}" alt=""><button data-act="delphoto" data-i="${i}" aria-label="remove">×</button></div>`).join('')}</div>
      ${d.photos.length < 3 ? `<input type="file" accept="image/*" multiple data-act="photos">` : `<p class="muted small">${t('f.photosMax')}</p>`}
    </fieldset>
    <div class="actions"><button class="btn primary" data-act="submit">${t('report.submit')}</button> ${tag('R02')}</div>
  </section>`;
}

function myRequests() {
  return S.requests.filter(r => r.reporter === S.user || r.followers.includes(S.user)).sort((a, b) => b.createdAt - a.createdAt);
}

function viewMine() {
  const list = myRequests();
  return `<section class="card"><h2>${t('mine.title')} ${tag('R11')}</h2>
    ${list.length ? '' : `<p class="muted">${t('mine.empty')}</p>`}
    ${list.map(r => `<button class="row" data-act="open" data-id="${r.id}">
      <span><b>${r.id}</b> ${chipStatus(r.status)} ${r.reporter !== S.user ? `<span class="chip">${t('mine.followed')}</span>` : ''}</span>
      <span>${esc(locName(r.location))} · ${t('cat.' + r.category)}</span>
      <span class="muted small">${t('mine.reported')} ${fmtTime(r.createdAt)}${r.visitDate && isOpen(r) ? ' · ' + t('mine.visit') + ' ' + fmtDay(r.visitDate) : ''}</span>
    </button>`).join('')}</section>`;
}

function historyList(r, forResident) {
  return `<ol class="hist">${r.history.slice().reverse().map(h => {
    let who = personName(h.by);
    if (forResident && h.by && USERS[h.by] && USERS[h.by].role === 'resident' && h.by !== S.user) who = t('hist.aResident'); // R23
    let txt;
    switch (h.type) {
      case 'submitted': txt = t('hist.submitted'); break;
      case 'status': txt = t('hist.status', { status: t('status.' + h.to) }); break;
      case 'urgency': txt = h.from === h.to ? t('hist.urgencyConfirmed', { u: t('urg.' + h.to) }) : t('hist.urgencyChanged', { from: t('urg.' + h.from), to: t('urg.' + h.to) }) + (h.reason ? ` – "${esc(h.reason)}"` : ''); break;
      case 'assigned': txt = t('hist.assigned', { who: esc(h.who), date: fmtDay(h.visit) }) + (h.slot ? ' ' + h.slot : ''); break;
      case 'follow': txt = t('hist.follow'); break;
      case 'confirm': txt = t('hist.confirm'); break;
      case 'reopen': txt = t('hist.reopen') + ` – "${esc(h.reason)}"`; break;
      case 'autoclose': txt = t('hist.autoclose', { days: AUTO_CLOSE_DAYS }); break;
      case 'jobaccept': txt = t('hist.jobaccept'); break;
      case 'jobdecline': txt = t('hist.jobdecline') + ` – "${esc(h.reason)}"`; break;
      case 'jobreport': txt = t('hist.jobreport'); break;
      case 'workaccept': txt = t('hist.workaccept'); break;
      case 'worksentback': txt = t('hist.worksentback') + ` – "${esc(h.reason)}"`; break;
      default: txt = h.type;
    }
    return `<li><span class="muted small">${fmtTime(h.t)}</span> ${txt} <span class="muted small">(${esc(who)})</span></li>`;
  }).join('')}</ol>`;
}

function detailFacts(r, showPerson) {
  const rep = r.reporter ? USERS[r.reporter] : null;
  return `<dl class="facts">
    <dt>${t('f.location')}</dt><dd>${esc(locName(r.location))}</dd>
    <dt>${t('f.category')}</dt><dd>${t('cat.' + r.category)}</dd>
    <dt>${t('f.urgency')}</dt><dd>${chipUrg(urgencyOf(r))} ${r.urgency ? '' : `<span class="muted small">(${t('q.proposed')})</span>`}</dd>
    <dt>${t('f.deadline')}</dt><dd>${fmtTime(deadlineOf(r))} ${isOverdue(r) ? `<span class="chip overdue">${t('overdue')}</span>` : ''}</dd>
    <dt>${t('f.visit')}</dt><dd>${fmtDay(r.visitDate)}${r.slot ? ' ' + r.slot : ''}</dd>
    <dt>${t('f.entry')}</dt><dd>${esc(entryRule(r))}</dd>
    ${showPerson && rep ? `<dt>${t('f.resident')}</dt><dd>${esc(rep.name)}, ${esc(rep.phone)} ${tag('R23')}</dd>` : ''}
    ${r.assignee ? `<dt>${t('f.assignee')}</dt><dd>${esc(r.assignee.type === 'caretaker' ? USERS[r.assignee.id].name : CONTRACTORS[r.assignee.id].name)}</dd>` : ''}
    <dt>${t('f.description')}</dt><dd>${esc(r.description)}</dd>
  </dl>
  ${r.photos.length ? `<div class="thumbs">${r.photos.map(p => `<div class="thumb"><img src="${p}" alt=""></div>`).join('')}</div>` : ''}`;
}

function viewResidentDetail(id) {
  const r = byId(id);
  const canDecide = r.status === 'resolved' && r.reporter === S.user;
  return `<section class="card">
    <button class="link" data-act="back">← ${t('back')}</button>
    <h2>${r.id} ${chipStatus(r.status)} ${tag('R11')}</h2>
    ${detailFacts(r, false)}
    ${canDecide ? `<div class="decide">${tag('R13')}
      <p><strong>${t('decide.title')}</strong><br><span class="muted small">${t('decide.hint', { days: AUTO_CLOSE_DAYS, date: fmtTime(r.resolvedAt + AUTO_CLOSE_DAYS * DAY) })}</span></p>
      <button class="btn primary" data-act="confirm" data-id="${r.id}">${t('decide.confirm')}</button>
      <textarea id="reopen-reason" rows="2" placeholder="${t('decide.reasonPh')}"></textarea>
      <button class="btn" data-act="reopen" data-id="${r.id}">${t('decide.reopen')}</button>
    </div>` : ''}
    <h3>${t('history')}</h3>
    ${historyList(r, true)}
  </section>`;
}

function viewQueue() {
  const list = S.requests.filter(isOpen).sort(queueSort);
  return `<section class="card"><h2>${t('queue.title')} ${tag('R06')} ${tag('R21')}</h2>
    <p class="muted small">${t('queue.hint')}</p>
    <div class="tablewrap"><table class="q-table">
      <thead><tr><th>${t('f.urgency')}</th><th>${t('f.request')}</th><th>${t('f.location')}</th><th>${t('f.status')}</th><th>${t('f.deadline')}</th><th>${t('f.assignee')}</th></tr></thead>
      <tbody>${list.map(r => `<tr data-act="open" data-id="${r.id}" class="${isOverdue(r) ? 'is-overdue' : ''}">
        <td>${chipUrg(urgencyOf(r))}${r.urgency ? '' : `<br><span class="muted small">${t('queue.needsTriage')}</span>`}</td>
        <td><b>${r.id}</b><br><span class="small">${t('cat.' + r.category)}</span></td>
        <td>${esc(r.location)}</td>
        <td>${chipStatus(r.status)}${noContractorResponse(r) ? `<br><span class="chip noresp">${t('cw.noResponse')}</span>` : ''}${r.declined && r.status === 'triaged' ? `<br><span class="chip declined">${t('cw.declinedShort')}</span>` : ''}${openReport(r) ? `<br><span class="chip verify">${t('cw.toVerify')}</span>` : ''}</td>
        <td>${fmtTime(deadlineOf(r))}${isOverdue(r) ? `<br><span class="chip overdue">${t('overdue')}</span>` : ''}</td>
        <td>${r.assignee ? esc(r.assignee.type === 'caretaker' ? USERS[r.assignee.id].name : CONTRACTORS[r.assignee.id].name) : '—'}</td>
      </tr>`).join('')}</tbody></table></div></section>`;
}

function viewHeadDetail(id) {
  const r = byId(id);
  const u = urgencyOf(r);
  const needSlot = !r.isShared && !r.entryPermitted && u !== 'emergency';
  const today = new Date(now());
  const F = UI.form || {};
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  return `<section class="card">
    <button class="link" data-act="back">← ${t('back')}</button>
    <h2>${r.id} ${chipStatus(r.status)}</h2>
    ${detailFacts(r, true)}
    <div class="panel">
      <h3>${t('urgp.title')} ${tag('R16')}</h3>
      <p>${t('urgp.proposed')}: ${chipUrg(r.proposedUrgency)} <span class="muted small">(${t('q.danger')} ${t(r.answers.danger === 'yes' ? 'yes' : 'no')} · ${t('q.unusable')} ${t(r.answers.unusable === 'yes' ? 'yes' : 'no')})</span></p>
      <div class="grid2">
        <label>${t('urgp.decision')}<select id="urg-sel">${['emergency', 'urgent', 'normal'].map(x => `<option value="${x}" ${x === (F.urg || u) ? 'selected' : ''}>${t('urg.' + x)}</option>`).join('')}</select></label>
        <label>${t('urgp.reason')}<input id="urg-reason" type="text" value="${esc(F.reason || '')}" placeholder="${t('urgp.reasonPh')}"></label>
      </div>
      <button class="btn primary" data-act="urgency" data-id="${r.id}">${r.status === 'submitted' ? t('urgp.confirm') : t('urgp.change')}</button>
    </div>
    ${r.status === 'triaged' ? `<div class="panel">
      <h3>${t('asp.title')} ${tag('R08')} ${tag('R09')}</h3>
      <p class="entryrule">${t('f.entry')}: <strong>${esc(entryRule(r))}</strong></p>
      <div class="grid3">
        <label>${t('asp.who')}<select id="as-who"><option value="">${t('choose')}</option>
          <optgroup label="${t('asp.caretakers')}">${Object.values(USERS).filter(x => x.role === 'caretaker').map(x => `<option value="caretaker:${x.id}" ${F.who === 'caretaker:' + x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>
          <optgroup label="${t('asp.contractors')}">${Object.values(CONTRACTORS).map(c => `<option value="contractor:${c.id}" ${F.who === 'contractor:' + c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</optgroup>
        </select></label>
        <label>${t('asp.date')}<input id="as-date" type="date" min="${minDate}" value="${esc(F.visit || '')}"></label>
        <label>${t('asp.slot')} ${needSlot ? `<b class="req">*</b>` : `<span class="muted small">(${t('optional')})</span>`}<input id="as-slot" type="time" value="${esc(F.slot || '')}"></label>
      </div>
      ${needSlot ? `<p class="muted small">${t('asp.slotHint')}</p>` : ''}
      <button class="btn primary" data-act="assign" data-id="${r.id}">${t('asp.save')}</button>
    </div>` : ''}
    ${r.declined && r.status === 'triaged' ? `<div class="banner err">${tag('R18')} ${t('cw.declined')}: "${esc(r.declined)}"</div>` : ''}
    ${r.job && isOpen(r) && r.job.state !== 'declined' ? `<div class="panel">
      <h3>${t('cw.title')} ${tag('R17')} ${tag('R21')}</h3>
      <p>${esc(CONTRACTORS[r.job.contractor].name)}: <strong>${t('cw.state.' + r.job.state)}</strong>
        ${noContractorResponse(r) ? `<span class="chip noresp">${t('cw.noResponse')}</span>` : ''}
        ${r.job.state === 'pending' ? `<br><span class="muted small">${t('cw.dueBy', { time: fmtTime(contractorDue(r)) })}</span>` : ''}</p>
      <button class="btn sm" data-act="joblink" data-token="${r.job.token}">${t('cw.openLink')}</button>
    </div>` : ''}
    ${openReport(r) ? `<div class="panel">
      <h3>${t('cw.reportTitle')} ${tag('R20')}</h3>
      <p class="muted small">${fmtTime(openReport(r).t)}</p>
      <p>${esc(openReport(r).note)}</p>
      ${openReport(r).photos.length ? `<div class="thumbs">${openReport(r).photos.map(p => `<div class="thumb"><img src="${p}" alt=""></div>`).join('')}</div>` : ''}
      <button class="btn primary" data-act="workaccept" data-id="${r.id}">${t('cw.accept')}</button>
      <textarea id="sb-reason" rows="2" placeholder="${t('cw.reasonPh')}"></textarea>
      <button class="btn" data-act="worksendback" data-id="${r.id}">${t('cw.sendBack')}</button>
    </div>` : ''}
    <h3>${t('history')}</h3>
    ${historyList(r, false)}
  </section>`;
}

function viewJobs() {
  const display = r => {
    const ops = S.pending.filter(p => p.id === r.id);
    return ops.length ? ops[ops.length - 1].to : r.status;
  };
  const list = S.requests.filter(r => r.assignee && r.assignee.type === 'caretaker' && r.assignee.id === S.user)
    .filter(r => ['assigned', 'in_progress'].includes(r.status) || S.pending.some(p => p.id === r.id)).sort(queueSort);
  return `<section class="card">
    <h2>${t('jobs.title')} ${tag('R06')}</h2>
    <div class="netbar ${S.offline ? 'off' : ''}">${tag('R10')}
      <label class="switch"><input type="checkbox" data-act="offline" ${S.offline ? 'checked' : ''}> ${t('jobs.simOffline')}</label>
      <span>${UI.syncing ? t('jobs.syncing') : S.offline ? t('jobs.offline') : t('jobs.online')}</span>
      <span>${t('jobs.pending', { n: S.pending.length })}</span>
      ${S.lastSync ? `<span class="muted small">${t('jobs.lastSync', { n: S.lastSync.n, time: fmtTime(S.lastSync.t) })}</span>` : ''}
    </div>
    ${list.length ? '' : `<p class="muted">${t('jobs.empty')}</p>`}
    ${list.map(r => {
      const st = display(r);
      const waiting = S.pending.some(p => p.id === r.id);
      const rep = r.reporter ? USERS[r.reporter] : null;
      return `<article class="job ${isOverdue(r) ? 'is-overdue' : ''}">
        <header><b>${r.id}</b> ${chipUrg(urgencyOf(r))} ${chipStatus(st)} ${waiting ? `<span class="chip wait">${t('jobs.waiting')}</span>` : ''} ${isOverdue(r) ? `<span class="chip overdue">${t('overdue')}</span>` : ''}</header>
        <p><strong>${esc(locName(r.location))}</strong> · ${t('cat.' + r.category)}</p>
        <p>${esc(r.description)}</p>
        <p class="small">${t('f.deadline')}: ${fmtTime(deadlineOf(r))} · ${t('f.visit')}: ${fmtDay(r.visitDate)}${r.slot ? ' ' + r.slot : ''}</p>
        <p class="entryrule small">${tag('R09')} ${esc(entryRule(r))}</p>
        ${rep && !r.isShared ? `<p class="small">${t('f.resident')}: ${esc(rep.name)}, ${esc(rep.phone)}</p>` : ''}
        <div class="actions">
          ${st === 'assigned' ? `<button class="btn primary" data-act="ct" data-id="${r.id}" data-to="in_progress">${t('jobs.start')}</button>` : ''}
          ${st === 'in_progress' ? `<button class="btn primary" data-act="ct" data-id="${r.id}" data-to="resolved">${t('jobs.resolve')}</button>` : ''}
          ${st === 'resolved' ? `<span class="muted small">${t('jobs.doneLocal')}</span>` : ''}
        </div>
      </article>`;
    }).join('')}
  </section>`;
}

function viewVerify() {
  const list = S.requests.filter(r => openReport(r)).sort(queueSort);
  return `<section class="card"><h2>${t('verify.title')} ${tag('R20')}</h2>
    ${list.length ? '' : `<p class="muted">${t('verify.empty')}</p>`}
    ${list.map(r => `<button class="row" data-act="open" data-id="${r.id}">
      <span><b>${r.id}</b> ${chipUrg(urgencyOf(r))} ${chipStatus(r.status)}</span>
      <span>${esc(locName(r.location))} · ${esc(CONTRACTORS[r.job.contractor].name)}</span>
      <span class="muted small">${t('cw.reported')} ${fmtTime(openReport(r).t)}</span>
    </button>`).join('')}</section>`;
}

// F6 – contractor job page, opened from the job link in the job e-mail (no account, no sign-in).
function viewJob(token) {
  const top = `<section class="card"><button class="link" data-act="jobclose">← ${t('job.backDemo')}</button>`;
  const j = S.jobs[token];
  if (!j) return top + `<h2>${t('job.notFound')} ${tag('R22')}</h2><p class="muted">${t('job.noData')}</p></section>`;
  const r = byId(j.req);
  if (!j.valid || (r.status === 'closed' && r.closedAt + 7 * DAY < now())) return top + `<h2>${t('job.gone')} ${tag('R22')}</h2><p class="muted">${t('job.noData')}</p></section>`;
  const c = CONTRACTORS[r.job.contractor];
  const open = openReport(r);
  return top + `
    <h2>${t('job.title')} ${r.id} ${chipStatus(r.status)} ${tag('R17')}</h2>
    <p class="muted small">${esc(c.name)} · ${t('job.noAccount')}</p>
    <dl class="facts">
      <dt>${t('f.location')}</dt><dd>${esc(locName(r.location))}</dd>
      <dt>${t('f.category')}</dt><dd>${t('cat.' + r.category)}</dd>
      <dt>${t('f.urgency')}</dt><dd>${chipUrg(urgencyOf(r))}</dd>
      <dt>${t('f.visit')}</dt><dd>${fmtDay(r.visitDate)}${r.slot ? ' ' + r.slot : ''}</dd>
      <dt>${t('f.entry')}</dt><dd>${esc(entryRule(r))}</dd>
      <dt>${t('f.description')}</dt><dd>${esc(r.description)}</dd>
    </dl>
    ${r.job.sentBack && !open ? `<div class="banner err">${t('job.sentBack')}: "${esc(r.job.sentBack)}"</div>` : ''}
    ${r.job.state === 'pending' ? `<div class="panel">
      <h3>${t('job.answerTitle')} ${tag('R18')}</h3>
      <p class="small">${t('job.answerHint', { time: fmtTime(contractorDue(r)) })}</p>
      <button class="btn primary" data-act="jobaccept" data-token="${token}">${t('job.accept')}</button>
      <textarea id="job-reason" rows="2" placeholder="${t('job.reasonPh')}"></textarea>
      <button class="btn" data-act="jobdecline" data-token="${token}">${t('job.decline')}</button>
      <p class="muted small">${t('job.acceptFirst')}</p>
    </div>` : ''}
    ${r.job.state === 'accepted' && r.status === 'in_progress' && !open ? `<div class="panel">
      <h3>${t('job.reportTitle')} ${tag('R19')}</h3>
      <textarea id="job-note" rows="3" placeholder="${t('job.notePh')}">${esc(UI.jobNote)}</textarea>
      <p class="small">${t('f.photos')} (${UI.jobPhotos.length}/3)</p>
      <div class="thumbs">${UI.jobPhotos.map(p => `<div class="thumb"><img src="${p}" alt=""></div>`).join('')}</div>
      ${UI.jobPhotos.length < 3 ? `<input type="file" accept="image/*" multiple data-act="jobphotos">` : `<p class="muted small">${t('f.photosMax')}</p>`}
      <div class="actions"><button class="btn primary" data-act="jobreport" data-token="${token}">${t('job.report')}</button></div>
    </div>` : ''}
    ${open ? `<div class="banner ok">${t('job.waitingCheck')}</div>` : ''}
  </section>`;
}

function viewOutbox() {
  const list = S.outbox.slice().reverse();
  return `<section class="card"><h2>${t('out.title')} ${tag('R12')} ${tag('R17')} ${tag('R23')}</h2>
    <p class="muted small">${t('out.hint')}</p>
    ${list.length ? '' : `<p class="muted">${t('out.empty')}</p>`}
    ${list.map(m => `<details class="mail ${m.kind}">
      <summary><span class="muted small">${fmtTime(m.t)}</span> ${m.kind === 'contractor' ? `<span class="chip">${t('out.jobsheet')}</span>` : `<span class="chip">${m.lang.toUpperCase()}</span>`} <b>${esc(m.subject)}</b><br><span class="small">${t('out.to')}: ${esc(m.to)}</span></summary>
      <pre>${esc(m.body)}</pre>${m.token ? `<button class="btn sm" data-act="joblink" data-token="${m.token}">${t('out.openLink')}</button> ${tag('R17')}` : ''}</details>`).join('')}</section>`;
}

function viewTrace() {
  return `<section class="card"><h2>Traceability: requirements → prototype</h2>
    <p class="muted small">Every active requirement of <code>M2/SRS.md</code> (Itr2), where it lives in this prototype and how to demonstrate it. Small tags like ${tag('R01')} on each screen mark the same requirements. Hover a tag for its text.</p>
    <div class="tablewrap"><table class="trace">
      <thead><tr><th>ID</th><th>Type</th><th>Feature</th><th>Requirement</th><th>Where</th><th>How to demo</th></tr></thead>
      <tbody>${Object.entries(REQS).map(([id, x]) => `<tr><td><b>${id}</b></td><td>${x.type}</td><td>${x.f}</td><td>${esc(x.text)}</td><td>${esc(x.where)}</td><td class="small">${esc(x.demo)}</td></tr>`).join('')}</tbody>
    </table></div>
    <p class="muted small">Deleted in Itr2 together with F5 (Management reports): R14, R15. The Reports screen and the Head of housing operations user were removed.</p></section>`;
}

function viewDemo() {
  return `<aside class="demo ${UI.demoOpen ? 'open' : ''}">
    <button class="demo-toggle" data-act="demo">${UI.demoOpen ? '▾' : '▸'} Demo tools <span class="muted small">(not part of the product)</span> · clock: ${new Date(now()).toLocaleString('en-GB', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}${S.clockOffset ? ' (simulated)' : ''}</button>
    ${UI.demoOpen ? `<div class="demo-body">
      <div><b>Working hours (R07)</b> <button class="btn sm" data-act="clock" data-v="out">Pretend it is Saturday 22:00</button><button class="btn sm" data-act="clock" data-v="in">Pretend it is Tuesday 10:00</button><button class="btn sm" data-act="clock" data-v="auto">Use the clock</button>
        <span class="muted small">now: ${isWorkingHours(now()) ? 'inside' : 'outside'} working hours${S.whOverride ? ' (forced)' : ''}</span></div>
      <div><b>Clock (R13 auto-close, R21 contractor answer time)</b> <button class="btn sm" data-act="clock" data-v="+1h">+1 hour</button><button class="btn sm" data-act="clock" data-v="+8h">+8 hours</button><button class="btn sm" data-act="clock" data-v="+1">+1 day</button><button class="btn sm" data-act="clock" data-v="+8">+8 days</button><button class="btn sm" data-act="clock" data-v="real">Back to real time</button></div>
      <div><label class="switch"><input type="checkbox" data-act="failstore" ${S.failStore ? 'checked' : ''}> Simulate storage failure (R02)</label>
        <label class="switch"><input type="checkbox" data-act="tags" ${UI.tags ? 'checked' : ''}> Show requirement tags</label>
        <button class="btn sm danger" data-act="reset">Reset demo data</button></div>
      <div><b>Job links (R22)</b> <button class="btn sm" data-act="joblink" data-token="job-demo-old">Open an old job link (request closed more than 7 days ago)</button><button class="btn sm" data-act="joblink" data-token="job-demo-1108x">Open a changed job link</button></div>
    </div>` : ''}
  </aside>`;
}

/* ---------- events ---------- */

function setClock(v) {
  const real = Date.now();
  const cur = new Date(now());
  if (v === 'real') { S.clockOffset = 0; S.whOverride = null; }
  else if (v === 'out') S.whOverride = 'out';
  else if (v === 'in') S.whOverride = 'in';
  else if (v === 'auto') S.whOverride = null;
  else if (v === '+1h') S.clockOffset = cur.getTime() + HOUR - real;
  else if (v === '+8h') S.clockOffset = cur.getTime() + 8 * HOUR - real;
  else if (v === '+1') S.clockOffset = cur.getTime() + DAY - real;
  else if (v === '+8') S.clockOffset = cur.getTime() + 8 * DAY - real;
  persist();
  render();
}

function addPhotos(files, list) {
  const d = list ? { photos: list } : UI.draft;   // list = contractor photos (R19)
  const arr = Array.from(files);
  const room = 3 - d.photos.length;
  if (arr.length > room) { UI.banner = null; UI.errors = [t('err.photos')]; }
  arr.slice(0, room).forEach(f => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 320 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        if (d.photos.length < 3) d.photos.push(c.toDataURL('image/jpeg', 0.7));
        render();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(f);
  });
  render();
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  const id = el.dataset.id;
  const clearMsgs = () => { UI.banner = null; UI.errors = []; UI.form = null; };
  switch (a) {
    case 'nav': clearMsgs(); UI.job = null; UI.view = el.dataset.v; UI.sel = null; render(); break;
    case 'lang': S.lang = el.dataset.v; persist(); render(); break;
    case 'open': clearMsgs(); UI.sel = id; render(); window.scrollTo(0, 0); break;
    case 'back': clearMsgs(); UI.sel = null; render(); break;
    case 'submit': submitReport(); break;
    case 'follow': follow(id); break;
    case 'delphoto': UI.draft.photos.splice(Number(el.dataset.i), 1); render(); break;
    case 'urgency': saveUrgency(id); break;
    case 'assign': saveAssign(id); break;
    case 'joblink': clearMsgs(); if (!UI.job) UI.prevView = UI.view; UI.job = el.dataset.token; UI.jobPhotos = []; UI.jobNote = ''; render(); window.scrollTo(0, 0); break;
    case 'jobclose': clearMsgs(); UI.job = null; UI.view = UI.prevView; render(); break;
    case 'jobaccept': jobAccept(el.dataset.token); break;
    case 'jobdecline': jobDecline(el.dataset.token); break;
    case 'jobreport': jobReport(el.dataset.token); break;
    case 'workaccept': workAccept(id); break;
    case 'worksendback': workSendBack(id); break;
    case 'ct': caretakerAction(id, el.dataset.to); break;
    case 'confirm': residentConfirm(id); break;
    case 'reopen': residentReopen(id); break;
    case 'demo': UI.demoOpen = !UI.demoOpen; render(); break;
    case 'clock': setClock(el.dataset.v); break;
    case 'reset':
      if (el.dataset.confirm === '1') { localStorage.removeItem(STORE_KEY); S = null; load(); UI.draft = newDraft(); UI.sel = null; UI.view = null; clearMsgs(); render(); }
      else { el.dataset.confirm = '1'; el.textContent = 'Click again to reset'; }
      break;
  }
});

document.addEventListener('change', e => {
  const el = e.target;
  const a = el.dataset.act;
  if (a === 'user') { S.user = el.value; UI.job = null; UI.view = null; UI.sel = null; UI.banner = null; UI.errors = []; UI.draft = newDraft(); persist(); render(); return; }
  if (a === 'offline') { setOffline(el.checked); return; }
  if (a === 'failstore') { S.failStore = el.checked; persist(); render(); return; }
  if (a === 'tags') { UI.tags = el.checked; render(); return; }
  if (a === 'photos') { addPhotos(el.files); return; }
  if (a === 'jobphotos') { addPhotos(el.files, UI.jobPhotos); return; }
  if (el.dataset.field) {
    UI.draft[el.dataset.field] = el.value;
    if (el.tagName === 'SELECT' || el.type === 'radio') render();
  }
});

document.addEventListener('input', e => {
  const el = e.target;
  if (el.dataset.field && el.tagName === 'TEXTAREA') UI.draft[el.dataset.field] = el.value;
  if (el.id === 'job-note') UI.jobNote = el.value;
});

// Re-render every 30 s so deadlines, overdue marks and auto-close stay current.
setInterval(() => { if (!document.activeElement || !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) render(); }, 30000);

load();
// An interrupted sync (page reloaded while syncing) resumes on start.
if (!S.offline && S.pending.length) { UI.syncing = true; setTimeout(syncNow, 1500); }
render();
