# A New Day Family Services — intake launch plan

## Scope of this release
Public information pages for S.A.F.E. home study inquiries, intake (document preparation and secure-delivery instructions), FAQ, staff training and a proposed balanced cancellation policy. Existing Next.js + next-intl (English/Spanish/Tagalog) and the existing Google Calendar booking link are retained.

**No upload endpoint, new vendor account, secrets, live storage, patient record, payment integration, or API was created.** The booking page was observed on 2026-12-29 to offer real 30-minute Google Meet appointments, with meeting information supplied after a booking. No test booking was made. The site links to that existing schedule; it does not pass any case record to Calendar. Confirm that the schedule is the designated intake schedule and configure minimal booking fields, separate caregiver intake as appropriate, email verification/reminders if supported, and no recording by default. Use neutral calendar event titles and don't put case details in invitations.

## Florida and Duval launch gates
- Verify the individual SAFE practitioner certificate and separate SAFE Supervisor certification, current status, authorized scope and supervisor arrangements. The SAFE method belongs to Consortium for Children. Do not republish restricted SAFE tools/questionnaires.
- Verify professional/agency authority under Florida Statutes § 63.092 for preliminary private adoption study, and the applicable DCF/agency requirements for foster/kinship/dependency or guardianship. Chapter 65C-16 and 65C-45 requirements vary by case. Obtain written acceptance of SAFE and the intended report/recipient from the referring agency/court. SAFE does not replace required Unified Home Study or guarantee placement.
- For Duval/Nassau DCF cases, confirm routing/contract requirements with Family Support Services of North Florida; for Clay, use Kids First of Florida. Duval Fourth Judicial Circuit Family Court Services: 904-255-1060. No blanket Duval-specific exemption or independent-provider approval was established by the research. Confirm specific referrals/orders.
- Staff: verify credentials, role-appropriate screening, documented Florida supervised visitation training, mandatory reporting, security, incident procedures, domestic violence, trauma, neutral documentation, observation/shadowing, competency sign-off and ongoing supervision. For regulated clinical or contracted child welfare duties, verify specific professional and FCB credentials. Florida Clearinghouse described a 24-hour monitor training standard; confirm current contract/standards. Do not claim these certifications are held unless verified.
- Owner and Florida counsel should review the proposed 24-hour cancellation notice, late cancellation up to 50%, no-show up to 100%, 15-minute late threshold, exceptions, refunds/credits, payer allocation and any contract-specific exceptions before publication. Rates are only applicable if separately disclosed and accepted. Spanish and Tagalog drafts require native-speaker review of safety/legal wording before reliance.

## Recommended next phase: case-specific upload portal
Use the current Next.js site, plus a dedicated Supabase project (Auth email OTP/invite flow, Postgres case and document metadata, private Storage, RLS). This is the best fit for a scalable branded case portal once the organization's compliance obligations and approved processor are known. If HIPAA applies, do not use ordinary plans: obtain the applicable BAA and high-compliance plan/configuration, including other in-scope vendors. Do not claim HIPAA compliance from product selection alone. Review Florida Statutes § 501.171 and court/DCF confidentiality and records retention requirements with counsel and contracting agencies. Ensure approved data region, encryption, access logging, MFA, incident response, backups, lawful retention and legal holds.

Alternative for a small initial operation: if the organization already has an approved Microsoft 365 business tenant, use per-case OneDrive/SharePoint file requests with restricted staff folder access, unique links and closing/expiration after receipt. A file request can be forwarded and does not by itself authenticate the uploader; verify identity separately, avoid public general-purpose links, and use only after compliance and policy approval. Do not implement this on a personal account. A vendor-approved case-management portal may be preferable for agency contracts.

### Architecture after explicit authorization and prerequisites
- Staff create a case ID and invite the individual caregiver or authorized agency contact separately. No self-service case enumeration. Clients verify email and receive time-limited case access; staff authenticate with MFA and least-privilege roles. Never expose a service-role key or another party's records.
- Database: cases, case_memberships, document_requests, documents, audit_events. RLS checks authenticated case membership and staff assignment on every read/write; separate caregiver visibility restrictions; no public bucket. Unique object paths using opaque IDs, no names/case numbers in URLs, analytics, or logs.
- Issue short-lived, case-scoped signed upload authorization only for the allowed request. Restrict file count, size and types (PDF, supported JPEG/PNG, essential document formats). Validate actual file signatures, quarantine and malware-scan, reject executables/macros, do not render untrusted files inline. Verify checksums and metadata, then notify staff without attachments or identifying case data. No public listing, no public download.
- Authenticated staff access only via policy-checked, short-lived downloads. Log access and administrative changes; track status (requested, received, review, accepted, rejected, expired). Requests should not reveal other caregivers' identities or records.
- Establish retention/deletion, legal hold, backup/restore, incident response, access revocation and disclosure procedures before accepting real records; no session replay or consumer analytics on intake/portal routes. Document informed notice, purpose, authorized sharing, and contact method.
- No universal public upload link, email attachments, embedded third-party widgets that collect records, or storage in the public repository. Disable portal links until an authorized case-specific workflow has passed end-to-end testing.

### Acceptance tests (synthetic data only)
1. One client cannot enumerate, read, upload to or access another client's cases even with a guessed ID; test unauthenticated access, expired/replayed tokens, cross-caregiver access, changed staff roles.
2. Invalid MIME, oversized file, malware or interrupted upload fails safely; no unscanned file becomes available. Storage quota, rate limiting, no duplicate submission and retry are tested.
3. Staff can securely request, review, acknowledge and audit documents. No private information in notification, Calendar event, URL, public source, analytics, or logs.
4. Verify secure hosting, vendor agreement, key management, backups, retention & deletion settings and incident plan.
5. Verify each language and mobile experience, calendar link, approval and cancellation terms; use no actual family documents in testing.
6. Only then expose a staff-issued secure upload link or authenticated portal entry. Review privacy notice and accessibility before launch.

## Research links
- Existing site: https://anewdayfamilyservices.com/services
- SAFE methodology and certification: https://www.safehomestudy.org/about-us and https://www.safehomestudy.org/training/course-descriptions
- Florida 2026 preliminary adoption home study: https://www.flsenate.gov/Laws/Statutes/2026/63.092
- Florida adoption evaluation rule: https://flrules.org/gateway/RuleNo.asp?id=65C-16.005
- Adoption process: https://www.adoptflorida.org/considering-adoption/road-to-adoption
- Fourth Judicial Circuit: https://www.jud4.org/contact-information-for-programs-and-services
- Florida standards: https://www.flsenate.gov/Laws/Statutes/2026/753.03 ; https://itrs.csw.fsu.edu/clearinghouse-supervised-visitation
- Professional standards: https://www.svnworldwide.org/svn-standards
- Jacksonville benchmarks: https://jfcsjax.org/services/adoptive-parent-services/ ; https://angelsmonitoring.com/jacksonville-florida/ ; https://angelsmonitoring.com/supervised-visitation/ ; https://www.svdirectory.com/detail.htm?id=214 (Family Nurturing Center) ; https://adoptionflorida.org/hoping-to-adopt/
- Cancellation comparisons (national providers; not Duval law): https://www.supervised-visitation.com/fees.html ; https://stepbystepsupervisedvisitation.com/fees/
- Calendar: https://support.google.com/calendar/answer/10729749
- Microsoft file requests: https://support.microsoft.com/en-us/onedrive/create-a-file-request
- Supabase private files: https://supabase.com/docs/guides/storage/serving/downloads
- Supabase HIPAA: https://supabase.com/docs/guides/platform/hipaa-projects
- Florida personal information security: https://www.flsenate.gov/Laws/Statutes/2026/501.171
