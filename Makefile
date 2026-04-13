.PHONY: up down build logs migrate seed test-backend test-frontend lint \
        shell-backend shell-db help

COMPOSE = docker compose
BACKEND_SERVICE = backend
DB_SERVICE = db

# ── Lifecycle ─────────────────────────────────────────────────────────────────

## Start all services in detached mode
up:
	$(COMPOSE) up -d

## Stop and remove containers
down:
	$(COMPOSE) down

## Build (or rebuild) all Docker images
build:
	$(COMPOSE) build

## Tail logs from all services (Ctrl-C to exit)
logs:
	$(COMPOSE) logs -f

# ── Database ──────────────────────────────────────────────────────────────────

## Run Django database migrations
migrate:
	$(COMPOSE) exec $(BACKEND_SERVICE) python manage.py migrate

## Seed the database with sample data
seed:
	$(COMPOSE) exec $(BACKEND_SERVICE) python manage.py loaddata fixtures/seed.json

# ── Tests ─────────────────────────────────────────────────────────────────────

## Run the backend test suite with pytest
test-backend:
	$(COMPOSE) exec $(BACKEND_SERVICE) pytest --tb=short -q

## Run the frontend test suite
test-frontend:
	$(COMPOSE) exec frontend npm run test -- --run

# ── Code Quality ──────────────────────────────────────────────────────────────

## Lint backend (ruff) and frontend (eslint)
lint:
	$(COMPOSE) exec $(BACKEND_SERVICE) ruff check .
	$(COMPOSE) exec frontend npm run lint

# ── Shells ────────────────────────────────────────────────────────────────────

## Open a Django shell inside the backend container
shell-backend:
	$(COMPOSE) exec $(BACKEND_SERVICE) python manage.py shell

## Open a psql shell inside the database container
shell-db:
	$(COMPOSE) exec $(DB_SERVICE) psql -U $${POSTGRES_USER:-haiku} -d $${POSTGRES_DB:-haiku}

# ── Help ──────────────────────────────────────────────────────────────────────

## Show this help message
help:
	@printf "\nUsage: make <target>\n\n"
	@awk '/^##/{doc=substr($$0,4)} /^[a-zA-Z_-]+:/{if(doc) printf "  %-20s %s\n", $$1, doc; doc=""}' $(MAKEFILE_LIST)
	@printf "\n"

.DEFAULT_GOAL := help
