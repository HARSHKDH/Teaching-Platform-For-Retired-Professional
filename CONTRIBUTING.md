# Contributing to Vridhi

Thanks for your interest in Vridhi — a teaching platform that connects retired professionals with students. This guide covers local setup, the checks your change must pass, and how to submit a pull request.

## Prerequisites

- **Python 3.10+** (CI runs Python 3.12)
- **Node.js 20+** (CI runs Node.js 22)
- **npm**

## 1. Set up the backend (Django API)

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

The API is served at `http://127.0.0.1:8000/`.

Configuration is loaded with `python-dotenv`. Check `backend/vridhi/settings.py` for the environment variables it expects and provide them in a `.env` file if required. Do not commit your `.env` file.

## 2. Set up the frontend (React + Vite)

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

Vite prints the local URL (typically `http://localhost:5173`).

The frontend talks to the Django API. The base URL is configured in `frontend/src/api/index.js` and defaults to `/api`; set `VITE_API_BASE_URL` to point at a different backend. Keep both servers running, and make sure the backend's CORS settings (via `django-cors-headers`) allow the frontend origin.

## Checks to run before opening a pull request

These are the same checks the CI workflow runs.

**Backend** (from `backend/`):

```bash
python manage.py check
python manage.py test
```

**Frontend** (from `frontend/`):

```bash
npm run lint
npm run build
```

If a check fails, fix it before requesting review — the CI gate will block the merge otherwise.

## Branch and commit conventions

- Use kebab-case branch names, e.g. `fix/mentor-approval-redirect`, `docs/add-contributing-guide`.
- Write commit messages in the conventional-commit style already used in this repository:
  - `feat:` a new feature
  - `fix:` a bug fix
  - `docs:` documentation only
  - `ci:` workflow or build configuration
  - `refactor:` behaviour-preserving restructuring
  - `chore:` maintenance

Keep each pull request focused on one coherent change. Small, reviewable PRs are merged faster than sweeping rewrites.

## Pull request checklist

- [ ] The change is scoped to one concern.
- [ ] `python manage.py check` and `python manage.py test` pass from `backend/`.
- [ ] `npm run lint` and `npm run build` pass from `frontend/`.
- [ ] New behaviour is described in the PR body, with steps to verify it.
- [ ] No secrets, `.env` files, or credentials are committed.
- [ ] No real payment details or personal information are used in demos, screenshots, or test data — use synthetic mentor and student accounts.

## Where things live

```
backend/
  vridhi/          # Django project: settings + root URL config
  users/           # accounts and roles, incl. mentor and admin endpoints
  courses/         # courses, enrollment, and mentor course endpoints
  legacy/          # legacy projects
  mental_health/   # well-being features
  payments/        # payments module
frontend/
  src/pages/       # one page per feature (login, dashboards, live session, ...)
  src/components/  # shared components (e.g. VoiceTextarea)
  src/context/     # AuthContext — auth state
  src/api/         # API client for the Django backend
```

## Notes on scope

- The frontend preview is a frontend-only demo; complete mentorship workflows require the backend running.
- Payment gateway integration and the optional production dependencies listed in `backend/requirements.txt` are not required for local development.
- Live-session and payment behaviour depend on configuration — avoid relying on them in a public demonstration.

## Reporting issues

When opening an issue, include what you expected, what happened, and the steps to reproduce it. Screenshots or console output help a lot.

## License

By contributing, you agree that your contributions are licensed under the MIT licence (see [LICENSE](LICENSE)).
