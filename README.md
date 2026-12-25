# FieldTrack

FieldTrack is a full-stack contractor management platform designed to simplify project planning, task tracking, and client management.

## Overview

FieldTrack provides a centralized workspace for contractors to monitor project progress, manage operational tasks, and organize client information through a responsive dashboard.

## Key Features

- Secure token-based authentication
- Interactive project management dashboard
- Project creation, editing, and deletion
- Task management and priority tracking
- Project progress monitoring
- Client information management
- Search and filtering
- Responsive user interface
- Django administration panel

## Technology Stack

### Frontend

- React
- JavaScript
- Vite
- CSS
- Lucide React

### Backend

- Python
- Django
- Django REST Framework
- SQLite
- Token Authentication

## Project Structure

```text
FieldTrack/
├── backend/
│   ├── config/
│   ├── core/
│   ├── manage.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── api.js
│   └── package.json
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.12 or newer
- Node.js 22.12 or newer (or a compatible newer version)
- npm
- Git

### Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the virtual environment.

Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

macOS / Linux:

```bash
source venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` as a template.

Generate a secure Django secret key and add it to `.env`:

```bash
python -c "from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())"
```

Run database migrations and create an administrator account:

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Backend URL: http://127.0.0.1:8000

Admin panel: http://127.0.0.1:8000/admin/

### Frontend Setup

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

Sign in using the account created during backend setup.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/login/ | User authentication |
| GET | /api/projects/ | Retrieve projects |
| GET | /api/tasks/ | Retrieve tasks |
| GET | /api/clients/ | Retrieve clients |

## Security

- Environment-based configuration
- Token-based API authentication
- Protected API endpoints
- Configurable CORS settings
- Sensitive files excluded from version control

## Project Status

Functional MVP developed as an independent portfolio project.

Sample project and client information is intended for demonstration purposes.

## Developer

**Hiba Hussieni**

Computer and Communication Engineer | Full-Stack Web Developer

Portfolio: https://hiba-hussieni-portfolio.vercel.app/

## Application Screenshots

### Login & Authentication

![FieldTrack Login](screenshots/login.png)

### Operations Dashboard

Monitor active projects, task completion rates, and overall operational progress.

![FieldTrack Dashboard](screenshots/dashboard.png)

### Project Management

Create, organize, and monitor projects with status tracking and progress indicators.

![FieldTrack Projects](screenshots/projects.png)

### Task Management

Manage tasks through a Kanban-style board with priority levels, deadlines, and status updates.

![FieldTrack Tasks](screenshots/tasks.png)

### Client Management

Manage client information and monitor associated projects.

![FieldTrack Clients](screenshots/clients.png)

