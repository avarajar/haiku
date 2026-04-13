# Monitoring Setup

## Datadog (APM + Infrastructure)

### Prerequisites
- Datadog account and API key
- Docker Compose

### Setup

1. Add your Datadog API key to `.env`:
   ```
   DD_API_KEY=your_api_key_here
   DD_ENV=production
   DD_VERSION=1.0.0
   ```

2. Start the Datadog agent alongside the app:
   ```bash
   docker compose -f docker-compose.yml -f monitoring/docker-compose.monitoring.yml up -d
   ```

3. The backend uses `ddtrace` for automatic Django, PostgreSQL, and Redis tracing.
   Traces appear in Datadog APM → Services → haiku-backend.

### What's monitored
- Django request traces (latency, error rate)
- PostgreSQL query performance
- Redis cache hit/miss
- Container CPU/memory metrics
- Custom business metrics via DogStatsD

## Sentry (Error Tracking)

See [sentry/README.md](sentry/README.md) for setup instructions.

### What's tracked
- Unhandled Python exceptions
- DRF API errors (4xx, 5xx)
- Performance issues (slow transactions)
