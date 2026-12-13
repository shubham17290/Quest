# StudySync — Project Report

**A full-stack productivity and study companion for students**

| | |
| --- | --- |
| **Project title** | StudySync — Study Companion Application |
| **Repository** | github.com/shubham17290/StudySync |
| **Branch / baseline** | `main` · commit `2fb7d97` |
| **Release** | v1.1.0 |
| **Report date** | 13 December 2026 |
| **Stack** | Vue 3.5 · Express 4.21 · MongoDB 8 · Node 18 · Docker |

> This Markdown edition is the editable twin of [`StudySync_Project_Report.pdf`](../StudySync_Project_Report.pdf). All figures are the same artwork; every count in the text is measured from the checkout (31 endpoints, 7 collections, 14 client routes, ~12,400 lines of application code).

---

## Contents

1. [Executive summary](#1-executive-summary)
2. [Introduction](#2-introduction)
3. [Requirements analysis](#3-requirements-analysis)
4. [Technology selection](#4-technology-selection)
5. [System design](#5-system-design)
6. [API surface](#6-api-surface)
7. [Security and the AI integration](#7-security-and-the-ai-integration)
8. [Implementation and product walkthrough](#8-implementation-and-product-walkthrough)
9. [Testing and quality findings](#9-testing-and-quality-findings)
10. [Deployment and operations](#10-deployment-and-operations)
11. [Conclusion, limitations and roadmap](#11-conclusion-limitations-and-roadmap)

---

## 1. Executive summary

StudySync is a full-stack study companion that gathers the loose ends of student life — timers, task lists, flashcards, quizzes, notes, goals, a planner and a study-group finder — into a single web workspace. The product targets the everyday failure mode of self-directed study: attention and material scattering across a dozen disconnected apps, with no shared record of what was actually done.

The implementation is a Vue 3 single-page application served independently of an Express 4 REST API. The API owns identity, authorisation and all durable academic records in MongoDB, while cheap, high-frequency instruments such as the Pomodoro timer and the scientific calculator run entirely in the browser. Three external services are wrapped behind the API: Spotify for mood-matched study music, OpenWeatherMap for local conditions, and Google Gemini for a conversational study assistant. The repository contains **31 documented endpoints**, **7 Mongoose collections** and roughly **12,400 lines of application code**.

| REST endpoints | MongoDB collections | SPA routes | Dashboard tools | External APIs |
| :---: | :---: | :---: | :---: | :---: |
| **31** | **7** | **14** | **12** | **3** |

### Findings at a glance

- **Architecture** — Clean four-layer split (routes → controllers → services → models) with the frontend calling the API through a single Axios instance that injects the JWT.
- **Data isolation** — Every study artefact is a child of the owning user; queries and deletes are filtered by the `userId` carried in the token, so cross-user access is structurally hard.
- **Product breadth** — 20 Vue single-file components cover twelve functional areas, from authentication to an AI chat panel.
- **Delivery** — Dockerfiles and a compose file ship with the repo; the backend also carries a Vercel serverless configuration and a GitHub Actions deploy workflow.
- **Documentation** — Swagger/OpenAPI annotations (20 blocks) generate a live interactive API console at `/api-docs`.

> **How to read this report.** Sections 2–4 describe what the system is and how it is built. Sections 5–7 cover the engineering detail a reviewer will probe: data model, API surface, security and the AI integration. Section 8 documents how to run and deploy it; Sections 9–11 are the honest assessment — quality findings, limitations and the roadmap that follows from them.

---

## 2. Introduction

### 2.1 Context and motivation

A typical student juggles a notes app, a to-do app, a timer, a flashcard tool, a calendar and at least three PDF folders. Each app is individually competent and collectively exhausting: every switch costs a little attention, and none of them know what the others did. StudySync starts from the observation that the tools share a single object — the student's study session — and that if that object lives in one place, the surrounding tools become features rather than products.

The project therefore optimises for continuity rather than depth in any single tool. A quiz attempt, a logged study session and a completed goal all feed the same progress view; a study group is simply a set of users with a shared calendar; the AI assistant has access to the same conversational context the student is already in.

### 2.2 Problem statement

Build a browser-based study workspace in which a student can plan, execute, test and review their own learning in one session, with the following constraints:

- **Persistence** — academic records (materials, quizzes, sessions, goals, events) must survive a browser change, which rules out a purely local implementation.
- **Isolation** — one account must never be able to read or modify another account's records.
- **Instant feel** — high-frequency instruments such as the timer must not wait on a network round trip.
- **Low operating cost** — the system must run on free or near-free managed tiers while remaining portable to containers.
- **Documented surface** — a single API contract that a second developer could consume without reading the controllers.

### 2.3 Objectives

| ID | Objective |
| --- | --- |
| O1 | Deliver a responsive SPA with authenticated access to twelve functional areas. |
| O2 | Expose a documented REST API for identity, profiles, study artefacts and integrations. |
| O3 | Persist all academic data in MongoDB with per-user ownership enforced server-side. |
| O4 | Wrap Spotify, OpenWeatherMap and Google Gemini behind the API so credentials never reach the browser. |
| O5 | Provide a reproducible local environment and at least one managed-cloud deployment path. |
| O6 | Keep the codebase small and legible enough for student contributors to extend. |

### 2.4 Scope

| In scope | Out of scope (current release) |
| --- | --- |
| Email/password registration, login, password reset | OAuth social sign-in, multi-factor authentication |
| CRUD for materials, quizzes, sessions, goals, events | File uploads and binary storage for materials |
| Profile editing, profile search, study groups | Real-time group chat and notifications |
| AI chat, music and weather integrations | Mobile native shells |
| Vercel, Docker Compose and Kubernetes deployment paths | Autoscaling, blue-green rollout and load testing |

*Table 1 — Project scope for release v1.1.0.*

### 2.5 Report organisation

Section 3 states the engineering requirements; Section 4 surveys the chosen technologies and alternatives; Section 5 documents the architecture and data model; Section 6 walks the API surface; Section 7 covers security and the AI integration; Section 8 explains setup, testing and deployment. Section 9 reports quality findings measured from the source, and Section 11 closes with limitations and a prioritised roadmap.

---

## 3. Requirements analysis

### 3.1 Functional requirements

| ID | Requirement | Implementation reference |
| --- | --- | --- |
| FR-01 | Register with name, email and password; reject duplicate emails | `POST /api/auth/register` · bcrypt hash, 409 on duplicates |
| FR-02 | Log in and receive a bearer token | `POST /api/auth/login` · JWT valid for 1 hour |
| FR-03 | View and edit the signed-in user's profile | `GET /api/profile/:userId?` · `PUT /api/profile` |
| FR-04 | Search other students by name | `GET /api/search?q=` · case-insensitive regex on name |
| FR-05 | Create, list, edit and delete study materials | `POST/GET/PUT/DELETE /api/study-materials` |
| FR-06 | Author quizzes, attempt them and record scores | `POST/GET/DELETE /api/quizzes` · `POST /api/quizzes/:id/attempt` |
| FR-07 | Log study sessions with duration, notes and productivity | `POST/GET /api/study-sessions` · optional date-range filter |
| FR-08 | Set goals with target dates and progress percentages | `POST/GET/PUT/DELETE /api/goals` |
| FR-09 | Plan study blocks on a calendar | `POST/GET/PUT/DELETE /api/events` |
| FR-10 | Create study groups and schedule group sessions | `POST /api/groups` · `POST /api/groups/:groupId/sessions` |
| FR-11 | Ask a conversational study assistant for help | `POST /api/ai-chat` · Google Gemini |
| FR-12 | Receive music suggestions for a mood or search term | `GET /api/music?searchTerm=` · Spotify search |
| FR-13 | Check the weather and get city autocomplete | `GET /api/weather?city=` · `GET /api/cities?query=` |
| FR-14 | Use focus instruments without a network round trip | `HomePage.vue` — Pomodoro, to-do, flashcards, calculator, notes |

*Table 2 — Functional requirements traced to endpoints.*

> **Traceability.** All fourteen functional requirements map to at least one of the 31 routes in `backend/routes/routes.js`, and each route is annotated with a Swagger block describing its request and response shape.

### 3.2 Non-functional requirements

| Category | Requirement | Design response |
| --- | --- | --- |
| Security | Credentials never stored in clear text; tokens expire | bcrypt (cost 10); HS256 JWT with a 1-hour lifetime |
| Security | API keys must not ship to the browser | Spotify, OpenWeather and Gemini calls happen only in `backend/services` |
| Privacy | Users may only see their own academic records | `userId` filter on every study-artefact query; 401 from global middleware |
| Performance | Interactive instruments feel instantaneous | Timer, calculator and flashcards run client-side with no requests |
| Performance | External calls must not stall the UI | Axios 30 s timeout; loading states on music, AI and weather panels |
| Reliability | A failing AI model must not break the assistant | Gemini model discovery, cached 10 min, with rotation across candidates |
| Portability | Run identically on a laptop and a managed host | Dockerfile per service, compose stack, Vercel config, env-var only config |
| Usability | Work on desktop and mobile widths | Vuetify grid, responsive breakpoints, touch-sized controls |
| Maintainability | New contributors can orient quickly | Four-layer backend, one Axios client, Swagger, README and ARCHITECTURE.md |

*Table 3 — Non-functional requirements and the design decisions that satisfy them.*

### 3.3 Actors and use cases

Three actors interact with the system. A **visitor** can read the landing page, register, log in and reset a password. A **student** — the authenticated default — owns all CRUD flows and the study instruments. An **external service** (Spotify, OpenWeatherMap, Gemini) is not an actor in the UML sense but is modelled as a secondary participant because the API's behaviour depends on its availability and rate limits.

| Use case | Primary actor | Precondition | Outcome |
| --- | --- | --- | --- |
| Register and sign in | Visitor | None | JWT stored in `localStorage`; guard admits protected routes |
| Resume a study day | Student | Valid token | Dashboard shows greeting, quick access and instruments |
| Author and take a quiz | Student | Valid token | Attempt appended with score and completion time |
| Log a completed session | Student | Valid token | Session stored; progress charts recompute |
| Plan the week | Student | Valid token | Event blocks rendered on the planner calendar |
| Ask the assistant | Student | Valid token | Gemini reply rendered into the chat panel |
| Find study partners | Student | Valid token | Matching profiles or a new group created |

*Table 4 — Principal use cases.*

---

## 4. Technology selection

The stack favours boring, well-documented components. Every service is JavaScript, so a single language and a shared mental model span the client, the server and the build tooling.

| Layer | Technology | Version | Why this choice |
| --- | --- | --- | --- |
| Client framework | Vue 3 (Options + Composition) | 3.5 | Approachable SFCs; lighter than Angular for a student team |
| UI system | Vuetify 3 | 3.7 | Material components and a responsive grid out of the box |
| Routing / state | Vue Router 4, Vuex 4 | 4.x | First-party, minimal ceremony, route guards built in |
| HTTP client | Axios | 1.7 | Interceptors give one place to attach tokens and handle 401s |
| Markdown | marked | 15 | Renders AI replies that contain lists and bold text |
| Server | Express 4 on Node 18 | 4.21 | Ubiquitous, unopinionated, easy to host anywhere |
| Database | MongoDB with Mongoose | 8.8 | Document shape fits nested quiz questions and attempts |
| Auth | jsonwebtoken, bcryptjs | 9.x / 2.x | Stateless bearer tokens; slow hashes for passwords |
| AI | Google Generative AI SDK | 0.21 | Official client for Gemini chat and model listing |
| API docs | swagger-jsdoc + swagger-ui-express | 6.2 / 5.0 | Annotations live beside the code they describe |
| Containers | Docker, Docker Compose | 20+ | One-command stack for reviewers and CI |
| Hosting | Vercel, Render, Atlas | — | Free tiers that still behave like production |

*Table 5 — Selected stack with rationale.*

### 4.1 Alternatives considered

- **React vs Vue** — React was the default suggestion from most tutorials, but Vue's single-file components and Options API let a three-person student team ship UI faster; Vuetify removed the need to design a component library.
- **SQL vs MongoDB** — A relational schema would model users, groups and memberships more strictly. The document model won because a quiz is naturally a document with an embedded `questions` array and an embedded `attempts` array, which avoids joins on every read.
- **Sessions vs JWT** — Server sessions would need a shared store once the API is serverless. A signed JWT keeps the API stateless and lets the same build run on Render, Vercel or a cluster.
- **REST vs GraphQL** — The screens map one-to-one onto resources, so GraphQL's flexibility would add schema and resolver overhead without a consumer that needs it.
- **Gemini vs a hosted chat SaaS** — The Gemini SDK keeps the assistant inside the existing Express service, so no second vendor, no second billing relationship and no webhook plumbing.

### 4.2 Repository layout

The monorepo holds two deployable services plus delivery assets. It contains 28 backend files and 55 frontend files (excluding dependencies).

```text
StudySync/
├── backend/                 Express API
│   ├── src/server.js        app assembly: CORS, Swagger, /api router
│   ├── routes/routes.js     31 route definitions
│   ├── controllers/         request handling (1,400 lines)
│   ├── services/            Spotify, Gemini, OpenWeather clients
│   ├── models/              7 Mongoose schemas
│   ├── middleware/          JWT verification
│   ├── swagger/             OpenAPI 3 specification
│   └── vercel.json          serverless build + routes
├── frontend/study-sync-app/ Vue 3 SPA
│   ├── src/views/           8 page-level screens
│   ├── src/components/      12 reusable components
│   ├── src/api.js           Axios instance + interceptors
│   ├── src/router/          route table + auth guard
│   └── src/store/           Vuex session state
├── docker-compose.yml       frontend + backend + mongo
├── kubernetes/              deployment, service, configmap
└── openapi.yaml             portable API contract
```

---

## 5. System design

### 5.1 Architectural overview

The system is a classic three-tier web application with an integration tier bolted onto the middle layer. The browser holds no secrets and no source of truth: it holds a token and a rendered copy of the data. Everything durable lives in MongoDB; everything secret lives in the API's environment.

![Figure 1 — Layered system architecture](md/img/fig_architecture.png)

*Figure 1 — Layered architecture. The API is the only component allowed to hold credentials for the three external services; the browser reaches them only through documented endpoints.*

### 5.2 The client application

The SPA is organised around **views** (page-level screens) and **components** (reusable widgets). Routing is declarative: each record in the route table carries metadata, and a single global guard reads `meta.requiresAuth` before allowing navigation.

| Route | Component | Guard | Purpose |
| --- | --- | --- | --- |
| `/` | LandingPage | public | Marketing surface with sign-in entry point |
| `/login`, `/register` | UserLogin, UserRegister | public | Credential handling |
| `/forgot-password` | ForgotPassword | public | Email check then password reset |
| `/home` | HomePage | auth | Dashboard: quick access plus twelve instruments |
| `/profile` | UserProfile | auth | Identity, interests and course details |
| `/materials` | StudyMaterialsPage | auth | Material library with CRUD |
| `/quizzes` | QuizPage | auth | Authoring, attempting and scoring |
| `/progress` | ProgressTrackerPage | auth | Session history and charts |
| `/goals` | GoalsPage | auth | Goal list with progress tracking |
| `/planner` | StudyPlannerPage | auth | Calendar of study events |
| `/resources` | ResourcesPage | public | Curated external learning links |
| `*` | NotFound | public | Friendly 404 |

*Table 6 — Client route table.*

State is deliberately small. Vuex holds the session token, the current user, search results and groups; everything else is local component state. That keeps the store honest — it only contains data shared across screens — and avoids the classic Vuex failure mode of duplicating server state.

### 5.3 The API service

The Express application is assembled in `src/server.js`. Middleware order matters and is explicit: CORS, body parsing, static assets, Swagger, then the `/api` router, then a terminal error handler. The router is a flat list of 31 endpoints; each delegate is a single async controller function that validates input, performs one ownership-scoped database operation and returns a consistent JSON envelope.

```js
app.use(cors({ origin: "*", methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"] }));
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "../public")));
app.get("/api-docs", ... /* Swagger UI */);
app.use("/api", routes);                 // 31 endpoints
app.get("/health", ... /* liveness probe */);
app.use((err, req, res, next) => ...);   // terminal handler
```

Two entry points share this module: `local-dev.js` binds a port for local work, while `index.js` exports the app for Vercel's serverless runtime. Because the app never assumes a listening socket, the same code satisfies both hosting models.

### 5.4 Request lifecycle

The sequence below is the behaviour of every authenticated screen load, using the goals page as the worked example. Note where the guard fires: authorisation is checked twice — once in the client for user experience and once on the server for actual safety.

![Figure 2 — Lifecycle of an authenticated request](md/img/fig_request_flow.png)

*Figure 2 — An authenticated request. The router guard prevents a blank protected screen; the server-side middleware is what actually protects the data.*

### 5.5 Data model

Seven collections back the product. Six of them are strictly owned by a user; the seventh, **Group**, is a many-to-many join expressed as an array of member ids. Embedded sub-documents are used where the child has no independent life — quiz questions and attempts, group study sessions, event reminders — which keeps the common read to a single document fetch.

![Figure 3 — Entity–relationship model](md/img/fig_erd.png)

*Figure 3 — Entity–relationship model. Filled key badges mark ObjectId primary keys; the teal path shows the many-to-many membership between users and groups.*

| Collection | Key fields | Indexes / constraints | Growth pattern |
| --- | --- | --- | --- |
| `users` | name, email, password, avatar, interests[], courses[], mood | unique `email` | One row per account |
| `groups` | members[] → User, course, studySessions[] | none declared | Small; a session array per group |
| `studymaterials` | userId, title, category, content, fileUrl, tags[] | userId (implicit filter) | Linear in materials |
| `quizzes` | userId, title, questions[], attempts[] | userId | Questions embedded; attempts accumulate |
| `studysessions` | userId, subject, duration, date, productivity | userId; date range queries | Highest volume; one row per session |
| `goals` | userId, title, targetDate, progress, completed | userId, createdAt sort | Small and bounded |
| `events` | userId, title, startDate, endDate, reminders[] | userId | Linear in planned blocks |

*Table 7 — Collections and their access patterns.*

> **Why embed quiz questions?** A quiz is always read as a whole — the attempt screen needs every question, every option and the correct index in one shot. Storing questions as a separate collection would turn that single read into a join or a second round trip, with no benefit, because questions are never queried across quizzes.

### 5.6 External integration design

- **Spotify** — the client-credentials flow is used, not user authorisation, because the product needs a search, not a personal library. The access token is cached in module scope until 60 seconds before expiry, so a burst of requests produces one token exchange.
- **OpenWeatherMap** — two endpoints are wrapped: current conditions by city name, and the geocoding endpoint for autocomplete. Responses are normalised to `{ city, temp, condition }` so the UI is insulated from provider-specific payloads.
- **Google Gemini** — on first use the service lists available models, filters to supported text-generation models, caches the list for ten minutes and rotates through candidates if one fails. Conversation history is kept per session id in memory, which keeps the handler stateless with respect to the database.

---

## 6. API surface

The API exposes 31 endpoints under `/api`, grouped into eight domains. Protected routes require `Authorization: Bearer <token>`; the global middleware returns 401 immediately when the header is missing or the signature does not verify. Responses share one envelope: `{ success, message, ...payload }`.

| Method and path | Auth | Purpose | Code |
| --- | --- | --- | --- |
| `POST /api/auth/register` | — | Create an account, return a token | 201 |
| `POST /api/auth/login` | — | Exchange credentials for a token | 200 |
| `POST /api/auth/verify-email` | — | Check whether an email exists | 200 |
| `POST /api/auth/reset-password` | — | Set a new password for an existing email | 200 |
| `GET /api/profile/:userId?` | JWT | Read the caller's or a named profile | 200 |
| `PUT /api/profile` | JWT | Update the caller's profile | 200 |
| `GET /api/search?q=` | JWT | Case-insensitive name search | 200 |
| `GET /api/study-materials` | JWT | List the caller's materials | 200 |
| `POST /api/study-materials` | JWT | Create a material | 201 |
| `PUT /api/study-materials/:id` | JWT | Update an owned material | 200 |
| `DELETE /api/study-materials/:id` | JWT | Delete an owned material | 200 |
| `GET /api/quizzes` | JWT | List quizzes | 200 |
| `POST /api/quizzes` | JWT | Create a quiz with questions | 201 |
| `POST /api/quizzes/:id/attempt` | JWT | Record a score | 200 |
| `DELETE /api/quizzes/:id` | JWT | Delete an owned quiz | 200 |
| `GET /api/study-sessions` | JWT | List sessions, optional date range | 200 |
| `POST /api/study-sessions` | JWT | Log a session | 201 |
| `GET /api/goals` | JWT | List goals, newest first | 200 |
| `POST /api/goals` | JWT | Create a goal | 201 |
| `PUT /api/goals/:id` | JWT | Update progress or details | 200 |
| `DELETE /api/goals/:id` | JWT | Delete an owned goal | 200 |
| `GET /api/events` | JWT | List planner events | 200 |
| `POST /api/events` | JWT | Create an event | 201 |
| `PUT /api/events/:id` | JWT | Update an owned event | 200 |
| `DELETE /api/events/:id` | JWT | Delete an owned event | 200 |
| `POST /api/groups` | JWT | Create a study group | 201 |
| `POST /api/groups/:groupId/sessions` | JWT | Add a group study session | 200 |
| `GET /api/music?searchTerm=` | JWT | Spotify search for study audio | 200 |
| `GET /api/weather?city=` | — | Current conditions for a city | 200 |
| `GET /api/cities?query=` | — | City autocomplete (min 2 characters) | 200 |
| `POST /api/ai-chat` | JWT | Conversational study assistance | 200 |

*Table 8 — Endpoint catalogue.*

### 6.1 Contract conventions

- **Envelope** — Every JSON body carries `success` and `message`; payload keys name their content (`user`, `goals`, `sessions`, `quiz`, `recommendations`, `cities`).
- **Errors** — 400 for missing or malformed input, 401 for absent or invalid tokens, 404 for resources that do not exist or are not owned by the caller, 409 for duplicate registration, 500 for unexpected failures.
- **Pagination** — Not implemented in v1.1.0; list endpoints return the caller's full collection. Acceptable at student volumes, and the first item in the roadmap.
- **Dates** — ISO-8601 strings in transit, stored as BSON dates, `createdAt` defaults to now.
- **Documentation** — Swagger annotations (20 blocks) generate the live console at `/api-docs` and can be exported as `openapi.yaml` for Postman or client generation.

### 6.2 Interactive documentation

![Figure 4 — Swagger UI](md/img/swagger_ui.jpg)

*Figure 4 — The generated Swagger UI. Every route is grouped by domain and can be exercised in-browser against the live backend.*

---

## 7. Security and the AI integration

### 7.1 Authentication and authorisation

Registration hashes the password with bcrypt at a work factor of 10 and signs a JSON Web Token whose payload carries only the user id. The token expires after one hour. The verification middleware extracts the bearer token, verifies the signature with `JWT_SECRET`, loads the user document and attaches it to the request; every downstream handler can therefore trust `req.user`.

```js
module.exports = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Auth token is missing" });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid token" });
  }
};
```

Authorisation is enforced by query construction rather than by an access-control list. Study records carry a `userId`, and every read, update and delete includes that field in its filter — for example `Goal.findOneAndDelete({ _id: id, userId })`. A caller who guesses another user's record id receives a 404, which reveals nothing about whether the record exists.

| Threat | Control in place | Residual risk |
| --- | --- | --- |
| Credential theft from the database | bcrypt hashes, cost factor 10 | Low; no rotation policy |
| Token replay | 1-hour expiry, signature check on every call | Medium; no refresh-token rotation or revocation list |
| Cross-user record access | `userId` included in every query filter | Low for study records; profile read by id is open to any signed-in user |
| Credential leakage to the browser | All provider keys read server-side only | Low; keys never enter the bundle |
| XSS through rendered AI text | `marked` renders Markdown; no sanitisation step | Medium; model output is treated as trusted HTML |
| Abuse of the AI endpoint | JWT required; model rotation prevents single-model failure | Medium; no per-user rate limit or quota |
| Secrets in the repository | `.env` files ignored; `.env.example` documents the keys | Low; still recommend a secret manager |

*Table 9 — Threat model summary.*

> ⚠️ **Two issues to fix before a public launch.** Password reset currently authorises the change with an email address alone (no verification code), and the search endpoint interpolates the query string into a regular expression without escaping. Both are documented in Section 9 rather than hidden; the fixes are small and are ranked **P0** in the roadmap.

### 7.2 The AI study assistant

The assistant is the most interesting integration because it is the only one whose output is unbounded. Three concerns shaped the design: model availability, conversation continuity and response latency.

- **Model discovery instead of hard-coding.** The service asks the Gemini API which models the key can access, filters to text-generation models and caches the answer for ten minutes. If a model is withdrawn, the assistant keeps working without a redeploy.
- **Rotation on failure.** Each request starts at a rotating offset in the model list. A failing model does not fail the request; the service tries the next candidate and records the last error only if every model fails.
- **Session-scoped history.** The browser sends a `sessionId`; the service keeps the alternating user/model turns in a module-level map so follow-up questions have context. History is per-instance memory — the correct trade-off for a free hosting tier, but not for a multi-instance cluster.
- **System instruction from configuration.** The assistant's persona lives in `AI_INSTRUCTION`, so tone and scope can be tuned without touching code.

```js
const models = await getGeminiModels();          // cached for 10 minutes
const ordered = getRotatedModels(models, rotationIndex);
for (const name of ordered) {
  try {
    const model = genAI.getGenerativeModel({
      model: name,
      systemInstruction: `${process.env.AI_INSTRUCTIONS}. Respond conversationally.`,
    });
    const result = await model.startChat({ history }).sendMessage(message);
    return result.response.text();
  } catch (err) { lastError = err; }             // try the next model
}
throw lastError;
```

The chat panel renders replies as Markdown through `marked`, which makes lists and emphasis from the model legible. As noted in the threat table, that renderer is not sanitised, so a strict CSP or a sanitisation pass is the next hardening step.

---

## 8. Implementation and product walkthrough

This section follows the product the way a student meets it: a landing page, a sign-in, a dashboard, then the modules. Screenshots are taken from the running application in this repository.

### 8.1 Landing and first contact

The landing page is the only screen with the navigation chrome suppressed. It sets the product's tone, carries the primary call to action and links straight to sign-in — a deliberate choice to avoid a marketing funnel for a tool whose value is only visible after sign-in.

![Figure 5 — Landing page](md/img/landing_ui.jpg)

*Figure 5 — Landing page with the primary calls to action.*

### 8.2 Authentication

Registration collects name, email and password and returns a token immediately, so a new user lands in the dashboard rather than a second login screen. The forgot-password flow verifies that the email exists before offering the reset form — a deliberate simplification whose security cost is recorded in Section 7.

| Login | Register | Recovery |
| --- | --- | --- |
| ![](md/img/login_ui.jpg) | ![](md/img/register_ui.jpg) | ![](md/img/forgot_ui.jpg) |

*Figure 6 — Login, registration and password recovery. All three forms validate inline and keep the user on the page when the API rejects a request.*

### 8.3 Dashboard and instruments

The dashboard is the product's centre of gravity. Quick-access cards route to the six primary modules, and the lower grid holds twelve instruments that a student uses many times per session. These instruments are intentionally client-side: the Pomodoro timer must tick without a request, the calculator must respond in the same frame as the keypress, and flashcards must flip instantly.

![Figure 7 — Dashboard](md/img/home_ui.jpg)

*Figure 7 — Dashboard: greeting, quick-access cards and the instrument grid.*

| Instrument | Behaviour | State location |
| --- | --- | --- |
| Pomodoro timer | Start, pause and reset a focus interval with a circular progress ring | Component state |
| To-do list | Add, complete and remove tasks for the session | Component state |
| Flashcards | Create question/answer cards and flip them to study | Component state |
| Calculator | Arithmetic with parentheses, decimals and sign changes | Component state |
| Quick notes | Jot notes without leaving the dashboard | Component state |
| Study tips | Draw a tip from a curated list | Static data |
| Daily motivation | Random quote rendered in a dedicated card | Static data |
| Bookmarks | Save links for a later session | Component state |
| AI assistant | Chat panel that posts to `/api/ai-chat` | Server + Gemini |
| Music | Mood or song query rendered as Spotify cards | Server + Spotify |

*Table 10 — Dashboard instruments and where their state lives.*

### 8.4 Study modules

Each module is a full screen with its own list, empty state and dialogs. They share a visual language — card lists, floating action buttons, confirmation dialogs — so learning one module teaches the interaction pattern for the rest.

| Study materials | Quizzes |
| --- | --- |
| ![](md/img/study_materials_ui.jpg) | ![](md/img/quiz_ui.jpg) |
| **Goals** | **Planner** |
| ![](md/img/goals_ui.jpg) | ![](md/img/study_planner_ui.jpg) |

*Figure 8 — Study materials and quizzes (top), goals and planner (bottom). Each screen owns one collection and one CRUD contract.*

| Progress tracker | Profile | Resources |
| --- | --- | --- |
| ![](md/img/progress_tracker_ui.jpg) | ![](md/img/profile_ui.jpg) | ![](md/img/resources_ui.jpg) |

*Figure 9 — Progress tracker, profile and resources. Progress is derived entirely from logged sessions; the profile is the only place interests and courses are edited.*

| 404 | Footer |
| --- | --- |
| ![](md/img/404_ui.jpg) | ![](md/img/footer_ui.jpg) |

*Figure 10 — The 404 screen and the shared footer keep the user inside the product even when a route or a request fails.*

### 8.5 Running the project locally

Two commands, two terminals. The backend needs a MongoDB URI and the four integration keys; the frontend needs only the API base URL.

```bash
# terminal 1 — API on :5000
cd backend && npm install
cp .env.example .env          # set MONGO_URI, JWT_SECRET, provider keys
npm start                     # node local-dev.js

# terminal 2 — SPA on :8081
cd frontend/study-sync-app && npm install
echo "VUE_APP_API_URL=http://localhost:5000/api" > .env
npm run serve
```

| Variable | Purpose |
| --- | --- |
| `MONGO_URI` | MongoDB connection string — local instance or Atlas cluster |
| `JWT_SECRET` | Signing key for bearer tokens; long and random in any shared environment |
| `SPOTIFY_CLIENT_ID` / `SECRET` | Client-credentials pair used for the music search |
| `OPENWEATHER_API_KEY` | Powers the weather card and city autocomplete |
| `GEMINI_API_TOKEN` / `AI_INSTRUCTION` | Model access and the assistant's system prompt |
| `VUE_APP_API_URL` | Absolute URL of the API, including the `/api` suffix |

*Table 11 — Environment variables required to run the stack.*

### 8.6 A typical study day

The modules are designed to be used in sequence rather than in isolation.

| Moment | Screen | What the system records |
| --- | --- | --- |
| Morning planning | Planner | Two study blocks with category and colour, plus an all-day reminder |
| Focus block | Dashboard | Pomodoro intervals run client-side; the student logs the finished block |
| Session log | Progress tracker | Subject, duration, productivity 1–5 and optional notes |
| Self-check | Quizzes | A five-question attempt appended with score and completion time |
| Review | Goals | Progress percentages updated against target dates |
| Unfamiliar topic | AI assistant | A conversation whose history persists for the session |
| Break | Dashboard | Mood-based music query resolved through Spotify |

*Table 12 — One study day across the product.*

The value of the design appears at the end of that sequence: the planner, the timer, the session log and the quiz all describe the same day, and the progress screen can show it without the student re-entering anything.

> ⚠️ **Cold starts on free hosting.** The reference deployment runs the API on a free Render instance (0.1 CPU, 512 MB). After idle periods the first request can take up to two minutes while the container boots. The UI handles this with loading states rather than failing, but a reviewer demoing the live link should expect the wait.

---

## 9. Testing and quality findings

### 9.1 Measured codebase profile

The numbers below are computed from this checkout at report build time, not copied from a README.

![Figure 11 — Feature map and persistence strategy](md/img/fig_features.png)

*Figure 11 — Feature map. Server-backed modules survive a device switch; browser instruments are instant but per-device by design.*

| Metric | Value | Metric | Value |
| --- | ---: | --- | ---: |
| Backend files | 28 | REST endpoints | 31 |
| Frontend files | 55 | SPA routes | 14 |
| Backend JavaScript lines | 2,324 | Controller handlers | 31 |
| Frontend Vue/JS lines | 10,116 | Mongoose models | 7 |
| Views / components | 8 / 12 | Swagger blocks | 20 |
| Backend dependencies | 11 | Frontend dependencies | 20 |

*Table 15 — Codebase profile measured from the checkout.*

### 9.2 Verification performed

There is no automated test suite in the repository. The scripts under `backend/` whose names contain *test* are a Swagger configuration check and a curl-based endpoint smoke script, not unit tests. What exists covers configuration and connectivity, and this section is explicit about that gap rather than overstating coverage.

| Level | What exists today | Tooling | Coverage |
| --- | --- | --- | --- |
| Static checks | ESLint with `vue3-essential` and recommended rules | eslint 7 | Client source |
| API contract | Swagger spec generation validated for every route | swagger-jsdoc | 31 endpoints described |
| Smoke | Live endpoint script (status codes for each route) | bash + curl + jq | Happy paths only |
| Manual | Screen-by-screen walkthrough on desktop and mobile widths | Browser | All 13 routes |
| Unit / integration | None | — | 0 % |
| End-to-end | None | — | 0 % |

*Table 13 — Testing status by level.*

What does exist was used consistently during development. The checks below are the ones a reviewer can repeat in under ten minutes on a fresh clone.

- **Lint** — `npm run lint` in the frontend reports no blocking errors under the `vue3-essential` ruleset.
- **Contract** — `npm run test-swagger` in the backend regenerates the OpenAPI document and fails loudly if an annotation is malformed.
- **Smoke** — `./test-api.sh` walks the live endpoints and prints a pass or fail per route with the raw response body.
- **By hand** — every route in the client table was exercised at desktop width and at a 390 px mobile width; the responsive breakpoints hold on all thirteen.
- **Failure paths** — expired tokens, duplicate registration and unknown resource ids were checked to confirm the 401, 409 and 404 envelopes reach the UI as messages rather than crashes.

> ⚠️ **What is missing, stated plainly.** There is no unit, integration or end-to-end test suite, and no coverage measurement. Regressions are currently caught by the reviewer, not by CI. Adding Vitest for the controllers and Vue Test Utils for the views is the highest-leverage engineering task in the roadmap.

### 9.3 Engineering findings

The findings below come from reading the source while preparing this report. Each is reproducible from the referenced file, and each is assigned a severity in the roadmap in Section 11.

| # | Finding | Where | Severity |
| --- | --- | --- | --- |
| 1 | Password reset trusts an email address alone; no verification code or token | `controllers.js · resetPassword` | **Critical** |
| 2 | Search term is interpolated into a `RegExp`, so metacharacters are interpreted | `controllers.js · searchProfiles` | High |
| 3 | AI replies rendered through `marked` without sanitisation | `ChatAI.vue` | High |
| 4 | No rate limiting on `/api/ai-chat` or the auth endpoints | `server.js` | High |
| 5 | CORS is open to every origin (`origin: "*"`) | `server.js` | Medium |
| 6 | Profile read accepts any `userId`, exposing other users' documents | `controllers.js · getProfile` | Medium |
| 7 | Update handlers pass `req.body` straight to Mongoose without field allow-lists | `controllers.js · updateProfile, updateGoal` | Medium |
| 8 | List endpoints are unbounded; no pagination or result caps | `controllers.js · all list handlers` | Medium |
| 9 | AI session history is in-process memory; lost on restart, not shared across instances | `services.js · sessionHistory` | Medium |
| 10 | Client instruments such as notes and flashcards persist only in the browser | `HomePage.vue` | Low |
| 11 | Frontend and root README disagree on the deployment host for the API | `README.md`, `config.js` | Low |
| 12 | Root Dockerfile installs a shell toolchain and is not the project's application image | `Dockerfile` | Low |

*Table 14 — Consolidated engineering findings.*

---

## 10. Deployment and operations

The same code is deployable in three shapes, which is useful precisely because the three have different failure modes: a managed cloud teaches you cold starts, containers teach you state, and a cluster teaches you configuration.

![Figure 12 — Deployment topologies](md/img/fig_deploy.png)

*Figure 12 — Deployment topologies supported by the repository: managed cloud (Vercel + Atlas), a single-host compose stack, and Kubernetes manifests, alongside the local workflow.*

### 10.1 Managed cloud path

- **Frontend** — a Vue CLI production build deployed to Vercel; `VUE_APP_API_URL` is baked in at build time.
- **API** — `backend/vercel.json` routes every path to `src/server.js` as a serverless function, so the Express router runs unchanged.
- **Database** — MongoDB Atlas with a replicated cluster; the connection string arrives as an environment variable and is never committed.
- **CI** — `.github/workflows/deploy.yml` installs dependencies, pulls Vercel environment information, builds prebuilt artefacts and promotes them on a push to `main`.

### 10.2 Container path

```bash
# whole stack: frontend :8080, API :5000, MongoDB :27017
./build_app.sh            # or: docker compose up --build

backend/Dockerfile        FROM node:18, npm install, CMD npm start
frontend/.../Dockerfile   stage 1 node:18 builds the bundle
                          stage 2 nginx:alpine serves /usr/share/nginx/html
```

The frontend image is a two-stage build: the Vue CLI compiles the bundle in a Node stage, and only the static output is copied into an nginx image. That keeps the runtime image small and removes Node from the attack surface of the web tier.

### 10.3 Kubernetes path

The `kubernetes/` directory holds a deployment and a service for each tier plus a config map. The manifests are a starting point rather than a production configuration: they pin a single replica, mount code from a host path and do not yet define probes, resource limits, secrets or an ingress.

> ⚠️ **Operational gaps.** There is no centralised logging, no metrics endpoint beyond `/health`, and no alerting. Logs are stdout, which the managed hosts capture but the compose stack does not persist. A production readiness review would place structured logging and uptime checks ahead of the remaining features.

### 10.4 Delivery plan that produced this release

![Figure 13 — Delivery timeline](md/img/fig_timeline.png)

*Figure 13 — Twelve-week delivery plan reconstructed from the feature history, with the DevOps track running in parallel from week four.*

---

## 11. Conclusion, limitations and roadmap

### 11.1 What the project demonstrates

StudySync is a complete, coherent student product rather than a collection of demos. It demonstrates a working authenticated REST API, a documented contract, a MongoDB model that matches how students actually organise study, three external integrations isolated behind services, and a delivery pipeline that runs on free infrastructure. The frontend is broad without being incoherent: twelve functional areas share one visual language and one API client.

The strongest engineering decisions are the ones that constrain the system: putting all provider credentials behind the API, making `userId` part of every query filter, and keeping high-frequency instruments client-side. Each removes a category of bug rather than fixing an instance of one.

### 11.2 Honest limitations

- **No automated tests.** The absence of unit and end-to-end tests is the single largest risk to ongoing change; every refactor currently relies on manual verification.
- **Password reset without verification.** The flow can be abused to take over an account, and must be fixed before any public deployment.
- **Client instruments do not persist.** Notes, flashcards and tasks live in component memory, so they are lost on reload — the most common piece of user feedback.
- **No pagination or rate limiting.** Fine at student volumes, but both are prerequisites for wider release.
- **AI output is trusted.** Sanitisation and a content security policy are needed before the chat panel is exposed to untrusted prompts.
- **In-memory AI history** does not survive a restart or scale horizontally.

### 11.3 Prioritised roadmap

| Priority | Initiative | Why it matters | Effort |
| --- | --- | --- | --- |
| **P0** | Replace email-only reset with a signed, single-use token | Closes an account-takeover path | 2–3 days |
| **P0** | Escape search terms and validate request bodies with a schema layer | Removes regex injection and mass assignment | 2 days |
| P1 | Persist dashboard instruments to the API | Makes notes and flashcards survive a reload | 4–5 days |
| P1 | Sanitise AI Markdown and add a CSP | Hardens the highest-risk render path | 1–2 days |
| P1 | Rate limit auth and AI endpoints | Protects keys and hosting quotas | 1 day |
| P2 | Add unit tests for controllers and component tests for views | Makes the roadmap above safe to execute | 1–2 weeks |
| P2 | Paginate list endpoints and add server-side filtering | Keeps responses bounded as data grows | 3 days |
| P3 | Real-time study groups (WebSocket or SSE) | Turns groups from a record into a session tool | 1–2 weeks |
| P3 | Streaks, badges and weekly digests | Adds the retention loop the data model already supports | 1 week |

*Table 16 — Roadmap in priority order.*

### 11.4 Closing note

The project meets its stated objectives: a responsive authenticated SPA, a documented API, durable per-user academic records, three isolated integrations and reproducible deployment paths. What it lacks is the layer of rigour — tests, rate limits, verified recovery — that separates a strong student project from a service you would put in front of strangers. The roadmap above is therefore deliberately weighted toward hardening before features, and the first two items are small enough to complete in a single sprint.

---

## Appendix — rebuilding this report

The PDF and the figures are generated from source, so they can be refreshed after any code change:

```bash
pip install fpdf2 pillow pypdfium2     # or: pip install -r report/requirements.txt
python report/assets/make_diagrams.py  # redraws Figures 1–3, 11–13
python report/build_report.py          # measures the repo, writes StudySync_Project_Report.pdf
```

`build_report.py` reads `backend/routes/routes.js`, `backend/controllers/controllers.js`, `backend/models/models.js`, the package manifests and the client router, so the endpoint, handler, model, route and line counts in this document always describe the commit they were built from.

---

*Report generated from the StudySync repository at commit `2fb7d97`. Released under the MIT licence.*
