# Sentry Setup

## Create a Sentry Project

1. Go to https://sentry.io and create an account or log in.
2. Create a new project → select **Django**.
3. Copy the **DSN** from the project settings.

## Configure

Add the DSN to your `.env` file:

```
SENTRY_DSN=https://<key>@<org>.ingest.sentry.io/<project>
```

The Django backend (`haiku_project/settings.py`) automatically initializes Sentry with:
- Error capture
- Performance monitoring (traces_sample_rate=0.1 in production)
- Django integration (request data, SQL queries)

## Alerts

Set up the following alerts in Sentry:
- **Error rate spike** — alert when errors > 10/min
- **New issue** — notify on first occurrence of any new error
- **Performance regression** — alert when p95 latency exceeds 1s

## Environments

Sentry uses the `DD_ENV` env var (mapped to `SENTRY_ENVIRONMENT`) to separate production, staging, and development errors.
