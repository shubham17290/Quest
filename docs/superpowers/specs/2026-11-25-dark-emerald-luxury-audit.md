# Phase 0 — Audit Report: Dark Emerald Luxury Transformation

**Date:** 2026-11-25
**Frontend:** `frontend/quest-app` (Vue 3.5, Vuetify 3.7, Vue Router 4, Vuex 4, Vue CLI 5 / webpack)
**Method:** read-only source audit (3 parallel agents + direct reads), plus locally executed build and lint. Existing untracked repo audits (`FRONTEND_AUDIT_REPORT.md`, `FRONTEND_ISSUES.md`, `FRONTEND_IMPLEMENTATION_ROADMAP.md`) were consulted and not modified.

---

## 1. Baseline verification (actually run today)

| Check | Command | Result |
|---|---|---|
| Build | `npm run build` | **PASS** (~89 s). 2 warnings: asset/entrypoint size (MDI fonts ~1.8 MB, vendor CSS 639 KiB, vendor JS 553 KiB, app entry 1.38 MiB). `caniuse-lite` 25 months old. Output `dist/` (gitignored). |
| Lint (whole app, includes generated `dist/`) | `npm run lint -- --no-fix` | **FAIL — pre-existing/environmental**: 337 errors in generated `dist/*.js` only. Not application source. |
| Lint (source only) | `npx vue-cli-service lint src --no-fix` | **PASS** — "No lint errors found!". |
| Tests | none | No `test` script in the frontend package; no test framework, no `*.test.*` / `*.spec.*` files outside `node_modules`. Root `npm test` starts the dev server. |
| Node / npm | v24.11.0 / 11.6.1 | — |

No application source files were changed during Phase 0. Pre-existing working-tree changes (`backend/package-lock.json`, `backend/src/server.js`, `frontend/quest-app/package-lock.json`, untracked audit docs, `frontend/pid.txt`) were left untouched.

---

## 2. Active entry points and routes

13 routes in `src/router/index.js`, all **eagerly imported** (no code splitting): `/`, `/home` (auth), `/register`, `/login`, `/profile` (auth), `/landing`, `/forgot-password`, `/materials` (auth), `/quizzes` (auth), `/progress` (auth), `/goals` (auth), `/planner` (auth), `/resources` (public), plus catch-all `NotFound`. Guard at 60–67 checks `store.getters.isAuthenticated`. `App.vue` hides navbar/footer on landing routes via meta.

Auth/profile pages (`UserLogin`, `UserRegister`, `ForgotPassword`, `UserProfile`) and `LandingPage` all live in `src/components/`, not `src/views/`.

---

## 3. Size and duplication

| File | Lines | Issue |
|---|---:|---|
| `src/views/HomePage.vue` | **2,175** | 15 features inline, ~1,020 lines scoped CSS, zero child components. |
| `src/components/LandingPage.vue` | **1,656** | 8 sections inline, ~887 lines scoped CSS, 13 gradients, 51 distinct hex values. |
| `src/components/UserProfile.vue` | 731 | Page-level component in `components/`; 8 raw axios calls. |
| 4 other views | 496–701 each | Large but single-purpose. |
| `src/views/DashboardPage.vue` | 20 | **Unrouted, unreferenced stub** composing `UserProfile`, `StudyGroup`, `MusicRecommendation`, `ChatAI`. |

**Canonical home:** `HomePage.vue` (routed, full feature set, correct backend contract). `DashboardPage.vue` contains no unique logic; its children are divergent or broken (`MusicRecommendation.vue` uses `?mood=` but backend expects `searchTerm`; `StudyGroup.vue` calls nonexistent `GET /groups` and has a recursive `createGroup`; `SearchProfiles.vue` is never mounted). Retire the stub and keep the canonical child logic inside the refactored feature modules.

---

## 4. Style and theme conflicts

- `src/App.vue` global `<style>`: Poppins import, `!important` font enforcement, `#f8fafc` background, Vuetify overrides with `!important`.
- `src/assets/styles.css`: separate global body/button/modal CSS with `#007bff` buttons and `#f9f9f9` background — conflicts with App.vue; `.modal-*` classes appear unused.
- `src/plugins/vuetify.js`: `primary: #1976D2` (blue) — must become emerald.
- `LandingPage.vue`: file-local `--landing-*` tokens (3 unused) plus 13 gradients and 51 unique hex values; fonts Manrope + Sora with `!important`.
- Raw brand colors repeated broadly: `#6366f1` ×18, `#667eea` ×12, `#764ba2` ×8, plus violet gradients (`#f093fb→#f5576c`, `#43e97b→#38f9d7`, etc.) in HomePage, UserProfile, Footer, page headers.
- Inline `style=` attributes: 17 in HomePage, 16 in Navbar, 7 in Landing (stagger delays — legitimate), 5 in Login.
- Four competing font stacks: Poppins (App/index/webfontloader), Manrope+Sora (Landing), system defaults elsewhere.

---

## 5. UX / accessibility baseline (representative, not exhaustive)

- Six quick-access cards in `HomePage.vue:13,25,37,49,61,73` are clickable `<div>`s — no keyboard focus, no link semantics.
- Calendar day cells (`StudyPlannerPage.vue:31–40`) and topic chips (`ResourcesPage.vue:125–135`) are also clickable divs.
- Navbar brand is click-only text; hover-only Tools menu; mobile drawer uses Vuetify 2 props (`overlay`, `v-list-item-icon`) in a Vuetify 3 app; Register link stays visible after login; profile validation hits the network every **5 seconds** (`NavbarComponent.vue:369–381`).
- Inputs across HomePage, auth screens and tools are placeholder-only with no programmatic labels; icon-only buttons lack `aria-label`; dialogs lack `aria-labelledby` and focus management; no `aria-live` on snackbars/chat/timer/results.
- `UserProfile.vue:601` removes focus outline with no replacement; several white-on-light and white-on-bright-green combinations fail contrast.
- Loading flags exist but are not rendered in `StudyPlannerPage.vue` and `ProgressTrackerPage.vue`; `QuizPage.vue` hides attempt-save failures; `ResourcesPage.vue` has no empty state; `ProgressTrackerPage.vue` generates random colors per render.
- No `<main>` landmark or skip link; `QuizPage.vue` has two `<h1>`s; `DashboardPage.vue` starts at `<h2>`.

---

## 6. Data layer and correctness hazards

- `src/api.js` central axios instance with Bearer interceptor and 401 redirect. Components in six views **still manually pass** `Authorization` headers, overriding the interceptor; HomePage, UserProfile, Navbar and ForgotPassword bypass `api.js` entirely with hardcoded Vercel host, duplicating `src/config.js` values.
- 401 clears localStorage but **not Vuex token**, so `isAuthenticated` stays true until reload.
- HomePage uses undeclared `city` and `noteContent` state; `beforeRouteEnter` calls `next()` twice; clock/Pomodoro/tracking intervals leak on unmount.
- Calculator uses `Function(...)` on user input; AI markdown renders via unsanitized `v-html` — security hazards to address while extracting those features.
- Prior audit flags the unauthenticated password-reset flow (`ForgotPassword.vue`) as a **critical backend blocker**. This redesign preserves existing auth behavior per spec and reports the risk; it does not attempt a backend fix.

---

## 7. Decisions informed by the audit

1. Keep `/home` → `HomePage.vue` as the canonical authenticated workspace; delete the unreferenced `DashboardPage.vue` after confirming no imports (already confirmed), preserving any genuinely reusable child logic in `src/features/`.
2. Establish `src/styles/tokens.css` + Vuetify theme from the spec's exact token values before any visual work; delete `src/assets/styles.css` only after changing every importer (grep shows it is not imported by any component today — verify again before removal).
3. Refactor by feature directories, moving each HomePage tool with its state, API call and styles; keep endpoint strings and payload shapes byte-for-byte identical.
4. Use Vuetify components for shared primitives; add only the small shared wrappers that remove real duplication (`AppCard`, `AppEmptyState`, `AppLoadingSkeleton`, `AppSectionHeader`, `AppStatCard`).
5. Verification gate per task: `npx vue-cli-service lint src --no-fix` and `npm run build`; static grep gates for hardcoded brand colors and raw axios hosts; browser checks for route rendering and breakpoints where a browser is available.

---

## 8. Pre-existing risks explicitly out of scope

Backend-owned: unauthenticated password reset, missing `GET /groups`, Spotify/Weather/Gemini credential behavior. No backend file, API contract, database schema, or production data will be changed. No mock data will be introduced; fake landing statistics already present in marketing copy are preserved verbatim as existing content, not presented as live dashboard data.
