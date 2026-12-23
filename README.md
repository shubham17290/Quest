<div align="center">

# 📚 Quest — A Productivity & Study Companion App

**Stay organized. Stay focused. Study smarter.**

A full-stack productivity and study companion built with **Vue.js** and **Express.js**, featuring Pomodoro timers, flashcards, study planning, quizzes, goal & progress tracking, AI chat assistance, music recommendations, weather checks, and much more — in the current **Luxury Emerald** UI.

[![Latest Release](https://img.shields.io/github/v/release/shubham17290/Quest?label=Release&color=34D399)](https://github.com/shubham17290/Quest/releases)
![Version](https://img.shields.io/badge/version-1.2.0-34D399)
[![License: MIT](https://img.shields.io/badge/License-MIT-D6B25E.svg)](LICENSE)
![Vue.js](https://img.shields.io/badge/Vue.js-3.5-4FC08D?logo=vue.js&logoColor=white)
![Vuetify](https://img.shields.io/badge/Vuetify-3.7-1867C0?logo=vuetify&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-Backend-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Containerized-2496ED?logo=docker&logoColor=white)

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Running the App](#-running-the-app)
- [Releases](#-releases)
- [UI Screenshots](#-ui-screenshots)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [File Structure](#-file-structure)
- [API Documentation](#-api-documentation)
- [NGINX Configuration](#-nginx-configuration)
- [Docker Configuration](#-docker-configuration)
- [The Team](#-the-team)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🚀 Overview

**Quest** is a productivity and study tool designed to help users stay organized and efficient. It bundles everything a student needs into a single, cohesive dashboard — timers, task tracking, flashcards, quizzes, planning tools, and an AI study assistant.

The app integrates several third-party services:

| Service | Purpose |
| --- | --- |
| **Spotify API** | Mood-based music recommendations |
| **OpenWeather API** | Real-time weather data by city |
| **Google Gemini API** | AI chat assistance and study help |

---

## ✨ Features

### 🎯 Focus & Productivity
- **Pomodoro Timer** — Built-in timer for structured Pomodoro study sessions.
- **To-Do List** — Track study tasks and assignments.
- **Study Planner** — Plan and schedule your study sessions.
- **Quick Notes** — Take and store quick notes for your studies.
- **Calculator** — Scientific calculator for quick calculations.

### 📚 Learning Tools
- **Flashcards** — Create, manage, and study flashcards.
- **Quiz Section** — Test your knowledge across various subjects.
- **Study Resources** — Access curated study materials and resources.
- **Study Materials** — Browse and organize your study material library.
- **Learning Goals** — Set and track your learning goals.
- **Progress Tracking** — Monitor your study progress and achievements.

### 🤖 Smart Assistance
- **AI Chat** — Chat with an AI assistant for study tips, help, and queries.
- **Music Recommendations** — Get music suggestions based on your mood via Spotify.
- **Weather Check** — Check the weather for any city using OpenWeather.
- **Daily Motivation** — Receive motivational quotes to keep you going.
- **Study Tips** — Get advice for more effective learning.

### 👤 Account & Community
- **User Authentication** — Register and log in to access personalized features.
- **User Profile** — Craft your profile with study interests and goals.
- **Profile Search** — Find other user profiles.
- **Study Groups** — Create and join collaborative study groups.

### 📱 Experience
- **Fully Responsive** — Works on all devices and screen sizes.
- **And More!** — Explore the app for additional features and tools.

---

## 🏃 Running the App

There is currently **no stable public deployment** — earlier public URLs no longer serve Quest (verified 23 Dec 2026), so please run it locally or with Docker:

| Component | Local URL |
| --- | --- |
| **Frontend** | `http://localhost:8080` (via `npm run serve`, exact port printed by Vue CLI) |
| **Backend API** | `http://localhost:5000` (`/api-docs` for Swagger UI) |
| **Docker stack** | `http://localhost:8080` (frontend), `http://localhost:5000` (backend) |

See [Getting Started](#-getting-started) and [Docker Configuration](#-docker-configuration) below.

---

## 🚀 Releases

See the [GitHub Releases page](https://github.com/shubham17290/Quest/releases) for downloadable source snapshots and full release notes.

**Latest: v1.2.0 (23 Dec 2026)**
- Luxury Emerald UI across landing, auth, dashboard, and every study tool page
- Study Planner, Quizzes, Progress Tracker, Goals, Study Materials, and Resources pages
- Forgot-password flow, hardened auth (rate limiting, password reset), and centralized API client
- Repository renamed to **Quest** (`github.com/shubham17290/Quest`) with refreshed README screenshots

---

## 🖼️ UI Screenshots

> Captured 23 Dec 2026 from a local build at 1440×900 (Luxury Emerald UI). Protected pages were captured from the signed-in workspace shell.

### Landing Page
<p align="center">
  <img src="img/landing_ui.png" alt="Landing Page UI" width="100%">
</p>

### Home Page (Dashboard)
<p align="center">
  <img src="img/home_ui.png" alt="Home Page / Dashboard UI" width="100%">
</p>

### Tools List
<p align="center">
  <img src="img/tools_ui.png" alt="Tools List UI" width="100%">
</p>

### Study Resources
<p align="center">
  <img src="img/resources_ui.png" alt="Study Resources UI" width="100%">
</p>

### Study Planner
<p align="center">
  <img src="img/study_planner_ui.png" alt="Study Planner UI" width="100%">
</p>

### Study Materials
<p align="center">
  <img src="img/study_materials_ui.png" alt="Study Materials UI" width="100%">
</p>

### Learning Goals
<p align="center">
  <img src="img/goals_ui.png" alt="Learning Goals UI" width="100%">
</p>

### Progress Tracking
<p align="center">
  <img src="img/progress_tracker_ui.png" alt="Progress Tracking UI" width="100%">
</p>

### Quiz Section
<p align="center">
  <img src="img/quiz_ui.png" alt="Quiz Section UI" width="100%">
</p>

### Login Page
<p align="center">
  <img src="img/login_ui.png" alt="Login Page UI" width="100%">
</p>

### Register Page
<p align="center">
  <img src="img/register_ui.png" alt="Register Page UI" width="100%">
</p>

### User Profile
<p align="center">
  <img src="img/profile_ui.png" alt="User Profile UI" width="100%">
</p>

### Forgot Password Page
<p align="center">
  <img src="img/forgot_ui.png" alt="Forgot Password Page UI" width="100%">
</p>

---

## 🛠️ Tech Stack

### Frontend

| Technology | Role |
| --- | --- |
| **Vue.js 3.5** | JavaScript framework |
| **Vuetify 3.7** | Material Design component library (Luxury Emerald theme) |
| **Vue Router 4** | Page navigation |
| **Vuex 4** | State management |
| **Axios** | HTTP requests |
| **marked** | Markdown rendering (for AI-generated responses) |
| **Webpack** | Module bundler |
| **Babel** | JavaScript compiler |
| **ESLint** | Code linter |
| **Prettier** | Code formatter |
| **Vue CLI** | Vue command-line interface |

### Backend

| Technology | Role |
| --- | --- |
| **Node.js + Express.js** | Server framework |
| **MongoDB** | Database |
| **JWT** | Authentication |
| **Spotify API** | Music recommendations |
| **OpenWeather API** | Weather data |
| **Gemini API** | AI chat functionality |
| **Swagger / OpenAPI** | API documentation & specification |
| **NGINX** | Reverse proxy & load balancer |

### DevOps & Deployment

| Technology | Role |
| --- | --- |
| **Git & GitHub** | Version control |
| **Docker** | Containerization |
| **Jenkins** | CI/CD pipeline |
| **Docker Compose** | Local full-stack run (frontend + backend + MongoDB) |
| **Vercel / Render** | Previous hosting targets (no stable public deployment at time of writing) |
| **Google Gemini / OpenWeather** | External service providers |

---

## 🏁 Getting Started

The project is split into two main parts: the **frontend** (Vue.js + Vuetify) and the **backend** (Node.js + Express + MongoDB).

### Prerequisites

- [Node.js](https://nodejs.org/) (v18+; backend `engines`) and npm
- [MongoDB](https://www.mongodb.com/) (local instance or Atlas URI)
- API keys for Spotify, OpenWeather, and Google Gemini

### 1. Clone the Repository

```bash
git clone https://github.com/shubham17290/Quest.git
cd Quest
```

### 2. Set Up the Backend

```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory (see [Environment Variables](#-environment-variables)), then start the server:

```bash
npm start
```

The backend will run at **`http://localhost:5000`**.

### 3. Set Up the Frontend

```bash
cd frontend/quest-app
npm install
```

Create a `.env` file in the frontend directory:

```env
VUE_APP_API_URL=http://localhost:5000/api
```

Start the development server:

```bash
npm run serve
```

Open **`http://localhost:8080`** in your browser to view the app.

> ℹ️ The exact port may vary if 8080 is busy — check the terminal output from Vue CLI for the correct URL.

### 4. Explore the App

Navigate through the app and try out the Pomodoro timer, weather checks, music recommendations, AI chat, flashcards, and more.

### 5. Contribute

Contributions are welcome! Fork the repository, make your changes, and submit a pull request.

---

## 🔐 Environment Variables

Create a `.env` file inside the `backend/` directory with the following keys:

| Variable | Description |
| --- | --- |
| `SPOTIFY_CLIENT_ID` | Spotify API client ID |
| `SPOTIFY_CLIENT_SECRET` | Spotify API client secret |
| `OPENWEATHER_API_KEY` | OpenWeather API key |
| `JWT_SECRET` | Secret used to sign JWT tokens |
| `GEMINI_API_TOKEN` | Google Gemini API token |
| `PORT` | Backend server port (default: `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `AI_INSTRUCTION` | System instruction/prompt for the AI assistant |

The frontend requires a single variable:

| Variable | Description |
| --- | --- |
| `VUE_APP_API_URL` | Base URL of the backend API (e.g. `http://localhost:5000/api`) |

---

## 📂 File Structure

```plaintext
Quest/
│
├── backend/                            # Backend (Node.js + Express)
│   ├── config/
│   │   └── db.js                       # Database connection
│   ├── swagger/
│   │   └── swagger.js                  # Swagger setup
│   ├── controllers/
│   │   └── controllers.js              # Main controller file
│   ├── middleware/
│   │   └── middleware.js               # Auth middleware to protect routes
│   ├── models/
│   │   └── models.js                   # Mongoose models (User, Group)
│   ├── routes/
│   │   └── routes.js                   # Route definitions
│   ├── services/
│   │   └── services.js                 # Helpers for AI, Weather, Spotify
│   ├── views/                          # Views (if using a templating engine)
│   ├── .env                            # Environment variables (not committed)
│   ├── app.js                          # Main backend application file
│   ├── package.json                    # Backend dependencies
│   └── package-lock.json               # Backend lock file
│
├── frontend/                           # Frontend (Vue.js + Vuetify)
│   ├── public/
│   │   ├── favicon.ico                 # App favicon
│   │   └── index.html                  # HTML template
│   ├── src/
│   │   ├── assets/
│   │   │   ├── logo.png                # App logo
│   │   │   └── logo.svg                # SVG logo
│   │   ├── components/
│   │   │   ├── ChatAI.vue              # AI Chat component
│   │   │   ├── FooterComponent.vue     # Footer component
│   │   │   ├── ForgotPassword.vue      # Forgot/reset password page
│   │   │   ├── LandingPage.vue         # Public landing page (route /)
│   │   │   ├── MusicRecommendation.vue # Music recommendation component
│   │   │   ├── NavbarComponent.vue     # Navbar component
│   │   │   ├── NotFound.vue            # 404 page
│   │   │   ├── SearchProfiles.vue      # Search profiles component
│   │   │   ├── UserLogin.vue           # User login component
│   │   │   ├── UserRegister.vue        # User registration component
│   │   │   ├── UserProfile.vue         # User profile component
│   │   │   └── StudyGroup.vue          # Study group component
│   │   ├── plugins/
│   │   │   ├── webfontloader.js        # Web font loader
│   │   │   ├── axios.js                # Axios setup
│   │   │   └── vuetify.js              # Vuetify setup
│   │   ├── store/
│   │   │   └── index.js                # Vuex store setup
│   │   ├── router/
│   │   │   └── index.js                # Vue Router setup
│   │   ├── views/
│   │   │   ├── HomePage.vue            # Dashboard workspace + study tools (route /home)
│   │   │   ├── DashboardPage.vue       # Dashboard view
│   │   │   ├── StudyMaterialsPage.vue  # Study materials (route /materials)
│   │   │   ├── QuizPage.vue            # Quizzes (route /quizzes)
│   │   │   ├── ProgressTrackerPage.vue # Progress tracker (route /progress)
│   │   │   ├── GoalsPage.vue           # Learning goals (route /goals)
│   │   │   ├── StudyPlannerPage.vue    # Study planner (route /planner)
│   │   │   └── ResourcesPage.vue       # Study resources (route /resources)
│   │   ├── api.js                      # API service for HTTP requests
│   │   ├── main.js                     # Main Vue application file
│   │   └── App.vue                     # Root Vue component
│   ├── .env                            # Frontend environment variables
│   ├── babel.config.js                 # Babel configuration
│   ├── jsconfig.json                   # JavaScript configuration
│   ├── vue.config.js                   # Vue configuration
│   ├── package.json                    # Frontend dependencies
│   └── package-lock.json               # Frontend lock file
│
├── .env                                # Root environment variables (API keys/secrets)
├── README.md                           # This README file
└── package.json                        # Root package.json for the entire project
```

---

## 📡 API Documentation

### Authentication

All protected endpoints require a JWT in the `Authorization` header:

```plaintext
Authorization: Bearer <your-jwt-token>
```

### Endpoints

| Endpoint | Method | Description |
| --- | --- | --- |
| `/auth/register` | `POST` | Registers a new user with name, email, and password. |
| `/auth/login` | `POST` | Authenticates the user and returns a JWT token. |
| `/auth/verify-email` | `POST` | Requests a password-reset link (email). |
| `/auth/reset-password` | `POST` | Resets the password using a secure reset token. |
| `/profile/:userId?` | `GET` | Retrieves the profile data of the authenticated user. |
| `/profile` | `PUT` | Updates the profile information of the authenticated user. |
| `/search` | `GET` | Searches for user profiles based on the query. |
| `/weather` | `GET` | Fetches weather data for a given city. |
| `/groups` | `POST` | Creates a new study group. |
| `/groups/:groupId/sessions` | `POST` | Creates a new study session for the group. |
| `/cities` | `GET` | Provides city suggestions based on a query. |
| `/music` | `GET` | Fetches music recommendations based on a mood. |
| `/ai-chat` | `POST` | Allows users to chat with the AI for study assistance. |

### Swagger UI

Interactive API docs are served at **`http://localhost:5000/api-docs`** once the backend is running. Swagger provides a detailed overview of endpoints, request parameters, and response data.

<p align="center">
  <img src="img/swagger_ui.png" alt="Swagger UI" width="100%">
</p>

### Working with the OpenAPI Specification

The project ships an `openapi.yaml` file describing the full API.

<details>
<summary><strong>1. View the API documentation</strong></summary>

- Open [Swagger Editor](https://editor.swagger.io/).
- Upload `openapi.yaml` or paste its contents.
- Visualize and interact with the API documentation.
</details>

<details>
<summary><strong>2. Test the API</strong></summary>

- **Postman:** Open Postman → Import → Select `openapi.yaml` → test endpoints directly.
- **Swagger UI:** Provide the file URL or upload it to view and test endpoints.
</details>

<details>
<summary><strong>3. Generate client libraries</strong></summary>

```bash
npm install @openapitools/openapi-generator-cli -g
openapi-generator-cli generate -i openapi.yaml -g <language> -o ./client
```

Replace `<language>` with your desired programming language.
</details>

<details>
<summary><strong>4. Generate server stubs</strong></summary>

```bash
openapi-generator-cli generate -i openapi.yaml -g <framework> -o ./server
```

Replace `<framework>` with your desired framework.
</details>

<details>
<summary><strong>5. Run a mock server</strong></summary>

```bash
npm install -g @stoplight/prism-cli
prism mock openapi.yaml
```
</details>

<details>
<summary><strong>6. Validate the OpenAPI file</strong></summary>

Use the [Swagger Validator](https://validator.swagger.io/) — upload `openapi.yaml` or paste its contents to check for errors.
</details>

---

## 🌐 NGINX Configuration

The reverse-proxy configuration lives in `nginx/nginx.conf`:

```nginx
server {
    listen 80;
    server_name localhost;

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

This listens on port `80` and forwards all incoming requests to the backend server running at `http://localhost:5000`.

---

## 🐳 Docker Configuration

The stack is defined by the root `docker-compose.yml` (frontend + backend + MongoDB), with Dockerfiles at `frontend/quest-app/Dockerfile` and `backend/Dockerfile`.

### Build & Run the Containers

```bash
docker compose up --build
```

Once the containers are up, the frontend is available at **`http://localhost:8080`**, the backend API at **`http://localhost:5000`**, and MongoDB at port `27017`.

### Published Container Images

Every release also publishes prebuilt images to the GitHub Container Registry (visible under [Packages](https://github.com/shubham17290?tab=packages)):

| Image | Pull |
| --- | --- |
| **Frontend** | `docker pull ghcr.io/shubham17290/quest-frontend:latest` |
| **Backend** | `docker pull ghcr.io/shubham17290/quest-backend:latest` |

---

## 👥 The Team

| Name | Role |
| --- | --- |
| **Shubham Maurya** | Project Lead & Full-Stack Developer |
| **Sunny Singh** | Backend Developer |
| **Kavita Sahu** | Frontend Developer |
| **Yuvraj Rao** | DevOps & Deployment |

### Connect

- **Shubham Maurya** — [GitHub](https://github.com/shubham17290) · [LinkedIn](https://www.linkedin.com/in/shubham-maurya-99325b380) · [Portfolio](https://shubham-maurya-seven.vercel.app)

---

## 🤝 Contributing

Contributions, issues, and feature requests are welcome. Please read the
[Contributing Guide](.github/CONTRIBUTING.md) and
[Code of Conduct](.github/CODE_OF_CONDUCT.md) before opening a pull request.
For security issues, see the [Security Policy](.github/SECURITY.md).

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">

We hope you enjoy using **Quest**! For issues or feature requests, open an issue on the repository.

**Happy studying!** 📚🚀

[⬆ Back to top](#-quest--a-productivity--study-companion-app)

</div>
