# haiku

A haiku project — React 19 frontend with a Django 5.1 backend, PostgreSQL, and Redis, all orchestrated with Docker Compose.

## Tech Stack

| Layer          | Technology                        |
|----------------|-----------------------------------|
| Frontend       | React 19, TypeScript, Vite, Tailwind CSS, Redux |
| Backend        | Django 5.1, Python                |
| Database       | PostgreSQL                        |
| Cache          | Redis                             |
| Containerization | Docker, Docker Compose          |
| CI/CD          | GitHub Actions                    |
| Cloud          | AWS                               |
| Observability  | Datadog                           |
| Error Tracking | Sentry                            |

## Project Structure

```
haiku/
├── frontend/          # React 19 + Vite + TypeScript + Tailwind + Redux
├── backend/           # Django 5.1 REST API
├── database/          # DB migrations and seed scripts
├── monitoring/        # Datadog and Sentry configuration
├── docker-compose.yml
├── docker-compose.override.yml
├── Makefile
└── .github/workflows/ # CI/CD pipelines
```

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) >= 24
- [Docker Compose](https://docs.docker.com/compose/) >= 2.20
- [Node.js](https://nodejs.org/) >= 20 (for local frontend dev)
- [Python](https://www.python.org/) >= 3.12 (for local backend dev)
- [Make](https://www.gnu.org/software/make/)

## Quick Start with Docker Compose

```bash
# Copy environment variables
cp .env.example .env

# Build and start all services
make build
make up

# Run database migrations
make migrate

# (Optional) Seed sample data
make seed
```

Frontend: http://localhost:5173  
Backend API: http://localhost:8000  
Django Admin: http://localhost:8000/admin

## Local Development

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Requires `VITE_API_URL` set in `frontend/.env`.

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python manage.py migrate
python manage.py runserver
```

Requires a running PostgreSQL and Redis instance (use `make up` with only the DB services, or run them locally).

## Environment Variables

Copy `.env.example` to `.env` and fill in values before running.

| Variable                  | Description                               | Default / Example             |
|---------------------------|-------------------------------------------|-------------------------------|
| `DEBUG`                   | Django debug mode                         | `True`                        |
| `SECRET_KEY`              | Django secret key                         | `changeme`                    |
| `ALLOWED_HOSTS`           | Comma-separated list of allowed hosts     | `localhost,127.0.0.1`         |
| `DATABASE_URL`            | PostgreSQL connection URL                 | `postgres://user:pass@db/haiku` |
| `REDIS_URL`               | Redis connection URL                      | `redis://redis:6379/0`        |
| `CORS_ALLOWED_ORIGINS`    | Comma-separated CORS origins              | `http://localhost:5173`       |
| `SENTRY_DSN`              | Sentry DSN for error tracking             | _(empty disables Sentry)_     |
| `DATADOG_API_KEY`         | Datadog API key                           |                               |
| `DATADOG_APP_KEY`         | Datadog application key                   |                               |
| `VITE_API_URL`            | Backend API URL (frontend)                | `http://localhost:8000`       |
| `AWS_ACCESS_KEY_ID`       | AWS access key                            |                               |
| `AWS_SECRET_ACCESS_KEY`   | AWS secret key                            |                               |
| `AWS_DEFAULT_REGION`      | AWS region                                | `us-east-1`                   |

## API Endpoints

Base URL: `/api/v1`

### Items

| Method | Endpoint           | Description          |
|--------|--------------------|----------------------|
| GET    | `/items/`          | List all items       |
| POST   | `/items/`          | Create a new item    |
| GET    | `/items/{id}/`     | Retrieve an item     |
| PUT    | `/items/{id}/`     | Update an item       |
| PATCH  | `/items/{id}/`     | Partial update       |
| DELETE | `/items/{id}/`     | Delete an item       |

### Item Schema

```json
{
  "id": 1,
  "title": "string (required)",
  "description": "string (optional)",
  "completed": false
}
```

### Health Check

| Method | Endpoint      | Description        |
|--------|---------------|--------------------|
| GET    | `/health/`    | Service health     |

## Make Targets

```bash
make up              # Start all services
make down            # Stop all services
make build           # Build Docker images
make logs            # Tail logs for all services
make migrate         # Run Django migrations
make seed            # Seed sample data
make test-backend    # Run pytest
make test-frontend   # Run frontend tests
make lint            # Lint all code
make shell-backend   # Open Django shell
make shell-db        # Open psql shell
```

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make your changes and add tests.
4. Ensure lint and tests pass: `make lint && make test-backend && make test-frontend`
5. Commit with a descriptive message.
6. Open a pull request against `main`.

Pull request CI checks lint, tests, and Docker build. All checks must pass before merge.
