# 🧭 PROJECT OPTIMIZATION PLAN — `POP.md`

## 🏗️ 1. Projectstructuur
**Doel:** Eén duidelijke, moderne codebase.

**Acties:**
1. Verwijder duplicaten:
   - Verwijder `/skiper-ui-clone` en `/skiper-ui-clone-new` duplicaties.
   - Houd enkel één actieve map aan: `/app`, `/components`, `/lib`, `/types`, `/public`.
2. Verplaats alle `.ts` en `.tsx` bestanden uit `/skiper-ui-clone-new` naar hoofdproject.
3. Herstructureer `/lib` in submappen:
   ```
   /lib
     /ai
     /auth
     /analytics
     /email
     /stripe
     /supabase
     /validation
     /config
   ```
4. Voeg `/config/` toe met:
   - `env.ts` → beheert environment variables  
   - `api.ts` → alle API routes  
   - `features.ts` → feature toggles  

---

## ⚙️ 2. Dependencies & setup
**Doel:** Lichtgewicht, foutvrije build.

**Acties:**
1. Run `npx depcheck` → verwijder ongebruikte dependencies.
2. Run `npm audit fix` → herstel beveiligingsproblemen.
3. Voeg `"lint-staged"` script correct toe in `package.json`:  
   ```json
   "lint-staged": "eslint --fix"
   ```
4. Controleer Husky:
   - `.husky/pre-commit` mag enkel `npx lint-staged` bevatten.
   - Geen verwijzingen meer naar `husky.sh`.

---

## 🧱 3. Frontend optimalisatie
**Doel:** Snel en onderhoudbaar dashboard.

**Acties:**
1. Optimaliseer imports:
   - Gebruik `@/components/...` alias i.p.v. relatieve paden.
2. Activeer in `next.config.js`:  
   ```js
   experimental: {
     optimizeCss: true,
     optimizePackageImports: ["lucide-react", "@radix-ui/react-*"]
   }
   ```
3. Gebruik **dynamic imports** voor zware componenten (charts, editors, AI-modules).
4. Voeg `app/layout.tsx` meta-tags en loading states toe.
5. Combineer dubbele componenten uit `components/ui` (er zijn te veel duplicaten).

---

## 🧠 4. AI-services (Gemini + GLM)
**Doel:** Eenduidige AI-laag.

**Acties:**
1. Combineer `gemini-service.ts` en `glm-service.ts` tot één AI-router:
   ```ts
   export async function aiRouter(provider: "gemini" | "glm", payload) { ... }
   ```
2. Voeg caching toe met Upstash Redis (optioneel).
3. Voeg logging toe in `/lib/ai/logger.ts`.
4. Voeg fallback toe naar lokaal model (GGUF via LM Studio API).

---

## 🔐 5. Authenticatie & veiligheid
**Doel:** Veilige Supabase-integratie.

**Acties:**
1. Controleer `lib/supabase/client.ts` op juiste `process.env.NEXT_PUBLIC_SUPABASE_URL`.
2. Voeg `.env.example` toe met placeholders.
3. Zet Row Level Security (RLS) aan in Supabase:
   ```sql
   CREATE POLICY "users_isolated" ON profiles
   FOR ALL USING (auth.uid() = id);
   ```
4. Maak een helper `getUser()` in `/lib/auth/session.ts`.

---

## 🎨 6. Dashboard UX
**Doel:** Moderne, consistente interface.

**Acties:**
1. Voeg centrale themaconfiguratie toe: `/lib/theme.ts`.
2. Gebruik Tailwind CSS tokens (`bg-card`, `text-muted-foreground`, `ring-primary`).
3. Voeg loading placeholders (Skeletons) toe voor alle `app/dashboard/*/page.tsx`.
4. Maak Sidebar collapsible met `useSidebar()` hook.
5. Voeg `Breadcrumb` component toe boven elke page.

---

## 🧩 7. Data & API’s
**Doel:** Dynamische, echte data.

**Acties:**
1. Verwijder mockdata (`/lib/mockData/`).
2. Maak `/lib/api-client.ts` voor API-aanroepen:
   ```ts
   export async function fetchAPI(route: string) {
     const res = await fetch(`/api/${route}`);
     return res.json();
   }
   ```
3. Vervang `getOffersStats`, `getInvoicesStats` door Supabase queries.
4. Voeg SWR of React Query toe voor caching op client-side.

---

## 🧰 8. Development workflow
**Doel:** Stabiele CI/CD pipeline.

**Acties:**
1. Voeg `.github/workflows/build.yml` toe:
   ```yaml
   name: Build
   on: [push]
   jobs:
     build:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v4
         - uses: actions/setup-node@v4
           with:
             node-version: 20
         - run: npm ci
         - run: npm run build
   ```
2. Voeg `.github/workflows/test.yml` toe met `npm test`.
3. Activeer GitHub Dependabot voor automatische dependency updates.
4. Maak `scripts/dev:clean` in `package.json`:
   ```bash
   rm -rf .next node_modules && npm install
   ```

---

## 📊 9. Analytics & logging
**Doel:** Inzicht in performance.

**Acties:**
1. Gebruik bestaande `usePerformanceMonitoring()` en breid uit met:
   - Network latency
   - Render duration per pagina
2. Voeg Sentry of LogSnag toe voor error tracking.
3. Maak `app/dashboard/dev/page.tsx` voor developers:
   toont logs, metrics en API-statussen live.

---

## 💬 10. Toekomstige uitbreidingen
- **Integrations hub**: Gmail, WhatsApp, Zapier, Stripe.
- **Team support**: gebruik `team_id` in Supabase-tabellen.
- **AI Assistant sidebar**: contextuele helper op elke dashboardpagina.
- **Offline caching**: PWA functionaliteit met service worker.

---

## 🧩 Bonus: Roo / Cursor prompt
Gebruik dit als systeem-prompt voor je AI-agent:
```
Analyseer de volledige skiper-ui-clone repository volgens POP.md.
- Verwijder dubbele of dode bestanden
- Herstructureer mappen volgens sectie 1
- Optimaliseer imports, build performance en theming
- Controleer AI- en API-lagen op consistentie
- Rapporteer na afloop: "✅ POP.md volledig toegepast"
```
