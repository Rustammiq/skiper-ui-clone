# Dashboard Analyse Prompt

## Overzicht
Analyseer alle dashboard-gerelateerde componenten, functionaliteiten en architectuur in dit Next.js project. Dit is een uitgebreide SaaS applicatie met een complex dashboard systeem.

## Project Context
- **Framework**: Next.js 14+ met TypeScript
- **Styling**: Tailwind CSS met custom theme systeem
- **UI Library**: shadcn/ui components
- **State Management**: React Context (ThemeContext, AuthContext, etc.)
- **Database**: Supabase integratie
- **AI Features**: Geïntegreerde AI functionaliteiten

## Dashboard Architectuur Analyse

### 1. Layout Structuur
Analyseer de volgende layout componenten:
- `app/dashboard/layout.tsx` - Hoofd layout wrapper
- `components/dashboard/DashboardLayout.tsx` - Dynamische layout met collapsible sidebar
- `app/dashboard/components/AdvancedLayout.tsx` - Geavanceerde layout met 3D achtergrond

**Te analyseren aspecten:**
- Layout hiërarchie en nesting
- Responsive design implementatie
- State management voor sidebar collapse
- Breadcrumb navigatie systeem
- Loading states en skeleton components

### 2. Navigatie Systeem
Analyseer de navigatie componenten:
- `app/dashboard/components/SideNav.tsx` - Hoofd navigatie menu
- `app/dashboard/components/Sidebar.tsx` - Alternatieve sidebar implementatie
- `app/dashboard/components/TopNav.tsx` - Top navigatie bar
- `app/dashboard/components/Header.tsx` - Dashboard header

**Navigatie groepen:**
- **Hoofdmenu**: Dashboard, Offertes, Klanten, Facturen, Projecten
- **Communicatie**: Email, WhatsApp, Search
- **AI & Ontwikkeling**: AI Coding, RP Agent, Library, Models, Examples
- **Beheer**: Billing, History, Updates, Team, Advanced, Omgeving
- **Account**: Settings, Profile

### 3. Dashboard Pagina's
Analyseer alle dashboard pagina's en hun functionaliteiten:

#### Core Business Pages:
- `app/dashboard/page.tsx` - Hoofd dashboard met statistieken
- `app/dashboard/projects/page.tsx` - Project management met AI insights
- `app/dashboard/offertes/page.tsx` - Offerte management systeem
- `app/dashboard/facturatie/page.tsx` - Facturatie en billing
- `app/dashboard/contactpersoon/page.tsx` - Klant management

#### AI & Development:
- `app/dashboard/ai-coding/page.tsx` - AI coding assistant
- `app/dashboard/rp-agent/page.tsx` - RP Agent functionaliteit
- `app/dashboard/models/page.tsx` - AI models management
- `app/dashboard/library/page.tsx` - Code library
- `app/dashboard/examples/page.tsx` - Code examples

#### Communication:
- `app/dashboard/email/page.tsx` - Email management
- `app/dashboard/whatsapp/page.tsx` - WhatsApp integratie
- `app/dashboard/search/page.tsx` - Search functionaliteit

#### Management:
- `app/dashboard/billing/page.tsx` - Billing en payments
- `app/dashboard/team/page.tsx` - Team management
- `app/dashboard/settings/page.tsx` - Settings en configuratie
- `app/dashboard/history/page.tsx` - Activity history
- `app/dashboard/updates/page.tsx` - System updates

### 4. Dashboard Componenten
Analyseer alle herbruikbare dashboard componenten:

#### Data Visualization:
- `app/dashboard/components/RevenueChart.tsx`
- `app/dashboard/components/InvoiceChart.tsx`
- `app/dashboard/components/OffersChart.tsx`
- `app/dashboard/components/CustomerActivityChart.tsx`
- `app/dashboard/components/ConversionChart.tsx`
- `app/dashboard/components/PaymentStatusChart.tsx`
- `app/dashboard/components/OfferStatusChart.tsx`
- `app/dashboard/components/OfferTimelineChart.tsx`

#### UI Components:
- `app/dashboard/components/DashboardCard.tsx`
- `app/dashboard/components/DataTable.tsx`
- `app/dashboard/components/StatusBadge.tsx`
- `app/dashboard/components/LoadingCard.tsx`
- `app/dashboard/components/ThemeToggle.tsx`

#### Modals & Forms:
- `app/dashboard/components/InvoiceForm.tsx`
- `app/dashboard/components/InvoiceDetailsModal.tsx`
- `app/dashboard/components/OfferDetailsModal.tsx`
- `app/dashboard/components/ModelConfigModal.tsx`

#### Utilities:
- `app/dashboard/components/ChartUtils.tsx`
- `app/dashboard/components/ExportButton.tsx`
- `app/dashboard/components/PageHeader.tsx`
- `app/dashboard/components/ActivityFeed.tsx`

### 5. Data Management & State
Analyseer:
- Context providers en state management
- API integraties en data fetching
- Form handling en validation
- Real-time updates en subscriptions

### 6. AI Integratie
Analyseer AI-gerelateerde functionaliteiten:
- AI coding assistant features
- RP Agent implementatie
- AI models management
- Automated insights en recommendations
- AI-powered analytics

### 7. Performance & UX
Analyseer:
- Loading states en skeleton screens
- Error handling en fallbacks
- Responsive design implementatie
- Accessibility features
- Performance optimizations

## Analyse Vragen

### Architectuur:
1. Hoe is de dashboard architectuur opgebouwd?
2. Wat zijn de verschillende layout strategieën?
3. Hoe wordt state management georganiseerd?
4. Wat zijn de belangrijkste design patterns?

### Functionaliteit:
1. Welke core business features zijn geïmplementeerd?
2. Hoe werkt de AI integratie?
3. Wat zijn de communicatie features?
4. Hoe wordt data gevisualiseerd?

### Code Quality:
1. Zijn er code duplicaties tussen componenten?
2. Hoe consistent is de styling en theming?
3. Zijn er performance bottlenecks?
4. Hoe goed is de error handling?

### UX/UI:
1. Hoe responsive is het dashboard?
2. Wat is de navigatie ervaring?
3. Hoe worden loading states afgehandeld?
4. Zijn er accessibility issues?

### Integraties:
1. Hoe werkt de Supabase integratie?
2. Wat zijn de API endpoints?
3. Hoe wordt real-time data afgehandeld?
4. Zijn er externe service integraties?

## Output Format
Geef een gestructureerde analyse met:
1. **Executive Summary** - Hoofdbevindingen
2. **Architectuur Overzicht** - Layout en component structuur
3. **Functionaliteit Mapping** - Features per categorie
4. **Code Quality Assessment** - Duplicaties, patterns, issues
5. **Performance Analysis** - Bottlenecks en optimizations
6. **UX/UI Evaluation** - User experience assessment
7. **Recommendations** - Verbeteringen en next steps
8. **Technical Debt** - Issues die aangepakt moeten worden

## Specifieke Focus Punten
- Identificeer code duplicaties tussen SideNav en Sidebar
- Analyseer de verschillende chart componenten voor herbruikbaarheid
- Evalueer de AI integratie implementatie
- Bekijk de responsive design implementatie
- Controleer accessibility en performance
- Identificeer potentiële security issues
- Analyseer de data flow en state management

Gebruik deze prompt om een complete dashboard analyse uit te voeren en concrete aanbevelingen te geven voor verbeteringen.
