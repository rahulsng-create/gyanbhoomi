# GyanBhoomi Functionality Audit

**Audit date:** 19 December 2026  
**Repository:** `rahulsng-create/gyanbhoomi`  
**Default branch inspected:** `main`  
**Audit type:** Source-code, route inventory, configuration and latest deployment review.

## Executive summary

GyanBhoomi already contains a substantial multi-section knowledge and learning platform. The audit found a homepage knowledge library, five published country encyclopedias, CBSE/NCERT navigation, Quiz Arena, Kids Education, Universal Dictionary, Universal Translator, Job Seekers, user profiles and learning goals, article contributions, admin moderation, a Knowledge Update Centre, multilingual interface controls, and PWA/offline-shell support.

The latest inspected GitHub Actions run for commit `e83979cfd1a4f86a48e630cae823382503c677d5` completed successfully. Both the build and Pages deployment jobs passed. This confirms the latest recorded pipeline run succeeded; it does not prove every client-side feature or external data source works at runtime.

## 1. Feature inventory

| Area | Evidence in repository | Audit status |
|---|---|---|
| Knowledge Library homepage | Search, categories, featured/latest articles, load-more, trending, discovery widgets | Implemented in source; runtime checks pending |
| Global search | Text and browser voice-search controls; article and section search logic | Implemented in source; provider/runtime checks pending |
| Daily discovery | Daily fact, more facts, On This Day, Picture of the Day, Daily Knowledge Challenge | Implemented in source; freshness/source checks pending |
| World Knowledge | Country directory and country encyclopedia pages | Five country pages linked as published |
| India encyclopedia | Extensive chapters, annexures, GK bank, quizzes, state/UT profiles | Implemented in source; editorial verification pending |
| Pakistan encyclopedia | Country encyclopedia page | Implemented in source; editorial verification pending |
| Russia encyclopedia | Country encyclopedia page | Implemented in source; editorial verification pending |
| United States encyclopedia | Country encyclopedia page and separate 50-state atlas | Implemented in source; editorial verification pending |
| North Korea encyclopedia | Country encyclopedia page | Implemented in source; editorial verification pending |
| Country map atlas | Shared controller exists at `world-knowledge/assets/country-map-atlas.js` and is referenced correctly by all five country pages | Implemented in source; thematic-layer accuracy and live tile tests pending |
| CBSE Knowledge Hub | Class, subject and chapter selection; NCERT and curriculum catalogue links | Navigation implemented; content completeness pending |
| Quiz Arena | NCERT practice, daily challenge, bookmarks, flagged questions, mistake review, flashcards, analytics, reports and backup/restore | Extensive source implementation; end-to-end tests pending |
| Kids Education | Age bands 3–5, 6–8, 9–12; language, maths, science, world GK, stories, puzzles and worksheets | Implemented in source; progress persistence/runtime checks pending |
| Universal Dictionary | English/Hindi vocabulary, daily word, alphabetical explorer, pronunciation/audio | Implemented in source; data coverage pending |
| Universal Translator | Text and voice translation, speech output, copy/paste and phrasebook | Implemented in source; browser/API availability varies |
| Job Seekers | Government/private/fresher/remote categories and job filters | Implemented in source; feed freshness and listing verification pending |
| Accounts and profiles | Login/signup, Google sign-in, guest access, profile, photo, preferences and security controls | Implemented in source; authentication/security tests pending |
| Personal learning | Saved articles, reading history, quiz history, streaks and Daily Learning Goals | Implemented in source; cross-device persistence tests pending |
| Contributions | Article submission, HTML import, image upload and article blueprint | Implemented in source; submission workflow tests pending |
| Admin | Pending review, approve/reject, published article management, preview/edit/delete | Implemented in source; authorization/RLS tests pending |
| Knowledge Update Centre | Trusted monitoring sources and proposed content changes | Implemented in source; source freshness and review workflow pending |
| PWA/offline | Web manifest, service-worker registration, offline fallback and update notice | Shell support present; full offline library is not established |
| SEO/discovery | Sitemap, robots.txt, canonical and social metadata | Present; sitemap coverage and live indexing require separate checks |

## 2. High-priority findings

### F-01 — Some map themes are not semantically specific enough

The shared controller exists at `world-knowledge/assets/country-map-atlas.js` (approximately 9.5 KB). From each country page under `world-knowledge/<country>/`, the relative URL `../assets/country-map-atlas.js?v=3` correctly resolves to this shared asset. The initial audit checked the wrong root-level path; that was a false alarm and has been corrected.

The source defines six selectable themes: states/boundaries, roads/transport, rivers/waterways, forests/land cover, terrain and satellite imagery. However:
- The rivers theme currently overlays an Esri world reference overlay, not a dedicated hydrography/rivers layer.
- The forests theme uses the general Esri World Topographic Map as its base, not a dedicated forest/land-cover dataset.
- The states theme uses a general OpenStreetMap base plus an Esri world boundaries/place-name overlay; it does not load country-specific administrative boundary polygons.

**Impact:** The map controls and base maps are implemented, but some theme labels imply more specialized data than the configured layers actually provide.

**Required repair:** Use authoritative, properly attributed thematic datasets where available; otherwise rename the controls to accurately describe what is shown. Verify tile availability, attribution, zoom behavior and mobile touch controls on all five countries before calling the atlas complete.

### F-02 — Country directory coverage is much smaller than its stated scope

The World Knowledge page describes a 195-country directory, but the published directory currently links to five country encyclopedias: India, Pakistan, Russia, United States and North Korea.

**Required repair:** Make the distinction between the full country directory and published encyclopedias explicit. Expand country pages in a controlled sequence with verified sources and reusable templates.

### F-03 — CBSE navigation does not prove full syllabus coverage

The CBSE page contains class, subject and chapter selection and references the 2026–27 NCERT catalogue and CBSE curriculum. This audit did not verify that every class, subject, chapter and topic has complete original teaching content.

**Required repair:** Generate a syllabus coverage matrix against official CBSE/NCERT sources, then track each chapter as missing, drafted, reviewed or published.

### F-04 — Homepage payload and large country pages need performance checks

Source sizes observed:
- Homepage `index.html`: approximately 741 KB.
- Russia encyclopedia: approximately 1.38 MB.
- India encyclopedia: approximately 174 KB.
- Other inspected country pages: approximately 68–179 KB.

These are source-file sizes, not measured transfer sizes or performance scores. The Russia page is a clear candidate for code/content splitting, lazy media loading and mobile performance testing.

### F-05 — Editorial validation is warning-only

The current article validation script checks generated article pages for broad thresholds (word count, inline images, section count and references), but emits warnings rather than failing the build. Its checks are heuristic and do not establish factual accuracy, citation quality or image licensing.

**Required repair:** Keep editorial warnings, but add a separate strict technical validation stage for malformed output, missing local assets, duplicate IDs, broken internal links and missing required metadata. Human editorial review must remain separate.

### F-06 — Deployment recovery workflow contains legacy recovery logic

The Pages workflow currently uses Node 22 and the latest inspected run passed. It also contains an old hard-coded artifact recovery step and NASA-specific recovery patch before a separate last-successful-artifact fallback.

**Risk:** This increases workflow complexity and can make failure recovery depend on an old artifact that may no longer be available.

**Required repair:** After preserving a known-good deployment path, simplify recovery to one explicit last-successful artifact fallback and document the expected behavior. Do not change the deployment workflow until the replacement is tested.

### F-07 — Runtime and external-service behavior is not established by source inspection

Features relying on Supabase, job feeds, translation providers, browser speech APIs, external news and third-party map/media services require real browser tests. A successful static deployment alone does not prove these integrations are healthy.

**Required repair:** Run authenticated and guest test cases, mobile browser checks, network-failure tests and data freshness checks without exposing secrets or private user data.

## 3. Sitemap and deployment observations

- The checked `sitemap.xml` contains 44 URL entries.
- It includes the homepage, World Knowledge, the five country encyclopedia pages, the USA state atlas, Kids, Quiz Arena, Translator, Trending Headlines, policy pages and generated article URLs.
- The latest inspected commit was `e83979cfd1a4f86a48e630cae823382503c677d5`.
- Its associated Pages workflow run was `50345902698`; build and deploy jobs both reported success.
- The live website could not be independently fetched by the web inspection service during this audit. Therefore, this report does not claim that every public URL was live-tested.

## 4. Recommended repair sequence

### P0 — Reliability and safety
1. Verify and correct the thematic map layers (F-01).
2. Run a local-asset and internal-link checker across all published pages.
3. Test Supabase authentication, authorization and contribution moderation.
4. Confirm the production deployment and recovery behavior.

### P1 — Complete existing promises
1. Build a country coverage tracker and expand the five-country directory.
2. Build a CBSE/NCERT class-subject-chapter-topic coverage matrix.
3. Verify daily news/facts sources and job listing freshness.
4. Test translation, dictionary and voice features across supported browsers.
5. Confirm saved articles, reading history and learning goals persist as intended.

### P2 — Quality and performance
1. Measure mobile Core Web Vitals and page transfer sizes.
2. Split oversized pages and defer non-critical scripts.
3. Add strict automated technical checks to the build.
4. Review article references, image licensing, update dates and editorial quality.
5. Test PWA install, update and offline behavior on Android and desktop.

### P3 — New differentiating features
Only after the existing platform is stable:
1. Knowledge Connections / visual knowledge graph.
2. Universal Timeline.
3. Digital Knowledge Museum and Archives.
4. Virtual Science Laboratory and 3D Learning Studio.
5. Gyani AI grounded in published GyanBhoomi content with citations.
6. GyanBhoomi Academy and adaptive learning paths.

## 5. Acceptance criteria for calling the audit complete

- Every navigation destination resolves to the intended page.
- Every local script, stylesheet, image, font and media asset returns successfully.
- No broken internal links or duplicate page IDs remain in published HTML.
- Country map controls initialize and each advertised map layer renders on mobile and desktop.
- CBSE syllabus coverage is traceable to official curriculum/catalogue sources.
- Guest, registered-user and admin permissions are tested separately.
- Contribution approval and published-article editing are verified end to end.
- Quiz results, bookmarks, learning goals and history survive refresh/sign-in as designed.
- PWA installation, updates and offline fallback are tested on supported browsers.
- The production build and deployment succeed without relying on an obsolete hard-coded artifact.

## 6. Audit limitations

This is a repository/source audit plus a review of the latest available deployment run. It is not a complete browser QA pass. No claim is made that every feature, API, database policy, external feed, map layer, translated string or live URL has been tested interactively. Items marked pending require runtime verification before being called complete.
