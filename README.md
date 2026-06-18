# Topology Atlas

Topology Atlas is a static, GitHub Pages-ready prototype for **cross-domain mechanism transfer**. It does not claim that analogies are true. It turns domain notes into auditable exploration leads with mapping tables, break conditions, and cheap tests.

## Why this version exists

The first prototype proved the concept. This version is shaped for maintainability:

- no backend required
- no build step required
- pure static HTML/CSS/ES modules
- motif library separated from UI
- scoring engine separated from DOM code
- basic regression tests for the engine
- explicit truth boundary in the interface
- optional OpenAlex import for public scholarly snippets

## Local use

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

A local server is recommended because browsers often restrict ES modules and API calls from `file://` URLs.

## Run tests

```bash
npm test
```

No npm packages are required; the test uses Node's built-in assertion library.

## Deploy on GitHub Pages

1. Create a new GitHub repository.
2. Upload this folder's contents to the repository root.
3. Commit and push to `main`.
4. In GitHub: **Settings → Pages → Build and deployment**.
5. Choose **Deploy from a branch**.
6. Select `main` and `/root`.
7. Save.

The `.nojekyll` file is included so GitHub Pages serves the static files directly without Jekyll processing.

## Product boundary

Topology Atlas outputs **analogical leads**, not validated hypotheses. A lead should be promoted only when the mapping table survives expert review and at least one cheap test fails to kill it.

## Extending motifs

Edit `src/motifs.mjs`. A motif should include:

- a concise structural summary
- roles with cues
- intervention candidate
- predictions
- break conditions
- cheap tests

Good motifs are not metaphors. They are reusable causal/informational shapes.

## File structure

```text
index.html              # static shell
assets/styles.css       # presentation
src/app.mjs             # UI and state
src/engine.mjs          # pure scoring and matching engine
src/motifs.mjs          # motif library
tests/engine.test.mjs   # regression tests
docs/engineering-questions.md
.nojekyll
```
