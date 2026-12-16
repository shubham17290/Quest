# Contributing to StudySync

Thanks for your interest in contributing! Please take a moment to read this guide.

## Getting Started

1. Fork the repository and clone your fork:

   ```bash
   git clone https://github.com/<your-username>/StudySync.git
   cd StudySync
   ```

2. Install dependencies for the part you are working on:

   ```bash
   # Frontend
   cd frontend/study-sync-app && npm ci

   # Backend
   cd backend && npm install
   ```

3. Create a new branch from `main`:

   ```bash
   git checkout main
   git checkout -b feat/my-improvement
   ```

## Workflow

- **Code style**: The frontend uses ESLint. Run `npm run lint` in
  `frontend/study-sync-app` before opening a pull request.
- **Design system**: Frontend styles use the Luxury Emerald tokens in
  `frontend/study-sync-app/src/assets/styles.css` and the matching Vuetify
  theme in `src/plugins/vuetify.js`. Reuse tokens instead of hard-coding
  colors, spacing, or radii.
- **Verification**: Run `npm run build` in `frontend/study-sync-app` and
  confirm it passes. There is no automated test suite yet, so describe any
  manual verification in your pull request.
- **Commit messages**: Use [Conventional Commits](https://www.conventionalcommits.org).

  ```bash
  feat: add profile header sticky behavior
  fix: prevent overflow on long words
  docs: update onboarding README
  ```

## Pull Requests

1. Push your branch to your fork:

   ```bash
   git push -u origin feat/my-improvement
   ```

2. Open a PR against `main` and fill out the PR template.
3. Ensure the frontend build and lint pass.
4. Respond to review feedback — thank you!
