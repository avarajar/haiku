# Database — haiku

PostgreSQL 16 primary store and Redis 7 cache layer.

## Directory layout

```
database/
├── init/
│   ├── 01_create_tables.sql   # items table + updated_at trigger
│   └── 02_create_indexes.sql  # single-column, FTS, and composite indexes
└── redis/
    └── redis.conf             # production-ready Redis configuration
```

## PostgreSQL

### Schema

The `items` table mirrors the Django model exactly:

| Column        | Type           | Constraints              |
|---------------|----------------|--------------------------|
| id            | BIGSERIAL      | PRIMARY KEY              |
| title         | VARCHAR(255)   | NOT NULL                 |
| description   | TEXT           | nullable                 |
| completed     | BOOLEAN        | NOT NULL, DEFAULT FALSE  |
| created_at    | TIMESTAMPTZ    | NOT NULL, DEFAULT NOW()  |
| updated_at    | TIMESTAMPTZ    | NOT NULL, auto-updated   |

`updated_at` is kept current by a `BEFORE UPDATE` trigger — no application-level work required.

### Indexes

| Index                             | Purpose                              |
|-----------------------------------|--------------------------------------|
| `idx_items_completed`             | Filter by completion status          |
| `idx_items_created_at`            | Default DESC sort                    |
| `idx_items_title_fts`             | Full-text search on title            |
| `idx_items_description_fts`       | Full-text search on description      |
| `idx_items_completed_created_at`  | Dashboard: active items by recency   |

### Running init scripts manually

```bash
psql -h localhost -U $POSTGRES_USER -d $POSTGRES_DB \
    -f database/init/01_create_tables.sql \
    -f database/init/02_create_indexes.sql
```

Docker Compose mounts `database/init/` into `/docker-entrypoint-initdb.d/`, so scripts run automatically on first container start.

### Environment variables

```
POSTGRES_DB       haiku
POSTGRES_USER     haiku
POSTGRES_PASSWORD <secret>
DATABASE_URL      postgres://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
```

## Redis

### Configuration highlights

- `maxmemory 256mb` with `allkeys-lru` eviction — suitable for a cache workload.
- AOF enabled (`appendfsync everysec`) for durability without heavy write overhead.
- RDB snapshots retained as a secondary backup.
- `FLUSHALL`, `FLUSHDB`, and `DEBUG` commands disabled in production.
- `CONFIG` renamed to `CONFIG_7f3a9b2e` — update your app's Redis client if it calls CONFIG directly.

### Authentication

Uncomment and set `requirepass` in `redis.conf`, or pass `REDIS_PASSWORD` and configure the client:

```
REDIS_URL  redis://:${REDIS_PASSWORD}@redis:6379/0
```

### Connecting

```bash
redis-cli -h localhost -p 6379 ping
```

## Docker Compose services

Both services are defined in `docker-compose.yml` at the project root. To start only the data stores:

```bash
docker compose up -d db redis
```

Data is persisted in named volumes `postgres_data` and `redis_data`.
