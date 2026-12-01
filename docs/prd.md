# Product Requirements Document (PRD)

## Document Metadata

- **Product/Application:** Clinic Online Scheduling
- **Document ID:** PRD-CLINIC-SCHED
- **Version:** TBD
- **Status:** Draft
- **Owner:** TBD
- **Contributors:** TBD
- **Last Updated:** TBD

---

## 1. Executive Summary

The clinic loses bookings because patients can only book by phone during office hours. This release lets new and returning patients book eligible visits online, reschedule eligible appointments after verifying their identity, and receive a reminder by their preferred channel. Phone and online bookings use the same scheduling system, so staff keep one daily view.

## 2. Problem Statement

Patients who try to book when the office is closed cannot confirm a visit at that moment. The clinic can match after-hours calls and voicemails to eventual bookings to estimate how many attempts do not result in appointments. The size of the gap has not yet been measured. Adding online booking must not create a second schedule for staff to reconcile.

## 3. Product Vision

Patients can confirm or move routine visits without waiting for the office to open. Staff continue to work from the existing daily schedule and intervene when the system cannot safely confirm a booking or change.

## 4. Goals and Success Measures

### 4.1 Goals

- Recover bookings the clinic loses when patients try to schedule outside office hours.
- Let new and returning patients self-serve for eligible visits and receive a reminder through their chosen channel.
- Keep phone and online appointments in one authoritative schedule.

### 4.2 Success Measures

| ID | Measure | Baseline | Target | Measurement Method |
|---|---|---|---|---|
| KPI-001 | Additional confirmed bookings per month originating from after-hours attempts | TBD (OQ-001): monthly confirmed bookings matched to prelaunch after-hours calls and voicemails | TBD (OQ-001): monthly increase over baseline | After launch, count unique confirmed appointments originating from after-hours online, phone, or voicemail attempts and subtract the baseline. Deduplicate across channels, exclude reschedules, and attribute bookings to the month of the originating attempt. Count booking confirmations, not visit attendance. |

## 5. Scope

### 5.1 In Scope

- Online booking for staff-approved routine visit types for new and returning patients.
- Online rescheduling of visits eligible for online booking, subject to existing clinic rules and patient verification.
- One pre-visit reminder via the patient's chosen SMS or email channel, subject to privacy approval and patient preferences.
- Shared daily schedule in the existing scheduling system and staff follow-up for booking exceptions.

### 5.2 Out of Scope

- Replacing the scheduling system or introducing a separate staff schedule dashboard.
- Online booking or rescheduling of visit types outside the approved launch list; those remain phone-only.
- Online cancellation (assumption; OQ-008).

## 6. Personas and Users

### PERSONA-001 — New Patient

- **Description:** A first-time patient seeking a routine visit.
- **Primary Need:** Find an eligible slot and book without calling.
- **Key Pain Point:** Cannot confirm an appointment by phone when the office is closed.

### PERSONA-002 — Returning Patient

- **Description:** A patient with an existing clinic record who wants to book or move a visit.
- **Primary Need:** Book against the correct record or securely reschedule an eligible appointment.
- **Key Pain Point:** Must wait for office hours to handle scheduling by phone.

### PERSONA-003 — Scheduling Staff

- **Description:** Clinic staff who manage phone bookings, appointments, and exceptions.
- **Primary Need:** See the complete daily schedule and know which online transactions need follow-up.
- **Key Pain Point:** A separate online schedule would create manual reconciliation and uncertainty about which slots are available.

## 7. Assumptions and Dependencies

### Assumptions

- ASM-001 — Online cancellation is not included at launch (assumption; OQ-008).

### Dependencies

- DEP-001 — The vendor has confirmed an approved integration for reading open slots, creating appointments, and rescheduling. Patient-record handling, verification contact access, and recovery behavior still need validation (OQ-003, OQ-004, OQ-005).
- DEP-002 — Clinic staff provide eligible visit types, applicable rescheduling rules, and reminder lead time (OQ-002, OQ-006).
- DEP-003 — The clinic can match after-hours call and voicemail records to eventual bookings to establish the baseline (OQ-001).
- DEP-004 — The clinic completes HIPAA review of data handling, vendors, and communications before production launch (OQ-007).

## 8. Functional Requirements

### PRD-FR-001 — Display Bookable Slots

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall show open slots from the existing scheduling system for visit types approved for the patient's new or returning status.

**Business Rationale**

Patients can book outside office hours without being offered visits the clinic needs to schedule by phone.

**Acceptance Criteria**

1. A visit type approved only for returning patients is selectable in the returning flow but not in the new-patient flow.
2. A slot already occupied by a phone booking is not selectable on a fresh availability check.

---

### PRD-FR-002 — Book Against the Correct Patient Record

- **Priority:** Must
- **Feature:** FEAT-001
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall confirm a booking only after the scheduling system saves it against the correct patient record. For a first-time patient, collect only the required scheduling details and route possible duplicates to staff before confirming. If a returning patient cannot be confidently matched, direct them to call without creating a new record.

**Business Rationale**

Self-service should recover bookings without creating duplicate patient records or false confirmations.

**Acceptance Criteria**

1. An eligible first-time patient with no possible duplicate receives confirmation after the appointment is saved against the new record; no nonrequired scheduling fields are collected.
2. A first-time patient flagged as a possible duplicate receives no booking confirmation before staff review. An unmatched returning patient is directed to call and no new record is created.
3. A confidently matched returning patient's booking appears on the existing record. If staff take the selected slot before the online booking is saved, the online patient is not confirmed and can choose another available slot.

---

### PRD-FR-003 — Verify and Reschedule

- **Priority:** Must
- **Feature:** FEAT-002
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall verify the patient using a one-time code sent to a contact method already on file for the appointment before showing appointment details or allowing a change. It shall allow rescheduling only for eligible visits under the clinic's existing rules, regardless of booking channel.

**Business Rationale**

Patients can move eligible visits without calling while appointment details and changes stay restricted to verified users.

**Acceptance Criteria**

1. Without successful verification, the flow reveals no appointment details, makes no change, and directs the patient to call if they cannot verify.
2. A verified patient can move an eligible phone or online booking within clinic rules. On success, the new time appears in the existing schedule, the old time is no longer booked for that appointment, and the patient sees confirmation.
3. A verified attempt outside the clinic's rules is blocked online, leaving the original appointment unchanged.

---

### PRD-FR-004 — Send One Reminder

- **Priority:** Must
- **Feature:** FEAT-003
- **Persona:** PERSONA-001, PERSONA-002

**Requirement**

The system shall send one pre-visit reminder at the clinic-configured lead time using the patient's chosen, permitted channel: SMS or email.

**Business Rationale**

Patients receive a reminder through the channel they prefer without receiving duplicate reminders across channels.

**Acceptance Criteria**

1. For eligible test appointments with SMS and email preferences, each sends one reminder at the configured lead time through the selected channel and none through the other.
2. No reminder is sent through a channel prohibited by the patient's communication preferences.
3. If a visit is moved before its reminder is sent, the reminder no longer references or uses the old appointment time.

---

### PRD-FR-005 — Preserve One Staff Schedule

- **Priority:** Must
- **Feature:** FEAT-004
- **Persona:** PERSONA-003

**Requirement**

The system shall write confirmed online bookings and changes to the existing scheduling system so staff can use its daily view for both channels.

**Business Rationale**

Staff should not have to check another calendar or copy bookings between systems.

**Acceptance Criteria**

1. Staff opening the daily view can see both a phone booking and an online booking for that day without importing or copying either one.
2. After an online appointment moves to another day, it appears on the destination day's schedule and no longer occupies the original slot.

---

### PRD-FR-006 — Reconcile Uncertain Transactions

- **Priority:** Must
- **Feature:** FEAT-004
- **Persona:** PERSONA-001, PERSONA-002, PERSONA-003

**Requirement**

The system shall show a pending status when a timeout leaves a booking or reschedule unverified. It shall check the authoritative schedule before retrying or confirming and route unresolved cases to staff.

**Business Rationale**

A timeout must not cause a duplicate booking, a duplicate change, or a false confirmation.

**Acceptance Criteria**

1. If a transaction saves but the response times out, the patient first sees pending; reconciliation finds the saved appointment or change and confirms it without a second write.
2. If the outcome cannot be verified, the case reaches staff and the patient is not told the transaction succeeded.

## 9. Non-Functional Requirements

### PRD-NFR-001 — Protect Appointment Information

- **Category:** Compliance
- **Priority:** Must

**Requirement**

The system shall meet HIPAA requirements applicable to online scheduling and reminders. The clinic shall approve how protected health information is collected, accessed, sent, stored, and handled by vendors before production use.

**Acceptance Criteria**

1. The release review documents the data flows for booking, verification, rescheduling, and reminders; records applicable safeguards and required business associate agreements; and shows clinic approval before real patient data is processed.
2. Tests verify that an unverified user cannot view or modify an existing appointment and that SMS and email contain only the fields approved for each channel.
3. Booking-form tests verify that the system collects only clinic-approved scheduling data. Detailed security and communications acceptance thresholds are TBD (OQ-007).

## 10. User Journeys

### JOURNEY-001 — First-Time Booking After Hours

1. The patient selects a routine visit type available to new patients and an open slot.
2. The patient submits the required scheduling details and chooses an SMS or email reminder.
3. The scheduling system saves the appointment and the patient sees confirmation. A possible duplicate goes to staff before confirmation.

**Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-004, PRD-FR-005, PRD-NFR-001

### JOURNEY-002 — Returning Patient Reschedules

1. The patient verifies using a one-time code sent to an appointment contact method already on file.
2. The patient selects a replacement slot allowed by clinic rules.
3. The scheduling system saves the change and the patient sees the new time confirmed. If the outcome is uncertain, the patient sees pending while the system checks the schedule.

**Related Requirements:** PRD-FR-003, PRD-FR-005, PRD-FR-006, PRD-NFR-001

### JOURNEY-003 — Staff Manage the Day

1. Staff open the existing scheduling system's daily view.
2. Staff see confirmed phone and online appointments together.
3. Staff review possible duplicate records and investigate unresolved transactions routed to them.

**Related Requirements:** PRD-FR-002, PRD-FR-005, PRD-FR-006

## 11. Feature Breakdown

### FEAT-001 — Online Booking

- **Summary:** Offer eligible slots and save appointments against the correct patient record.
- **Priority:** Must
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-001-online-booking.spec.md`

### FEAT-002 — Online Rescheduling

- **Summary:** Verify the patient and apply existing clinic rules before changing a visit.
- **Priority:** Must
- **Related Requirements:** PRD-FR-003, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-002-online-rescheduling.spec.md`

### FEAT-003 — Appointment Reminders

- **Summary:** Send one reminder over the patient's preferred, permitted channel.
- **Priority:** Must
- **Related Requirements:** PRD-FR-004, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-003-appointment-reminders.spec.md`

### FEAT-004 — Schedule Integration

- **Summary:** Keep one daily schedule and reconcile uncertain online writes.
- **Priority:** Must
- **Related Requirements:** PRD-FR-005, PRD-FR-006, PRD-NFR-001
- **Expected Spec File:** `specs/FEAT-004-schedule-integration.spec.md`

## 12. Constraints

- CON-001 — The clinic's existing scheduling system remains the system of record for phone and online appointments.
- CON-002 — Online scheduling and reminders must meet applicable HIPAA requirements before production launch.
- CON-003 — Budget and release timing are not fixed; establish both after estimating integration and HIPAA review work (OQ-009).

## 13. Risks

| ID | Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|---|
| RISK-001 | Concurrent phone and online writes or ambiguous timeouts cause duplicate appointments or false confirmations. | High | Unassessed (OQ-005) | Test concurrent booking and both saved and unsaved timeout scenarios against the vendor integration. Confirm only against the authoritative schedule. |
| RISK-002 | Incorrect matching creates duplicate patient records or associates a booking with the wrong patient. | High | Unassessed (OQ-003) | Validate matching and route possible first-time duplicates to staff; direct unmatched returning patients to call. |
| RISK-003 | Verification or reminders expose protected information to the wrong recipient. | High | Unassessed (OQ-007) | Use on-file verification contacts, respect channel preferences, and review approved message content and controls before launch. |
| RISK-004 | Online bookings replace after-hours phone bookings rather than increasing total bookings. | Medium | Unassessed (OQ-001) | Measure deduplicated confirmed bookings across channels against the matched prelaunch baseline. |

## 14. Open Questions

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| OQ-001 | What are the measurement window, after-hours cutoff, baseline, target monthly increase, and postlaunch evaluation period? How will attempts be matched across channels? | Proposed: clinic operations | Open | Before launch |
| OQ-002 | Which routine visit types are approved for each patient group, and which existing rescheduling rules apply? | Proposed: scheduling lead | Open | Before configuration |
| OQ-003 | What patient fields and matching rules are required, can the integration support record creation and matching, and how will staff resolve possible duplicates? | Proposed: clinic operations and integration lead | Open | Before implementation |
| OQ-004 | Which on-file contact methods can the integration use for verification, and what are the approved code expiry and retry limits? | Proposed: integration and privacy leads | Open | Before implementation |
| OQ-005 | How does the vendor prevent double-booking and identify a previous write after timeout, and who owns unresolved cases and patient follow-up? | Proposed: integration lead and scheduling lead | Open | Before implementation |
| OQ-006 | What is the reminder lead time, and what should happen for short-notice bookings, moves after a reminder has sent, or failed deliveries? | Proposed: clinic operations | Open | Before configuration |
| OQ-007 | What vendors, agreements, safeguards, retention rules, message content, and acceptance thresholds does the clinic's HIPAA review require? | Proposed: clinic privacy lead | Open | Before production launch |
| OQ-008 | Should online cancellation stay out of launch scope, and how should patients be directed to the clinic's cancellation process? | Proposed: clinic operations | Open | Before scope approval |
| OQ-009 | What budget, target release, rollout approach, and staff training plan follow from the integration and HIPAA review estimates? | Proposed: business sponsor and clinic operations | Open | After estimation |

## 15. Release and Rollout Considerations

- **Target Release:** TBD (OQ-009).
- **Rollout Approach:** TBD (OQ-009). Validate shared-slot behavior and exception handling and complete HIPAA review before production release.
- **Migration Considerations:** The scheduling system remains in place; no replacement schedule or appointment migration is in scope.
- **Training/Support Considerations:** Staff need guidance on identifying online appointments in the daily view, reviewing possible duplicate records, and resolving pending bookings and reschedules. Assign follow-up ownership before launch (OQ-003, OQ-005, OQ-009).

## 16. Definition of Product Success

The product is successful when:

- The monthly increase in confirmed bookings originating after hours meets the target agreed against the prelaunch baseline (KPI-001).
- Staff can rely on the existing daily view for both phone and online appointments without keeping a second schedule.
- All Must-priority requirements are accepted.
- Required quality, security, and compliance outcomes are evidenced.

## 17. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Product Owner | TBD | Pending | TBD |
| Business Sponsor | TBD | Pending | TBD |