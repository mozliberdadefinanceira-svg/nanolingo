# Student controls

- Starter vocabulary comes from the learner's chosen first lesson in shared progress selectors; games and daily warm-ups use those selectors so new advanced learners never fall back to beginner words.
- Keep WhatsApp contacts in owner-editable profile data and open editable support messages as manual WhatsApp links; this avoids pretending a message was delivered or that a phone number verifies ownership.
- Manual payments use the admin-authorized database RPC with an idempotency key; payment, access and optional commission commit together to prevent duplicate money entries.
- Temporary and lesson-range grants stay separate from paid plans and learning progress; the shared access query checks paid entitlement and expiry independently so free grants cannot forge payments.
- Admins count as advanced in my_plan/my_paid_plan and getLessonAccess grants every topic, so admins can review all content without unlocking.

- Launch offers are created by `claim_launch_offer()` on first display (not at signup), so the 10-hour timer starts when the student first sees it; referred, admin and paid accounts get none.
- Admin bypass for level/checkpoint/exam locks comes from `getLessonAccess().isAdmin` (server role check), never client state.
