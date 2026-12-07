# Student controls

- Starter vocabulary comes from the learner's chosen first lesson in shared progress selectors; games and daily warm-ups use those selectors so new advanced learners never fall back to beginner words.
- Keep WhatsApp contacts in owner-editable profile data and open editable support messages as manual WhatsApp links; this avoids pretending a message was delivered or that a phone number verifies ownership.
- Manual payments use the admin-authorized database RPC with an idempotency key; payment, access and optional commission commit together to prevent duplicate money entries.
- Temporary and lesson-range grants stay separate from paid plans and learning progress; the shared access query checks paid entitlement and expiry independently so free grants cannot forge payments.
- Admins count as advanced in my_plan/my_paid_plan and getLessonAccess grants every topic, so admins can review all content without unlocking.

- Launch offers are created by `claim_launch_offer()` on first display (not at signup), so the 10-hour timer starts when the student first sees it; referred, admin and paid accounts get none.
- Admin bypass for level/checkpoint/exam locks comes from `getLessonAccess().isAdmin` (server role check), never client state.

# Recorded lesson experience
- Production speech prefers audio-catalog recordings; when a clip is missing or fails, device synthesis is the last resort, because a silent word blocks learning.
- Teaching speeds stay near natural (syllables 0.85, stretched 0.92, short word gaps) and clips start 80 ms early after the seek completes, so short words keep their first sound.
- Cache whole public audio sprites on account activation/reconnect and play local Blobs with rate restored after metadata, so offline seeking and pitch-preserved slow speech survive mobile source resets.
- Manual capture is the initial session/dialog mode; opted-in automatic turns use the shared handsfree rules, and unsupported offline recognition offers keyboard access rather than compulsory recording/self-scoring.
- Keep curated pronunciation overrides above the bundled CMU phoneme dictionary, so all curriculum reading aids remain available offline.
- Class 1 (curriculum.ts) has ten themes 1.1–1.10 with variable word counts and `g1-` ids; one card per English item with all singular meanings, so learners see every meaning at once.
- Class 1 coaching uses curated local memory/pronunciation blocks after each original explanation; autonomous repetition runs a pausable browser clock with neutral Web Audio cues and no capture, preserving original snippets for quiz refreshers.
- Voice replacements live in a separate catalog overlay; provider word boundaries drive captions and the recording clock drives scenes, so regeneration never destroys legacy recordings or guesses synchronization from text length.
