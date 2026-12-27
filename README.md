# Vridhi — Teaching Platform for Retired Professionals

## Quick review

[![CI](https://github.com/HARSHKDH/Teaching-Platform-For-Retired-Professional/actions/workflows/ci.yml/badge.svg)](https://github.com/HARSHKDH/Teaching-Platform-For-Retired-Professional/actions/workflows/ci.yml) · [Workflow results and preview artifacts](https://github.com/HARSHKDH/Teaching-Platform-For-Retired-Professional/actions/workflows/ci.yml) · [Author portfolio](https://harshkdh.github.io/)

**Verification:** Django checks/test runner, frontend lint reporting and production build. Existing lint findings are reported as advisory and do not block the independent build.

**Demo scope:** Frontend preview only; complete mentorship workflows require the backend. When a preview job succeeds, its screenshot is available under the workflow run’s Artifacts section.

### Application screenshot

![Vridhi landing page](docs/screenshots/vridhi.jpg)

Actual browser capture from [this CI run](https://github.com/HARSHKDH/Teaching-Platform-For-Retired-Professional/actions/runs/52137322410). This captures the frontend; full mentorship flows require the backend.

### Reproduce locally

Requirements: Node.js 22 + Python 3.12. Run from the repository root; see the detailed setup below for environment variables and backend configuration.

```bash
cd frontend
npm ci
npm run build
npm run dev
```


Vridhi is an intergenerational ed-tech platform that connects retired professionals with students. It turns decades of industry experience into Legacy Courses and live mentorship — giving students real-world guidance, and giving retired professionals a meaningful, socially engaged way to keep contributing after retirement.

## Why it exists

- **Students** often graduate with theory but little exposure to how industries actually work day to day.
- **Retired professionals** carry decades of hard-won, practical experience — but retirement often removes the audience and routine that came with the job, which contributes to isolation.

Vridhi tackles both problems with one connection: retired professionals become mentors who teach and guide, while students learn directly from people who have done the work. Wisdom meets curiosity for lifelong growth.

## Features

### Mentors (retired professionals)
- **Signup with verification** — new mentor accounts go through a verification step (the *Pending Verification* page) before they are fully active; admins approve them from the *Admin Panel*.
- **Mentor dashboard and profile** — manage courses and your public mentor profile.
- **Course creation** — publish courses through the mentor-facing course endpoints.
- **Live sessions** — host real-time sessions for students in the *Live Session Room*.
- **Legacy Projects** — turn career-long work into shareable content.

### Students
- **Signup / login** with JWT-based authentication.
- **Browse and enroll in courses** from the student dashboard.
- **Join live mentorship sessions.**
- **Library** — browse the platform's collected resources.
- **Reverse mentoring** — students mentor retired professionals in return.
- **Vent Room** — a dedicated space to express feelings and decompress.

### Admins
- **Admin panel** — review pending mentor signups and manage the platform.

### Platform-wide
- **Sahayak** — an in-app helper page (the name is Hindi for assistant).
- **Voice input** — the `VoiceTextarea` component lets users dictate text instead of typing.
- **Payments module** — a backend app is in place; gateway integration is listed as an optional production dependency in `backend/requirements.txt`.

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React + Vite, React Context for auth state, plain CSS |
| Backend | Django 5 + Django REST Framework |
| Auth | JWT via `djangorestframework-simplejwt` |
| Database | SQLite (Django's default) — PostgreSQL optional for production |
| Supporting | `django-cors-headers` (CORS), `Pillow` (image handling), `python-dotenv` (configuration) |

## Architecture

```mermaid
flowchart LR
    A[React / Vite interface] --> B[Django REST API]
    B --> C[JWT and role-based accounts]
    B --> D[Courses and mentorship]
    B --> E[Legacy and well-being modules]
    B --> F[(Database)]
```

## Project structure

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

## Getting started

### Prerequisites
- Python 3.10+
- Node.js 20+ (latest LTS recommended)
- npm

### 1. Backend (Django API)

```bash
cd backend
python -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser  # optional, for Django's built-in admin
python manage.py runserver
```

The API is now served at `http://127.0.0.1:8000/`.

Run the backend test suite with:

```bash
python manage.py test
```

> **Configuration:** the backend uses `python-dotenv`. Check `backend/vridhi/settings.py` for the environment variables it expects and provide them in a `.env` file if required.

### 2. Frontend (React + Vite)

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Vite prints the local URL (typically `http://localhost:5173`). Other useful scripts:

```bash
npm run lint    # ESLint
npm run build   # production build
```

The frontend talks to the Django API. The API base URL is configured in `frontend/src/api/index.js`, so keep both servers running and make sure the backend's CORS settings (via `django-cors-headers`) allow the frontend origin.

## Usage example

A typical journey through the platform:

**Mentor (retired professional)**
1. Sign up from the *Signup* page as a mentor.
2. Wait on the *Pending Verification* screen while an admin approves the account.
3. Once verified, open the *Mentor Dashboard*, complete the *Mentor Profile*, and create a course or Legacy Project.
4. Host a live session that enrolled students can join.

**Student**
1. Sign up as a student and log in.
2. Browse courses from the *Student Dashboard* and enroll.
3. Join the mentor's live session in the *Live Session Room*.
4. Between sessions, explore the *Library*, *Reverse Mentoring*, *Vent Room*, and *Sahayak* pages.

**Admin**
1. Log in and open the *Admin Panel*.
2. Review and approve pending mentor signups.

## Production notes

`backend/requirements.txt` lists optional production dependencies (currently commented out): PostgreSQL (`psycopg2-binary`), a payment gateway (`razorpay`), AWS S3 (`boto3`), and Celery + Redis for async tasks. None of these are needed to run the project locally.

## License

MIT — see [LICENSE](LICENSE).


## Local verification

Use synthetic mentor and student accounts to test sign-up, approval, course enrollment and navigation. Run `python manage.py check` and `python manage.py test` from `backend`, then `npm run lint` and `npm run build` from `frontend`. Payment and live-session behavior depend on configuration; do not use real payment or personal information in a public demonstration.
