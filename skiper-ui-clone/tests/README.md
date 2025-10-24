# Playwright E2E Tests

Deze directory bevat end-to-end tests voor de QuoteFast applicatie met behulp van Playwright.

## Overzicht

De tests dekken de belangrijkste gebruikersstromen:
- **Home Page**: Navigatie, responsive design, user authentication state
- **Login**: Form validatie, succesvolle en mislukte login pogingen
- **Signup**: Registratie flow, form validatie, terms acceptance
- **Dashboard**: Geauthenticeerde toegang, statistieken weergave, responsive design

## Installatie

Playwright is al geïnstalleerd als dev dependency. Browsers zijn geïnstalleerd via:
```bash
npx playwright install
```

## Test Scripts

Gebruik de volgende npm scripts om tests uit te voeren:

```bash
# Alle tests uitvoeren
npm run test

# Tests uitvoeren met UI mode (interactief)
npm run test:ui

# Tests uitvoeren in headed mode (browsers zichtbaar)
npm run test:headed

# Debug mode voor stap-voor-stap debugging
npm run test:debug

# Rapport bekijken na test run
npm run test:report
```

## Test Configuratie

De tests zijn geconfigureerd in `playwright.config.ts` met:
- Base URL: `http://localhost:3000`
- Meerdere browsers: Chromium, Firefox, WebKit
- Automatische dev server startup
- HTML rapportage

## Mock Data

Voor consistente testing gebruiken we mock services:
- **Mock Auth Service**: Simuleert Supabase authenticatie zonder echte database calls
- **Demo User**: `test@quotefast.nl` met wachtwoord voor testing

## Test Structuur

```
tests/
├── home.spec.ts      # Home pagina navigatie en UX
├── login.spec.ts     # Login form en authenticatie
├── signup.spec.ts    # Registratie flow
├── dashboard.spec.ts # Dashboard functionaliteit
└── README.md         # Deze documentatie
```

## Belangrijke Test Scenarios

### Authentication Flow
- ✅ Login met geldige credentials → Dashboard redirect
- ✅ Login met ongeldige credentials → Error message
- ✅ Signup met geldige data → Dashboard redirect
- ✅ Signup validatie (wachtwoord lengte, email format)
- ✅ Terms & conditions acceptance

### Navigation
- ✅ Header navigatie naar secties
- ✅ Mobile menu functionaliteit
- ✅ Authenticated user banner
- ✅ Logout functionaliteit

### Dashboard
- ✅ Statistieken weergave
- ✅ Recente activiteit
- ✅ Responsive design
- ✅ Authentication guard

### Responsive Design
- ✅ Mobile viewport (375x667)
- ✅ Tablet viewport (768x1024)
- ✅ Desktop viewport (1920x1080)

## Debugging

Voor debugging van falende tests:

1. **UI Mode**: `npm run test:ui` voor visuele debugging
2. **Headed Mode**: `npm run test:headed` om browsers te zien
3. **Debug Mode**: `npm run test:debug` voor stap-voor-stap debugging
4. **Traces**: Controleer `test-results/` voor screenshots en traces

## CI/CD Integratie

Voor productie deployment:
- Tests draaien in headless mode
- Parallelle uitvoering op meerdere browsers
- HTML rapport generatie
- Screenshot capture bij failures

## Uitvoeren van Specifieke Tests

```bash
# Alleen login tests
npx playwright test login.spec.ts

# Alleen dashboard tests
npx playwright test dashboard.spec.ts

# Tests met specifieke browser
npx playwright test --project=chromium

# Tests voor specifieke grep pattern
npx playwright test -g "successful"
```

## Test Data Management

- Gebruik unieke email adressen voor signup tests om conflicten te voorkomen
- Mock services zorgen voor consistente test resultaten
- Local storage simulatie voor authentication state

## Performance

- Tests zijn geoptimaliseerd voor snelheid
- Parallelle uitvoering waar mogelijk
- Smart waiting (geen vaste timeouts)
- Alleen noodzakelijke assertions
