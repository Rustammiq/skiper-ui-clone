# OPERATIONS
Environments: dev (local), staging (Vercel preview), prod (Vercel).
Pipeline: PR -> CI green -> merge main -> deploy prod -> smoke tests.
Secrets: zie .env.example. Rollback: promote vorige Vercel build; DB restore zie RUNBOOKS.
