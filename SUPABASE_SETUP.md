# Supabase CLI Setup Guide

Dit project is nu geconfigureerd voor Supabase met CLI ondersteuning. Hier is wat er is opgezet:

## 📁 Project Structuur

```
supabase/
├── config.toml              # Supabase configuratie
├── migrations/
│   ├── 20250127000001_initial_schema.sql    # Database schema
│   └── 20250127000002_auth_and_functions.sql # Auth en functies
└── seed.sql                 # Test data
```

## 🚀 Quick Start

### 1. Start Supabase Lokaal

```bash
# Start Docker Desktop eerst
# Dan voer dit uit:
./setup-supabase.sh
```

### 2. Handmatige Setup (als script niet werkt)

```bash
# Start Supabase services
supabase start

# Reset database met migraties en seed data
supabase db reset

# Check status
supabase status
```

### 3. Environment Variables

Maak een `.env.local` bestand met:

```bash
# Supabase Local Development
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxZWxnbGJpcnJpaG5obGpxcXVhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTU1MDAzOTMsImV4cCI6MjA3MTA3NjM5M30.iYcSCQwLUf0iIIwZ0sq2M1cG_iD1RJWGbPPvinZi0Xc
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZxZWxnbGJpcnJpaG5obGpxcXVhIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTUwMDM5MywiZXhwIjoyMDcxMDc2MzkzfQ.3QpExdwC6hcpNxLn4sGhz1mCCKrYNGqP6Nz9G4REhlg

# Database URL voor lokale ontwikkeling
DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🗄️ Database Schema

De volgende tabellen zijn aangemaakt:

- **users** - Gebruikers informatie
- **customers** - Klanten database
- **quotes** - Offertes management
- **invoices** - Facturen management
- **projects** - Project management

### Features:
- ✅ Row Level Security (RLS) ingeschakeld
- ✅ Automatische timestamps (created_at, updated_at)
- ✅ UUID primary keys
- ✅ Foreign key constraints
- ✅ Check constraints voor status velden
- ✅ Indexes voor performance
- ✅ Auth triggers voor nieuwe gebruikers

## 🔧 Handige Commands

```bash
# Status checken
supabase status

# Database resetten
supabase db reset

# Studio openen
supabase studio

# Types genereren
supabase gen types typescript --local > types/supabase.ts

# Logs bekijken
supabase logs

# Services stoppen
supabase stop
```

## 🌐 Local URLs

- **API**: http://127.0.0.1:54321
- **Studio**: http://127.0.0.1:54323
- **Database**: postgresql://postgres:postgres@127.0.0.1:54322/postgres
- **Inbucket** (Email testing): http://127.0.0.1:54324

## 🔑 Default Credentials

- **Email**: admin@supabase.com
- **Password**: password

## 📊 Test Data

Het project bevat seed data met:
- 5 test klanten
- 5 test offertes
- 5 test facturen
- 5 test projecten

## 🚨 Troubleshooting

### Docker niet gestart
```bash
# Start Docker Desktop of:
sudo systemctl start docker
```

### Port conflicts
```bash
# Check welke ports gebruikt worden:
supabase status

# Stop andere services op conflicterende ports
```

### Database reset
```bash
# Volledige reset:
supabase stop
supabase start
supabase db reset
```

## 🔄 Production Setup

Voor productie, update je `.env.local` met de productie Supabase credentials:

```bash
# Comment local development URLs uit
# NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321

# Uncomment production URLs
NEXT_PUBLIC_SUPABASE_URL=https://vqelglbirrihnhljqqua.supabase.co
```

## 📝 Next Steps

1. Start Supabase: `./setup-supabase.sh`
2. Start Next.js: `pnpm dev`
3. Open: http://localhost:3000
4. Test de applicatie met de seed data

## 🆘 Support

Als je problemen hebt:
1. Check `supabase status`
2. Check Docker is running
3. Check ports zijn vrij
4. Reset database: `supabase db reset`
