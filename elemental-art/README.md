# ELEM — Кабінет магії стихій (ізольована тестова реалізація)

Base: 0.9.126, main dd5c31e58030efde7709daadf9f3b122f308a547.
Branch: feature/elemental-classroom. No merge or production deployment authorized.

## Asset register
- ELEM-A02-approved.png — original furnished master, byte-for-byte; Git blob 302b432ae198b8bed916d3545df3c343dfa3f48b.
- ELEM-A03-approved.png — original empty master, byte-for-byte; Git blob 6f1cc8e8a92f578e2770400f32312d3b9d41d53a.
- masks.json — pixel boxes, hand-localized silhouette mask geometry, footprints and approach points in 1672×941 approved background coordinates.
- ELEM-A04 water.png; ELEM-A05 fire.png; ELEM-A06 earth.png; ELEM-A07 air.png; ELEM-A08 center-base.png / center-magic.png. These and furniture/chairs/lecterns are technical PNG RGBA cuts from A02, at native room resolution. Edges and close-up fidelity require further artwork review; no background regeneration. Every cut PNG has alpha values 0 and 1, verified using ImageMagick.
- ELEM-NPC01 professor-eight-directions.png; professor-front.png — original review-stage art, 8 distinct orientations. Scene uses orientation atlas and procedural motion, not a fully painted frame-by-frame gait or bespoke gesture set.
- ELEM-BOOKS-01 book-1.webp / book-2.webp / book-3.webp — distinct original book cover graphics; Ukrainian titles rendered in UI.
- REVIEW-composition.jpg — static technical assembly with original heroine atlas frame and professor, NOT a screenshot of a running game.

## Implementation
- New location elements (existing main-building ID), module-only routing and existing header/save/inventory helpers.
- 20 lessons, 35 stages across seven interactive mechanics, six pair combinations, optional three-element practice, final four-element balance.
- 3 illustrated books, bookmarked pages, first-completion-only XP/aurin rewards and certificate via existing inventory.
- Separate station/furniture sprites, foot-based depth, collision grid/BFS, eight hero directions using existing sprite and walk, joystick/pointer interactions, pinch zoom and follow camera, professor patrol.
- Dynamic procedural effect overlays, not separate hand-animated high-resolution frames for every instrument.
- Preview version 0.9.126-elem.1; new module and resource URLs included in service-worker static list. Original A02 is retained as a master and not required for runtime/offline pack.

## Tests
Run from repo root: 
- node tests/elemental.cjs
- node tests/elemental-practice.cjs
- node --check elemental-classroom.js (also all new/changed JS)

Verified 20 lessons / 35 stages, save normalization and round trip, gating, failure and retry, reward idempotency, 3 books, six pair combinations and certificate; simulated input tests for all seven minigame state machines, including four-channel balance. Browser integration test attempted but local Chromium executable unavailable. No claim of browser end-to-end playtest, iPhone / Safari test, deployment or full PWA offline/regression test. The next steps are real browser playtesting, actual device tests, review and refinement of sprite edges/professor gait, high-detail independent close-up props, independent shadows and four individually authored effect sprites. Art outside masters remains review-stage. Book text is complete for lesson introduction but could be expanded into more extensive illustrated chapters.
