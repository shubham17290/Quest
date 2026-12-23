# Quest — Dark Emerald Luxury — Design Spec

**Date:** 2026-11-25
**Project:** Quest
**Frontend:** `frontend/quest-app` (Vue 3.5, Vuetify 3.7, Vue Router 4, Vuex 4, Vue CLI 5)
**Objective:** Production-grade frontend UI/UX transformation into one premium, cohesive product.

This document is the authoritative design spec supplied by the human partner. It is the input to `docs/superpowers/plans/2026-11-25-dark-emerald-luxury-plan.md`.

---

## 1. Role and scope

Act as Senior UI/UX Designer, Senior Vue Frontend Architect and Design Systems Engineer. Transform the **entire existing frontend** — visual identity, design consistency, component architecture, navigation and usability, responsive layouts, accessibility, interaction states, visual hierarchy, and loading/empty/error states.

Work with the existing repository. Understand its architecture before changing it. This is not a color replacement task.

---

## 2. Design direction — Dark Emerald Luxury

Deep black backgrounds, forest-green secondary surfaces, emerald brand accents, soft mint highlights, clean white typography, subtle ambient emerald lighting, minimalist sophisticated components, solid surfaces rather than excessive glassmorphism. Premium SaaS productivity feel.

**Avoid:** purple/indigo as primary brand, default Vuetify blue, excessive gradients, excessive glassmorphism, oversized rounded cards everywhere, unnecessary animations, inconsistent spacing, excessive decoration, bright green section backgrounds.

---

## 3. Canonical design tokens — single source of truth

Create `src/styles/tokens.css` containing exactly:

```css
:root {
  /* Backgrounds */
  --bg-primary: #080B09;
  --bg-secondary: #101813;
  --bg-elevated: #17231B;
  --bg-hover: #1D2B22;

  /* Borders */
  --border-subtle: #26382D;
  --border-strong: #405348;

  /* Brand */
  --brand-primary: #36B37E;
  --brand-hover: #49C88F;
  --brand-soft: #1B4933;
  --brand-highlight: #A4E8C1;

  /* Typography */
  --text-primary: #F1F5F2;
  --text-secondary: #A5B3A9;
  --text-muted: #718078;

  /* Semantic */
  --success: #36B37E;
  --warning: #E5B45B;
  --error: #E47777;
  --info: #79A9D4;

  /* Radius */
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 20px;
  --radius-2xl: 24px;

  /* Spacing */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-7: 48px;
  --space-8: 64px;

  /* Effects */
  --shadow-card: 0 8px 28px rgba(0, 0, 0, 0.22);
  --shadow-glow: 0 0 32px rgba(54, 179, 126, 0.12);
  --transition-fast: 150ms ease;
  --transition-normal: 220ms ease;
}
```

No duplicate hardcoded brand colors in Vue components. Add tokens only when justified.

---

## 4. Typography

Inter primary font with system fallbacks. Hero 56px desktop, page heading 32px, section heading 22px, card heading 16px, body 14–16px, supporting labels 12–13px. Responsive scaling. Minimal font-weight variation. Readable line heights, consistent hierarchy.

---

## 5. Vuetify theme

Inspect `src/plugins/vuetify.js`. Integrate tokens into the existing theme: emerald primary (no Vuetify blue), dark backgrounds/surfaces, configured text and semantic colors, standardized component defaults for buttons, inputs, cards, dialogs, menus, tooltips, navigation. Preserve existing plugin configuration and functionality. No second competing theme system; no unnecessary color duplication between Vuetify config and CSS.

---

## 6. Global style cleanup

Inspect `src/App.vue`, `src/assets/styles.css`, scoped component styles, Vuetify config. Identify conflicts; consolidate into the token architecture. Remove obsolete styles only after confirming no component depends on them. Predictable CSS import order. No `!important` as a substitute for architecture.

---

## 7. Architecture refactor

Current problems: oversized components, inconsistent page organization, duplicated UI responsibilities (`HomePage.vue` ~2,000 lines, `LandingPage.vue` ~1,500 lines, unrouted `DashboardPage.vue`, page-level auth/profile components in `components/`).

1. Inspect router; determine actual active entry points.
2. Identify duplicate dashboard/home implementations.
3. Determine whether `DashboardPage.vue` holds reusable functionality worth retaining.
4. Separate page-level components from reusable components.
5. Split oversized components into feature components.
6. Organize feature logic/UI into dedicated directories.
7. Preserve all existing imports, API calls, routes, interactions.
8. Update references safely after moves.

Suggested (adapt to reality; do not move files merely to match the example):

```
src/
  assets/
  styles/    tokens.css, typography.css, utilities.css, transitions.css
  components/  common/, layout/
  features/    dashboard/, home/, music/, ai-assistant/, planner/,
               flashcards/, notes/, quiz/, pomodoro/, materials/, goals/, progress/
  views/       LandingPage.vue, LoginPage.vue, RegisterPage.vue,
               DashboardPage.vue, ProfilePage.vue, SettingsPage.vue
  plugins/
  router/
```

---

## 8. Application-wide redesign

**Landing:** dark atmospheric background, selective emerald radial lighting, strong hero typography, clear primary/secondary CTAs, consistent feature sections, elegant feature cards, clear navigation, responsive, accessible contrast. Preserve existing marketing content, destinations, interactions.

**Auth:** minimal dark background, emerald atmospheric lighting, clean form layout, visible labels, emerald focus states, proper validation messages, password visibility, loading/submission states, responsive. Preserve actual auth logic and validation. No mock authentication.

**Dashboard:** clear overview of real study activity — welcome, stat cards, today's tasks, study progress, weekly activity chart, goals, quick actions, recent activity, tool navigation. Clear hierarchy, consistent cards, proper empty states, loading skeletons, responsive grids, readable charts, keyboard-accessible nav. Never invent statistics or hardcode demo values. No data → meaningful empty state.

**Study tools:** Pomodoro, notes, flashcards, calculator, to-do, quiz, materials, planner, goals, progress, music, AI assistant, study groups. Consistent spacing, clear control hierarchy, intuitive interaction, appropriate empty states, responsive layouts, visible focus, consistent icons, clear feedback. One coherent product, not unrelated mini-apps.

**Profile/settings:** user info hierarchy, profile cards, editable forms, account settings, preferences, confirmation dialogs, save/error feedback. Preserve existing functionality.

---

## 9. Shared component system

Create only where genuinely valuable: `AppButton`, `AppCard`, `AppInput`, `AppDialog`, `AppEmptyState`, `AppLoadingSkeleton`, `AppSectionHeader`, `AppStatCard`, `AppSidebar`, `AppHeader`, `AppNavigation`. No unnecessary abstraction; prefer existing Vuetify components when appropriate. Shared components need consistent styling, accessible interaction, clear APIs, responsive behavior, reusable variants.

---

## 10. Navigation and UX

Replace clickable non-semantic divs with buttons/links. Keyboard accessible navigation, visible focus states, meaningful labels, hover/active states, no misleading interactive styling on non-interactive elements, usable mobile navigation, route consistency. Every button must perform its advertised action; no decorative controls.

---

## 11. Responsive design

Target 320–599, 600–959, 960–1439, 1440+ px. No horizontal overflow, no clipped headings, responsive navigation, appropriate card stacking, usable forms, proper chart sizing, touch-friendly controls, consistent page padding. Design per breakpoint, not just shrink desktop.

---

## 12. Motion

Restrained: subtle card/button hover transitions, smooth dialog appearance, progress animations, nav state transitions. Respect `prefers-reduced-motion`. No continuous decorative animation, excessive glow, parallax, or productivity-interfering motion.

---

## 13. Accessibility

Target WCAG 2.2 AA where applicable: text contrast, keyboard navigation, focus visibility, semantic HTML, form labels, accessible dialogs, screen-reader labels, chart alternatives, touch target sizes. Do not use muted text colors where readability suffers.

---

## 14. Performance and maintainability

No unnecessary dependencies, watchers, reactive state, duplicated components, monolithic Vue files, or DOM nesting. Preserve existing lazy-loading behavior. Optimize expensive effects. No new UI framework — Vue 3 + Vuetify 3 only.

---

## 15. Strict functionality preservation

Frontend redesign only. Do not change backend architecture, DB schemas, API contracts; do not replace real integrations with mock data; do not break JWT auth, remove functionality, change business logic without justification, remove routes without verifying purpose, or break Spotify/Weather/Gemini integrations. No fake success messages. Preserve all user workflows.

---

## 16. Implementation workflow

- **Phase 0 — Audit:** repo, package.json/scripts, router, Vuetify, global CSS, active views, duplicate UI, reusable components, API/state dependencies, existing build/test status. Produce an audit report.
- **Phase 1 — Design system:** tokens.css, typography, Vuetify, resolve global conflicts, shared styling rules, verify pages still render.
- **Phase 2 — Architecture:** split oversized components, page/component boundaries, feature dirs, resolve home/dashboard duplication, preserve routes, verify imports.
- **Phase 3 — Redesign:** landing, auth, dashboard, tools, profile, settings, remaining routes.
- **Phase 4 — Responsive/a11y audit:** every major route and interaction across target breakpoints.
- **Phase 5 — Production verification:** build, lint, unit/integration tests if present, route verification, responsive/interaction checks; fix regressions.

---

## 17. Acceptance criteria

All active pages use the identity; one token system; correct Vuetify theme; global conflicts resolved; no default-blue styling; clear dashboard/home responsibilities; oversized components modularized; workflows preserved; interactive elements accessible; pages work on mobile/tablet/desktop; consistent loading/error/empty states; no new console errors or broken imports; production build succeeds; existing tests pass or pre-existing failures documented.

---

## 18. Final report

On completion: summary, files created/modified/removed (with reasons), tokens, components refactored, pages redesigned, UX/a11y/responsive improvements, build/test results, remaining issues. Clearly distinguish completed from pending. Never claim unrun tests were run.

---

## 19. Builder-check resolutions

**Settled by the architect (my call):** Dashboard widgets must derive from real data already available through existing endpoints (`/study-sessions`, `/events`, `/goals`, `/quizzes`, `/study-materials`) via client-side aggregation in the workspace feature layer. No new backend endpoint, no mock data, no invented numbers; missing data renders `AppEmptyState`. This follows §8 ("never invent statistics") and §15 ("do not change API contracts").

**Pending the human partner's decision:**
1. Whether non-visual defects found in the audit (API centralization, stale Vuex auth after 401, undeclared state, double `next()`, interval leaks, calculator `Function()`, unsanitized `v-html`) are fixed in code during this pass or documented only.
2. Whether the broken/unrouted legacy surfaces (study groups, profile search, stub music/chat) are removed, ported, or shown as honest unavailable states — §8 names study groups as a tool, while the implementations are unreachable and partly broken.
