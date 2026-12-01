# Architecture Requirements Document (ARD)

## Document Metadata

- **Product/Application:** Clinic Online Scheduling
- **Document ID:** ARD-CLINIC-SCHED
- **Version:** TBD (ARC-OQ-001)
- **Status:** Draft
- **Architecture Owner:** TBD (ARC-OQ-001)
- **Contributors:** TBD (ARC-OQ-001)
- **Last Updated:** TBD (ARC-OQ-001)
- **Reference PRD:** `PRD.md` (PRD-CLINIC-SCHED)

---

## 1. Architecture Summary

A React patient interface uses a FastAPI backend to book and reschedule eligible visits in the clinic’s existing scheduling system. That system remains authoritative for phone and online appointments and provides the only staff daily schedule. A separate worker from the same backend codebase reconciles uncertain writes and sends reminders using durable workflow storage, not a second calendar.

Development and testing use SQLite and synthetic data only. Production hosting, durable storage, vendor contracts, messaging, and staff exception tooling are not approved. The team can exercise the workflows with synthetic adapters now, but production requires evidence that the vendor can prevent booking conflicts and support reliable write reconciliation, as well as clinic approval of HIPAA safeguards and retention.

## 2. Architecture Drivers

- **PRD-FR-001** — Show authoritative, eligible slots for new and returning patients.
- **PRD-FR-002** — Save bookings on the correct patient record; hold possible first-time duplicates for staff review and direct unmatched returning patients to call without creating a record.
- **PRD-FR-003** — Verify against an appointment contact already on file before disclosing or changing an eligible appointment; enforce existing clinic rules regardless of booking channel.
- **PRD-FR-004** — Send one pre-visit reminder at the configured lead time through the chosen, permitted SMS or email channel.
- **PRD-FR-005** — Keep phone and online appointments in the existing daily schedule.
- **PRD-FR-006** — Reconcile uncertain writes before confirming or retrying; route unresolved cases to staff.
- **PRD-NFR-001** — Protect appointment information and obtain clinic approval of applicable HIPAA safeguards and agreements before processing real patient data.
- **CON-001, CON-002, CON-003** — Keep the existing scheduler as system of record, meet applicable HIPAA requirements, and set budget and timing after estimating integration and privacy review work.
- **KPI-001** — Measure the monthly increase in unique confirmed bookings originating after hours without counting reschedules or duplicate channel attempts.
- **PRD feature references:** FEAT-001 Online Booking; FEAT-002 Online Rescheduling; FEAT-003 Appointment Reminders; FEAT-004 Schedule Integration.

## 3. Architecture Principles

1. Treat availability reads as advisory and confirm only a verified authoritative write. When the outcome is uncertain, show pending rather than success.
2. Minimize patient data. Keep clinical and appointment records in authoritative systems; retain only the information the application needs to verify, coordinate, and audit its work.
3. Reuse established repository and platform patterns where appropriate.
4. Keep presentation, orchestration, domain, integration, and persistence concerns separated.

## 4. System Context

### 4.1 Actors

- **New patients** — Find eligible routine visits and request a booking; select a permitted reminder channel.
- **Returning patients** — Book against an existing record or verify their identity to reschedule an eligible visit.
- **Scheduling staff** — Manage phone appointments and consult the vendor’s existing daily view; review duplicates and unresolved cases in an approved workflow yet to be selected.
- **Clinic privacy, security, and operations leads** — Approve integrations, data handling, and production readiness.

### 4.2 External Systems

| ID | System | Purpose | Interface | Owner |
|---|---|---|---|---|
| EXT-001 | Existing scheduling system | Authoritative slots, patient and appointment records, and staff daily view | Approved integration supports slot reads, booking and rescheduling; protocol, sandbox and additional capabilities TBD (ARC-OQ-003) | Scheduling vendor operates the product; proposed clinic scheduling lead owns local workflow |
| EXT-002 | Verification and reminder delivery | Send one-time codes and SMS/email reminders | Vendor messaging or separate approved provider; provider, contract and protocol TBD (ARC-OQ-004) | Provider TBD; proposed clinic privacy and integration leads jointly evaluate |
| EXT-003 | Staff exception workflow | Securely hand off duplicate reviews and unresolved transactions; record outcomes | Tool, workforce identity, assignment and interface TBD (ARC-OQ-005) | Proposed clinic scheduling lead; tool operator TBD (ARC-OQ-005) |
| EXT-004 | Clinic call and voicemail records | Establish the after-hours baseline and support cross-channel attribution | Approved reporting or matching method TBD (ARC-OQ-011) | Proposed clinic operations lead |

## 5. Technology Stack

| Layer | Technology | Version/Constraint | Rationale |
|---|---|---|---|
| Frontend | React | Use the repository-supported React stack | Mandated frontend technology for the patient interface |
| Backend | FastAPI | Use the repository-supported FastAPI stack; one backend codebase with a separate worker process | Mandated API framework; shared business rules across synchronous and background flows |
| Data | SQLite for development and synthetic-data testing; production store TBD (ARC-OQ-002) | SQLite version TBD (ARC-OQ-002); no production data or real patient data in SQLite | Exercise persistence locally without committing to a production database or job backend |
| Hosting | TBD (ARC-OQ-002) | No hosting environment is approved; subject to clinic privacy and operations review | Hosting determines durable storage, secret management and recovery options |

## 6. Logical Architecture

### 6.1 Components

#### COMP-001 — Patient Web Interface

- **Responsibility:** Present eligible visits and availability, collect approved scheduling details, guide verification, and clearly distinguish confirmed, pending and phone-assisted outcomes.
- **Inputs:** Patient selections, approved scheduling fields, reminder preference and verification code.
- **Outputs:** Requests to the backend and patient-facing availability and workflow status.
- **Dependencies:** COMP-002; no direct scheduler, database or messaging access.
- **Repository Area:** `TBD` (ARC-OQ-001).

#### COMP-002 — Scheduling API and Workflow Orchestrator

- **Responsibility:** Validate requests, enforce clinic configuration and verification, coordinate patient matching and scheduler writes, and record workflow outcomes.
- **Inputs:** Web requests and clinic-approved eligibility, matching and rescheduling rules.
- **Outputs:** Filtered availability, verified appointment details, booking and reschedule outcomes, durable jobs and audit events.
- **Dependencies:** COMP-003, COMP-004, COMP-005 and EXT-002 for verification delivery.
- **Repository Area:** `TBD` (ARC-OQ-001).

#### COMP-003 — Scheduling Vendor Adapter

- **Responsibility:** Translate application operations to the approved vendor interface and distinguish authoritative success, rejection, conflict and unknown outcomes.
- **Inputs:** Internal availability, record, appointment, booking, rescheduling and reconciliation requests.
- **Outputs:** Normalized vendor results with stable references where available; no authoritative state fabricated by the adapter.
- **Dependencies:** EXT-001; capabilities beyond confirmed availability, booking and rescheduling remain unverified.
- **Repository Area:** `TBD` (ARC-OQ-001).

#### COMP-004 — Background Worker

- **Responsibility:** Process durable reconciliation and reminder jobs, recheck current appointments just before sending, and hand off cases that cannot be resolved automatically.
- **Inputs:** Durable work items, current scheduler state, clinic reminder rules and any approved communication preferences.
- **Outputs:** Reconciled outcomes, messaging submissions, staff exception handoffs and audit events.
- **Dependencies:** COMP-003, COMP-005, EXT-002 and EXT-003.
- **Repository Area:** `TBD` (ARC-OQ-001).

#### COMP-005 — Workflow Persistence

- **Responsibility:** Store minimal operation state, verification challenges and durable jobs; support restricted audit recording without storing a second schedule.
- **Inputs:** State transitions, operation keys, challenge metadata, job claims and processing outcomes.
- **Outputs:** Durable workflow status, claimable work and restricted audit records or forwarding to an approved audit sink.
- **Dependencies:** SQLite in synthetic environments; production database, job backend and audit sink TBD (ARC-OQ-002, ARC-OQ-006).
- **Repository Area:** `TBD` (ARC-OQ-001).

### 6.2 Data Flow

1. The patient asks COMP-002 for an eligible visit and slot through COMP-001. COMP-002 applies clinic rules and reads current availability through COMP-003. The backend rechecks rules on submission; the authoritative write must reject a slot taken in the meantime.
2. The API collects approved fields. A first-time booking needs a verified path to create a minimal record after duplicate checks; potential duplicates go to staff before confirmation. An unmatched returning patient is directed to call, with no new record created. A confident match uses the existing record.
3. Before showing appointment details or accepting a reschedule, COMP-002 sends a one-time code only to an appointment contact already on file and verifies the code. It checks eligibility and clinic rules before requesting the vendor move. A known rejection leaves the original booking unchanged; an unknown outcome is shown as pending.
4. The API durably records write intent before submitting an appointment write, so a process restart or timeout can be reconciled. On confirmed success, the scheduler’s record is used for patient confirmation and appears in the existing staff view. On uncertainty, the worker checks authoritative state before any retry or confirmation and routes unresolved cases to staff; an ambiguous result alone never justifies a repeat write.
5. The worker uses a durable reminder job, checks the current appointment and permitted channel immediately before sending, and holds the reminder if verification is unavailable. It does not send a message for a cancelled visit and reevaluates the due time for a moved visit. Discovery and preference access for phone bookings remain open (ARC-OQ-004).
6. The clinic establishes the matched call/voicemail baseline. The postlaunch measurement must count unique confirmed appointments by month of originating after-hours attempt, across channels and excluding reschedules. The approved method for capture, matching and reporting is TBD (ARC-OQ-011).

## 7. Architecture Decisions

### ARD-DEC-001 — One Authoritative Schedule

- **Status:** Accepted
- **Related Requirements:** PRD-FR-001, PRD-FR-002, PRD-FR-003, PRD-FR-005, PRD-FR-006

**Decision**

Read and write appointments through a vendor adapter. Staff continue using the existing scheduler’s daily view; the application never confirms solely from its own workflow state.

**Rationale**

Phone and online activity must share occupancy and appear in a single daily schedule.

**Consequences**

- Vendor conflict semantics and write lookup are production gates. An application-side lock alone cannot prevent a concurrent phone booking.
- The adapter isolates application logic from the unverified vendor protocol.

**Alternatives Considered**

- A parallel schedule with later synchronization was excluded because it would split authority and create reconciliation work for staff.

### ARD-DEC-002 — Shared Backend, Separate Worker

- **Status:** Accepted
- **Related Requirements:** PRD-FR-004, PRD-FR-006

**Decision**

Use a single FastAPI codebase and a separate worker process backed by durable jobs. Use SQLite only in development and synthetic-data tests; revisit production persistence after hosting review.

**Rationale**

Reminder and reconciliation work must survive request and process failures without duplicating domain rules across services.

**Consequences**

- Verify restart recovery, durable claiming and replay on the chosen production store; SQLite tests do not establish production concurrency or recovery characteristics.

**Alternatives Considered**

- Separate services would add operational boundaries without a demonstrated need; production SQLite was explicitly deferred in favor of a hosting-led store decision.

### ARD-DEC-003 — Verify Current State Before Reminders

- **Status:** Accepted
- **Related Requirements:** PRD-FR-004, PRD-NFR-001

**Decision**

Read the current authoritative appointment immediately before sending. Hold if it cannot be verified. Send only via the chosen, permitted channel and coordinate sends by appointment so a worker replay does not produce a second reminder.

**Rationale**

A staff change may not be visible in a previously scheduled job. Sending stale details or switching to an unapproved channel can misinform patients or disclose information.

**Consequences**

- Launch needs current appointment and preference access and an approved delivery ambiguity policy. Duplicate suppression across the scheduler and the app, if both can send, must be resolved (ARC-OQ-004).
- A move between the final read and provider acceptance remains a race to assess in the vendor contract (ARC-OQ-003, ARC-OQ-004).

**Alternatives Considered**

- Change notifications alone do not prove current state at send time. Delegation to the scheduler was not selected because its messaging capabilities and privacy approval are unverified.

### ARD-DEC-004 — Restricted Outcome Audit Trail

- **Status:** Accepted
- **Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-FR-006, PRD-NFR-001

**Decision**

Capture access and change outcomes, timestamps and correlation references in a restricted audit trail, including staff exception outcomes where the selected workflow processes them. Do not store one-time codes or message bodies in the audit trail.

**Rationale**

The clinic needs to reconstruct whether sensitive operations were allowed or completed without copying patient communications into logs.

**Consequences**

- Audit ownership, event access and retention require approval; the staff workflow must demonstrate end-to-end traceability.

**Alternatives Considered**

- Vendor-only audit was not selected because coverage of application verification and staff exception handling has not been demonstrated.

## 8. API and Integration Architecture

Internal interfaces below describe logical contracts. Concrete paths, schemas, transport and compatibility policies not yet approved are tracked in ARC-OQ-007; external capabilities remain subject to ARC-OQ-003 through ARC-OQ-005.

### ARD-API-001 — Patient Scheduling API

- **Type:** REST (proposed)
- **Operation/Topic:** `list slots; book; request/verify challenge; view/reschedule eligible appointment; check in-session outcome` (proposed logical operations; paths TBD, ARC-OQ-007).
- **Provider:** COMP-002.
- **Consumers:** COMP-001.
- **Authentication:** Public availability and booking initiation; appointment details and changes require verified appointment-scoped access. Pending outcome access is scoped to the originating workflow; cross-session recovery is not approved (ARC-OQ-005, ARC-OQ-007).
- **Versioning:** TBD (ARC-OQ-007).

**Request/Input Contract**

Patient group and approved visit type for availability; selected slot, minimum approved scheduling fields and operation correlation for a booking; submitted code for verification; authenticated appointment context and replacement slot for a reschedule.

**Response/Output Contract**

Eligible slots, verified appointment details when permitted, or a typed workflow outcome: confirmed, pending, slot no longer available, phone assistance, or safe validation error. Possible duplicate review does not disclose another patient record or confirm a booking.

**Error Handling**

Repeated submission of the same operation must not create another write. Reject conflicting reuse of an operation key. Unverified recovery and lookup responses must not reveal whether an appointment exists. Timeouts with an unknown write outcome return pending and trigger reconciliation.

### ARD-API-002 — Authoritative Scheduling Interface

- **Type:** TBD (ARC-OQ-003).
- **Operation/Topic:** `read availability; create booking; reschedule; required supporting record/contact/current-state and recovery lookups` (vendor operations TBD, ARC-OQ-003).
- **Provider:** EXT-001; normalized internally by COMP-003.
- **Consumers:** COMP-002 and COMP-004 via COMP-003.
- **Authentication:** Vendor-approved service authentication and least-privilege scopes; scheme TBD (ARC-OQ-003, ARC-OQ-006).
- **Versioning:** Vendor contract and supported version TBD (ARC-OQ-003).

**Request/Input Contract**

Approved identifiers and minimal fields for slot queries, record matching or creation, authorized contact lookup, appointment reads and writes. Include a stable operation reference if the contract supports it. Supporting operation capabilities are not assumed verified.

**Response/Output Contract**

Vendor state or definitive outcomes for booking/rescheduling, including stable references sufficient to identify the corresponding write and current appointment. The adapter distinguishes definite rejection from uncertainty without inventing success.

**Error Handling**

Read failures do not imply an appointment or write is absent. After an ambiguous write, query by a safe vendor-supported reference or equivalent evidence. Retry only when the contract establishes that a retry is safe, such as authoritative idempotent replay; otherwise hold and escalate. Verify that failed reschedules preserve the original appointment and that reservation conflicts are enforced across phone and online writes.

### ARD-API-003 — Durable Work Interface

- **Type:** Queue (logical; backing technology TBD, ARC-OQ-002).
- **Operation/Topic:** `reconcile appointment write; evaluate and send reminder` (proposed job names).
- **Provider:** COMP-005.
- **Consumers:** COMP-004; COMP-002 submits work.
- **Authentication:** Access limited to authorized service identities or processes in the approved environment; mechanism TBD (ARC-OQ-006).
- **Versioning:** Job schema evolution and rollout compatibility TBD (ARC-OQ-007).

**Request/Input Contract**

Minimal job type, protected operation or appointment reference, due time where applicable, and processing metadata. Keep job payloads free of message bodies and unnecessary patient information.

**Response/Output Contract**

Persisted claim and disposition: completed, safe to retry, held, or requires staff. Persist enough state to resume after interruption.

**Error Handling**

Handle replay and expired claims without a duplicate booking, reschedule or reminder. Preserve ambiguous external outcomes for reconciliation; do not reset them to an ordinary retry. Bounds for retries, escalation and expiry are TBD (ARC-OQ-004, ARC-OQ-005, ARC-OQ-007).

### ARD-API-004 — Messaging Delivery

- **Type:** TBD (ARC-OQ-004).
- **Operation/Topic:** `send one-time verification code; submit reminder; check delivery acceptance if supported`.
- **Provider:** EXT-002.
- **Consumers:** COMP-002 for verification and COMP-004 for reminders.
- **Authentication:** Approved service credential; mechanism TBD (ARC-OQ-004, ARC-OQ-006).
- **Versioning:** Provider contract and template compatibility policy TBD (ARC-OQ-004).

**Request/Input Contract**

Approved destination, channel and minimum template variables. Verification uses only an appointment contact already on file; reminders use the current permitted preference.

**Response/Output Contract**

Provider acceptance, rejection or unknown outcome, with a delivery reference where available. Acceptance is not a promise of patient receipt.

**Error Handling**

Prevent duplicate reminder submissions on job replay. After ambiguous provider acceptance, query the provider or use documented idempotent replay if available; otherwise hold under the approved failure policy. Do not silently switch channels. Delivery failure and short-notice handling remain open (ARC-OQ-004).

### ARD-API-005 — Staff Exception Handoff

- **Type:** TBD (ARC-OQ-005).
- **Operation/Topic:** `route possible patient duplicate or unresolved write; record staff disposition`.
- **Provider:** EXT-003; COMP-002 and COMP-004 produce cases.
- **Consumers:** Authorized clinic scheduling staff; application workflow receives or records approved dispositions.
- **Authentication:** Approved workforce identity and scheduling authorization; mechanism TBD (ARC-OQ-005, ARC-OQ-006).
- **Versioning:** Tool or interface contract TBD (ARC-OQ-005).

**Request/Input Contract**

Case category, protected correlation reference and minimum details needed for authorized review. This is not a schedule feed.

**Response/Output Contract**

Traceable receipt, assignment and resolution or follow-up outcome. A staff disposition alone is not booking confirmation; the scheduler must show the saved outcome.

**Error Handling**

Keep the case durably pending until handoff is confirmed. Deduplicate repeat handoffs using the operation or case reference. Escalation owner and fallback are TBD (ARC-OQ-005); a handoff failure must not be represented as a resolved transaction.

## 9. Data Architecture

Classifications below are proposed handling designations (assumption; confirm with the clinic under ARC-OQ-006). Treat linkable scheduling data and references as restricted pending review.

### DATA-001 — Patient and Appointment Records

- **Purpose:** Authoritative patient identity, slot occupancy, appointments and contacts already on file.
- **System of Record:** EXT-001.
- **Classification:** Restricted.
- **Retention:** Existing clinic policy as applied to the scheduler; verify applicable periods and handling with the clinic (ARC-OQ-006).
- **Key Relationships:** Patient record, appointment, slot, approved contact and, where available, communication preference.

### DATA-002 — Workflow Transactions and Exception References

- **Purpose:** Track write intents and outcomes, reconciliation and staff handoffs without replicating appointments.
- **System of Record:** COMP-005 for application workflow state; EXT-003 maintains staff dispositions as supported by the approved workflow.
- **Classification:** Restricted.
- **Retention:** TBD, including expired pending and exception records (ARC-OQ-006).
- **Key Relationships:** Operation key, scheduler reference, worker job and staff case reference.

### DATA-003 — Verification Challenges

- **Purpose:** Track limited-time, single-use verification and bind successful verification to appointment-scoped access.
- **System of Record:** COMP-005 for challenge state; EXT-001 for on-file destination.
- **Classification:** Restricted.
- **Retention:** Challenge and verified-session lifetime, deletion and retry controls TBD (ARC-OQ-006, ARC-OQ-007); no raw codes in persistent storage or logs under the proposed control design.
- **Key Relationships:** Challenge, protected appointment reference, verified workflow session and delivery reference where needed.

### DATA-004 — Reminder Work and Delivery State

- **Purpose:** Track due work, holds and delivery outcomes without storing a second calendar.
- **System of Record:** COMP-005 for application job and delivery state; EXT-001 for current appointment state; preference authority TBD (ARC-OQ-004).
- **Classification:** Restricted.
- **Retention:** Job, preference handling and provider delivery metadata periods TBD (ARC-OQ-006).
- **Key Relationships:** Appointment reference, selected permitted channel, reminder disposition and provider correlation reference.

### DATA-005 — Restricted Audit Events

- **Purpose:** Investigate access, changes and staff resolution using times, outcomes and correlation references.
- **System of Record:** Application audit trail; physical sink and staff event linkage TBD (ARC-OQ-005, ARC-OQ-006).
- **Classification:** Restricted.
- **Retention:** TBD, including backups and controlled deletion (ARC-OQ-006).
- **Key Relationships:** Actor or service reference, action, outcome and operation or case reference; no code or message body.

### DATA-006 — After-Hours Measurement Data

- **Purpose:** Support KPI-001 without using patient details in general telemetry.
- **System of Record:** EXT-001 for confirmations and EXT-004 for calls/voicemails; online attribution and reporting store TBD (ARC-OQ-011).
- **Classification:** Restricted while linkable; aggregate handling TBD (ARC-OQ-006, ARC-OQ-011).
- **Retention:** Matching inputs, attribution records and aggregate retention TBD (ARC-OQ-006, ARC-OQ-011).
- **Key Relationships:** Originating attempt, authoritative booking reference, reporting month and deduplicated count.

### Data Migration

- **Required:** No.
- **Approach:** The existing scheduler stays in place. Do not import existing appointments into an app calendar or promote synthetic SQLite data to production. Production schema initialization and recovery are deployment tasks, not appointment migration.

## 10. Security Architecture

### ARD-SEC-001 — HIPAA and Data Boundary

- **Related Requirements:** PRD-NFR-001

The implementation must:

- Document protected health information (PHI) flows, storage, vendor access and communication channels; obtain clinic privacy/security approval of applicable safeguards, required business associate agreements and retention before using real patient data.
- Restrict access to the minimum information and permissions needed for each patient, staff and service workflow. Use only clinic-approved destinations, message fields and vendors.

The implementation must not:

- Process real patient data in synthetic environments or before the required clinic approvals. Do not place PHI in general telemetry, URLs, or unapproved analytics, logs or services.

### ARD-SEC-002 — Appointment Verification and Authorization

- **Related Requirements:** PRD-FR-002, PRD-FR-003, PRD-NFR-001

The implementation must:

- Verify a single-use, time-limited code sent to an appointment contact already on file before disclosing appointment details or allowing a move. Enforce authorization at the backend on every protected operation and direct patients to call when verification is unavailable.
- Use generic unverified responses and limit code issuance and verification attempts. Exact controls and thresholds require clinic approval (ARC-OQ-006, ARC-OQ-007).

The implementation must not:

- Reveal appointment existence, contact details or patient records before verification; send a reschedule code to a destination supplied as a replacement by an unverified requester; or expose cross-session status without an approved verification workflow.

### ARD-SEC-003 — Restricted Audit and Safe Delivery

- **Related Requirements:** PRD-FR-004, PRD-FR-006, PRD-NFR-001

The implementation must:

- Record access and change outcomes with timestamps and protected correlation references; restrict audit access and verify staff outcomes can be traced. Before messaging, enforce purpose-specific permission and clinic-approved content.

The implementation must not:

- Write one-time codes, message bodies, credentials or unnecessary patient information to audit or observability systems; send reminders through a prohibited channel.

### Security Controls

- **Authentication:** On-file one-time code for patient appointment access; workforce and service identity mechanisms TBD (ARC-OQ-003, ARC-OQ-005, ARC-OQ-006). Challenge settings TBD (ARC-OQ-007).
- **Authorization:** Backend appointment-scoped access and least privilege for workers, vendor access, staff exceptions and audit records; role mappings and privileged access policy TBD (ARC-OQ-005, ARC-OQ-006).
- **Secrets Management:** Proposed approved secret store with scoped access and rotation; no secrets in source, logs or frontend bundles. Provider and rotation policy TBD (ARC-OQ-006).
- **Encryption:** Proposed encrypted transport and encryption at rest for production restricted data, including backups; configuration, key custody and vendor evidence TBD (ARC-OQ-006).
- **Audit Logging:** Restricted timestamped access and change outcomes, including handoffs and dispositions where applicable. Sink, access and retention TBD (ARC-OQ-005, ARC-OQ-006).
- **Dependency/CVE Scanning:** Policy, evidence and blocking threshold TBD by engineering and the clinic security reviewer (ARC-OQ-009).
- **SBOM:** Requirement, format and ownership TBD under the same release policy (ARC-OQ-009).

## 11. Reliability, Performance, and Scalability

Numeric operational targets are not yet agreed. Set them after verifying the scheduler interface and hosting environment (ARC-OQ-008), and validate against the candidate production topology, not SQLite alone.

### ARD-OPS-001 — Patient Request Latency and Peak Load

- **Target:** TBD (ARC-OQ-008): percentile latency in milliseconds for availability, booking and rescheduling, at a specified sustained request rate and concurrency. Measure confirmed/pending response latency separately from time to final reconciliation.
- **Validation Method:** Load-test the agreed operation mix using synthetic data on a representative environment; include vendor latency, throttling and competing phone writes. Report latency, timeouts and errors against the agreed workload and thresholds.

### ARD-OPS-002 — Scheduler Write Integrity

- **Target:** Zero duplicate effective appointment writes or false confirmations in the acceptance scenarios for concurrent phone/online booking, repeated requests, and saved or unsaved timeout outcomes. Unresolved outcomes reach staff without a success claim; maximum escalation delay TBD (ARC-OQ-005, ARC-OQ-008).
- **Validation Method:** Exercise simultaneous attempts and interruptions before and after a vendor write, including a worker restart. Compare authoritative appointment state, patient outcome and staff case disposition.

### ARD-OPS-003 — Durable Recovery

- **Target:** TBD (ARC-OQ-008): recovery time and maximum acceptable workflow data loss, measured in time. Recovery must not cause duplicate writes or sends in the tested replay scenarios.
- **Validation Method:** Restore a backup in the candidate environment, compare recovered state to the recovery point, and resume queued work while checking against authoritative vendor operations and recorded provider outcomes.

### ARD-OPS-004 — Reminder Correctness and Timeliness

- **Target:** One reminder through the chosen, permitted channel for each normal eligible test case at the clinic-configured lead time; zero sends in test cases where the appointment is cancelled, cannot be verified, or has no permitted channel. Lead time, timing tolerance, backlog limits and edge-case rules TBD (ARC-OQ-004, ARC-OQ-008).
- **Validation Method:** Use a controlled clock and synthetic scheduler/messaging fixtures. Test both channels, a move before sending, cancellation, ambiguous provider acceptance, worker replay and backlog at the agreed peak load. Use approved vendor contract tests to verify behaviour synthetic fixtures cannot prove.

## 12. Observability

- **Logging:** Proposed structured workflow transition and error-category logs with non-patient correlation identifiers; keep access/change audit evidence in the restricted trail (ARD-SEC-003).
- **Metrics:** Proposed aggregate counters and timings for patient requests, scheduler conflicts/timeouts, pending age, worker backlog, reminder holds and delivery submission outcomes, and handoff failures. KPI-001 reporting is separate from general telemetry.
- **Tracing:** Proposed correlation across API, vendor adapter and worker; tool, sampling and access policy TBD (ARC-OQ-008, ARC-OQ-010).
- **Alerting:** Proposed alerts for scheduler degradation, aging pending work, stuck jobs and failed handoffs; thresholds and responders TBD (ARC-OQ-005, ARC-OQ-008, ARC-OQ-010).
- **Sensitive Data Restrictions:** No PHI, one-time codes, raw payloads, message bodies or credentials in general logs, traces or metric labels. Treat linkable audit references as restricted.

## 13. Deployment Architecture

- **Environments:** Development and synthetic testing use SQLite and synthetic adapters. Vendor-connected synthetic testing depends on a verified sandbox or approved equivalent. Staging topology and production hosting are TBD (ARC-OQ-002, ARC-OQ-003, ARC-OQ-010). Only synthetic data until clinic approval.
- **Deployment Model:** React frontend, FastAPI API process, and a separate worker from the same backend codebase. Production network boundaries, capacity, durable store and job backend are TBD (ARC-OQ-002, ARC-OQ-006, ARC-OQ-008).
- **Configuration Management:** Proposed separation of environment and clinic workflow configuration from secrets. Visit types, reschedule rules and reminder timing are clinic-controlled; configuration ownership and tooling TBD (ARC-OQ-002, ARC-OQ-004, ARC-OQ-007, ARC-OQ-010).
- **Rollback:** Ownership and method TBD (ARC-OQ-010). A candidate rollback and recovery plan must be evaluated against pending jobs, external writes and delivery state; rolling back the application does not roll back a vendor appointment.
- **Infrastructure as Code:** Ownership, tool or standard TBD after hosting and operations review (ARC-OQ-010).

## 14. Testing Architecture

Required test levels:

- **Unit tests:** Eligibility, matching outcomes, verification transitions, status mapping, reminder scheduling and replay decisions.
- **Integration tests:** Durable intent and job recovery, duplicate submissions, current-state reminder checks, auditing, and exception handoff outcomes.
- **Contract tests:** Verify vendor conflict handling, ambiguous write reconciliation, patient/contact and preference access, reminder acceptance, and exception delivery against approved external interfaces. Synthetic doubles are not proof of actual vendor capabilities.
- **End-to-end tests:** Cover first-time and returning bookings, duplicate or unmatched patients, verified eligible rescheduling from both channels, reminder preferences and the shared staff schedule. Trace scenarios to the PRD Must requirements.
- **Security tests:** Verify no unverified appointment disclosure or mutation, challenge expiration and reuse controls, staff and service access boundaries, minimum form fields, and approved messaging content and log redaction.
- **Performance tests, where applicable:** Exercise the agreed workload, vendor degradation, worker recovery and restore under the targets in Section 11.

Minimum quality expectations:

- **Coverage Threshold:** Percentage or policy TBD (ARC-OQ-009).
- **Blocking Security Severity:** TBD (ARC-OQ-009).
- **Required Build/Lint Checks:** Exact commands, required evidence and blocking policy TBD (ARC-OQ-009).

## 15. Architecture Constraints

- **ARC-CON-001** — Use repository-supported React for the frontend and FastAPI for the backend.
- **ARC-CON-002** — Meet HIPAA requirements applicable to scheduling, verification and reminders. Clinic approval of safeguards, required agreements and data handling is a gate before use of real patient data (CON-002, PRD-NFR-001).
- **ARC-CON-003** — The existing scheduler is authoritative and remains the only staff daily schedule; no appointment migration or parallel calendar (CON-001, PRD-FR-005).
- **ARC-CON-004** — Use SQLite only for development and synthetic-data testing. Production persistence and hosting are separate, unapproved choices.
- **ARC-CON-005** — Budget and release timing remain open until integration and HIPAA review work are estimated (CON-003).
- **ARC-CON-006** — Do not build an online cancellation path in the draft launch architecture (assumption from ASM-001; confirm via ARC-OQ-007).

## 16. Risks and Trade-offs

| ID | Risk/Trade-off | Impact | Mitigation |
|---|---|---|---|
| ARC-RISK-001 | Confirmed booking and rescheduling capabilities may not include conflict enforcement, reliable write lookup or safe reschedule failure semantics | Duplicate bookings, lost appointments or excessive pending cases | Verify with vendor contract tests before production; escalate ambiguity without a blind retry or false confirmation |
| ARC-RISK-002 | Vendor record matching, creation or on-file contact access may fall short | Duplicate records, incorrect patient association, or blocked self-service | Verify supporting operations; route possible first-time duplicates to staff; direct unmatched returning patients and unverifiable reschedules to phone support |
| ARC-RISK-003 | A stale appointment, ambiguous send or existing vendor reminder can produce incorrect or duplicate messaging | Patient confusion and potential disclosure | Recheck current state, deduplicate submissions, confirm one reminder owner and hold uncertain sends under the approved policy |
| ARC-RISK-004 | Hosting, production store, privacy approval and staff exception tooling are open | Estimates and production readiness remain uncertain | Start with synthetic contract fixtures; gate real data and launch on approvals, validated recovery and proven staff handoff |
| ARC-RISK-005 | Cross-channel matching may overcount online bookings that displace calls | KPI-001 could overstate booking gains | Agree on attribution and reconciliation before launch; count confirmed bookings across channels and keep linkable measurement data restricted |

## 17. Open Architecture Questions

Owners below are proposed roles, not assigned individuals. Calendar dates are TBD; the decision gates show sequencing.

| ID | Question | Owner | Status | Decision/Due Date |
|---|---|---|---|---|
| ARC-OQ-001 | Who owns and contributes to the ARD, what are its version and update date, which repository areas own the components, and who are the named approvers? Approval dates remain TBD. | Solution architect | Open | TBD; before ARD approval |
| ARC-OQ-002 | Which host and production workflow store/job backend are approved? Confirm topology, durability, worker concurrency and supported SQLite version for synthetic environments. | Engineering lead and clinic operations | Open | TBD; after hosting review, before production provisioning |
| ARC-OQ-003 | What is the scheduler’s protocol, supported version, authentication and sandbox? Verify minimum patient read/match/create, on-file contact lookup, current appointment and preference access, conflict handling across both booking channels, reschedule failure semantics, and evidence for ambiguous write recovery. | Integration lead and scheduling vendor | Open | TBD; before vendor-dependent implementation and launch acceptance |
| ARC-OQ-004 | Who provides verification and reminder delivery? Confirm phone appointment discovery, authoritative preferences and opt-out, message templates and provider send guarantees, any existing reminder ownership, lead time, short-notice and post-reminder moves, and delivery failure policy. | Clinic operations, integration and privacy leads | Open | TBD; before production integration and reminder configuration |
| ARC-OQ-005 | Which approved staff tool, identity and role model will handle duplicates and unresolved cases? Define case handoff, acknowledgment, fallback, audit linkage, escalation owner, patient follow-up and whether cross-session status may be offered. | Scheduling lead and clinic privacy lead | Open | TBD; before exception workflow implementation |
| ARC-OQ-006 | Approve HIPAA data flows, vendor eligibility and agreements, classifications, minimum data, retention/deletion and backups, access controls, audit sink, secrets and encryption/key custody. Synthetic data only until approval. | Clinic privacy lead and security reviewer | Open | TBD; before any real patient data |
| ARC-OQ-007 | Finalize API paths, schemas, error model, versioning, session/challenge lifetimes, abuse limits, job compatibility and retry bounds. Confirm approved visit types, reschedule rules and whether online cancellation stays out of launch scope. | Engineering lead, scheduling lead and privacy lead | Open | TBD; before implementation or configuration of affected flows |
| ARC-OQ-008 | Set latency percentiles, peak concurrency and throughput, reconciliation and handoff delay targets, reminder tolerance/backlog, recovery time and acceptable data loss; confirm validation workloads and alert thresholds. | Engineering lead and clinic operations | Open | TBD; after scheduler and hosting verification, before production acceptance |
| ARC-OQ-009 | Set coverage policy, required build/lint commands, dependency scanning and blocking severities, SBOM policy and release evidence. | Engineering lead and clinic security reviewer | Open | TBD; before release readiness review |
| ARC-OQ-010 | Who owns environment configuration, telemetry, alert response, infrastructure definitions and rollback? Confirm tool choices, staging model and recovery rehearsal; estimate budget, rollout timing and staff readiness after integration and privacy review. | Clinic operations, engineering lead and business sponsor | Open | TBD; after hosting and operations review |
| ARC-OQ-011 | Agree on the KPI-001 baseline window, after-hours cutoff, monthly target and evaluation period. Approve capture, cross-channel matching, reporting source and restricted data handling. | Clinic operations and privacy lead | Open | TBD; before launch measurement |

## 18. Feature Mapping

| Feature | Relevant Components | Decision IDs | Interface IDs | Security IDs |
|---|---|---|---|---|
| FEAT-001 | COMP-001, COMP-002, COMP-003, COMP-004, COMP-005 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-004 | ARD-API-001, ARD-API-002, ARD-API-003, ARD-API-005 | ARD-SEC-001, ARD-SEC-002, ARD-SEC-003 |
| FEAT-002 | COMP-001, COMP-002, COMP-003, COMP-004, COMP-005 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-004 | ARD-API-001, ARD-API-002, ARD-API-003, ARD-API-004, ARD-API-005 | ARD-SEC-001, ARD-SEC-002, ARD-SEC-003 |
| FEAT-003 | COMP-001, COMP-002, COMP-003, COMP-004, COMP-005 | ARD-DEC-002, ARD-DEC-003 | ARD-API-001, ARD-API-002, ARD-API-003, ARD-API-004 | ARD-SEC-001, ARD-SEC-003 |
| FEAT-004 | COMP-002, COMP-003, COMP-004, COMP-005 | ARD-DEC-001, ARD-DEC-002, ARD-DEC-004 | ARD-API-001, ARD-API-002, ARD-API-003, ARD-API-005 | ARD-SEC-001, ARD-SEC-003 |

## 19. Approval

| Role | Name | Decision | Date |
|---|---|---|---|
| Solution Architect | TBD (ARC-OQ-001) | Pending | TBD (ARC-OQ-001) |
| Security Reviewer | TBD (ARC-OQ-001) | Pending | TBD (ARC-OQ-001) |
| Engineering Lead | TBD (ARC-OQ-001) | Pending | TBD (ARC-OQ-001) |