- Marketing copy (hero, Reels scripts, blog hooks) follows docs/psicologia-viral-manual.txt: hook that opens a gap, 2-3 compatible triggers, delivery, twist, CTA; never fabricate claims. Why: user-provided copy method.
- Visual work follows DESIGN_SYSTEM.md (agency standard, user-provided). Why: user made it mandatory for all future changes.
- Site concierge (src/components/site/Concierge.tsx) streams from /api/public/assistant via the AI Gateway; facts live only in src/content/assistant-knowledge.ts and conversations are stored server-side (service_role only). Why: answers must use real company data and leads must reach the owner.
- Concierge opens the lead form when the model emits [[ORCAMENTO]]; leads go to contact_submissions with source='concierge'. Why: explicit LGPD consent needs a real form, not chat text.
- Limited concierge history selects the newest messages before returning them chronologically through loadMessages. Why: model context, restored chats and lead summaries must include the visitor's latest messages.

- Trade-fair landing pages read from src/content/feiras-2027.ts; only fairs with dates confirmed on the organizer site go there. Why: avoid publishing wrong dates.
