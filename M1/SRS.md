# Software Requirements Specification

## FixMyRoom – Maintenance Requests for Student Housing

**Version 1.0 (Milestone 1, iteration `Itr1`)**
**Prepared for:** CampusLiving Berlin (client: Ms. Sabine Kraus, Head of Housing Operations)
**Prepared by:** Team FixMyRoom, INCS508 Requirements Engineering, German International University, Winter 2026
**Date:** 30 November 2026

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

## Revision History

| Version | Date | Author | Change |
|---|---|---|---|
| 1.0 | 30 Nov 2026 | Team FixMyRoom | First version for Milestone 1: 5 features (F1–F5), 15 requirements (R01–R15). |
| 1.0.1 | 30 Nov 2026 | Mohamad Amr | Consistency check against the case, the milestone description and the prototype: R06 states which queue each role sees (BR-09); prototype labels in R02, R09 and R13 match the prototype. |

---

## 1. Introduction

### 1.1 Purpose

This SRS specifies release 1.0 of **FixMyRoom**, a system with which residents of CampusLiving Berlin report maintenance problems, caretakers and external contractors are assigned the work, and management measures how quickly problems are fixed. It covers the whole first release. Rent payments, room allocation, purchasing of spare parts and contractor invoicing are outside its scope (see 1.4).

### 1.2 Document Conventions

- **Requirement IDs.** Every requirement has a unique ID `R01`–`R15` and belongs to exactly one feature `F1`–`F5`. There are exactly 15 requirements in this document.
- **Requirement type.** Each requirement is classified as **FR** (functional), **NFR** (non-functional) or **C** (constraint).
- **Requirement format.** Each requirement is one "shall" statement with one or more acceptance criteria (AC) in *Given / When / Then* form, its type, its source in the case description, and the prototype element that demonstrates it.
- **Business rules are not requirements.** Rules and numbers that several requirements depend on (urgency levels, response targets, room-entry rules, and so on) are written **once** in Section 5.5 as `BR-01`…`BR-09`. Requirements refer to them ("applies BR-02") instead of repeating them. Business rules are **not counted** among the 15 requirements.
- **Interfaces.** Concrete channels and external systems (e-mail, identity, devices) are described once in Section 3. Requirements refer to the section, not to a vendor or technology.
- **Priority.** Priority is given per feature (High / Medium) in Section 4 and is inherited by that feature's requirements.
- **Case references.** `BG1`–`BG4` are the business goals of the case description. `Q1`–`Q6` are its "First Questions to Think About". "Constraint: …" and "Open item: …" refer to its *Known Constraints* and *Deliberately Left Open* lists.
- **TBD** marks information that is still open. All TBDs are listed in Appendix C.

### 1.3 Intended Audience and Reading Suggestions

| Reader | Suggested sections |
|---|---|
| Ms. Kraus (client) and CampusLiving management board | 1.4, 2.2, 4 (descriptions), 5.5, Appendix D |
| Mr. Nowak (head caretaker), caretakers, housing office | 2.3, 4, 5.5 |
| Residents' council (Mr. Mensah) | 2.3, 4.1, 4.4, 5.3 |
| Developers | 2, 3, 4, 5, Appendix B |
| Testers, instructor and TA | 4 (acceptance criteria), Appendix D (traceability to prototype), Appendix E |

Section 2 gives the context. Section 3 holds all external interfaces. Section 4 holds all 15 requirements, grouped by feature. Section 5 points to the non-functional requirements and contains the business rules. The appendices hold the glossary, models, open items, the traceability matrix and the PDRE review.

### 1.4 Product Scope

CampusLiving Berlin is a non-profit provider with three residence buildings and several hundred furnished rooms. Today residents report problems by e-mail or on a paper form. Requests get lost, are reported several times or stay unanswered for days. Residents do not know whether anyone is working on their request. Caretakers get a printed list each morning with no priorities. Management cannot tell how quickly problems are fixed.

FixMyRoom replaces e-mail and paper with one system for **reporting, triaging, assigning, tracking and closing** maintenance requests, and for **reporting** to management. It serves the four business goals of the client:

| Goal | Statement | Served by |
|---|---|---|
| BG1 | No maintenance request gets lost. | F1 (R01–R03), F4 (R13) |
| BG2 | Urgent problems are fixed faster than today. | F2 (R05–R07), F3 (R08–R10) |
| BG3 | Residents always know the status of their request. | F4 (R11–R12) |
| BG4 | Management can measure how quickly requests are handled. | F5 (R14–R15) |

**Out of scope for release 1.0:** rent payments, room allocation, purchasing of spare parts, contractor invoicing, and cost allocation between CampusLiving and residents (see Appendix C, TBD-3).

### 1.5 References

1. *Requirements Engineering – Case Study: FixMyRoom*, INCS508, German International University, Winter 2026.
2. *Requirements Engineering Project – Milestone 1*, INCS508, German International University, Winter 2026.
3. Lecture 7, *IEEE SRS Document*, Dr. John Zaki, INCS508, and the IEEE SRS template (Wiegers) provided in Week 7.
4. Lecture 8, *Principle-Driven Requirements Engineering (PDRE)*, Dr. John Zaki, INCS508.
5. IEEE Std 830-1998, *IEEE Recommended Practice for Software Requirements Specifications*.
6. Regulation (EU) 2016/679, General Data Protection Regulation (GDPR).
7. Prototype: `M1/prototype/` in this repository (run instructions in `M1/prototype/README.md`).

---

## 2. Overall Description

### 2.1 Product Perspective

FixMyRoom is a **new, self-contained** web-based system. It replaces the current e-mail and paper process; there is no predecessor system to migrate from. It has three external connections, all described in Section 3:

```mermaid
flowchart LR
    R[Residents] -- report, follow, confirm --> FMR((FixMyRoom))
    HC[Head caretaker] -- triage, assign --> FMR
    C[Caretakers] -- job updates, works offline --> FMR
    M[Ops head / management board] -- reports --> FMR
    FMR -- job sheet --> EC[External contractors]
    FMR -- status notifications --> N[Notification channel<br/>SRS 3.4]
    FMR -- resident identity --> T[CampusLiving tenancy records<br/>SRS 3.3]
```

### 2.2 Product Functions

- **F1 Report a problem:** residents report a problem in their room or a shared area and receive a request number; duplicates in shared areas are avoided.
- **F2 Triage and prioritise:** each request gets an urgency level and a target deadline; caretakers see one prioritised queue; out-of-hours emergencies are routed to the on-call number.
- **F3 Assign and schedule work:** the head caretaker assigns work to a caretaker or an external contractor with a visit date, respecting room-entry rules; caretakers can work without signal.
- **F4 Track and close:** residents see the status and history of their requests, are notified of every change, and confirm or reopen the fix.
- **F5 Management reports:** the head of housing operations sees monthly figures on volume, resolution time and target achievement.

### 2.3 User Classes and Characteristics

| User class | Who (from the case) | Characteristics | Importance |
|---|---|---|---|
| Resident | Residents (students from several universities, many international) | Occasional use, own smartphone or laptop, may not speak German, no training. | Primary |
| Head caretaker | Mr. Dariusz Nowak | Daily use, decides urgency and assigns work. | Primary |
| Caretaker | Caretakers | Daily use on a shared work phone inside buildings, including basements and plant rooms without signal. | Primary |
| Head of housing operations | Ms. Sabine Kraus (client, budget owner) | Monthly use of reports for the management board. | Secondary |
| External contractor | Plumbers, electricians, other trades | No system account in release 1.0; receives job sheets (see 3.4, BR-09). | Secondary |
| Housing office | Ms. Hanna Vogel | Read access to requests for complaints and tenancy questions. | Secondary |
| Residents' council | Mr. Kofi Mensah | Represents residents; reviews privacy and room-entry rules (BR-03, BR-09). Not a system user. | Stakeholder |
| Management board | CampusLiving management board | Receives Ms. Kraus' reports; approves budget. Not a system user. | Stakeholder |

### 2.4 Operating Environment

- **Buildings and rooms (decision for open item):** three buildings A, B and C with 600 rooms in total, plus shared kitchens, laundry rooms and general areas. Location identifiers are defined in BR-04.
- **Volume (decision for open item):** about 250 requests per month, peaking at semester start (October and April).
- **Client devices (decision for open item):** residents use their own smartphones or laptops with a current browser (latest two versions of Chrome, Firefox, Safari or Edge). Caretakers use shared Android work phones provided by CampusLiving. Office staff use desktop PCs.
- **Network:** Wi-Fi and mobile data in rooms and offices; **no reliable signal in basements and plant rooms** (case constraint).
- **Server:** hosted web application in a data centre inside the EU (see R15).

### 2.5 Design and Implementation Constraints

- The system stores personal data about residents and must comply with GDPR (R15).
- The resident interface is available in English and German (R04).
- The budget is limited and approved by the management board. Release 1.0 is therefore a browser-based application without native apps, built on open-source components, so that no per-user licences are needed.
- External contractors do not receive system accounts in release 1.0 (YAGNI; their channel is defined in 3.4).

### 2.6 User Documentation

- A one-page quick guide for residents in English and German, linked from the reporting screen.
- A short training sheet for caretakers on offline use and status updates.
- For the prototype: `M1/prototype/README.md` with run instructions and a demo script per requirement.

### 2.7 Assumptions and Dependencies

- **A1 (decision for open item: how caretakers and contractors work today):** caretakers currently work from a printed morning list; contractors are called or e-mailed by Mr. Nowak, who also records when their work is done. Release 1.0 keeps Mr. Nowak as the single point of contact for contractors.
- **A2:** CampusLiving can provide an up-to-date list of residents, their rooms and e-mail addresses from its tenancy records (Section 3.3).
- **A3:** every resident has a working e-mail address.
- **A4:** CampusLiving operates an on-call service outside caretaker working hours (BR-06) with one phone number.
- **D1:** the system depends on an e-mail service for notifications (Section 3.4).

---

## 3. External Interface Requirements

### 3.1 User Interfaces

- Responsive web interface that works on phone screens from 360 px wide up to desktop.
- Every screen shows a language switch (English / German), the signed-in user and role, and a sign-out link.
- Errors are shown next to the field that caused them, in the selected language, and never discard what the user has typed.
- Urgency is shown with a label and a colour (Emergency red, Urgent orange, Normal grey) so it does not depend on colour alone.

### 3.2 Hardware Interfaces

- Resident photo upload uses the device camera or gallery through the browser's standard file picker.
- No other hardware interfaces.

### 3.3 Software Interfaces

- **CampusLiving tenancy records:** source of resident name, room and e-mail. Imported as a list at the start of each semester and on move-in/move-out (TBD-1 for the exact mechanism).
- **Resident sign-in (decision for open item: how residents log in):** residents sign in with their tenancy number and a one-time code sent to the e-mail address held in the tenancy records. Staff sign in with a CampusLiving staff account and password.

### 3.4 Communications Interfaces

- **Notification channel:** in release 1.0 the only notification channel is e-mail to the address from the tenancy records. Further channels (e.g. SMS) would be added as new entries here, without changing R12 (Open/Closed).
- **Contractor job sheet:** sent by e-mail to the contractor's registered address. Its content is limited by BR-09.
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

**R04** · C · F1
*Statement:* All resident-facing screens and notifications shall be available in English and German, and the resident shall be able to switch language on every screen.
*Acceptance criteria:*
- Given any resident screen, when the resident switches from English to German, then all labels, buttons and messages on that screen appear in German without losing entered data.
*Source:* Open item "Supported languages"; residents "many of them international" · *Prototype:* EN/DE switch in the header.

### 4.2 F2 – Triage and Prioritise

#### 4.2.1 Description and Priority

Each request gets an urgency level and a deadline, and caretakers work from one prioritised queue instead of a printed list. Addresses BG2, Q1, Q2 and the case problem "caretakers have no overview of priorities". **Priority: High.**

#### 4.2.2 Stimulus/Response Sequences

1. Resident answers two short questions while reporting → system proposes an urgency level (R05).
2. Head caretaker opens the request → confirms or changes the urgency, giving a reason (R05).
3. Caretaker or head caretaker opens the queue → system lists requests by urgency and deadline (R06).
4. Resident reports an emergency outside working hours → system shows the on-call number (R07).

#### 4.2.3 Requirements

**R05** · FR · F2
*Statement:* The system shall propose an urgency level for each new request by applying BR-01, and the head caretaker shall be able to confirm or change it; every change shall be recorded in the request history with the person, time and reason.
*Acceptance criteria:*
- Given a resident who answers "Yes" to "Is there a danger to people or ongoing damage (e.g. water leaking now)?", when they submit, then the proposed urgency is *Emergency*.
- Given a request with proposed urgency *Normal*, when the head caretaker changes it to *Urgent* with a reason, then the history shows the old value, new value, head caretaker, time and reason, and the status becomes *Triaged*.
*Source:* Q1 ("What makes a request urgent, and who decides?"); open item "How urgency is decided"; BG2 · *Prototype:* Head caretaker → request detail → *Urgency* panel; request history.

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
3. Assignment to a contractor → system sends the job sheet (Section 3.4, content per BR-09).
4. Caretaker updates a job without signal → update is kept on the phone and sent when signal returns (R10).

#### 4.3.3 Requirements

**R08** · FR · F3
*Statement:* The head caretaker shall be able to assign a triaged request either to a caretaker or to an external contractor, together with a planned visit date.
*Acceptance criteria:*
- Given a triaged request, when the head caretaker selects caretaker "Jonas Weber" and a visit date, then the status becomes *Assigned* and the request appears in Jonas Weber's *My jobs*.
- Given a triaged request, when the head caretaker selects a contractor, then the status becomes *Assigned* and a job sheet is sent to the contractor through the channel in Section 3.4.
*Source:* Scope "Assigning and scheduling work"; stakeholders "Caretakers", "External contractors"; case note "how [contractors] receive and report work is not yet clear" · *Prototype:* Head caretaker → request detail → *Assign* panel; Outbox shows contractor job sheet.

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
2. A request's status changes → system notifies the resident and all followers (R12).
3. Request is *Resolved* → resident confirms or reopens; with no answer it closes after 7 days (R13).

#### 4.4.3 Requirements

**R11** · FR · F4
*Statement:* A resident shall be able to see, for each of their own and followed requests, the current status (BR-07), the planned visit date, and a dated history of all status changes.
*Acceptance criteria:*
- Given a resident with two requests, when they open *My requests*, then both are listed with their current status and planned visit date (if any).
- Given a request that went through *Submitted → Triaged → Assigned*, when the resident opens it, then the history shows each step with date and time.
*Source:* BG3; scope "Tracking request status"; problem "Residents do not know whether anyone is working on their request" · *Prototype:* Resident → *My requests* → request detail.

**R12** · FR · F4
*Statement:* The system shall notify the reporting resident and all followers of a request through the notification channel (Section 3.4) whenever the request's status changes.
*Acceptance criteria:*
- Given a request with one reporter and two followers, when its status changes from *Assigned* to *In progress*, then three notifications are sent, each naming the request number and the new status, in the recipient's language (R04).
*Source:* BG3; problem "remain unanswered for days" · *Prototype:* Outbox (simulated e-mails).

**R13** · FR · F4
*Statement:* When a request is marked *Resolved*, the reporting resident shall be able to confirm the fix or reopen the request, applying BR-08.
*Acceptance criteria:*
- Given a *Resolved* request, when the resident clicks *Confirm fixed*, then the status becomes *Closed*.
- Given a *Resolved* request, when the resident clicks *Not fixed* within 7 days and gives a reason, then the status becomes *Triaged* again and the request returns to the queue.
- Given a *Resolved* request with no resident response for 7 days, then the status becomes *Closed* automatically.
*Source:* Scope "Closing requests"; BG1 (a request is not closed without the resident's chance to object) · *Prototype:* Resident → request detail → *Confirm fixed* / *Not fixed – reopen*; Demo tools → *+8 days*.

### 4.5 F5 – Management Reports

#### 4.5.1 Description and Priority

Ms. Kraus can show the management board how many requests there are and how quickly they are handled, without exposing residents' personal data. Addresses BG4, Q6 and scope "Reports for management". **Priority: Medium** (needed for BG4, but it delivers value only after F1–F4 have produced data).

#### 4.5.2 Stimulus/Response Sequences

1. Head of housing operations opens *Reports* and selects a month → system shows the figures (R14).
2. She clicks *Export CSV* → system downloads the same figures (R14).

#### 4.5.3 Requirements

**R14** · FR · F5
*Statement:* The head of housing operations shall be able to view, for a selected month, the number of requests opened and closed, the median time from report to *Resolved* per urgency level, and the percentage of requests resolved within their BR-02 target, and export these figures as CSV.
*Acceptance criteria:*
- Given requests resolved in October 2026, when "October 2026" is selected, then the report shows opened, closed, median resolution time per urgency and % within target, calculated from those requests.
- Given the report is shown, when *Export CSV* is clicked, then a CSV file with the same figures is downloaded.
*Source:* BG4; Q6 ("Which numbers does Ms. Kraus need to show the management board?"); problem "Management cannot determine how quickly problems are fixed" · *Prototype:* Ops head → *Reports*.

**R15** · C · F5
*Statement:* The system shall process residents' personal data in accordance with GDPR: data shall be stored in the EU, each role shall see only the personal data allowed by BR-09, and management reports and contractor job sheets shall contain no personal data of residents.
*Acceptance criteria:*
- Given the monthly report, when it is shown or exported, then it contains only aggregate figures and no resident names, e-mail addresses or room numbers.
- Given a contractor job sheet, when it is sent, then it contains location, category, description, urgency, entry rule and visit slot, but no resident name, e-mail or phone number.
- Given a signed-in resident, when they view shared-area requests (R03), then they cannot see who reported or follows them.
*Source:* Constraint "The system will store personal data about residents"; stakeholder Mr. Mensah (residents' council) · *Prototype:* Reports screen (aggregates only); contractor job sheet in Outbox; duplicate box shows no names.

---

## 5. Other Nonfunctional Requirements

To keep each requirement in exactly one place (DRY), the non-functional requirements and constraints are specified under their feature in Section 4. This section points to them.

### 5.1 Performance Requirements

No separate performance requirement in release 1.0. The time-bound behaviour of the system is specified in R10 (sync within 60 seconds).

### 5.2 Safety Requirements

- Out-of-hours emergencies are routed to the on-call phone number: see **R07**.
- The system does not replace emergency services. The *Report a problem* screen states that fire, gas smells and injuries must be reported to the emergency number 112.

### 5.3 Security Requirements

- Protection of personal data and role-based access: see **R15** and **BR-09**.
- Sign-in methods: see Section 3.3.

### 5.4 Software Quality Attributes

- Reliability (no lost requests): see **R02**.
- Availability without network in basements: see **R10**.
- Usability for international residents (languages): see **R04**.

### 5.5 Business Rules

Business rules are operating principles referenced by the requirements. They are **not** requirements and are **not** counted among R01–R15. Each rule exists only here, so a change to a number is one edit in one place.

**BR-01 Urgency levels** (referenced by R05, R06, R07, R09). The system proposes the level from the resident's answers; the head caretaker decides (R05). First matching row wins.

| # | Condition (resident's answers) | Urgency | Examples |
|---|---|---|---|
| 1 | "Is there a danger to people or ongoing damage?" = Yes | **Emergency** | Water leaking now, exposed wiring, sparking socket, broken window on ground floor |
| 2 | "Can you not use your room or the shared facility at all?" = Yes | **Urgent** | No heating, no hot water, blocked toilet, broken room-door lock, all washing machines down |
| 3 | Otherwise | **Normal** | Dripping tap, broken shelf, flickering lamp |

**BR-02 Response targets** (referenced by R06, R14). Target deadline = time of report + target.

| Urgency | Target |
|---|---|
| Emergency | Made safe within 4 hours (24/7, via on-call outside working hours) |
| Urgent | Resolved within 2 working days |
| Normal | Resolved within 10 working days |

Working days are Monday–Friday, excluding public holidays in Berlin.

**BR-03 Entering residents' rooms** (referenced by R09).
1. When reporting a problem in their own room, the resident chooses "Staff may enter when I am not there: Yes / No".
2. **Yes:** staff may enter during caretaker working hours (BR-06) on the planned visit date.
3. **No:** staff may enter only at a visit slot agreed with the resident.
4. **Emergency:** staff may enter without agreement; the resident is informed afterwards through the notification channel.
5. Shared areas need no permission.

**BR-04 Locations** (referenced by R01, R03). Three buildings: A (220 rooms), B (200 rooms), C (180 rooms).
- Room: `<building>-<floor>-<room>`, e.g. `B-3-14`.
- Shared kitchen: `<building>-K<n>`, e.g. `A-K2`. Laundry room: `<building>-L<n>`, e.g. `B-L1`. General areas (corridors, stairs, entrance): `<building>-G`.

**BR-05 Request categories** (referenced by R01, R03, R14): Plumbing; Electrical; Heating; Appliances (kitchen and laundry); Furniture; Doors, locks and windows; Other.

**BR-06 Caretaker working hours** (referenced by R07, BR-03): Monday–Friday 07:30–16:00, excluding public holidays in Berlin. All other times are "outside working hours" and are covered by the on-call number (assumption A4).

**BR-07 Request lifecycle** (referenced by R11). Statuses: *Submitted → Triaged → Assigned → In progress → Resolved → Closed*. A resident's "Not fixed" (BR-08) moves a *Resolved* request back to *Triaged*. See the state diagram in Appendix B.

**BR-08 Closing a request** (referenced by R13). A *Resolved* request becomes *Closed* when the reporting resident confirms the fix, or automatically 7 calendar days after it was resolved if the resident has not responded. Within those 7 days the resident may reopen it with a reason. For requests assigned to a contractor, the head caretaker records *Resolved* when the contractor reports completion (assumption A1).

**BR-09 Access to personal data** (referenced by R15, Section 3.4).

| Role | May see |
|---|---|
| Resident | Own requests and followed requests, without names of other reporters or followers |
| Caretaker | Requests assigned to them, including room, entry rule, resident name and phone number |
| Head caretaker | All requests, including resident name and contact |
| Housing office | All requests (read only) |
| Head of housing operations | Aggregate reports only |
| External contractor | Job sheet only: location, category, description, urgency, entry rule, visit slot |

---

## 6. Other Requirements

- **Data retention:** how long closed requests and residents' data are kept after move-out is not yet decided (TBD-2).
- No database, legal or reuse requirements beyond those in R15 for release 1.0.

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| AC | Acceptance criterion, written as Given / When / Then. |
| BG | Business goal from the case description (BG1–BG4). |
| BR | Business rule (Section 5.5). Not a requirement. |
| C | Constraint: a limit on the solution or its development. |
| Caretaker | CampusLiving employee who carries out repairs in the buildings. |
| Follower | A resident who follows an existing request instead of reporting a duplicate (R03). |
| FR | Functional requirement. |
| GDPR | EU General Data Protection Regulation. |
| Head caretaker | Mr. Dariusz Nowak; decides urgency and assigns work. |
| Job sheet | Message sent to an external contractor describing a job (Section 3.4, BR-09). |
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
    Submitted --> Triaged: Head caretaker confirms urgency (R05)
    Triaged --> Assigned: Assigned to caretaker or contractor (R08, R09)
    Assigned --> InProgress: Caretaker starts work (R10)
    InProgress --> Resolved: Work done
    Assigned --> Resolved: Contractor completion recorded (BR-08)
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
    HC([Head caretaker]) --- UC5[Confirm urgency R05]
    HC --- UC6[View queue R06]
    HC --- UC7[Assign and schedule R08-R09]
    CT([Caretaker]) --- UC6
    CT --- UC8[Update job offline R10]
    OH([Head of housing operations]) --- UC9[View monthly report R14]
    UC7 -.job sheet.-> EC([External contractor])
```

## Appendix C: To Be Determined List

| ID | Open item | Owner |
|---|---|---|
| TBD-1 | Exact mechanism for importing residents from the tenancy records (Section 3.3). | Ms. Vogel |
| TBD-2 | Retention period for closed requests and residents' data after move-out (Section 6). | Ms. Kraus, data protection officer |
| TBD-3 | Who pays for repairs (CampusLiving vs. resident-caused damage). Out of scope for release 1.0; may be added later as an extension without changing existing requirements. | Ms. Vogel, management board |
| TBD-4 | Whether contractors should later update jobs themselves instead of through the head caretaker (assumption A1). | Mr. Nowak |

## Appendix D: Requirements Summary and Traceability Matrix

### D.1 Summary

| ID | Type | Feature | Requirement (short) | Case source | Prototype (screen → element) |
|---|---|---|---|---|---|
| R01 | FR | F1 | Submit request with location, category, description, ≤3 photos | Scope "Reporting a problem", BG1 | Resident → Report a problem → form |
| R02 | NFR | F1 | Request number only after storing; keep input on failure | BG1, "requests get lost" | Confirmation banner; Demo → Simulate storage failure |
| R03 | FR | F1 | Show open shared-area requests; follow instead of duplicate | Q4, "reported several times" | Report form → duplicate box |
| R04 | C | F1 | Resident UI and notifications in English and German | Open item "Supported languages" | Header → EN/DE switch |
| R05 | FR | F2 | Propose urgency (BR-01); head caretaker confirms or changes, logged | Q1, BG2 | Head caretaker → request → Urgency panel |
| R06 | FR | F2 | Queue by urgency then deadline (head caretaker: all; caretaker: own jobs); overdue marked | "No overview of priorities", BG2 | Head caretaker → Queue; Caretaker → My jobs |
| R07 | FR | F2 | Out-of-hours emergency shows on-call number | Q2 | Report form → on-call notice; Demo tools → Pretend it is Saturday 22:00 |
| R08 | FR | F3 | Assign to caretaker or contractor with visit date | Scope "Assigning and scheduling work" | Head caretaker → request → Assign panel; Outbox |
| R09 | FR | F3 | Record entry permission; apply BR-03 on assignment | Q3, open item "Rules for entering rooms" | Report form → entry choice; Assign panel; job card |
| R10 | NFR | F3 | Offline job updates; sync within 60 s | Constraint "basements and plant rooms" | Caretaker → My jobs → Simulate no signal |
| R11 | FR | F4 | Resident sees status, visit date, history | BG3, scope "Tracking request status" | Resident → My requests → detail |
| R12 | FR | F4 | Notify reporter and followers on every status change | BG3 | Outbox |
| R13 | FR | F4 | Confirm fix or reopen; auto-close after 7 days (BR-08) | Scope "Closing requests" | Resident → detail → Confirm / Not fixed; Demo → +8 days |
| R14 | FR | F5 | Monthly report: opened, closed, median time, % within target; CSV | BG4, Q6 | Ops head → Reports → Export CSV |
| R15 | C | F5 | GDPR: EU storage, role-based access, no personal data in reports or job sheets | Constraint "personal data" | Reports; contractor job sheet in Outbox |

Totals: 5 features; 15 requirements (11 FR, 2 NFR, 2 C). Every requirement belongs to exactly one feature.

### D.2 Business goals and case questions → requirements

| Case item | Requirements |
|---|---|
| BG1 No request gets lost | R01, R02, R03, R13 |
| BG2 Urgent problems fixed faster | R05, R06, R07, R08, R09, R10 |
| BG3 Residents know the status | R11, R12 |
| BG4 Management can measure speed | R14 |
| Q1 Urgency and who decides | R05, BR-01 |
| Q2 Outside working hours | R07, BR-06 |
| Q3 Entering rooms | R09, BR-03 |
| Q4 Ten residents, one washing machine | R03 |
| Q5 Stakeholder disagreements | BR-03 and BR-09 (caretakers' need for access vs. residents' privacy, raised by Mr. Mensah); BR-01 (resident's view of urgency vs. head caretaker's decision, resolved in R05) |
| Q6 Numbers for the board | R14 |
| Constraint: basements | R10 |
| Constraint: personal data | R15 |
| Constraint: limited budget | Section 2.5 (browser-based, open-source) |
| Open items | Decisions in 2.4, 2.7, 3.3, 3.4, BR-01–BR-06; remaining ones in Appendix C |

## Appendix E: PDRE Review

Every requirement was checked against the PDRE principles of Lecture 8 before release.

### E.1 How each principle was applied

| Principle | How it is applied in this SRS |
|---|---|
| **S** Single Responsibility | Each requirement states one business need. Examples: reporting (R01), receipt confirmation (R02) and duplicate handling (R03) are separate; assignment (R08) and room-entry rules (R09) are separate. |
| **O** Open/Closed | New notification channels are added to Section 3.4 without changing R12. Cost allocation (TBD-3) and contractor self-service (TBD-4) are planned as extensions, not rewrites. |
| **L** Liskov Substitution | Contractor jobs could not follow the caretaker path (no app, no account) and would be a "penguin". They are handled explicitly: R08 allows both assignee types, and BR-08 states how contractor completion is recorded, so every child path honours the lifecycle in BR-07. |
| **I** Interface Segregation | Requirements are tailored per user class: residents (R01–R04, R11–R13), head caretaker (R05, R08), caretakers (R06, R10), head of housing operations (R14). There is no shared "all users dashboard" requirement. |
| **D** Dependency Inversion | Requirements refer to "the notification channel (Section 3.4)" and "tenancy records (Section 3.3)", never to a vendor, product or database table. |
| **KISS** | No vague words such as "fast", "reasonable" or "as needed": every requirement has measurable acceptance criteria (e.g. 3 photos, 60 seconds, 7 days). The branching urgency logic is a first-match table (BR-01), not a long sentence. |
| **DRY** | Each rule and number appears once, in Section 5.5 (e.g. the 7-day closing period only in BR-08; targets only in BR-02). NFRs live once under their feature; Section 5 only points to them. |
| **YAGNI** | Only needs traceable to the case are included. Not included: contractor accounts, SMS, a native app, payments, room allocation, spare-part purchasing, invoicing, chat. |

### E.2 Business smell check

| Smell | Check | Result |
|---|---|---|
| Duplicate Business | Do two requirements state the same need? | None. R03 (resident follows a request) and R12 (notify on change) are distinct needs; R12 reuses followers from R03 instead of restating them. |
| Cyclomatic Complexity | Does a requirement hide many branches? | Urgency (3 paths) moved to the BR-01 table; room entry (Yes / No / Emergency) moved to BR-03; R09's acceptance criteria list each path once. |
| Feature Envy | Does a requirement reach into another's rules? | Requirements reference business rules (BR-xx) and interfaces (Section 3), not each other's internals. |
| Shotgun Surgery | Would one business change force many edits? | Changing a target (e.g. Urgent from 2 to 3 days) is one edit in BR-02; R06 and R14 do not change. |
| Dead Business | Are there obsolete or unused requirements? | None. Every requirement traces to a case item (Appendix D) and is demonstrated in the prototype. |
| Large Business | Does one requirement own several needs and stakeholders? | R14 serves one need (measure handling speed, BG4) for one user class; R15 is one constraint (GDPR) applied across roles. |
