# Software Requirements Specification

## FixMyRoom – Maintenance Requests for Student Housing

**Version 2.0 (Milestone 2, iteration `Itr2`)**
**Prepared for:** CampusLiving Berlin (client: Ms. Sabine Kraus, Head of Housing Operations)
**Prepared by:** Team FixMyRoom, INCS508 Requirements Engineering, German International University, Winter 2026
**Date:** 11 December 2026

---

## Table of Contents

1. [Introduction](#1-introduction)
2. [Overall Description](#2-overall-description)
3. [External Interface Requirements](#3-external-interface-requirements)
4. [System Features](#4-system-features)
5. [Other Nonfunctional Requirements](#5-other-nonfunctional-requirements)
6. [Other Requirements](#6-other-requirements)
- [Appendix A: Glossary](#appendix-a-glossary)
- [Appendix B: Analysis Models](#appendix-b-analysis-models)
- [Appendix C: To Be Determined List](#appendix-c-to-be-determined-list)
- [Appendix D: Requirements Summary and Traceability Matrix](#appendix-d-requirements-summary-and-traceability-matrix)
- [Appendix E: PDRE Review](#appendix-e-pdre-review)
- [Appendix F: Changes from Itr1 to Itr2](#appendix-f-changes-from-itr1-to-itr2)

## Revision History

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 30 Nov 2026 | Team FixMyRoom | First version for Milestone 1: 5 features (F1–F5), 15 requirements (R01–R15). |
| 1.0.1 | 30 Nov 2026 | Mohamad Amr | Consistency check against the case, the milestone description and the prototype: R06 states which queue each role sees (BR-09); prototype labels in R02, R09 and R13 match the prototype. |
| 2.0 | 11 Dec 2026 | Team FixMyRoom | Milestone 2: removed F5 (R14, R15 deleted), added F6 Contractor Work Handling (R17–R22), split R05 (new R16), kept the GDPR constraint as R23, fixed R04, R08 and R12. See Appendix F. |

---

## 1. Introduction

### 1.1 Purpose

This SRS specifies release 1.0 of **FixMyRoom**, a system with which residents of CampusLiving Berlin report maintenance problems, caretakers and external contractors get the work assigned and carry it out, and residents follow their requests until they are closed. This is version 2.0, our second iteration of the document, and it covers the whole first release. Rent payments, room allocation, purchasing of spare parts, contractor invoicing and management reports are outside its scope (see 1.4).

### 1.2 Document Conventions

- **Requirement IDs.** Every requirement has its own ID and belongs to one feature only. Itr1 had `R01`–`R15`. New requirements continue from there (`R16`, `R17`, …) and we never reuse or renumber an ID. In this version there are 23 IDs: 21 active and 2 deleted.
- **Features.** The active features are `F1`, `F2`, `F3`, `F4` and `F6`. We removed `F5` in Itr2, but kept its section so you can still see the deleted requirements.
- **Change tags.** If a requirement changed since Itr1, its line starts with a tag: `[new]` (did not exist in Itr1), `[modified]` (wording, meaning, type or feature changed) or `[deleted]` (removed, original text kept). Requirements without a tag are unchanged. If we split a requirement, the original keeps its ID and is `[modified]`, and the new part gets a new ID and is `[new]`. Changed requirements are written in one line as `[tag] Rxx (Type, Feature): statement`.
- **Requirement type.** Each requirement is classified as **FR** (functional), **NFR** (non-functional) or **C** (constraint).
- **Requirement format.** Each requirement is one "shall" statement with one or more acceptance criteria (AC) in *Given / When / Then* form, its type, its source in the case description, and the prototype element that demonstrates it.
- **Business rules are not requirements.** Rules and numbers that several requirements depend on (urgency levels, response targets, room-entry rules, and so on) are written **once** in Section 5.5 as `BR-01`…`BR-10`. Requirements refer to them ("applies BR-02") instead of repeating them. Business rules are **not counted** as requirements.
- **Interfaces.** Concrete channels and external systems (e-mail, identity, devices) are described once in Section 3. Requirements refer to the section, not to a vendor or technology.
- **Priority.** Priority is given per feature (High / Medium) in Section 4 and is inherited by that feature's requirements.
- **Case references.** `BG1`–`BG4` are the business goals of the case description. `Q1`–`Q6` are its "First Questions to Think About". "Constraint: …" and "Open item: …" refer to its *Known Constraints* and *Deliberately Left Open* lists.
- **TBD** marks information that is still open. All TBDs are listed in Appendix C.

### 1.3 Intended Audience and Reading Suggestions

| Reader | Suggested sections |
|---|---|
| Ms. Kraus (client) and CampusLiving management board | 1.4, 2.2, 4 (descriptions), 5.5, Appendix C (TBD-5), Appendix F |
| Mr. Nowak (head caretaker), caretakers, housing office | 2.3, 4, 5.5 |
| External contractors (trade companies) | 3.4, 4.6, 5.5 (BR-09, BR-10) |
| Residents' council (Mr. Mensah) | 2.3, 4.1, 4.4, 4.6, 5.3 |
| Developers | 2, 3, 4, 5, Appendix B |
| Testers, instructor and TA | 4 (acceptance criteria), Appendix D (traceability to prototype), Appendix E, Appendix F |

Section 2 gives the context. Section 3 holds all external interfaces. Section 4 holds all requirements, grouped by feature. Section 5 points to the non-functional requirements and contains the business rules. The appendices hold the glossary, models, open items, the traceability matrix, the PDRE review and the list of changes since Itr1.

### 1.4 Product Scope

CampusLiving Berlin is a non-profit provider with three residence buildings and several hundred furnished rooms. Today residents report problems by e-mail or on a paper form. Requests get lost, are reported several times or stay unanswered for days. Residents do not know whether anyone is working on their request. Caretakers get a printed list each morning with no priorities. External contractors are called or e-mailed by the head caretaker, and it is not clear how they receive and report work. Management cannot tell how quickly problems are fixed.

FixMyRoom replaces e-mail and paper with one system for **reporting, triaging, assigning, tracking and closing** maintenance requests, including the work done by **external contractors**. Release 1.0 serves the business goals of the client like this:

| Goal | Statement | Served by |
|---|---|---|
| BG1 | No maintenance request gets lost. | F1 (R01–R03), F4 (R13), F6 (R18, R20) |
| BG2 | Urgent problems are fixed faster than today. | F2 (R05–R07, R16), F3 (R08–R10), F6 (R17–R21) |
| BG3 | Residents always know the status of their request. | F4 (R11–R12) |
| BG4 | Management can measure how quickly requests are handled. | Moved to a later release (TBD-5). Release 1.0 keeps a dated history of every status change (R11, R16), so the numbers can be calculated once reports are added. |

**Why we removed F5 in Itr2.** F5 (Management Reports) was already our only Medium-priority feature in Itr1, since reports are only useful once F1–F4 have collected data. The budget is limited, and the case says it is still unclear how contractors receive and report their work. As long as contractors report back by phone, we could not measure resolution times for their jobs anyway. So we decided to spend release 1.0 on F6 (Contractor Work Handling) and add reports later.

**Out of scope for release 1.0:** management reports and CSV export (TBD-5), rent payments, room allocation, purchasing of spare parts, contractor invoicing, and cost allocation between CampusLiving and residents (see Appendix C, TBD-3).

### 1.5 References

1. *Requirements Engineering – Case Study: FixMyRoom*, INCS508, German International University, Winter 2026.
2. *Requirements Engineering Project – Milestone 1* and *Milestone 2*, INCS508, German International University, Winter 2026.
3. Lecture 7, *IEEE SRS Document*, Dr. John Zaki, INCS508, and the IEEE SRS template (Wiegers) provided in Week 7.
4. Lecture 8, *Principle-Driven Requirements Engineering (PDRE)*, Dr. John Zaki, INCS508.
5. IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*.
6. Regulation (EU) 2016/679, General Data Protection Regulation (GDPR).
7. Prototype: `M2/prototype/` in this repository (run instructions in `M2/prototype/README.md`).
8. Itr1 version of this SRS: `M1/SRS.md` on branch `Itr1`.

---

## 2. Overall Description

### 2.1 Product Perspective

FixMyRoom is a **new, self-contained** web-based system. It replaces the current e-mail and paper process; there is no predecessor system to migrate from. It has three external connections, all described in Section 3:

```mermaid
flowchart LR
    R[Residents] -- report, follow, confirm --> FMR((FixMyRoom))
    HC[Head caretaker] -- triage, assign --> FMR
    C[Caretakers] -- job updates, works offline --> FMR
    EC[External contractors] -- accept, decline, report completion --> FMR
    FMR -- job e-mail with job link --> EC
    FMR -- status notifications --> N[Notification channel<br/>SRS 3.4]
    FMR -- resident identity --> T[CampusLiving tenancy records<br/>SRS 3.3]
```

### 2.2 Product Functions

- **F1 Report a problem:** residents report a problem in their room or a shared area and receive a request number; duplicates in shared areas are avoided.
- **F2 Triage and prioritise:** each request gets an urgency level and a target deadline; the head caretaker sees one prioritised queue of all open requests and each caretaker a prioritised list of their own jobs; out-of-hours emergencies are routed to the on-call number.
- **F3 Assign and schedule work:** the head caretaker assigns work to a caretaker or an external contractor with a visit date, respecting room-entry rules; caretakers can work without signal.
- **F4 Track and close:** residents see the status and history of their requests, are notified of every change, and confirm or reopen the fix.
- ~~**F5 Management reports**~~ – removed in Itr2 (see 1.4 and Appendix F).
- **F6 Contractor work handling:** contractors get a job link without needing an account, accept or decline the job and report when it is done; the head caretaker checks the work and sees when a contractor has not answered.

### 2.3 User Classes and Characteristics

| User class | Who (from the case) | Characteristics | Importance |
|---|---|---|---|
| Resident | Residents (students from several universities, many international) | Occasional use, own smartphone or laptop, may not speak German, no training. | Primary |
| Head caretaker | Mr. Dariusz Nowak | Daily use, decides urgency, assigns work and checks contractor work. | Primary |
| Caretaker | Caretakers | Daily use on a shared work phone inside buildings, including basements and plant rooms without signal. | Primary |
| External contractor | Plumbers, electricians, other trades | No system account in release 1.0. Uses the job page opened from the job link in an e-mail (F6, 3.4, BR-09, BR-10). Occasional use on their own phone. | Secondary |
| Housing office | Ms. Hanna Vogel | Read access to requests for complaints and tenancy questions. | Secondary |
| Residents' council | Mr. Kofi Mensah | Represents residents; reviews privacy and room-entry rules (BR-03, BR-09). Not a system user. | Stakeholder |
| Head of housing operations | Ms. Sabine Kraus (client, budget owner) | Not a system user in release 1.0, because reports were moved to a later release (TBD-5). Decides scope and budget. | Stakeholder |
| Management board | CampusLiving management board | Approves budget. Not a system user. | Stakeholder |

### 2.4 Operating Environment

- **Buildings and rooms (decision for open item):** three buildings A, B and C with 600 rooms in total, plus shared kitchens, laundry rooms and general areas. Location identifiers are defined in BR-04.
- **Volume (decision for open item):** about 250 requests per month, peaking at semester start (October and April).
- **Client devices (decision for open item):** residents and contractors use their own smartphones or laptops with a current browser (latest two versions of Chrome, Firefox, Safari or Edge). Caretakers use shared Android work phones provided by CampusLiving. Office staff use desktop PCs.
- **Network:** Wi-Fi and mobile data in rooms and offices; **no reliable signal in basements and plant rooms** (case constraint).
- **Server:** hosted web application in a data centre inside the EU (see R23).

### 2.5 Design and Implementation Constraints

- The system stores personal data about residents and must comply with GDPR (R23).
- The budget is limited and approved by the management board. Release 1.0 is therefore a browser-based application without native apps, built on open-source components, so that no per-user licences are needed.
- External contractors do not receive system accounts in release 1.0 (YAGNI); they work through a job link (F6, 3.4).

### 2.6 User Documentation

- A one-page quick guide for residents in English and German, linked from the reporting screen.
- A short training sheet for caretakers on offline use and status updates.
- A short guide for contractors, included in every job e-mail, on how to accept, decline and report completion.
- For the prototype: `M2/prototype/README.md` with run instructions and a demo script per requirement.

### 2.7 Assumptions and Dependencies

- **A1 (decision for open item: how caretakers and contractors work today):** caretakers currently work from a printed morning list; contractors are called or e-mailed by Mr. Nowak, who also records when their work is done. In release 1.0 contractors receive and report work through the job page (F6). Mr. Nowak stays responsible for assigning contractors and for checking their work (R20).
- **A2:** CampusLiving can provide an up-to-date list of residents, their rooms and e-mail addresses from its tenancy records (Section 3.3).
- **A3:** every resident has a working e-mail address.
- **A4:** CampusLiving operates an on-call service outside caretaker working hours (BR-06) with one phone number.
- **A5:** CampusLiving keeps a list of contracted trade companies with one e-mail address each, maintained by Mr. Nowak.
- **D1:** the system depends on an e-mail service for notifications and job e-mails (Section 3.4).

---

## 3. External Interface Requirements

### 3.1 User Interfaces

- Responsive web interface that works on phone screens from 360 px wide up to desktop.
- Every screen shows a language switch (English / German), the signed-in user and role, and a sign-out link. The contractor job page has no sign-in, so it shows the job number instead.
- Errors are shown next to the field that caused them, in the selected language, and never discard what the user has typed.
- Urgency is shown with a label and a colour (Emergency red, Urgent orange, Normal grey) so it does not depend on colour alone.

### 3.2 Hardware Interfaces

- Resident and contractor photo upload uses the device camera or gallery through the browser's standard file picker.
- No other hardware interfaces.

### 3.3 Software Interfaces

- **CampusLiving tenancy records:** source of resident name, room and e-mail. Imported as a list at the start of each semester and on move-in/move-out (TBD-1 for the exact mechanism).
- **Resident sign-in (decision for open item: how residents log in):** residents sign in with their tenancy number and a one-time code sent to the e-mail address held in the tenancy records. Staff sign in with a CampusLiving staff account and password.
- **Contractor access:** contractors do not sign in. They open the job page through a job link; how long a link works is defined in BR-10 (R22).

### 3.4 Communications Interfaces

- **Notification channel:** in release 1.0 the only notification channel is e-mail to the address from the tenancy records. Further channels (e.g. SMS) would be added as new entries here, without changing R12 (Open/Closed).
- **Contractor job e-mail:** sent to the contractor's registered address (A5). It contains the job number and the job link. Its content is limited by BR-09.
- **Transport:** all traffic uses HTTPS.

---

## 4. System Features

Requirement template used below:

> **Rxx** · Type · Feature
> *Statement:* The ⟨actor/system⟩ shall …
> *Acceptance criteria:* Given … When … Then …
> *Source:* case item · *Prototype:* screen / element

### 4.1 F1 – Report a Problem

#### 4.1.1 Description and Priority

Residents report a problem in their own room or in a shared area and know immediately that it has been received. Addresses BG1 and the case problems "requests get lost" and "reported several times". **Priority: High.**

#### 4.1.2 Stimulus/Response Sequences

1. Resident opens *Report a problem* → system shows location, category, description, photo and room-entry fields.
2. Resident selects a shared-area location and a category → system lists open requests for that location and category (R03).
3. Resident submits → system stores the request and shows its request number (R02).

#### 4.1.3 Requirements

**R01** · FR · F1
*Statement:* A resident shall be able to submit a maintenance request consisting of a location (BR-04), a category (BR-05), a description of at least 10 characters, and up to 3 photos.
*Acceptance criteria:*
- Given a signed-in resident, when they submit a request with a location, a category and a 10-character description, then the request is created with status *Submitted*.
- Given a resident who attaches a 4th photo, when they try to add it, then the system rejects it and keeps the first 3.
*Source:* Scope "Reporting a problem"; BG1 · *Prototype:* Resident → *Report a problem* form.

**R02** · NFR (reliability) · F1
*Statement:* The system shall show a request number to the resident only after the request has been stored; if storing fails, the system shall keep everything the resident entered and let them retry, so that no accepted request is lost.
*Acceptance criteria:*
- Given a successful submission, when the confirmation is shown, then the request with that number can be found in the resident's *My requests* list after a page reload.
- Given that storing fails, when the resident submits, then no request number is shown, an error is shown, and all entered fields are still filled in.
*Source:* BG1; problem "requests get lost" · *Prototype:* confirmation banner with request number; Demo tools → *Simulate storage failure*.

**R03** · FR · F1
*Statement:* When a resident reports a problem in a shared area, the system shall show the open requests for the same location and category and let the resident follow an existing request instead of creating a new one.
*Acceptance criteria:*
- Given an open request for laundry room `B-L1`, category *Appliances*, when another resident selects `B-L1` and *Appliances*, then the existing request is listed with a *Follow this request* button.
- Given the resident clicks *Follow this request*, then no new request is created and the resident receives the notifications of the existing request (R12).
*Source:* Q4 ("ten residents report the same broken washing machine"); problem "reported several times" · *Prototype:* duplicate box on the *Report a problem* form.

[modified] R04 (NFR, F1): All resident-facing screens and notifications shall be available in English and German, and the resident shall be able to switch language on every screen.
*Acceptance criteria:*
- Given any resident screen, when the resident switches from English to German, then all labels, buttons and messages on that screen appear in German without losing entered data.
- Given a resident whose language is German, when a notification is sent to them (R12), then it is written in German.
*Source:* Open item "Supported languages"; residents "many of them international" · *Prototype:* EN/DE switch in the header; Outbox shows each notification in the recipient's language.

[new] R23 (C, F1): The system shall process residents' personal data in accordance with GDPR: data shall be stored in the EU, and each role shall see only the personal data allowed by BR-09.
*Acceptance criteria:*
- Given a signed-in resident, when they view shared-area requests (R03), then they cannot see who reported or follows them.
- Given a caretaker, when they open *My jobs*, then they see only requests assigned to them, with the resident data allowed by BR-09.
- Given the hosting setup, when it is checked, then the database is in a data centre inside the EU.
*Source:* Constraint "The system will store personal data about residents"; stakeholder Mr. Mensah (residents' council) · *Prototype:* duplicate box shows no names; caretaker *My jobs* shows only own jobs; contractor job page and job e-mail show no resident name or contact.

### 4.2 F2 – Triage and Prioritise

#### 4.2.1 Description and Priority

Each request gets an urgency level and a deadline, so the head caretaker works from one prioritised queue and each caretaker from a prioritised list of their own jobs, instead of a printed list. Addresses BG2, Q1, Q2 and the case problem "caretakers have no overview of priorities". **Priority: High.**

#### 4.2.2 Stimulus/Response Sequences

1. Resident answers two short questions while reporting → system proposes an urgency level (R05).
2. Head caretaker opens the request → confirms or changes the urgency, giving a reason (R16).
3. Head caretaker opens the queue, or a caretaker opens *My jobs* → system lists requests by urgency and deadline (R06).
4. Resident reports an emergency outside working hours → system shows the on-call number (R07).

#### 4.2.3 Requirements

[modified] R05 (FR, F2): The system shall propose an urgency level for each new request by applying BR-01 to the resident's answers.
*Acceptance criteria:*
- Given a resident who answers "Yes" to "Is there a danger to people or ongoing damage (e.g. water leaking now)?", when they submit, then the proposed urgency is *Emergency*.
- Given a resident who answers "No" to the danger question and "Yes" to "Can you not use your room or the shared facility at all?", when they submit, then the proposed urgency is *Urgent*.
- Given a resident who answers "No" to both questions, when they submit, then the proposed urgency is *Normal*.
*Source:* Q1 ("What makes a request urgent, and who decides?"); open item "How urgency is decided"; BG2 · *Prototype:* *Report a problem* form → urgency questions and proposed urgency.

[new] R16 (FR, F2): The head caretaker shall be able to confirm or change the proposed urgency of a request; every change shall be recorded in the request history with the person, time and reason.
*Acceptance criteria:*
- Given a request with proposed urgency *Normal*, when the head caretaker changes it to *Urgent* with a reason, then the history shows the old value, new value, head caretaker, time and reason, and the status becomes *Triaged*.
- Given the head caretaker changes the urgency but leaves the reason empty, when they save, then the change is not saved and a message asks for a reason.
*Source:* Q1 ("… and who decides?"); Q5 (resident's view vs. head caretaker's decision) · *Prototype:* Head caretaker → request detail → *Urgency* panel; request history.

**R06** · FR · F2
*Statement:* The system shall show the head caretaker a queue of all open requests, and each caretaker a queue of the open requests assigned to them (BR-09), ordered by urgency and then by target deadline (BR-02), with requests past their deadline marked as overdue.
*Acceptance criteria:*
- Given an Emergency, an Urgent and a Normal request, when the queue is opened, then they appear in that order; requests with the same urgency appear by earliest deadline first.
- Given a request whose deadline has passed and which is not *Resolved* or *Closed*, when the queue is shown, then the request is marked *Overdue*.
*Source:* Problem "caretakers … have no overview of priorities"; BG2; open item "Response time targets" · *Prototype:* Head caretaker → *Queue*; Caretaker → *My jobs*.

**R07** · FR · F2
*Statement:* When a resident reports a problem that is proposed as *Emergency* outside caretaker working hours (BR-06), the system shall display the on-call phone number before the request is submitted.
*Acceptance criteria:*
- Given the time is Saturday 22:00, when a resident answers "Yes" to the danger question, then the on-call number is shown prominently before the *Submit* button, and the request can still be submitted.
- Given the time is Tuesday 10:00, when the same answer is given, then no on-call notice is shown.
*Source:* Q2 ("What happens today outside the caretakers' working hours?") · *Prototype:* on-call notice on the *Report a problem* form; Demo tools → *Pretend it is Saturday 22:00*.

### 4.3 F3 – Assign and Schedule Work

#### 4.3.1 Description and Priority

The head caretaker assigns each request to a caretaker or an external contractor with a visit date, respecting the residents' room-entry choice, and caretakers can update jobs in basements without signal. Addresses scope "Assigning and scheduling work", BG2, Q3 and the case constraint about basements and plant rooms. **Priority: High.**

#### 4.3.2 Stimulus/Response Sequences

1. Head caretaker opens a triaged request → selects a caretaker or contractor and a visit date (R08).
2. If the resident did not give entry permission → system requires an agreed visit slot (R09).
3. Assignment to a contractor → the contractor gets a job e-mail and the work continues in F6 (R17).
4. Caretaker updates a job without signal → update is kept on the phone and sent when signal returns (R10).

#### 4.3.3 Requirements

[modified] R08 (FR, F3): The head caretaker shall be able to assign a triaged request either to a caretaker or to an external contractor, together with a planned visit date.
*Acceptance criteria:*
- Given a triaged request, when the head caretaker selects caretaker "Jonas Weber" and a visit date, then the status becomes *Assigned* and the request appears in Jonas Weber's *My jobs*.
- Given a triaged request, when the head caretaker selects a contractor and a visit date, then the status becomes *Assigned* and the contractor gets a job e-mail (R17).
*Source:* Scope "Assigning and scheduling work"; stakeholders "Caretakers", "External contractors" · *Prototype:* Head caretaker → request detail → *Assign* panel; Outbox shows the contractor job e-mail.

**R09** · FR · F3
*Statement:* The system shall record, for each request in a resident's room, whether the resident permits entry in their absence, and shall apply BR-03 when the request is assigned.
*Acceptance criteria:*
- Given a request where the resident did **not** permit entry, when the head caretaker assigns it, then the system requires an agreed visit date and time slot before the assignment can be saved.
- Given a request where the resident permitted entry, when it is assigned, then the visit date alone is enough, and the job shows "Entry permitted when resident is absent".
- Given an *Emergency* request, when it is assigned, then no agreed slot is required and the job shows "Emergency entry allowed – inform resident afterwards".
*Source:* Q3 ("May a caretaker enter a room when the resident is not there?"); open item "Rules for entering residents' rooms" · *Prototype:* entry-permission choice on the report form; entry rule in the *Assign* panel and on the caretaker job card.

**R10** · NFR (availability) · F3
*Statement:* Caretakers shall be able to view their assigned jobs and record status updates without a network connection; the system shall send queued updates automatically within 60 seconds after the connection returns.
*Acceptance criteria:*
- Given a caretaker phone with no connection, when the caretaker marks a job *In progress*, then the change is shown immediately on the phone as "waiting to sync".
- Given queued updates, when the connection returns, then all queued updates appear on the server within 60 seconds, in the order they were made.
*Source:* Constraint "Caretakers work inside the buildings, including basements and plant rooms" · *Prototype:* Caretaker → *My jobs* → *Simulate no signal* toggle and sync counter.

### 4.4 F4 – Track and Close

#### 4.4.1 Description and Priority

Residents always know the status of their request, are told when it changes, and decide whether the problem is really fixed. Addresses BG3, scope "Tracking request status" and "Closing requests", and the case problem "residents do not know whether anyone is working on their request". **Priority: High.**

#### 4.4.2 Stimulus/Response Sequences

1. Resident opens *My requests* → system lists their requests (own and followed) with status (R11).
2. A request's status changes, or staff entered the room in an emergency → system notifies the resident and all followers (R12).
3. Request is *Resolved* → resident confirms or reopens; with no answer it closes after 7 days (R13).

#### 4.4.3 Requirements

**R11** · FR · F4
*Statement:* A resident shall be able to see, for each of their own and followed requests, the current status (BR-07), the planned visit date, and a dated history of all status changes.
*Acceptance criteria:*
- Given a resident with two requests, when they open *My requests*, then both are listed with their current status and planned visit date (if any).
- Given a request that went through *Submitted → Triaged → Assigned*, when the resident opens it, then the history shows each step with date and time.
*Source:* BG3; scope "Tracking request status"; problem "Residents do not know whether anyone is working on their request" · *Prototype:* Resident → *My requests* → request detail.

[modified] R12 (FR, F4): The system shall notify the reporting resident and all followers of a request through the notification channel (Section 3.4) whenever the request's status changes, and shall notify the reporting resident when staff or a contractor entered their room under the emergency rule of BR-03.
*Acceptance criteria:*
- Given a request with one reporter and two followers, when its status changes from *Assigned* to *In progress*, then three notifications are sent, each naming the request number and the new status, in the recipient's language (R04).
- Given an *Emergency* request in a resident's room, when it is marked *In progress*, then the reporting resident also gets a notification that staff entered the room under the emergency rule.
*Source:* BG3; problem "remain unanswered for days"; Q3 and BR-03 · *Prototype:* Outbox (simulated e-mails).

**R13** · FR · F4
*Statement:* When a request is marked *Resolved*, the reporting resident shall be able to confirm the fix or reopen the request, applying BR-08.
*Acceptance criteria:*
- Given a *Resolved* request, when the resident clicks *Confirm fixed*, then the status becomes *Closed*.
- Given a *Resolved* request, when the resident clicks *Not fixed* within 7 days and gives a reason, then the status becomes *Triaged* again and the request returns to the queue.
- Given a *Resolved* request with no resident response for 7 days, then the status becomes *Closed* automatically.
*Source:* Scope "Closing requests"; BG1 (a request is not closed without the resident's chance to object) · *Prototype:* Resident → request detail → *Confirm fixed* / *Not fixed – reopen*; Demo tools → *+8 days*.

### 4.5 F5 – Management Reports (removed in Itr2)

#### 4.5.1 Description and Priority

*Removed in Itr2.* Ms. Kraus would have been able to show the management board how many requests there are and how quickly they are handled. Priority was **Medium**. We moved it to a later release (TBD-5); the reasons are in 1.4 and Appendix F. The deleted requirements are kept below with their original text.

#### 4.5.2 Requirements

[deleted] R14 (FR, F5): The head of housing operations shall be able to view, for a selected month, the number of requests opened and closed, the median time from report to *Resolved* per urgency level, and the percentage of requests resolved within their BR-02 target, and export these figures as CSV.
*Acceptance criteria:*
- Given requests resolved in October 2026, when "October 2026" is selected, then the report shows opened, closed, median resolution time per urgency and % within target, calculated from those requests.
- Given the report is shown, when *Export CSV* is clicked, then a CSV file with the same figures is downloaded.
*Source:* BG4; Q6 ("Which numbers does Ms. Kraus need to show the management board?"); problem "Management cannot determine how quickly problems are fixed" · *Prototype:* Ops head → *Reports*.

[deleted] R15 (C, F5): The system shall process residents' personal data in accordance with GDPR: data shall be stored in the EU, each role shall see only the personal data allowed by BR-09, and management reports and contractor job sheets shall contain no personal data of residents.
*Acceptance criteria:*
- Given the monthly report, when it is shown or exported, then it contains only aggregate figures and no resident names, e-mail addresses or room numbers.
- Given a contractor job sheet, when it is sent, then it contains location, category, description, urgency, entry rule and visit slot, but no resident name, e-mail or phone number.
- Given a signed-in resident, when they view shared-area requests (R03), then they cannot see who reported or follows them.
*Source:* Constraint "The system will store personal data about residents"; stakeholder Mr. Mensah (residents' council) · *Prototype:* Reports screen (aggregates only); contractor job sheet in Outbox; duplicate box shows no names.

### 4.6 F6 – Contractor Work Handling

#### 4.6.1 Description and Priority

Right now Mr. Nowak calls or e-mails contractors, and nobody really knows when they will come or whether they finished. With F6 the contractor gets the job by e-mail, opens a simple job page (no account needed), accepts or declines it and reports when the work is done. Mr. Nowak checks the work before the resident is asked to confirm it, and he can see when a contractor hasn't answered. This comes from the case note that it is not clear how contractors receive and report work, the stakeholder "External contractors", BG1, BG2 and our TBD-4 from Itr1. **Priority: High.**

#### 4.6.2 Stimulus/Response Sequences

1. Head caretaker assigns a request to a contractor (R08) → system sends a job e-mail with a job link (R17).
2. Contractor opens the job link → accepts or declines the job (R18).
3. Contractor does not answer in time (BR-10) → the request is marked for the head caretaker (R21).
4. Contractor finishes → reports completion on the job page (R19).
5. Head caretaker checks the completion report → marks it *Resolved* or sends it back (R20).
6. Job is declined, reassigned or closed for 7 days → the job link stops working (R22).

#### 4.6.3 Requirements

[new] R17 (FR, F6): When a request is assigned to a contractor, the system shall send the contractor a job e-mail through the channel in Section 3.4 with a job link that opens the job page without a system account; the job page shall show only the data allowed for contractors by BR-09.
*Acceptance criteria:*
- Given a request assigned to a contractor, when the assignment is saved, then one job e-mail with the job number and the job link is sent to the contractor's registered address.
- Given the job link, when it is opened, then the job page shows location, category, description, urgency, entry rule and visit date/slot, without a sign-in.
- The job e-mail and the job page do not contain the resident's name, e-mail or phone number.
*Source:* Stakeholder "External contractors"; case note "how [contractors] receive and report work is not yet clear"; Constraint "personal data" · *Prototype:* Outbox → contractor job e-mail → *Open job link*; contractor job page.

[new] R18 (FR, F6): The contractor shall be able to accept or decline a job on the job page; a decline shall require a reason and shall return the request to the head caretaker's queue for reassignment.
*Acceptance criteria:*
- Given an *Assigned* contractor job, when the contractor clicks *Accept job*, then this is recorded in the request history with date and time and the status becomes *In progress*.
- Given an *Assigned* contractor job, when the contractor clicks *Decline job* and gives a reason, then the status becomes *Triaged* and the request shows up in the queue marked "Declined by contractor" with the reason.
- Given the contractor clicks *Decline job* without a reason, then nothing is saved and the page asks for a reason.
*Source:* Case note on contractors; BG1 (a declined job must not get lost); A1 · *Prototype:* contractor job page → *Accept job* / *Decline job*; Head caretaker → *Queue*.

[new] R19 (FR, F6): The contractor shall be able to report completion of an accepted job on the job page with a completion note of at least 10 characters and up to 3 photos.
*Acceptance criteria:*
- Given an accepted job, when the contractor writes a 10-character note and clicks *Report completion*, then the report is stored with date and time and the request appears in the head caretaker's *To verify* list.
- Given a contractor who attaches a 4th photo, when they try to add it, then the system rejects it and keeps the first 3.
- Given a job that is not accepted yet, then the *Report completion* button is not there.
*Source:* Case note "how [contractors] … report work is not yet clear"; A1; TBD-4 (Itr1) · *Prototype:* contractor job page → *Report completion*.

[new] R20 (FR, F6): The head caretaker shall be able to review a contractor's completion report and either mark the request *Resolved* or send it back to the contractor with a reason.
*Acceptance criteria:*
- Given a completion report, when the head caretaker clicks *Accept work*, then the status becomes *Resolved* and the resident can confirm or reopen it (R13).
- Given a completion report, when the head caretaker clicks *Send back to contractor* with a reason, then the status stays *In progress*, the reason is shown on the job page and the contractor gets an e-mail.
*Source:* A1 (Mr. Nowak stays responsible for contractor work); BG1; BR-08 · *Prototype:* Head caretaker → *To verify* → request detail → completion report panel.

[new] R21 (FR, F6): The system shall mark a contractor job as "No contractor response" in the head caretaker's queue when the contractor has not accepted or declined it within the response time in BR-10.
*Acceptance criteria:*
- Given an *Urgent* job sent to a contractor at 09:00 and not answered, when the queue is opened at 17:01 the same day, then the job is marked "No contractor response".
- Given an *Emergency* job not answered for 1 hour, when the queue is opened, then the job is marked "No contractor response" and listed first among the *Emergency* requests.
- Given a job the contractor accepted in time, then the queue shows no such mark.
*Source:* BG2 ("urgent problems are fixed faster"); problem "remain unanswered for days" · *Prototype:* Head caretaker → *Queue* → "No contractor response"; Demo tools → *+8 hours*.

[new] R22 (NFR, F6): A job link shall give access only to its own job and shall stop working when the job is declined or reassigned, or after the period in BR-10 once the request is *Closed*; a link that does not work any more shall show no request data.
*Acceptance criteria:*
- Given a job link that was changed by hand, when it is opened, then the page shows "Job not found" and no request data.
- Given a job the contractor declined, when the old job link is opened, then the page shows "This job is no longer available" and no request data.
- Given a request *Closed* more than 7 days ago, when its job link is opened, then the page shows "This job is no longer available".
*Source:* Constraint "personal data"; stakeholder Mr. Mensah (privacy); Section 2.5 (no contractor accounts) · *Prototype:* contractor job page; Demo tools → *Open an old job link* / *Open a changed job link*.

---

## 5. Other Nonfunctional Requirements

To keep each requirement in exactly one place (DRY), the non-functional requirements and constraints are specified under their feature in Section 4. This section points to them.

### 5.1 Performance Requirements

No separate performance requirement in release 1.0. The time-bound behaviour of the system is specified in R10 (sync within 60 seconds) and R21 (contractor answer times, BR-10).

### 5.2 Safety Requirements

- Out-of-hours emergencies are routed to the on-call phone number: see **R07**.
- The system does not replace emergency services. The *Report a problem* screen states that fire, gas smells and injuries must be reported to the emergency number 112.

### 5.3 Security Requirements

- Protection of personal data and role-based access: see **R23** and **BR-09**.
- Contractor access through job links: see **R22** and **BR-10**.
- Sign-in methods: see Section 3.3.

### 5.4 Software Quality Attributes

- Reliability (no lost requests): see **R02**.
- Availability without network in basements: see **R10**.
- Usability for international residents (languages): see **R04**.
- Security of contractor job links: see **R22**.

### 5.5 Business Rules

Business rules are operating principles referenced by the requirements. They are **not** requirements and are **not** counted as requirements. Each rule exists only here, so a change to a number is one edit in one place.

**BR-01 Urgency levels** (referenced by R05, R06, R07, R09, R16). The system proposes the level from the resident's answers (R05); the head caretaker decides (R16). First matching row wins.

| # | Condition (resident's answers) | Urgency | Examples |
|---|---|---|---|
| 1 | "Is there a danger to people or ongoing damage?" = Yes | **Emergency** | Water leaking now, exposed wiring, sparking socket, broken window on ground floor |
| 2 | "Can you not use your room or the shared facility at all?" = Yes | **Urgent** | No heating, no hot water, blocked toilet, broken room-door lock, all washing machines down |
| 3 | Otherwise | **Normal** | Dripping tap, broken shelf, flickering lamp |

**BR-02 Response targets** (referenced by R06). Target deadline = time of report + target.

| Urgency | Target |
|---|---|
| Emergency | Made safe within 4 hours (24/7, via on-call outside working hours) |
| Urgent | Resolved within 2 working days |
| Normal | Resolved within 10 working days |

Working days are Monday–Friday, excluding public holidays in Berlin.

**BR-03 Entering residents' rooms** (referenced by R09, R12).
1. When reporting a problem in their own room, the resident chooses "Staff may enter when I am not there: Yes / No".
2. **Yes:** staff or the assigned contractor may enter during caretaker working hours (BR-06) on the planned visit date.
3. **No:** staff or the assigned contractor may enter only at a visit slot agreed with the resident.
4. **Emergency:** staff or the assigned contractor may enter without agreement; the resident is informed afterwards through the notification channel (R12).
5. Shared areas need no permission.

**BR-04 Locations** (referenced by R01, R03). Three buildings: A (220 rooms), B (200 rooms), C (180 rooms).
- Room: `<building>-<floor>-<room>`, e.g. `B-3-14`.
- Shared kitchen: `<building>-K<n>`, e.g. `A-K2`. Laundry room: `<building>-L<n>`, e.g. `B-L1`. General areas (corridors, stairs, entrance): `<building>-G`.

**BR-05 Request categories** (referenced by R01, R03): Plumbing; Electrical; Heating; Appliances (kitchen and laundry); Furniture; Doors, locks and windows; Other.

**BR-06 Caretaker working hours** (referenced by R07, BR-03, BR-10): Monday–Friday 07:30–16:00, excluding public holidays in Berlin. All other times are "outside working hours" and are covered by the on-call number (assumption A4).

**BR-07 Request lifecycle** (referenced by R11, R18, R20). Statuses: *Submitted → Triaged → Assigned → In progress → Resolved → Closed*. A resident's "Not fixed" (BR-08) moves a *Resolved* request back to *Triaged*. For contractor jobs: the contractor's decline (R18) moves *Assigned* back to *Triaged*, the contractor's acceptance (R18) moves *Assigned* to *In progress*, and the head caretaker's *Accept work* (R20) moves *In progress* to *Resolved*. See the state diagram in Appendix B.

**BR-08 Closing a request** (referenced by R13, R20). A *Resolved* request becomes *Closed* when the reporting resident confirms the fix, or automatically 7 calendar days after it was resolved if the resident has not responded. Within those 7 days the resident may reopen it with a reason. For requests assigned to a contractor, the request becomes *Resolved* only when the head caretaker accepts the contractor's completion report (R20).

**BR-09 Access to personal data** (referenced by R17, R23, Section 3.4).

| Role | May see |
|---|---|
| Resident | Own requests and followed requests, without names of other reporters or followers |
| Caretaker | Requests assigned to them, including room, entry rule, resident name and phone number |
| Head caretaker | All requests, including resident name and contact |
| Housing office | All requests (read only) |
| External contractor | Job e-mail and job page only: location, category, description, urgency, entry rule, visit date/slot, and their own completion reports. No resident name, e-mail or phone number. |

**BR-10 Contractor jobs** (referenced by R21, R22).

| Item | Rule |
|---|---|
| Answer time for *Emergency* jobs | 1 hour, at any time |
| Answer time for *Urgent* jobs | 8 hours |
| Answer time for *Normal* jobs | 2 working days (BR-06) |
| Job link works until | the job is declined or reassigned, or 7 calendar days after the request is *Closed*, whichever comes first |

---

## 6. Other Requirements

- **Data retention:** how long closed requests and residents' data are kept after move-out is not yet decided (TBD-2).
- No database, legal or reuse requirements beyond those in R23 for release 1.0.

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| AC | Acceptance criterion, written as Given / When / Then. |
| BG | Business goal from the case description (BG1–BG4). |
| BR | Business rule (Section 5.5). Not a requirement. |
| C | Constraint: a limit on the solution or its development. |
| Caretaker | CampusLiving employee who carries out repairs in the buildings. |
| Completion report | Note and up to 3 photos a contractor sends when a job is done (R19). |
| Follower | A resident who follows an existing request instead of reporting a duplicate (R03). |
| FR | Functional requirement. |
| GDPR | EU General Data Protection Regulation. |
| Head caretaker | Mr. Dariusz Nowak; decides urgency, assigns work and checks contractor work. |
| Job e-mail | E-mail sent to an external contractor with the job number and job link (Section 3.4, R17). Replaces the "job sheet" of Itr1. |
| Job link | Link that opens one job page without a sign-in; how long it works is in BR-10 (R22). |
| Job page | Web page a contractor uses to see, accept, decline and complete one job (F6). |
| NFR | Non-functional requirement. |
| On-call number | Phone number for emergencies outside caretaker working hours (BR-06). |
| PDRE | Principle-Driven Requirements Engineering (Lecture 8). |
| Request | One reported maintenance problem with a unique request number. |
| Shared area | Kitchen, laundry room or general area used by several residents (BR-04). |
| Target deadline | Time by which a request should be resolved, from BR-02. |

## Appendix B: Analysis Models

### B.1 Request lifecycle (state diagram, BR-07)

```mermaid
stateDiagram-v2
    [*] --> Submitted: Resident reports (R01)
    Submitted --> Triaged: Head caretaker confirms urgency (R16)
    Triaged --> Assigned: Assigned to caretaker or contractor (R08, R09)
    Assigned --> Triaged: Contractor declines (R18)
    Assigned --> InProgress: Caretaker starts work (R10) / contractor accepts (R18)
    InProgress --> Resolved: Caretaker resolves / head caretaker accepts contractor work (R20)
    Resolved --> Closed: Resident confirms or 7 days pass (R13)
    Resolved --> Triaged: Resident reports "Not fixed" (R13)
    Closed --> [*]
```

### B.2 Use case overview

```mermaid
flowchart LR
    Res([Resident]) --- UC1[Report a problem R01-R04]
    Res --- UC2[Follow existing request R03]
    Res --- UC3[Track request R11-R12]
    Res --- UC4[Confirm or reopen R13]
    HC([Head caretaker]) --- UC5[Confirm urgency R16]
    HC --- UC6[View queue R06]
    HC --- UC7[Assign and schedule R08-R09]
    CT([Caretaker]) --- UC6
    CT --- UC8[Update job offline R10]
    HC --- UC9[Check contractor work R20]
    UC7 -.job e-mail R17.-> EC([External contractor])
    EC --- UC10[Accept or decline job R18]
    EC --- UC11[Report completion R19]
```

## Appendix C: To Be Determined List

| ID | Open item | Owner |
|---|---|---|
| TBD-1 | Exact mechanism for importing residents from the tenancy records (Section 3.3). | Ms. Vogel |
| TBD-2 | Retention period for closed requests and residents' data after move-out (Section 6). | Ms. Kraus, data protection officer |
| TBD-3 | Who pays for repairs (CampusLiving vs. resident-caused damage). Out of scope for release 1.0; may be added later as an extension without changing existing requirements. | Ms. Vogel, management board |
| ~~TBD-4~~ | ~~Whether contractors should later update jobs themselves instead of through the head caretaker (assumption A1).~~ **Closed in Itr2:** contractors update jobs themselves on the job page (F6) and the head caretaker checks the work (R20). | Mr. Nowak |
| TBD-5 | When management reports (BG4, former F5) will be added and which numbers the management board needs (Q6). Release 1.0 keeps the dated history needed to calculate them. | Ms. Kraus |

## Appendix D: Requirements Summary and Traceability Matrix

### D.1 Summary

| Status | ID | Type | Feature | Requirement (short) | Case source | Prototype (screen → element) |
|---|---|---|---|---|---|---|
| | R01 | FR | F1 | Submit request with location, category, description, ≤3 photos | Scope "Reporting a problem", BG1 | Resident → Report a problem → form |
| | R02 | NFR | F1 | Request number only after storing; keep input on failure | BG1, "requests get lost" | Confirmation banner; Demo → Simulate storage failure |
| | R03 | FR | F1 | Show open shared-area requests; follow instead of duplicate | Q4, "reported several times" | Report form → duplicate box |
| modified | R04 | NFR | F1 | Resident UI and notifications in English and German | Open item "Supported languages" | Header → EN/DE switch; Outbox |
| modified | R05 | FR | F2 | System proposes urgency (BR-01) | Q1, BG2 | Report form → urgency questions |
| | R06 | FR | F2 | Queue by urgency then deadline (head caretaker: all; caretaker: own jobs); overdue marked | "No overview of priorities", BG2 | Head caretaker → Queue; Caretaker → My jobs |
| | R07 | FR | F2 | Out-of-hours emergency shows on-call number | Q2 | Report form → on-call notice; Demo tools → Pretend it is Saturday 22:00 |
| modified | R08 | FR | F3 | Assign to caretaker or contractor with visit date | Scope "Assigning and scheduling work" | Head caretaker → request → Assign panel; Outbox |
| | R09 | FR | F3 | Record entry permission; apply BR-03 on assignment | Q3, open item "Rules for entering rooms" | Report form → entry choice; Assign panel; job card |
| | R10 | NFR | F3 | Offline job updates; sync within 60 s | Constraint "basements and plant rooms" | Caretaker → My jobs → Simulate no signal |
| | R11 | FR | F4 | Resident sees status, visit date, history | BG3, scope "Tracking request status" | Resident → My requests → detail |
| modified | R12 | FR | F4 | Notify reporter and followers on every status change; tell the resident after an emergency entry | BG3, Q3 | Outbox |
| | R13 | FR | F4 | Confirm fix or reopen; auto-close after 7 days (BR-08) | Scope "Closing requests" | Resident → detail → Confirm / Not fixed; Demo → +8 days |
| deleted | R14 | FR | F5 | Monthly report; CSV | BG4, Q6 | Removed from the prototype |
| deleted | R15 | C | F5 | GDPR incl. reports and job sheets | Constraint "personal data" | Removed (now R23 and R17) |
| new | R16 | FR | F2 | Head caretaker confirms or changes urgency, logged with reason | Q1, Q5 | Head caretaker → request → Urgency panel; history |
| new | R17 | FR | F6 | Job e-mail with job link; job page without account and without personal data | Case note on contractors | Outbox → job e-mail → Open job link → job page |
| new | R18 | FR | F6 | Contractor accepts or declines (decline needs a reason) | Case note on contractors, BG1 | Job page → Accept job / Decline job; Queue |
| new | R19 | FR | F6 | Contractor reports completion (note, ≤3 photos) | Case note on contractors, TBD-4 | Job page → Report completion |
| new | R20 | FR | F6 | Head caretaker accepts the work (Resolved) or sends it back | A1, BG1 | Head caretaker → To verify → completion report panel |
| new | R21 | FR | F6 | "No contractor response" mark after the BR-10 time | BG2 | Head caretaker → Queue; Demo → +8 hours |
| new | R22 | NFR | F6 | Job link only for its own job; stops working (BR-10) | Constraint "personal data" | Job page; Demo → Open an old / changed job link |
| new | R23 | C | F1 | GDPR: EU storage, role-based access (BR-09) | Constraint "personal data", Mr. Mensah | Duplicate box without names; My jobs only own jobs |

Totals (Itr2): 5 active features (F1, F2, F3, F4, F6); 23 IDs, 21 active and 2 deleted. Active requirements: 16 FR, 4 NFR, 1 C. Changes: 8 new, 4 modified, 2 deleted, 9 unchanged. Every active requirement belongs to exactly one feature.

| Feature | Active requirements |
|---|---|
| F1 Report a problem | R01, R02, R03, R04, R23 |
| F2 Triage and prioritise | R05, R06, R07, R16 |
| F3 Assign and schedule work | R08, R09, R10 |
| F4 Track and close | R11, R12, R13 |
| F5 Management reports | none (removed; R14 and R15 deleted) |
| F6 Contractor work handling | R17, R18, R19, R20, R21, R22 |

### D.2 Business goals and case questions → requirements

| Case item | Requirements |
|---|---|
| BG1 No request gets lost | R01, R02, R03, R13, R18, R20 |
| BG2 Urgent problems fixed faster | R05, R06, R07, R08, R09, R10, R16, R17, R21 |
| BG3 Residents know the status | R11, R12 |
| BG4 Management can measure speed | Moved to a later release (TBD-5); the history in R11 and R16 keeps the data |
| Q1 Urgency and who decides | R05, R16, BR-01 |
| Q2 Outside working hours | R07, BR-06 |
| Q3 Entering rooms | R09, R12, BR-03 |
| Q4 Ten residents, one washing machine | R03 |
| Q5 Stakeholder disagreements | BR-03 and BR-09 (caretakers' and contractors' need for access vs. residents' privacy, raised by Mr. Mensah); BR-01 (resident's view of urgency vs. head caretaker's decision, resolved in R16) |
| Q6 Numbers for the board | Moved to a later release (TBD-5) |
| Case note: how contractors receive and report work | F6: R17, R18, R19, R20, R21, R22 |
| Constraint: basements | R10 |
| Constraint: personal data | R23, R17, R22 |
| Constraint: limited budget | Section 2.5 (browser-based, open-source, no contractor accounts); removal of F5 (1.4) |
| Open items | Decisions in 2.4, 2.7, 3.3, 3.4, BR-01–BR-06, BR-10; remaining ones in Appendix C |

## Appendix E: PDRE Review

We checked every active requirement against the PDRE principles of Lecture 8 again for this iteration.

### E.1 How each principle was applied

| Principle | How we applied it |
|---|---|
| **S** Single Responsibility | Each requirement is about one need. In Itr1, R05 had two needs in one sentence (the system suggests the urgency, Mr. Nowak decides it), so we split it into R05 and R16. In F6 we kept getting the job (R17), answering it (R18), reporting completion (R19), checking the work (R20) and chasing contractors who don't answer (R21) as separate requirements. |
| **O** Open/Closed | A new notification channel only needs a new line in 3.4, R12 stays the same. Reports (TBD-5) and cost allocation (TBD-3) can be added later as new features, and the history in R11/R16 already has the dates they would need. |
| **L** Liskov Substitution | In Itr1 contractor jobs were our "penguin": contractors couldn't report anything, so Mr. Nowak had to record it for them. With F6 they follow the same lifecycle as caretaker jobs: *Assigned → In progress* (R18) *→ Resolved* (R20) *→ Closed* (R13), as in BR-07. |
| **I** Interface Segregation | Requirements are split by user class: residents (R01–R04, R11–R13), head caretaker (R08, R16, R20), caretakers (R06, R10), contractors (R17–R19). There is no "one dashboard for everyone" requirement. |
| **D** Dependency Inversion | We write "the notification channel (Section 3.4)", "tenancy records (Section 3.3)" or "job link (BR-10)", never a vendor, product or database table. |
| **KISS** | No vague words like "fast" or "as needed". Every requirement has numbers you can test (3 photos, 60 seconds, 7 days, 1 hour). Logic with several cases goes into a table (BR-01, BR-10) instead of a long sentence. |
| **DRY** | Every rule and number is written once in 5.5, e.g. the 7 days only in BR-08 and the contractor answer times only in BR-10. In Itr1 the job sheet content was written in both R08 and R15. Now it is only in BR-09, and R17 points to it. |
| **YAGNI** | We only added what the case asks for. Not included: contractor accounts (a link is enough), SMS, a native app, payments, room allocation, spare parts, invoicing, chat, and for now management reports. |

### E.2 Business smell check

| Smell | Question | What we found |
|---|---|---|
| Duplicate Business | Do two requirements say the same thing? | No. R15 is deleted and the parts that still apply are now in R23 (GDPR) and R17 (contractor data), not copied twice. R03 (follow) and R12 (notify) are different needs. |
| Cyclomatic Complexity | Is a requirement hiding lots of branches? | Urgency (3 cases) is in BR-01, room entry (Yes / No / Emergency) in BR-03, contractor answer times in BR-10. R09 and R21 have one AC per case. |
| Feature Envy | Does a requirement reach into another feature's rules? | In Itr1, R08 (F3) described the contractor job sheet. Now R08 just leads to the job e-mail of F6, and the content is in BR-09. |
| Shotgun Surgery | Would one change in the business mean editing many places? | No. Changing a target (e.g. Urgent from 2 to 3 days) is one edit in BR-02, a contractor answer time is one edit in BR-10. |
| Dead Business | Are there requirements nobody needs anymore? | R14 and R15 belonged to F5 and are marked [deleted]. No active requirement still points to F5, reports or the job sheet. |
| Large Business | Does one requirement cover several needs or stakeholders? | Itr1 R05 (split into R05 and R16) and Itr1 R15, which mixed GDPR, reports and job sheets (deleted, replaced by R23 and R17). |

## Appendix F: Changes from Itr1 to Itr2

| # | What we changed | Tag(s) | Why |
|---|---|---|---|
| 1 | Removed F5 Management Reports | [deleted] R14, [deleted] R15 | It was our only Medium-priority feature, and its numbers depend on contractor jobs that Itr1 could not track. With a limited budget we chose F6 instead. BG4 moves to TBD-5. |
| 2 | Added F6 Contractor Work Handling | [new] R17, R18, R19, R20, R21, R22 | The case says it is not clear how contractors receive and report work. This also closes TBD-4 and helps BG1 and BG2. |
| 3 | Kept the GDPR constraint | [new] R23 | GDPR is a case constraint, so it cannot disappear with F5. We kept the part of R15 that still applies (EU storage, role-based access) and put it in F1, where personal data first enters the system. The report part went with F5, and the job sheet part is now in R17. |
| 4 | Split R05 | [modified] R05, [new] R16 | R05 mixed two things: the system suggesting an urgency and Mr. Nowak deciding it. Different actors, so two requirements (Single Responsibility). |
| 5 | Changed R04 from C to NFR | [modified] R04 | Language support is a usability quality, not a limit on how we build the system. Section 5.4 already listed it under usability, so Itr1 contradicted itself. We also added an AC for notifications, which the statement already covered but no AC tested. |
| 6 | R08 no longer describes the job sheet | [modified] R08 | Contractor handling now lives in F6 only, so R08 just leads to the job e-mail (Feature Envy, DRY). |
| 7 | R12 also covers emergency entry | [modified] R12 | BR-03 says the resident is told afterwards when staff enter in an emergency, but no Itr1 requirement actually did that. |
| 8 | Other fixes outside the requirements | none | 1.1, 1.2 (no longer "exactly 15"), the BG table in 1.4, 1.5, 2.1–2.7 (contractors, A1 changed, A5 added, R15 → R23, language support no longer listed as a constraint in 2.5 because R04 is now an NFR, F2 text now says caretakers see only their own jobs as in R06), 4.2.1–4.2.2, 3.1–3.4 (job sheet → job e-mail, contractor access), 5.1–5.5 (BR references, BR-03/07/08/09 updated, new BR-10), 6, glossary, both diagrams, TBD-4 closed, TBD-5 added, Appendices D and E. |
