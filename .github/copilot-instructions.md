# AI Agent Instructions for skiper-ui-clone

## Project Overview
This is a Next.js application with TypeScript, focusing on user interfaces and automation. The project uses Supabase for backend services, Stripe for payments, and includes comprehensive testing with Playwright.

## Key Technologies & Dependencies
- Framework: Next.js with TypeScript
- Authentication: Supabase Auth
- Database: Supabase
- Payment Processing: Stripe
- Testing: Playwright for E2E
- Styling: Tailwind CSS

## Project Structure
```
app/                # Next.js app directory (pages, routing)
components/         # Reusable UI components
contexts/          # React contexts (Auth, Theme, etc.)
hooks/             # Custom React hooks
lib/               # Core utilities and services
  ├── ai/          # AI-related services
  ├── automation/  # Automation engine
  ├── database/    # Database operations
  └── utils.ts     # Shared utilities
tests/             # E2E tests with Playwright
```

## Key Architecture Patterns

### Authentication Flow
- Auth logic centralized in `contexts/AuthContext.tsx`
- Protected routes handled through middleware in `lib/middleware/`
- Login/signup components in `app/login/` and `app/signup/`

### Component Organization
- UI components in `components/ui/`
- Page-specific components in respective app directories
## AI Agent Instructions — skiper-ui-clone (concise)

Purpose: give an AI coding agent the exact, discoverable knowledge needed to make correct edits in this repository quickly.

Node / Tooling
- Project expects Node ~ 18.x (see `.nvmrc` — currently 18.0.0). Use `pnpm` (project `packageManager`).
- Important scripts: `pnpm dev` (next dev), `pnpm run build`, `pnpm run type-check` (runs `tsc --noEmit`), `pnpm run test` (Playwright).

App architecture (what to know)
- This is a Next.js (app-router) TypeScript app (see `app/` and `app/layout.tsx`). Major pieces:
  - `contexts/`: React contexts (notably `AuthContext.tsx`, `AIPersonalizationContext.tsx`, `ThemeContext.tsx`).
  - `app/providers/index.tsx`: a convenience component that mounts `AuthProvider` and `AIPersonalizationProvider`.
  - `app/layout.tsx`: root layout — ensure `Providers` from `app/providers` is mounted here so `useAuth()` is available app-wide. Common bug: pages using `useAuth()` throw "useAuth must be used within an AuthProvider" when `Providers` is missing.
  - `components/` and `components/ui/`: reusable UI building blocks.
  - `lib/`: core services (api-service, stripe, supabase, automation engine).

Auth pattern and gotchas (critical)
- `contexts/AuthContext.tsx` exposes `useAuth()` which throws if used outside `AuthProvider`.
- AIPersonalization and many dashboard components call `useAuth()`; therefore `AuthProvider` must be mounted before those contexts/components. Preferred place: wrap `app/layout.tsx` with `Providers` (example: import `Providers` from `./providers` and put it inside `ThemeProvider`).
- Some source files import `useAuth` from `@/app/providers` — but `app/providers` currently only exports the `Providers` component. Prefer importing `useAuth` directly from `@/contexts/AuthContext` unless you intentionally add a re-export in `app/providers`.

Build / test / debugging shortcuts
- Quick type-check: `pnpm run type-check`. Be aware: the codebase currently reports many existing TypeScript errors (type mismatches, duplicate types, and some mis-exports). Run this before making type-heavy changes.
- Dev server: `pnpm dev` (Next.js). To exercise Supabase-dependent code, run `pnpm run supabase:start` (project includes supabase helper scripts).
- Playwright E2E: `pnpm run test` (uses playwright.config.ts).

Integration points and external services
- Supabase: used for auth and DB. Type generation helper: `pnpm run supabase:types` writes types to `types/supabase.ts`.
- Stripe: server-side integrations under `lib/stripe/*`.
- Inngest / webhooks: `lib/inngest/*` and `app/api/webhooks/*`.

Conventions and patterns unique to this repo
- Centralized contexts in `contexts/` (Auth, AI personalization, Theme). New cross-cutting contexts should live here.
- `app/providers` is the canonical place to centralize provider composition for the app-router layout. Ensure `app/layout.tsx` uses it.
- Service code lives in `lib/` and often contains rich domain logic — prefer editing these files when changing behavior rather than scattering logic into pages.

Quick examples
- Ensure global providers in `app/layout.tsx` (example):

```tsx
import Providers from './providers';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <ThemeProvider>
          <Providers>
            {children}
          </Providers>
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- If you need `useAuth` in a file, import from the context where it's defined:
  - preferred: `import { useAuth } from '@/contexts/AuthContext'`
  - avoid relying on accidental re-exports from `app/providers` unless they are intentionally added and typed.

When editing: quick checklist
- Run `pnpm run type-check` before pushing TypeScript changes.
- Run `pnpm dev` and test the affected route in the browser for runtime provider errors.
- When changing auth or personalization flows, confirm `app/layout.tsx` includes `Providers` so `useAuth()` doesn't throw.

If anything in this file is unclear or you'd like more examples (e.g., how contexts are shaped, key types to reuse), tell me which area to expand and I will update the doc.
