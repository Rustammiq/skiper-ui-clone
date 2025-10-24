# Sentry & Security Implementation

Deze implementatie voegt Sentry error monitoring en verbeterde security headers toe aan het Skiper UI project.

## ✅ Geïmplementeerd

### 1. Sentry Error Monitoring
- **Package geïnstalleerd**: `@sentry/nextjs`
- **Configuratiebestanden toegevoegd**:
  - `sentry.client.config.ts` - Client-side monitoring
  - `sentry.server.config.ts` - Server-side monitoring  
  - `sentry.edge.config.ts` - Edge runtime monitoring
  - `sentry.properties` - Sentry project configuratie

### 2. Security Headers
- **next.config.mjs** bijgewerkt met security headers:
  - `X-DNS-Prefetch-Control`
  - `Strict-Transport-Security`
  - `X-Frame-Options`
  - `X-Content-Type-Options`
  - `Referrer-Policy`
  - `Permissions-Policy`
  - `Content-Security-Policy` (met ondersteuning voor Stripe, Supabase, Sentry)

### 3. Environment Variabelen
- **env.example** bijgewerkt met:
  - `NEXT_PUBLIC_SENTRY_DSN` - Sentry DSN voor error tracking
  - `NEXT_PUBLIC_APP_ENV` - Environment indicator (development/staging/production)

### 4. Database Security (RLS)
- **Nieuwe migratie**: `20250124000001_team_based_rls.sql`
- **Team-based multitenancy** toegevoegd:
  - `teams` tabel voor team management
  - `team_members` tabel voor team lidmaatschap
  - Helper functies: `is_team_member()`, `is_team_admin()`
  - RLS policies voor team-based toegang

## 🚀 Volgende Stappen

### 1. Sentry Setup
1. Maak een Sentry account aan op [sentry.io](https://sentry.io)
2. Maak een nieuw project aan voor Next.js
3. Kopieer de DSN naar je `.env.local`:
   ```bash
   NEXT_PUBLIC_SENTRY_DSN=https://your-dsn@sentry.io/project-id
   NEXT_PUBLIC_APP_ENV=development
   ```

### 2. Database Migratie
Voer de nieuwe migratie uit:
```bash
cd supabase
supabase db reset
# of
supabase migration up
```

### 3. Verificatie
1. Start de development server: `pnpm dev`
2. Controleer de browser console voor Sentry initialisatie
3. Test error tracking door een test error te triggeren
4. Controleer het Sentry dashboard voor events

### 4. Security Headers Test
Test de security headers met:
```bash
curl -I http://localhost:3000
```

## 📋 Features

### Sentry Monitoring
- **Error Tracking**: Automatische error capture en reporting
- **Performance Monitoring**: Traces voor performance insights
- **Session Replay**: User session recording voor debugging
- **Environment Detection**: Automatische environment tagging

### Security Headers
- **HTTPS Enforcement**: Strict Transport Security
- **XSS Protection**: Content Type Options en Frame Options
- **CSP**: Content Security Policy voor resource controle
- **Permission Control**: Camera, microphone, geolocation beperkingen

### Team-based RLS
- **Multitenancy**: Team-based data isolatie
- **Role Management**: Owner, admin, member rollen
- **Flexible Access**: Werkt naast bestaande user-based policies
- **Performance**: Geoptimaliseerde indexes en queries

## 🔧 Configuratie

### Sentry Sample Rates
- **Traces**: 20% (aanpasbaar in config bestanden)
- **Session Replay**: 10% normale sessies, 100% error sessies
- **Environment**: Automatisch gedetecteerd via `NEXT_PUBLIC_APP_ENV`

### CSP Domains
De Content Security Policy ondersteunt:
- **Stripe**: `js.stripe.com`, `api.stripe.com`
- **Supabase**: `*.supabase.co`
- **Sentry**: `sentry.io`, `*.ingest.sentry.io`
- **Vercel**: `*.vercel-insights.com`
- **Fonts**: `fonts.googleapis.com`, `fonts.gstatic.com`

## 📚 Documentatie

- [Sentry Next.js Documentation](https://docs.sentry.io/platforms/javascript/guides/nextjs/)
- [Next.js Security Headers](https://nextjs.org/docs/advanced-features/security-headers)
- [Supabase RLS Documentation](https://supabase.com/docs/guides/auth/row-level-security)
