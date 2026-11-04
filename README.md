# StudySync - A Productivity and Study Companion App

Welcome to **StudySync**! StudySync is a productivity and study tool designed to help users stay organized and efficient, built with **Vue and Express**. It includes a variety of features such as Pomodoro timers, music recommendations, weather checks, flashcards, to-do lists, and AI chat assistance. It integrates third-party services like Spotify for music and OpenWeather for weather data.

![Vue.js](https://img.shields.io/badge/Vue.js-35495E?style=for-the-badge&logo=vue.js&logoColor=4FC08D)
![Vuetify](https://img.shields.io/badge/Vuetify-1867C0?style=for-the-badge&logo=vuetify&logoColor=AEDDFF)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vuex](https://img.shields.io/badge/Vuex-35495E?style=for-the-badge&logo=vue.js&logoColor=4FC08D)
![Vue Router](https://img.shields.io/badge/Vue_Router-35495E?style=for-the-badge&logo=vue.js&logoColor=4FC08D)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=for-the-badge&logo=axios&logoColor=white)
![Marked](https://img.shields.io/badge/Marked-000000?style=for-the-badge&logo=markdown&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=for-the-badge&logo=mongoose&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)
![bcrypt](https://img.shields.io/badge/bcrypt-338833?style=for-the-badge&logo=letsencrypt&logoColor=white)
![Spotify API](https://img.shields.io/badge/Spotify_API-1ED760?style=for-the-badge&logo=spotify&logoColor=white)
![OpenWeather API](https://img.shields.io/badge/OpenWeather_API-E96E50?style=for-the-badge&logo=weatherapi&logoColor=white)
![Google Gemini AI](https://img.shields.io/badge/Google_Gemini_AI-8E75B2?style=for-the-badge&logo=google&logoColor=white)
![Swagger](https://img.shields.io/badge/Swagger-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)
![OpenAPI](https://img.shields.io/badge/OpenAPI-6BA539?style=for-the-badge&logo=openapi-initiative&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Docker Compose](https://img.shields.io/badge/Docker_Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)
![Nginx](https://img.shields.io/badge/Nginx-009639?style=for-the-badge&logo=nginx&logoColor=white)
![Jenkins](https://img.shields.io/badge/Jenkins-D24939?style=for-the-badge&logo=jenkins&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=github-actions&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B32C3?style=for-the-badge&logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-F7B93E?style=for-the-badge&logo=prettier&logoColor=black)

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Live Deployment](#live-deployment)
- [UI Screenshots](#ui-screenshots)
- [Tech Stack](#tech-stack)
  - [Frontend](#frontend)
  - [Backend](#backend)
  - [DevOps & Deployment](#devops--deployment)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [File Structure](#file-structure)
- [API Documentation](#api-documentation)
  - [Table of API Endpoints](#table-of-api-endpoints)
  - [Backend Swagger Documentation](#backend-swagger-documentation)
  - [OpenAPI Specification](#openapi-specification)
  - [Example of Calling the Music Recommendation API](#example-of-calling-the-music-recommendation-api)
  - [Authentication](#authentication)
- [NGINX Configuration](#nginx-configuration)
- [Docker Configuration](#docker-configuration)
  - [Building the Docker Containers](#building-the-docker-containers)
- [Contributing](#contributing)
- [License](#license)
- [The Team](#the-team)

## Project Overview

StudySync combines everything a student needs into a single dashboard: focus timers, task tracking, revision tools, and an AI study assistant. The frontend (Vue + Vuetify) consumes a REST API (Express + MongoDB) and enriches it with third-party services:

| Service | Purpose |
| --- | --- |
| **Spotify API** | Mood-based music recommendations |
| **OpenWeather API** | City weather checks |
| **Google Gemini API** | AI chat assistant |
| **MongoDB** | Users, profiles, groups, sessions |
| **JWT** | Stateless authentication |

## Features

- **Pomodoro Timer**: A built-in timer for Pomodoro study sessions.
- **Music Recommendations**: Get music suggestions based on mood using Spotify.
- **Flashcards**: Create, manage, and study flashcards.
- **To-Do List**: Track study tasks and assignments.
- **Calculator**: A scientific calculator for quick calculations.
- **AI Chat**: Chat with an AI assistant for study tips, help, and queries.
- **Study Planner**: Plan and schedule your study sessions.
- **Study Resources**: Access curated study materials and resources.
- **Progress Tracking**: Monitor your study progress and achievements.
- **Learning Goals**: Set and track your learning goals.
- **Quiz Section**: Take quizzes to test your knowledge on various subjects.
- **Weather Check**: Check the weather for any city using OpenWeather.
- **Quick Notes**: Take and store quick notes for your studies.
- **Daily Motivation**: Receive motivational quotes to keep you going.
- **Study Tips**: Get study tips and advice for effective learning.
- **Study Groups**: Create groups and schedule shared study sessions.
- **User Authentication**: Register and login to access personalized features.
- **User Profile**: Craft your profile with study interests and goals.
- **Fully Responsive**: Works on all devices and screen sizes.

## Live Deployment

| Layer | URL |
| --- | --- |
| Frontend (Vercel) | [https://study-sync-app.vercel.app/](https://study-sync-app.vercel.app/) |
| Backend (Render) | [https://studysync-study-buddy-app.onrender.com](https://studysync-study-buddy-app.onrender.com/) |
| API Docs (Swagger) | `https://studysync-study-buddy-app.onrender.com/api-docs` |

> [!IMPORTANT]
> **Note**: The backend may take 2–3 minutes to spin up on first request. This is due to Render's free tier limits (0.1 CPU, 512MB RAM). Thank you for your patience!

## UI Screenshots

### Landing Page

<p align="center">
    <img src="img/landing_ui.png" alt="Landing Page UI" width="100%">
</p>

### Home Page (Dashboard)

<p align="center">
    <img src="img/home_ui.png" alt="Home Page UI" width="100%">
</p>

### Tools List

<p align="center">
    <img src="img/tools_ui.png" alt="Tools List UI" width="100%">
</p>

### Study Resources Page

<p align="center">
    <img src="img/resources_ui.png" alt="Study Resources UI" width="100%">
</p>

### Study Planner Page

<p align="center">
    <img src="img/study_planner_ui.png" alt="Study Planner UI" width="100%">
</p>

### Study Materials Page

<p align="center">
    <img src="img/study_materials_ui.png" alt="Study Materials UI" width="100%">
</p>

### Learning Goals Page

<p align="center">
    <img src="img/goals_ui.png" alt="Learning Goals UI" width="100%">
</p>

### Progress Tracking Page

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

## Tech Stack

### Frontend

| Technology | Role |
| --- | --- |
| **Vue.js** | JavaScript framework |
| **Vuetify** | Material Design component library |
| **Vue Router** | Client-side page navigation |
| **Vuex** | Global state management |
| **Axios** | HTTP requests to the REST API |
| **marked** | Markdown rendering for AI responses |
| **Webpack + Vue CLI** | Bundling and dev server |
| **Babel** | JavaScript compiler |
| **ESLint + Prettier** | Linting and formatting |
| **MDI + Roboto + Webfont Loader** | Icons and typography |

### Backend

| Technology | Role |
| --- | --- |
| **Node.js + Express.js** | REST API server |
| **MongoDB + Mongoose** | Database and ODM |
| **JWT** | Authentication tokens |
| **bcrypt** | Password hashing |
| **Spotify API** | Music recommendations |
| **OpenWeather API** | Weather data |
| **Google Gemini API** | AI chat |
| **Swagger + OpenAPI + JSDoc** | API documentation |

### DevOps & Deployment

| Technology | Role |
| --- | --- |
| **Git & GitHub** | Version control |
| **GitHub Actions / Jenkins** | CI/CD pipelines |
| **Docker & Docker Compose** | Containerization |
| **Kubernetes** | Container orchestration |
| **Nginx** | Reverse proxy & load balancer |
| **Vercel** | Frontend hosting |
| **Render** | Backend hosting |

## Architecture

```plaintext
┌──────────────────┐      HTTPS       ┌──────────────────┐
│  Vue + Vuetify   │ ───────────────► │  Nginx (proxy)   │
│  (Vercel)        │                  │  /  Express API  │
└──────────────────┘                  │  (Render/Docker) │
                                      └────────┬─────────┘
                                               │
                        ┌──────────────────────┼──────────────────────┐
                        │                      │                      │
                  ┌─────▼─────┐        ┌───────▼──────┐       ┌───────▼───────┐
                  │  MongoDB  │        │ Spotify API  │       │ OpenWeather / │
                  │           │        │              │       │ Gemini API    │
                  └───────────┘        └──────────────┘       └───────────────┘
```
## Getting Started

The project has two parts: a **frontend** (Vue + Vuetify) and a **backend** (Node + Express + MongoDB).

### Prerequisites

- Node.js **v16+** and npm
- MongoDB (local instance or MongoDB Atlas URI)
- API keys: Spotify, OpenWeather, Google Gemini

### 1. Clone the repository

```bash
git clone https://github.com/your-username/StudySync-Study-Buddy-App.git
cd StudySync-Study-Buddy-App
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
SPOTIFY_CLIENT_ID=<your-spotify-client-id>
SPOTIFY_CLIENT_SECRET=<your-spotify-client-secret>
OPENWEATHER_API_KEY=<your-openweather-api-key>
JWT_SECRET=<your-jwt-secret>
GEMINI_API_TOKEN=<your-gemini-api-token>
AI_INSTRUCTION=<your-ai-instruction>
MONGO_URI=<your-mongo-uri>
PORT=5000
```

Start the server:

```bash
npm start        # or: npm run dev  (nodemon)
```

The backend runs at `http://localhost:5000` and Swagger docs at `http://localhost:5000/api-docs`.

### 3. Set up the frontend

```bash
cd ../frontend
npm install
```

Create `frontend/.env`:

```env
VUE_APP_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run serve
```

Open `http://localhost:8080` (Vue CLI may pick `8081` if `8080` is busy — check the terminal output).

### 4. Explore the app

Use the Pomodoro timer, check the weather, get music recommendations, chat with the AI, create flashcards, and track your progress.

## File Structure

```plaintext
StudySync-Study-Buddy-App/
│
├── backend/                            # Backend (Node.js + Express)
│   ├── config/
│   │   └── db.js                       # Database connection
│   ├── swagger/
│   │   └── swagger.js                  # Swagger setup
│   ├── controllers/
│   │   └── controllers.js              # Request handlers
│   ├── middleware/
│   │   └── middleware.js               # JWT auth middleware
│   ├── models/
│   │   └── models.js                   # Mongoose models (User, Group, Session)
│   ├── routes/
│   │   └── routes.js                   # API route definitions
│   ├── services/
│   │   └── services.js                 # Spotify / Weather / Gemini helpers
│   ├── .env                            # Environment variables (not committed)
│   ├── app.js                          # Main backend application file
│   ├── package.json
│   └── package-lock.json
│
├── frontend/                           # Frontend (Vue.js + Vuetify)
│   ├── public/
│   │   ├── favicon.ico
│   │   └── index.html                  # HTML template
│   ├── src/
│   │   ├── assets/
│   │   │   ├── logo.png
│   │   │   └── logo.svg
│   │   ├── components/
│   │   │   ├── ChatAI.vue              # AI Chat component
│   │   │   ├── FooterComponent.vue     # Footer
│   │   │   ├── MusicRecommendation.vue # Music recommendations
│   │   │   ├── NavbarComponent.vue     # Navbar
│   │   │   ├── SearchProfiles.vue      # Profile search
│   │   │   ├── UserLogin.vue           # Login form
│   │   │   ├── UserRegister.vue        # Registration form
│   │   │   ├── UserProfile.vue         # Profile page
│   │   │   └── StudyGroup.vue          # Study groups
│   │   ├── plugins/
│   │   │   ├── webfontloader.js        # Webfont loader
│   │   │   ├── axios.js                # Axios instance
│   │   │   └── vuetify.js              # Vuetify setup
│   │   ├── store/
│   │   │   └── index.js                # Vuex store
│   │   ├── router/
│   │   │   └── index.js                # Vue Router
│   │   ├── views/
│   │   │   ├── HomePage.vue            # Home page
│   │   │   └── DashboardPage.vue       # Dashboard
│   │   ├── api.js                      # API service wrapper
│   │   ├── main.js                     # Vue entry point
│   │   └── App.vue                     # Root component
│   ├── .env                            # VUE_APP_API_URL
│   ├── babel.config.js
│   ├── jsconfig.json
│   ├── vue.config.js
│   ├── package.json
│   └── package-lock.json
│
├── docker/
│   ├── Dockerfile                      # Multi-stage image build
│   └── docker-compose.yml              # Frontend + backend + mongo services
│
├── nginx/
│   └── nginx.conf                      # Reverse proxy / load balancer config
│
├── img/                                # README screenshots
├── openapi.yaml                        # OpenAPI 3 specification
├── .env                                # Root env vars (Docker Compose)
├── README.md
└── package.json
```

## NGINX Configuration

The NGINX config lives in `nginx/nginx.conf` and reverse-proxies requests to the Express server:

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

## Docker Configuration

Docker files live in the `docker/` directory. Build and run everything (frontend, backend, MongoDB) with:

```bash
docker compose up --build
```

| Service | Port |
| --- | --- |
| Frontend | `http://localhost:8081` |
| Backend | `http://localhost:5000` |
| MongoDB | `27017` |

Stop the stack:

```bash
docker compose down
```
## API Documentation

All endpoints are served under the `/api` prefix.

### Table of API Endpoints

| Endpoint | Method | Auth | Description |
| --- | --- | --- | --- |
| `/api/auth/register` | POST | Public | Registers a new user with name, email, and password. |
| `/api/auth/login` | POST | Public | Authenticates the user and returns a JWT token. |
| `/api/profile/:userId?` | GET | JWT | Retrieves the profile data of the authenticated user. |
| `/api/profile` | PUT | JWT | Updates the profile information of the authenticated user. |
| `/api/search` | GET | JWT | Searches for user profiles based on the query. |
| `/api/weather` | GET | Public | Fetches weather data for a given city. |
| `/api/cities` | GET | Public | Provides city suggestions based on a query. |
| `/api/music` | GET | Public | Fetches music recommendations based on a mood. |
| `/api/groups` | POST | JWT | Creates a new study group. |
| `/api/groups/:groupId/sessions` | POST | JWT | Creates a new study session for the group. |
| `/api/ai-chat` | POST | JWT | Sends a message to the AI study assistant. |

### Backend Swagger Documentation

Swagger UI is available at `http://localhost:5000/api-docs` after starting the backend. It lists every endpoint, its parameters, and sample responses.

<p align="center">
  <img src="img/swagger_ui.png" alt="Swagger UI" width="100%">
</p>

### OpenAPI Specification

The spec is stored in `openapi.yaml` at the project root.

1. **View the docs** — Open [Swagger Editor](https://editor.swagger.io/) and upload/paste `openapi.yaml`.
2. **Test the API** — Import `openapi.yaml` into [Postman](https://www.postman.com/) (Import → Select file), or load it in [Swagger UI](https://swagger.io/tools/swagger-ui/).
3. **Generate a client library**

   ```bash
   npm install @openapitools/openapi-generator-cli -g
   openapi-generator-cli generate -i openapi.yaml -g <language> -o ./client
   ```

4. **Generate a server stub**

   ```bash
   openapi-generator-cli generate -i openapi.yaml -g <framework> -o ./server
   ```

5. **Run a mock server**

   ```bash
   npm install -g @stoplight/prism-cli
   prism mock openapi.yaml
   ```

6. **Validate the file** — Upload `openapi.yaml` to the [Swagger Validator](https://validator.swagger.io/).

### Example of Calling the Music Recommendation API

```bash
curl -X GET "http://localhost:5000/api/music?mood=happy" \
  -H "Accept: application/json"
```

Sample response:

```json
{
  "mood": "happy",
  "tracks": [
    {
      "name": "Happy",
      "artist": "Pharrell Williams",
      "url": "https://open.spotify.com/track/..."
    }
  ]
}
```

Supported `mood` values include `happy`, `calm`, `focused`, and `energetic`.

### Authentication

Public endpoints: `/api/auth/register`, `/api/auth/login`, `/api/weather`, `/api/cities`, `/api/music`.
All user-specific endpoints require a JWT returned by `/api/auth/login`:

```plaintext
Authorization: Bearer <your-jwt-token>
```

Example login request:

```bash
curl -X POST "http://localhost:5000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","password":"yourpassword"}'
```

## Contributing

Contributions are welcome!

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "feat: add your feature"`.
4. Push the branch: `git push origin feature/your-feature`.
5. Open a Pull Request describing your changes.

Please run `npm run lint` before submitting and keep PRs focused on a single change.

## License

This project is released under the **MIT License**. See the `LICENSE` file for details.

## The Team

StudySync is built and maintained by:

| Name | Role |
| --- | --- |
| **Shubham Maurya** | Project Lead & Full-Stack Developer |
| **Sunny Singh** | Backend Developer |
| **Kavita Sahu** | Frontend Developer |
| **Yuvraj Rao** | DevOps & Deployment |

### Connect

- **Shubham Maurya** — [GitHub](https://github.com/) · [LinkedIn](https://www.linkedin.com/)
- **Sunny Singh** — [GitHub](https://github.com/) · [LinkedIn](https://www.linkedin.com/)
- **Kavita Sahu** — [GitHub](https://github.com/) · [LinkedIn](https://www.linkedin.com/)
- **Yuvraj Rao** — [GitHub](https://github.com/) · [LinkedIn](https://www.linkedin.com/)

> Replace the placeholder GitHub/LinkedIn links with your team's real profiles.

---

We hope you enjoy using **StudySync**! For issues or feature requests, open an issue on the repository. Happy studying! 📚🚀

---

[Back to top](#studysync---a-productivity-and-study-companion-app)

