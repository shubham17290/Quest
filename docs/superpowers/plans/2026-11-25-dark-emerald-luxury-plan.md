# Dark Emerald Luxury Frontend Transformation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform every active `frontend/quest-app` route into one cohesive Dark Emerald Luxury product with a single token system, modular feature components, accessible navigation and verified production build — without changing backend contracts or user workflows.

**Architecture:** Establish `src/styles/tokens.css` and a matching Vuetify theme first, then separate page-level views from reusable components, split the two monoliths (`HomePage.vue`, `LandingPage.vue`) into feature modules that keep their exact API calls and state machines, then apply the visual identity feature-by-feature and finish with an accessibility/responsive/verification pass. Every task keeps the app buildable and lint-clean.

**Tech Stack:** Vue 3.5, Vuetify 3.7, Vue Router 4, Vuex 4, Vue CLI 5, Axios, `marked`, MDI icons, Node built-in `node:test` (no new UI framework, no new runtime dependency).

**Spec:** `docs/superpowers/specs/2026-11-25-dark-emerald-luxury-design.md`
**Audit:** `docs/superpowers/specs/2026-11-25-dark-emerald-luxury-audit.md`

---

## Global Constraints

- Tokens are exactly the values in spec §3; `src/styles/tokens.css` is the single source of truth. No duplicate hardcoded brand colors in Vue components.
- Brand is emerald/mint on deep black/forest green. Purple, indigo, default Vuetify blue, bright-green section backgrounds, excessive gradients/glassmorphism/animation are forbidden in active UI.
- Typography: Inter with system fallbacks; hero 56px desktop, page 32px, section 22px, card 16px, body 14–16px, labels 12–13px; responsive scaling.
- Target WCAG 2.2 AA where applicable. Keyboard operation and visible focus for every interactive element. Respect `prefers-reduced-motion`.
- Breakpoints: 320–599, 600–959, 960–1439, 1440+ px. No horizontal overflow or clipped headings.
- Continue using Vue 3 and Vuetify 3. No new UI framework, no unnecessary dependencies.
- Preserve all routes, imports, API endpoint strings, payload shapes, JWT handling, localStorage keys (`token`, `studyTimeData`, `studyBookmarks`), and external Spotify/Weather/Gemini integrations. No mock data, no invented dashboard statistics, no fake success messages.
- No backend, database, schema, or API-contract changes. Existing untracked files and unrelated modified files in the working tree are never staged or overwritten.
- Verification commands (run from `frontend/quest-app`): `npx vue-cli-service lint src --no-fix`, `npm run build`, `npm run test:unit`. Note: plain `npm run lint` also lints generated `dist/` and has 337 pre-existing errors there — always scope lint to `src`.

## Review Focus

These five failure modes are the most likely to break the product despite green checks; each is pinned to a task's verification step.

1. **A route keeps old blue/violet styling** because a moved component, a Vuetify teleported overlay, or a scoped `!important` still carries its own palette — Task 10/11/12 each end with a static color grep plus a browser screenshot of the affected route.
2. **A route or auth guard breaks during the file moves** — Task 3 verifies all 13 paths and the `requiresAuth` redirect after restructuring, not just that the build passes.
3. **A feature extraction silently changes an API call or payload** (notably music `searchTerm`, AI chat `sessionId: "1"`, profile `PUT` bodies) — Task 6 pins endpoint strings with a static gate and an interaction smoke test; Task 12 does the same for the six view pages.
4. **Invented demo data appears in the workspace** where real data is absent — Task 11 verification asserts no new hardcoded stat literals in `src/views/HomePage.vue` and checks the empty states on real-data cards.
5. **Keyboard/reduced-motion regressions** (clickable divs, hidden focus rings, continuous decorative animation) — Task 13 verification runs a keyboard-only pass on all navigation and an emulated `prefers-reduced-motion` pass, with `agent-browser` if available.

---

### Task 1: Design tokens, typography, Vuetify theme and global CSS cleanup

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/typography.css`, `src/styles/utilities.css`, `src/styles/transitions.css`
- Modify: `src/plugins/vuetify.js`, `src/App.vue`, `src/main.js`, `src/plugins/webfontloader.js`, `public/index.html`
- Delete: `src/assets/styles.css` (grep confirms zero importers)
- Test: `tests/tokens.test.mjs`

**Interfaces:**
- Consumes: spec §3 token values verbatim, spec §4 type scale.
- Produces: CSS custom properties `--bg-primary`, `--bg-secondary`, `--bg-elevated`, `--bg-hover`, `--border-subtle`, `--border-strong`, `--brand-primary`, `--brand-hover`, `--brand-soft`, `--brand-highlight`, `--text-primary`, `--text-secondary`, `--text-muted`, `--success`, `--warning`, `--error`, `--info`, `--radius-sm|md|lg|xl|2xl`, `--space-1…8`, `--shadow-card`, `--shadow-glow`, `--transition-fast|normal`; global classes `.app-focus-ring`, `.sr-only`, `.ambient-emerald`; Vuetify light theme mapping to the same values.
- CSS import order in `main.js`: Vuetify styles → tokens → typography → utilities → transitions → MDI.

- [ ] **Step 1: Write failing token test** in `tests/tokens.test.mjs` using `node:test` + `node:assert/strict`: read `src/styles/tokens.css` and assert each of the 34 canonical declarations exists with the exact spec value; assert `src/plugins/vuetify.js` contains no `#1976D2` and `src/App.vue` contains no `#f8fafc`.
- [ ] **Step 2: Run `npm run test:unit` and confirm it fails** because `tokens.css` does not exist.
- [ ] **Step 3: Add the `test:unit` script** to `package.json` as `"node --test tests"` (no new dependency) and create the four `src/styles/*.css` files with the exact spec tokens, Inter font stack, type scale, focus-ring/sr-only utilities and reduced-motion media query.
- [ ] **Step 4: Wire the theme** — rewrite `src/plugins/vuetify.js` so `light.colors` uses the token hex values (primary `#36B37E`, background `#080B09`, surface `#101813`, error `#E47777`, etc.), keep `icons.defaultSet: "mdi"`, and add component defaults for `VBtn` roundedness/text-transform and `VCard` radius. Replace Poppins with Inter in `main.js`, `webfontloader.js`, `App.vue` and `public/index.html`; remove the global `!important` font rules and the conflicting `.v-card`/`.v-btn` overrides by expressing them via tokens and Vuetify defaults.
- [ ] **Step 5: Delete `src/assets/styles.css`** after re-running `grep -r "styles.css" src` and confirming no importer.
- [ ] **Step 6: Verify** — `npm run test:unit` PASS, `npx vue-cli-service lint src --no-fix` PASS, `npm run build` PASS with no new errors; browser-check `/` and `/login` still render with readable text.
- [ ] **Step 7: Commit** only `package.json`, `tests/tokens.test.mjs`, `src/styles/*`, `src/plugins/vuetify.js`, `src/App.vue`, `src/main.js`, `src/plugins/webfontloader.js`, `public/index.html`, and the deletion of `src/assets/styles.css`.

---

### Task 2: Shared primitives and safe utility functions

**Files:**
- Create: `src/components/common/AppButton.vue`, `AppCard.vue`, `AppInput.vue`, `AppDialog.vue`, `AppEmptyState.vue`, `AppLoadingSkeleton.vue`, `AppSectionHeader.vue`, `AppStatCard.vue`; `src/utils/calculator.js`, `src/utils/storage.js`; `tests/calculator.test.mjs`, `tests/storage.test.mjs`

**Interfaces:**
- Consumes: tokens and `.app-focus-ring` from Task 1.
- Produces: `AppButton` props `variant: 'primary'|'secondary'|'ghost'|'danger'`, `loading`, `disabled`, `block`, `size`, emits `click`; `AppCard` props `title?`, `subtitle?`, `padded=true`, `variant: 'surface'|'elevated'|'soft'`, slots `default|header-actions|footer`; `AppInput` props `modelValue`, `label`, `type`, `errorMessages`, `hint`, `required`, `prependIcon`, `appendIcon`, emits `update:modelValue`, always renders a real `<label>`; `AppDialog` props `modelValue`, `title`, `width`, `persistent`, slots `default|actions`, sets `aria-labelledby` and restores focus on close; `AppEmptyState` props `icon?`, `title`, `description`, `actionLabel?`, slot `action`, emits `action`, renders `role="status"`; `AppLoadingSkeleton` props `lines`, `height`, `variant`; `AppSectionHeader` props `eyebrow?`, `title`, `subtitle?`, slot `actions`; `AppStatCard` props `label`, `value`, `icon?`, `tone?`, `loading`, `trend?`.
- Produces: `evaluateExpression(input: string): { ok: boolean, value?: number, error?: string }` in `src/utils/calculator.js` — shunting-yard parser supporting `+ - * / ^ % √` and decimals, no `Function`/`eval`. `readJson(storage, key, fallback)`, `writeJson(storage, key, value)`, `removeKey(storage, key)` in `src/utils/storage.js`, storage injected for testability.

- [ ] **Step 1: Write failing tests** — `tests/calculator.test.mjs` asserts `evaluateExpression("2+3*4") === {ok:true,value:14}`, `"√9"` → 3, `"10/0"` → `{ok:false,error:...}`, and that input `"alert(1)"` is rejected; `tests/storage.test.mjs` asserts `readJson` returns the fallback for malformed JSON and that `writeJson`/`removeKey` round-trip with a stub storage object.
- [ ] **Step 2: Run `npm run test:unit`, confirm both suites fail** with missing modules.
- [ ] **Step 3: Implement the two pure utilities**; run `npm run test:unit` and confirm PASS.
- [ ] **Step 4: Implement the eight shared components** using Vuetify primitives, token classes only, visible focus, semantic labels and no hardcoded brand hex.
- [ ] **Step 5: Verify** — unit tests PASS, `npx vue-cli-service lint src --no-fix` PASS, `npm run build` PASS.
- [ ] **Step 6: Commit** only the listed new files.

---

### Task 3: Page/view boundaries and lazy routes

**Files:**
- Create: `src/views/LoginPage.vue`, `RegisterPage.vue`, `ForgotPasswordPage.vue`, `ProfilePage.vue` (moved, unchanged logic)
- Modify: `src/views/LandingPage.vue` (moved from `src/components/`), `src/router/index.js`, `src/App.vue`
- Delete: old copies in `src/components/` (LandingPage, UserLogin, UserRegister, ForgotPassword, UserProfile)

**Interfaces:**
- Consumes: shared primitives from Task 2 (not yet used here).
- Produces: identical route paths `/`, `/landing`, `/login`, `/register`, `/forgot-password`, `/profile` with identical meta flags; router uses `() => import("@/views/…")` for every route; `App.vue` imports only `NavbarComponent.vue` and `FooterComponent.vue` from `components/`.

- [ ] **Step 1: Move the five page components** with `git mv` into `src/views/` under the names above; update every import in `src/router/index.js` and anywhere else, keeping template/script logic byte-for-byte identical.
- [ ] **Step 2: Convert router imports to dynamic `import()`** while preserving the exact route table, `meta` flags and `beforeEach` guard from `src/router/index.js:17–67`.
- [ ] **Step 3: Verify** — `npm run build` PASS; browser smoke on `/`, `/login`, `/register`, `/forgot-password`, `/profile`, `/home` (redirect to `/login` when unauthenticated), `/materials`, `/quizzes`, `/progress`, `/goals`, `/planner`, `/resources`, `/does-not-exist`; confirm no import errors in console.
- [ ] **Step 4: Commit** the moves, router and `App.vue` changes.

---

### Task 4: Home shell, greeting, quick access and navigation

**Files:**
- Create: `src/features/home/HomeHero.vue`, `src/features/home/QuickAccessGrid.vue`, `src/features/home/homeLinks.js`, `src/features/shared/homeShell.css`
- Modify: `src/views/HomePage.vue`

**Interfaces:**
- Consumes: `AppCard`/`AppButton` from Task 2, tokens from Task 1.
- Produces: `QUICK_ACCESS_LINKS: Array<{label: string, description: string, icon: string, to: string, tone: string}>` with the six existing destinations `/materials`, `/quizzes`, `/progress`, `/goals`, `/planner`, `/resources`; `HomeHero` props `username: string`, `dateTime: string`; `QuickAccessGrid` renders `<router-link>` elements with keyboard focus and no props; `homeShell.css` defines `.tool-card`, `.section-header`, `.action-button`, `.quick-access-grid` once.

- [ ] **Step 1: Extract** template `HomePage.vue:2–88` (hero, date/time, six cards), `updateDateTime` (592–629), `navigateTo` (1085–1087) and their styles into the new files. Replace all six clickable `<div @click>` with `<router-link>`; keep the exact route strings and icon names.
- [ ] **Step 2: Make `HomePage.vue` an orchestrator** that renders `HomeHero`, `QuickAccessGrid` and a `<main>` landmark; keep the other tools still inline until Tasks 5–7.
- [ ] **Step 3: Verify** — `npx vue-cli-service lint src --no-fix` PASS, `npm run build` PASS, browser check that all six cards navigate to the same routes and are reachable with Tab + Enter.
- [ ] **Step 4: Commit** only these files.

---

### Task 5: Focus tools — Pomodoro, To-Do, Flashcards, Calculator

**Files:**
- Create: `src/features/pomodoro/PomodoroTimer.vue`, `src/features/todo/TodoList.vue`, `src/features/flashcards/FlashcardDeck.vue`, `src/features/calculator/StudyCalculator.vue`
- Modify: `src/views/HomePage.vue`
- Test: `tests/calculator.test.mjs` (already passing from Task 2)

**Interfaces:**
- Consumes: `evaluateExpression` from `src/utils/calculator.js`, `AppCard`/`AppButton` from Task 2.
- Produces: four self-contained components owning exactly the state/methods named in the audit §2 (`timeLeft`, `isTimerRunning`, `tasks`, `flashcards`, `calcDisplay`, etc.); `PomodoroTimer` emits no events and owns its `interval` with `onBeforeUnmount` cleanup; `StudyCalculator` calls `evaluateExpression` instead of `Function(...)` and keeps `aria-label`s for every operator.

- [ ] **Step 1: Extract** `HomePage.vue:138–265` and script 523–536, 559–563, 726–789, 1045–1084 plus their scoped styles into the four components; preserve timer math, task/flashcard array shapes and button layout.
- [ ] **Step 2: Replace `calculateResult`** with `evaluateExpression`; keep the on-screen display semantics (`0` initial, error text on invalid input).
- [ ] **Step 3: Verify** — `npm run test:unit` PASS, lint PASS, build PASS; browser smoke: timer start/pause/reset, add/remove task, add/flip flashcard, `2+3*4=14`, `√9=3`, no `Function` in `src` (static grep gate).
- [ ] **Step 4: Commit** only these files.

---

### Task 6: Integration tools — Music, Weather, AI chat, Notes, Bookmarks

**Files:**
- Create: `src/features/music/MusicRecommendationsPanel.vue`, `src/features/weather/WeatherWidget.vue`, `src/features/chat/AIChatPanel.vue`, `src/features/notes/QuickNotes.vue`, `src/features/bookmarks/StudyBookmarks.vue`
- Modify: `src/views/HomePage.vue`

**Interfaces:**
- Consumes: central `api` from `src/api.js`, `readJson`/`writeJson` from Task 2, `AppCard`/`AppButton`/`AppInput`, `marked`.
- Produces: five components owning the state/methods in audit §2.1–2.4; endpoint strings preserved verbatim: `` api.get(`/music?searchTerm=${mood}`) `` with Bearer header, `` axios.get(`https://quest-backend-api.vercel.app/api/cities?query=${city}`) ``, `` …/weather?city=${city} ``, `` api.post("/ai-chat", {sessionId: "1", message}) `` with Bearer, profile GET at `…/api/profile`. Sanitize `marked()` output before `v-html`. Declare `city` and `noteContent` in component state.

- [ ] **Step 1: Extract** `HomePage.vue:91–136, 315–394, 456–494` with script 520–522, 521/542/554, 538–540/544, 543, 551–553 and methods 630–651, 652–682, 683–725, 790–863, 864–872, 1125–1149 into the five components; keep loading flags and error handling semantics.
- [ ] **Step 2: Centralize API calls** — replace the raw `axios` calls with the shared `api` instance where the path is relative to its `baseURL`, keeping the same final URL, token source and payload; do not change backend query names or response field usage (`name`, `artist`, `image_url`, `spotify_url`).
- [ ] **Step 3: Sanitize AI markdown** before `v-html` using a small local escape/allowlist helper in `src/features/chat/` (no new dependency).
- [ ] **Step 4: Verify** — lint PASS, build PASS; static gate that `searchTerm`, `sessionId: "1"`, `studyTimeData` and `studyBookmarks` are unchanged; browser smoke: music search, city suggestions → weather, AI reply, note save/delete, bookmark add/delete with reload persistence.
- [ ] **Step 5: Commit** only these files.

---

### Task 7: Motivation, tips, time tracking and lifecycle cleanup

**Files:**
- Create: `src/features/tips/StudyTipGenerator.vue`, `src/features/motivation/MotivationalQuotes.vue`, `src/features/time/StudyTimeTracker.vue`, `src/features/shared/useInterval.js`, `src/features/shared/useAuthToken.js`
- Modify: `src/views/HomePage.vue`

**Interfaces:**
- Consumes: `readJson`/`writeJson` from Task 2, token from Vuex with localStorage fallback.
- Produces: `useInterval(fn, ms)` returning `{start, stop}` and clearing on `onBeforeUnmount`; `useAuthToken()` returning `{token, clearToken}` with `clearToken` committing `CLEAR_SESSION`; three components owning the string arrays from `generateStudyTip` (952–1044) and `getMotivation` (873–951) verbatim and the `studyTimeData` persistence (1088–1124).

- [ ] **Step 1: Extract** `HomePage.vue:267–279, 396–454` and their scripts/styles into the three components; keep all tip/quote strings unchanged.
- [ ] **Step 2: Fix lifecycle defects** — remove the duplicate auth alert/redirect in `created()` (572–575), remove the double `next()` in `beforeRouteEnter` (577–587), and route every interval (clock, Pomodoro, tracker) through `useInterval` so all are cleared on unmount.
- [ ] **Step 3: Verify** — lint PASS, build PASS; browser smoke: tip/quote refresh, start/stop tracking, daily total correct after reload, no interval work after navigating away (console check).
- [ ] **Step 4: Commit** only these files.

---

### Task 8: Landing page structural split

**Files:**
- Create: `src/features/landing/components/HeroSection.vue`, `PlatformStatsSection.vue`, `PillarsSection.vue`, `WorkflowSection.vue`, `ImpactSection.vue`, `GovernanceSection.vue`, `CtaSection.vue`, `LandingFooterSection.vue`, `BrandMark.vue`; `src/features/landing/composables/useLandingNavigation.js`, `useScrollReveal.js`, `useCountUp.js`, `useTypingEffect.js`; `src/features/landing/data/landingContent.js`; `src/features/landing/styles/landingAnimations.css`
- Modify: `src/views/LandingPage.vue`

**Interfaces:**
- Consumes: tokens from Task 1 (no visual change yet).
- Produces: `landingContent.js` exporting `heroStats`, `platformStats`, `featurePillars`, `workflowSteps`, `impactStats`, `detailHighlights`, `governanceItems`, `typedAudiencePhrases`; composables keep the exact attribute contract `data-animate`, `.count-up`, `data-counter-id`, `--reveal-delay`; all navigation goes through `useLandingNavigation()`.

- [ ] **Step 1: Split** the eight sections and their scoped styles into the section components; move the data arrays (audit §1.2) into `landingContent.js` verbatim, including marketing copy, counters and decimals.
- [ ] **Step 2: Extract** the two `IntersectionObserver`s, `animateCounter`, `formatCounter`, the typing loop and navigation into composables; keep `prefers-reduced-motion` handling in both JS and CSS; keep `data-animate`/counter attributes identical so the root query still finds every node.
- [ ] **Step 3: Verify** — lint PASS, build PASS; browser smoke: all eight sections visible, counters animate once, typing loop respects reduced motion, every footer/hero/CTA link still reaches the same route.
- [ ] **Step 4: Commit** only these files.

---

### Task 9: Retire the unrouted parallel dashboard

**Files:**
- Delete: `src/views/DashboardPage.vue`, `src/components/MusicRecommendation.vue`, `src/components/ChatAI.vue`, `src/components/StudyGroup.vue`, `src/components/SearchProfiles.vue`

**Interfaces:**
- Consumes: canonical music/chat/profile implementations from Tasks 4–7 and the routed `/profile` page.
- Produces: no second home implementation; no component calling the nonexistent `GET /groups` or the divergent `?mood=` music contract.

- [ ] **Step 1: Re-verify** with grep that none of the five files is imported by any routed file; confirm their logic is represented by the canonical feature components (music `searchTerm`, chat session `"1"`, profile `/profile`).
- [ ] **Step 2: Delete** the five files with `git rm`.
- [ ] **Step 3: Verify** — lint PASS, build PASS, route smoke unchanged, no console 404 for `/groups` from any active route.
- [ ] **Step 4: Commit** the deletions with a message recording that no active route was affected.

---

### Task 10: Visual redesign — landing and authentication

**Files:**
- Modify: `src/views/LandingPage.vue`, all `src/features/landing/**` files, `src/views/LoginPage.vue`, `RegisterPage.vue`, `ForgotPasswordPage.vue`

**Interfaces:**
- Consumes: tokens, typography, shared primitives, landing composables.
- Produces: dark atmospheric landing with selective emerald radial lighting, restrained section rhythm and emerald CTAs; dark auth screens with visible labels, emerald focus, validation messages, password visibility and loading/submission states. Auth endpoints, payloads, redirects and existing validation rules unchanged; `ForgotPassword` gains loading/disabled states only.

- [ ] **Step 1: Replace** landing's 13 gradients, 51 hardcoded hex values, Manrope/Sora imports and `!important` font rules with token classes; keep all copy and counter values verbatim.
- [ ] **Step 2: Restyle** the three auth pages using `AppCard`/`AppInput`/`AppButton`; add visible field labels and loading state to ForgotPassword without changing its verify/reset payloads.
- [ ] **Step 3: Verify** — lint PASS, build PASS; browser screenshots of `/`, `/login`, `/register`, `/forgot-password` at 375px and 1440px; static grep gate shows no `#667eea`, `#764ba2`, `#6366f1`, `#3949ab`, `Manrope`, `Sora` or `Poppins` in these files.
- [ ] **Step 4: Commit** only these files.

---

### Task 11: Visual redesign — workspace home and extracted tools

**Files:**
- Modify: `src/views/HomePage.vue` and every `src/features/{home,pomodoro,todo,flashcards,calculator,music,weather,chat,notes,bookmarks,tips,motivation,time,shared}/**` file

**Interfaces:**
- Consumes: tokens, shared primitives, extracted feature components.
- Produces: one emerald workspace with consistent cards, visible focus, empty/loading/error states, and no invented statistics. Loading skeleton used for music/weather/AI; `AppEmptyState` for empty notes/bookmarks/tasks/flashcards.

- [ ] **Step 1: Convert** all feature styles to token variables; remove violet gradients, white-on-bright-green buttons and duplicated CSS blocks; apply `.app-focus-ring` to all interactive elements.
- [ ] **Step 2: Add** `AppEmptyState`/`AppLoadingSkeleton` where lists or async results are empty/loading; add `role="status"`/`aria-live` to loading, chat and timer regions; add `aria-label` to icon-only buttons and convert any remaining clickable divs to buttons/links.
- [ ] **Step 3: Verify** — lint PASS, build PASS; static gate that `src/views/HomePage.vue` contains no new hardcoded stat literals and that no active file contains `#667eea|#764ba2|#6366f1`; browser smoke of all 15 tools at 375px and 1440px.
- [ ] **Step 4: Commit** only these files.

---

### Task 12: Visual redesign — tool pages and profile

**Files:**
- Modify: `src/views/StudyMaterialsPage.vue`, `StudyPlannerPage.vue`, `GoalsPage.vue`, `ProgressTrackerPage.vue`, `QuizPage.vue`, `ResourcesPage.vue`, `ProfilePage.vue`

**Interfaces:**
- Consumes: tokens, shared primitives.
- Produces: emerald identity on all six tool pages and profile; loading states rendered in planner and progress; empty state for filtered resources; failure feedback for quiz attempt saves; stable subject colors in progress; dialogs labelled and focus-managed.

- [ ] **Step 1: Apply tokens** to each page's header/cards/forms/dialogs/snackbar; remove per-page gradients and hardcoded neutral palette; keep every endpoint string and payload unchanged.
- [ ] **Step 2: Fix the identified state gaps** — render the existing `loading` flag in planner/progress, add a resources no-results state, surface quiz attempt errors, replace `getRandomColor()` with a deterministic token-based palette, and add `aria-label` to icon-only controls.
- [ ] **Step 3: Verify** — lint PASS, build PASS; static gate that all endpoint strings from audit §1 of `FRONTEND` tool pages are unchanged; browser smoke: create/edit/delete flows for materials, events, goals, quizzes and profile at 375px and 1440px.
- [ ] **Step 4: Commit** only these files.

---

### Task 13: Navigation, accessibility and responsive pass

**Files:**
- Modify: `src/components/NavbarComponent.vue`, `src/components/FooterComponent.vue`, `src/App.vue`, `src/styles/utilities.css`, `src/styles/transitions.css`, and any feature/view file flagged by the passes

**Interfaces:**
- Consumes: all pages from Tasks 10–12.
- Produces: semantic nav with `aria-current`, labelled menu/drawer toggles, keyboard-operable Tools menu, auth-consistent links, `rel="noopener noreferrer"` on external links, skip link and `<main>` landmark, visible focus rings, reduced-motion behavior, responsive grid rules for all four breakpoints.

- [ ] **Step 1: Fix navigation** — replace Vuetify 2 props/classes (`overlay`, `v-list-item-icon`, `v-list-item-content`, `indigo darken-3`) with Vuetify 3 equivalents; make the brand a `<router-link>`; add `aria-haspopup`/`aria-expanded` to the Tools menu and click/focus opening alongside hover; hide Register when authenticated; keep the existing profile check interval and logout behavior.
- [ ] **Step 2: Add** skip link + `<main id="main-content">` in `App.vue`, `aria-label`s on all icon-only buttons, form label associations, `aria-live` on snackbars/status regions, `role="img"`/`aria-hidden` on charts and decorative icons, and focus states in `utilities.css`.
- [ ] **Step 3: Add** responsive grid rules for 320–599, 600–959, 960–1439 and 1440+; verify no horizontal overflow at 320px on every route.
- [ ] **Step 4: Verify** — lint PASS, build PASS; keyboard-only pass through desktop nav, mobile drawer, dialogs and all tool forms; `prefers-reduced-motion` emulation shows no continuous animation; browser screenshots at 320, 768, 1280 and 1600px for `/`, `/home`, `/materials`, `/profile`.
- [ ] **Step 5: Commit** only the files changed by this task.

---

### Task 14: Phase 5 verification and final report

**Files:**
- Create: `docs/superpowers/reports/2026-11-25-dark-emerald-luxury-final-report.md`
- Modify: none (fixes are committed back into their owning task files)

**Interfaces:**
- Consumes: all previous tasks.
- Produces: an honest final report distinguishing completed from pending work.

- [ ] **Step 1: Run the full gate** — `npm run test:unit`, `npx vue-cli-service lint src --no-fix`, `npm run build`; record exact outputs. Re-run `npm run lint` and document its pre-existing `dist/` failures as environmental, not a regression.
- [ ] **Step 2: Static gates** — grep for legacy hex colors (`667eea|764ba2|6366f1|3949ab|1976d2|6a6a6a|e74c3c`), Poppins/Manrope/Sora, raw hardcoded backend host outside `src/api.js`/`src/config.js`, `Function(`, unsanitized `v-html`, and clickable `<div @click>` in `src/`.
- [ ] **Step 3: Route and interaction smoke** — visit all 13 routes at 375px and 1440px; verify auth redirect, logout, CRUD dialogs, music/weather/AI, notes/bookmarks persistence, and no console errors.
- [ ] **Step 4: Write the final report** with sections: summary, files created/modified/removed and why, tokens, components refactored, pages redesigned, UX/a11y/responsive improvements, build/test results, and remaining issues (including the pre-existing backend-owned password-reset risk).
- [ ] **Step 5: Commit** the report only after all verification output is recorded.

---

## Self-review checklist (completed before handoff)

- [x] Every spec section §1–§18 maps to at least one task above.
- [x] No task step bundles two independent decisions; each ends with a checkable result.
- [x] Names and signatures used later (`evaluateExpression`, `readJson`, `useInterval`, `useLandingNavigation`, component props) match their defining task.
- [x] Each Review Focus item has a verification step in the task that owns the code.
- [x] Plan length is proportionate to the spec; no task transcribes component bodies.
