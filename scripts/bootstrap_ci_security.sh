#!/usr/bin/env bash
set -euo pipefail

ROOT="$(pwd)"
say() { printf "\n\033[1m%s\033[0m\n" "$*"; }
mkf() { # write file if missing
  local path="$1"; shift
  if [ -f "$path" ]; then echo "skip: $path bestaat al"; return 0; fi
  mkdir -p "$(dirname "$path")"
  cat > "$path" <<'EOF'
$CONTENT
EOF
  echo "made: $path"
}

replace_content() { # poor-man template replace for $CONTENT
  perl -0777 -pe "s/\\\$CONTENT\\n/${1//\//\\/}\n/g" -i "$2"
}

ensure_file() {
  local path="$1" content="$2"
  local tmp="$ROOT/.tmp_file_gen"
  printf "%s" "$SCRIPT_SKELETON" > "$tmp"
  replace_content "$content" "$tmp"
  bash "$tmp" "$path"
  rm -f "$tmp"
}

SCRIPT_SKELETON='#!/usr/bin/env bash
set -euo pipefail
path="$1"
mkdir -p "$(dirname "$path")"
if [ -f "$path" ]; then echo "skip: $path bestaat al"; exit 0; fi
cat > "$path" <<'"'"'EOF'"'"'
$CONTENT
EOF
echo "made: $path"
'

say "Husky quick-fix (optioneel)"
if [ -f ".husky/pre-commit" ]; then
  sed -i '' '/husky.sh/d' .husky/pre-commit 2>/dev/null || true
fi

say "Workflows & Dependabot"
ensure_file ".github/workflows/build.yml" "$(cat <<'YAML'
name: Build
on:
  push: { branches: [ main ] }
  pull_request: { branches: [ main ] }
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run type-check --if-present
      - run: npm run lint --if-present
      - run: npm run build
YAML
)"

ensure_file ".github/workflows/test.yml" "$(cat <<'YAML'
name: Unit Tests
on:
  pull_request: { branches: [ main ] }
  workflow_dispatch:
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm test --if-present
YAML
)"

ensure_file ".github/workflows/lint.yml" "$(cat <<'YAML'
name: Lint
on:
  pull_request: { branches: [ main ] }
  workflow_dispatch:
jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run lint
YAML
)"

ensure_file ".github/workflows/typecheck.yml" "$(cat <<'YAML'
name: Type Check
on:
  pull_request: { branches: [ main ] }
  workflow_dispatch:
jobs:
  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - run: npm run type-check
YAML
)"

ensure_file ".github/workflows/e2e.yml" "$(cat <<'YAML'
name: E2E (Playwright)
on:
  pull_request: { branches: [ main ] }
  workflow_dispatch:
jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20, cache: npm }
      - run: npm ci
      - name: Install Playwright Browsers
        run: npx playwright install --with-deps
      - name: Build & Start
        run: |
          npm run build --if-present
          npm run start & sleep 5
      - name: Run E2E
        run: npx playwright test --reporter=dot
YAML
)"

ensure_file ".github/dependabot.yml" "$(cat <<'YAML'
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    schedule: { interval: daily }
    open-pull-requests-limit: 10
  - package-ecosystem: github-actions
    directory: /
    schedule: { interval: weekly }
YAML
)"

say "Issue & PR templates"
ensure_file ".github/ISSUE_TEMPLATE/bug_report.yml" "$(cat <<'YML'
name: Bug report
description: Meld een bug of regressie
labels: [bug]
body:
  - type: textarea
    id: what-happened
    attributes: { label: Wat gebeurde er?, placeholder: Beschrijving... }
    validations: { required: true }
  - type: textarea
    id: steps
    attributes: { label: Stappen om te reproduceren, placeholder: 1) ... 2) ... }
  - type: input
    id: url
    attributes: { label: URL/Route, placeholder: /dashboard/... }
  - type: dropdown
    id: severity
    attributes: { label: Ernst, options: [ "P1 kritiek", "P2", "P3 laag" ] }
YML
)"
ensure_file ".github/ISSUE_TEMPLATE/feature_request.yml" "$(cat <<'YML'
name: Feature request
description: Vraag een nieuwe feature of verbetering aan
labels: [enhancement]
body:
  - type: textarea
    id: summary
    attributes: { label: Korte omschrijving, placeholder: Wat wil je bereiken? }
    validations: { required: true }
  - type: textarea
    id: details
    attributes: { label: Details / Acceptatiecriteria, placeholder: Als gebruiker wil ik ... zodat ... }
  - type: dropdown
    id: priority
    attributes: { label: Prioriteit, options: [ Hoog, Midden, Laag ] }
YML
)"
ensure_file ".github/ISSUE_TEMPLATE/tech_task.yml" "$(cat <<'YML'
name: Tech task
description: Technische taak (refactor, infra, tests)
labels: [chore]
body:
  - type: textarea
    id: scope
    attributes: { label: Scope, placeholder: Wat moet er gebeuren? }
    validations: { required: true }
  - type: textarea
    id: risks
    attributes: { label: Risico's / rollback, placeholder: Wat kan breken? Hoe herstel je? }
YML
)"
ensure_file ".github/pull_request_template.md" "$(cat <<'MD'
## Doel
Korte samenvatting van de wijziging.

## Wijzigingen
- [ ] Code
- [ ] Tests
- [ ] Docs

## Checks
- [ ] npm run type-check
- [ ] npm run lint
- [ ] npm test
- [ ] E2E groen (indien van toepassing)

## Impact
- [ ] Geen breaking changes
- [ ] Migration nodig
- [ ] Feature flag nodig
MD
)"

say "Security headers"
ensure_file "templates/next.security.config.js" "$(cat <<'JS'
const SECURITY_HEADERS = [
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  {
    key: "Content-Security-Policy",
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval' js.stripe.com *.vercel-insights.com",
      "style-src 'self' 'unsafe-inline' fonts.googleapis.com",
      "img-src 'self' data: blob:",
      "font-src 'self' fonts.gstatic.com",
      "connect-src 'self' https://*.supabase.co https://api.stripe.com https://sentry.io https://*.ingest.sentry.io",
      "frame-src js.stripe.com",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  }
];
module.exports = {
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
};
JS
)"

say "Sentry templates"
ensure_file "templates/sentry/sentry.client.config.ts" "$(cat <<'TS'
import * as Sentry from "@sentry/nextjs";
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.2,
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
  integrations: [Sentry.browserTracingIntegration(), Sentry.replayIntegration()],
  environment: process.env.NEXT_PUBLIC_APP_ENV || "development",
});
TS
)"
ensure_file "templates/sentry/sentry.server.config.ts" "$(cat <<'TS'
import * as Sentry from "@sentry/nextjs";
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.2,
  environment: process.env.NEXT_PUBLIC_APP_ENV || "development",
});
TS
)"
ensure_file "templates/sentry/sentry.edge.config.ts" "$(cat <<'TS'
import * as Sentry from "@sentry/nextjs";
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.2,
  environment: process.env.NEXT_PUBLIC_APP_ENV || "development",
});
TS
)"
ensure_file "templates/sentry/sentry.properties" "$(cat <<'TXT'
defaults.url=https://sentry.io/
defaults.org=YOUR_ORG_SLUG
defaults.project=YOUR_PROJECT_SLUG
TXT
)"
ensure_file "templates/sentry/README.md" "$(cat <<'MD'
# Sentry integratie
1) npm i @sentry/nextjs
2) Plaats sentry.*.config.ts in project-root of importeer in next.config.js
3) Env: NEXT_PUBLIC_SENTRY_DSN, NEXT_PUBLIC_APP_ENV
MD
)"

say "Supabase RLS"
ensure_file "templates/supabase/rls.sql" "$(cat <<'SQL'
alter table profiles enable row level security;
alter table teams enable row level security;
alter table team_members enable row level security;
alter table customers enable row level security;
alter table quotes enable row level security;
alter table invoices enable row level security;

create or replace function is_team_member(target_team uuid)
returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from team_members where team_id = target_team and user_id = auth.uid());
$$;

create policy "profiles_owner_select" on profiles for select using (id = auth.uid());
create policy "profiles_owner_update" on profiles for update using (id = auth.uid());
create policy "teams_member_select" on teams for select using (is_team_member(id));
create policy "team_members_self_select" on team_members for select using (user_id = auth.uid());
create policy "customers_member_all" on customers for all using (is_team_member(team_id));
create policy "quotes_member_all" on quotes for all using (is_team_member(team_id));
create policy "invoices_member_all" on invoices for all using (is_team_member(team_id));
SQL
)"

say "Docs"
ensure_file "docs/OPERATIONS.md" "$(cat <<'MD'
# OPERATIONS
Environments: dev (local), staging (Vercel preview), prod (Vercel).
Pipeline: PR -> CI green -> merge main -> deploy prod -> smoke tests.
Secrets: zie .env.example. Rollback: promote vorige Vercel build; DB restore zie RUNBOOKS.
MD
)"
ensure_file "docs/RUNBOOKS/incident.md" "$(cat <<'MD'
# Incident
Signaal: 5xx piek, uptime down, webhook failures.
Actie: lock deploys, check laatste PRs, rollback naar vorige green, postmortem <24u.
MD
)"
ensure_file "docs/RRUNBOOKS_PLACEHOLDER" "noop"
rm -f docs/RRUNBOOKS_PLACEHOLDER
ensure_file "docs/RUNBOOKS/db-restore.md" "$(cat <<'MD'
# DB Restore
1) Kies backup 2) Maintenance mode 3) Restore naar nieuwe DB 4) Update connection string 5) Smoke test 6) Live.
MD
)"
ensure_file "docs/RUNBOOKS/stripe-webhook-retry.md" "$(cat <<'MD'
# Stripe Webhook Retry
Fix secret/endpoint, Retry in Stripe dashboard, verifieer logs.
MD
)"
ensure_file "docs/RUNBOOKS/sentry-oncall.md" "$(cat <<'MD'
# Sentry On-Call
Criteria: P1/P2 impact of checkout. Doel: mitigeren, documenteren, fix of rollback.
MD
)"

say ".env.example"
ensure_file ".env.example" "$(cat <<'ENV'
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Sentry
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_APP_ENV=development

# App
NEXT_PUBLIC_SITE_URL=http://localhost:3000
ENV
)"

say "Scripts in package.json (optioneel toevoegen als ze ontbreken)"
if ! npm pkg get scripts.type-check >/dev/null 2>&1; then npm pkg set scripts.type-check="tsc -p tsconfig.json --noEmit" || true; fi
if ! npm pkg get scripts.lint >/dev/null 2>&1; then npm pkg set scripts.lint="eslint . --max-warnings=0" || true; fi
if ! npm pkg get scripts.test >/dev/null 2>&1; then npm pkg set scripts.test="echo 'no tests' && exit 0" || true; fi

say "Sentry pakket installeren (indien ontbreekt)"
if ! npm ls @sentry/nextjs >/dev/null 2>&1; then npm i @sentry/nextjs; fi

say "Git commit"
git add .
git commit -m "chore(ci): bootstrap CI, security headers, templates, docs" || echo "niets om te committen"

say "Klaar ✅"