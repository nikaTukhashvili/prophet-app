# [pro]phet – Agent Guidance

**Reference:** `prophet-mvp-architecture.md` for full schema, API routes, and feature specs.

## Build Order (Phases)

1. **Phase 1 (Foundation):** Schema, auth, seed, layout
2. **Phase 2–3:** Events, betting, admin panel
3. **Phase 4:** Payout engine
4. **Phase 5:** Leaderboards, profiles
5. **Phase 6:** Achievements
6. **Phase 7:** Comments, notifications
7. **Phase 8:** Polish, deploy

When implementing, reference the specific section of the architecture doc (e.g., "Section 6.2" for events).

## Verification

- Run `docker compose up` to verify containers
- Run `pnpm db:seed` after migrations
- Test auth flow (register → login) before moving to next phase
