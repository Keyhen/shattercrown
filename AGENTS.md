# Shattercrown contributor guardrails

- Work from this local Git repository. Never replace it with generated builds or stale cloud copies. Do not push, rename, publish or change remotes without explicit approval.
- Keep index.html and tests.html usable via file URLs, with no build step or npm. Load classic scripts in dependency order. Don't introduce a required server.
- Preserve assets and artist-facing paths. Change images only when requested. Do not reintroduce the importer. The catalog is config/artwork.js.
- Keep engine functions independent of DOM, storage, images, animation and audio. Combat randomness must not depend on the art pool. Keep effects optional.
- Use the existing vocabulary and document design changes. Update player rules and tests together. Prefer small, readable files to new layers of indirection.
- For rule changes run node tests/run.cjs. For recovery controls also run node tests/interface.cjs. Open index.html for changed browser flows. Artwork diagnostics are separate and advisory; never block combat tests on asset changes.
- Keep uncommitted work intact. Review git status and the staged diff before making local commits.
