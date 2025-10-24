# 📋 Project Rules - Automatiseer je CRM & Bedrijf Intelligent

## 🎯 Overzicht
Deze regels zorgen voor georganiseerde informatiebeheer in het CRM automatisering project. Het document definieert structuren voor documentatie, code, database, deployment en team communicatie.

## 📁 1. Documentatie Structuur

### 1.1 Algemene Documenten
```
docs/
├── README.md                 # Project overzicht
├── ARCHITECTURE.md          # Systeem architectuur
├── API_DOCUMENTATION.md     # API specificaties
├── DATABASE_SCHEMA.md       # Database ontwerp
├── DEPLOYMENT_GUIDE.md      # Deployment procedures
├── SECURITY_GUIDELINES.md   # Beveiligingsrichtlijnen
├── TESTING_STRATEGY.md      # Test strategieën
└── CHANGELOG.md            # Versiegeschiedenis
```

### 1.2 Feature Documenten
```
docs/features/
├── [feature-name]/
│   ├── README.md           # Feature overzicht
│   ├── requirements.md     # Eisen & specificaties
│   ├── design.md          # Ontwerp beslissingen
│   ├── implementation.md  # Implementatie details
│   └── testing.md         # Test scenarios
```

### 1.3 Beslissingsdocumenten (ADRs)
```
docs/decisions/
├── adr-001-database-choice.md
├── adr-002-authentication-strategy.md
├── adr-003-api-design.md
└── adr-004-deployment-strategy.md
```

## 💻 2. Code Organisatie

### 2.1 Directory Structuur
```
src/
├── app/                    # Next.js app router
│   ├── (auth)/            # Authentication routes
│   ├── (dashboard)/       # Dashboard routes
│   ├── api/               # API routes
│   └── globals.css
├── components/             # Reusable components
│   ├── ui/                # Basic UI components
│   ├── forms/             # Form components
│   ├── charts/            # Chart components
│   └── layout/            # Layout components
├── lib/                   # Utilities & configurations
│   ├── database/          # Database utilities
│   ├── auth/              # Authentication
│   ├── api/               # API clients
│   ├── validation/        # Validation schemas
│   └── utils/             # General utilities
├── hooks/                 # Custom React hooks
├── contexts/              # React contexts
├── types/                 # TypeScript type definitions
└── constants/             # Application constants
```

### 2.2 Naming Conventions

#### Componenten
- PascalCase voor component namen: `CustomerCard.tsx`
- Kebab-case voor bestanden: `customer-card.tsx`
- Index files voor directory exports: `components/index.ts`

#### Hooks
- Prefix met `use`: `useCustomers.ts`
- Custom hooks in `/hooks` directory

#### Types
- PascalCase voor type namen: `Customer`, `InvoiceStatus`
- Suffix voor complex types: `CustomerData`, `InvoiceResponse`

#### API Routes
- RESTful naming: `/api/customers`, `/api/invoices/[id]`
- Consistent HTTP methods: GET, POST, PUT, DELETE

## 🗄️ 3. Database Management

### 3.1 Schema Organisatie
```
supabase/
├── migrations/            # Database migrations
│   ├── 001_initial_schema.sql
│   ├── 002_add_customers.sql
│   └── 003_add_invoices.sql
├── seed.sql              # Seed data
├── config.toml           # Supabase configuration
└── types/               # Generated types
    └── database.ts
```

### 3.2 Migration Strategy
- **Nieuwe tabellen/features**: Nieuwe migration file
- **Schema wijzigingen**: Alter table migrations
- **Data migraties**: Separate migration voor data changes
- **Rollback plan**: Altijd rollback strategie documenteren

### 3.3 Data Management
- **Seed data**: `supabase/seed.sql` voor development
- **Backup strategie**: Wekelijkse backups in productie
- **Data retention**: Policy voor data archivering
- **GDPR compliance**: Data deletion procedures

## 🔌 4. API Documentatie

### 4.1 API Route Structuur
```typescript
// /api/customers/route.ts
export async function GET() {}    // List customers
export async function POST() {}   // Create customer

// /api/customers/[id]/route.ts
export async function GET() {}    // Get customer
export async function PUT() {}    // Update customer
export async function DELETE() {} // Delete customer
```

### 4.2 Request/Response Format
```typescript
// Request validation met Zod
const createCustomerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  company: z.string().optional()
})

// Response format
interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
```

### 4.3 Error Handling
- **400**: Bad Request (validation errors)
- **401**: Unauthorized
- **403**: Forbidden
- **404**: Not Found
- **500**: Internal Server Error

## 🚀 5. Deployment Procedures

### 5.1 Environment Setup
```
.env.local          # Development
.env.staging        # Staging
.env.production     # Production
```

### 5.2 Deployment Checklist
- [ ] Database migrations uitgevoerd
- [ ] Environment variables geconfigureerd
- [ ] Tests geslaagd
- [ ] Security audit uitgevoerd
- [ ] Performance check gedaan
- [ ] Rollback plan klaar

### 5.3 Versioning Strategy
- **Semantic versioning**: MAJOR.MINOR.PATCH
- **Git tags**: `v1.0.0`, `v1.1.0`
- **Release branches**: `release/v1.0.0`
- **Hotfixes**: `hotfix/critical-bug`

## 🧪 6. Testing Strategy

### 6.1 Test Structuur
```
tests/
├── unit/              # Unit tests
├── integration/       # Integration tests
├── e2e/              # End-to-end tests
└── fixtures/         # Test data
```

### 6.2 Test Coverage Requirements
- **Unit tests**: 80% coverage minimum
- **Integration tests**: Alle API endpoints
- **E2E tests**: Critical user journeys
- **Performance tests**: Load testing voor productie

### 6.3 Test Data Management
- **Factory pattern**: Voor test data generatie
- **Seed data**: Voor consistente test environment
- **Cleanup**: Automatische cleanup na tests

## 🔒 7. Security Richtlijnen

### 7.1 Authentication & Authorization
- **JWT tokens**: Voor API authentication
- **Role-based access**: Admin, User, Guest rollen
- **Session management**: Secure cookie handling
- **Password policies**: Complexiteit requirements

### 7.2 Data Protection
- **Encryption**: Gevoelige data encrypten at rest
- **HTTPS only**: Alle communicatie encrypted
- **Input validation**: Server-side validation
- **SQL injection prevention**: Prepared statements

### 7.3 Security Audits
- **Dependency scanning**: Wekelijks security updates
- **Code review**: Security checklist
- **Penetration testing**: Maandelijks externe audits
- **Incident response**: Documented procedure

## 📊 8. Monitoring & Logging

### 8.1 Application Monitoring
- **Error tracking**: Sentry integration
- **Performance monitoring**: Response times, memory usage
- **User analytics**: Usage patterns, feature adoption
- **Business metrics**: Conversion rates, revenue tracking

### 8.2 Logging Strategy
```typescript
// Structured logging
logger.info('Customer created', {
  customerId: id,
  userId: user.id,
  timestamp: new Date(),
  action: 'CREATE_CUSTOMER'
})
```

### 8.3 Alert System
- **Critical alerts**: Database downtime, payment failures
- **Warning alerts**: High error rates, performance degradation
- **Info alerts**: Deployment success, feature usage

## 🔄 9. Change Management

### 9.1 Git Workflow
```
main              # Production branch
├── develop       # Development branch
│   ├── feature/  # Feature branches
│   ├── bugfix/   # Bug fix branches
│   └── hotfix/   # Hotfix branches
```

### 9.2 Pull Request Process
- **Template**: Standardized PR template
- **Review requirements**: Minimum 1 approver
- **Testing**: All tests moeten slagen
- **Documentation**: Update indien nodig

### 9.3 Release Process
1. Feature freeze op develop
2. QA testing periode
3. Release branch aanmaken
4. Final testing & approval
5. Merge naar main & tag
6. Deployment naar productie

## 💬 10. Communication Protocols

### 10.1 Team Communication
- **Daily standups**: Progress updates
- **Sprint planning**: Weekly planning meetings
- **Retrospectives**: Continuous improvement
- **Documentation**: Alle beslissingen documenteren

### 10.2 Issue Tracking
- **GitHub Issues**: Voor bugs en features
- **Labels**: Priority, type, status
- **Milestones**: Sprint/release planning
- **Templates**: Issue en PR templates

### 10.3 Knowledge Sharing
- **Wiki**: Centrale kennisbank
- **Code comments**: Voor complexe logica
- **Architecture diagrams**: Systeem overzicht
- **Tutorials**: Onboarding materiaal

## 📋 11. Code Quality Standards

### 11.1 Code Style
- **ESLint**: Configured rules
- **Prettier**: Automated formatting
- **TypeScript**: Strict mode enabled
- **Import sorting**: Organized imports

### 11.2 Performance Guidelines
- **Bundle size**: < 500KB gzipped
- **Core Web Vitals**: Optimize voor SEO
- **Database queries**: N+1 problem voorkomen
- **Caching strategy**: Redis voor session/cached data

### 11.3 Accessibility
- **WCAG 2.1 AA**: Compliance target
- **Semantic HTML**: Correct gebruik
- **Keyboard navigation**: Volledige support
- **Screen readers**: Tested compatibility

## 🔧 12. Development Environment

### 12.1 Local Setup
```bash
# Environment setup
cp .env.example .env.local
pnpm install

# Database setup
supabase start
supabase db reset

# Development server
pnpm dev
```

### 12.2 Development Tools
- **VS Code**: Standardized settings
- **Extensions**: Recommended extensions lijst
- **Pre-commit hooks**: Code quality checks
- **Docker**: Consistent development environment

## 📈 13. Performance Optimization

### 13.1 Frontend Optimization
- **Code splitting**: Route-based splitting
- **Image optimization**: WebP format, lazy loading
- **Bundle analysis**: Regular bundle size monitoring
- **Caching**: Service worker implementation

### 13.2 Backend Optimization
- **Database indexing**: Optimized queries
- **Caching layers**: Redis implementation
- **API rate limiting**: DDoS protection
- **CDN**: Static asset delivery

## 🎯 14. Success Metrics

### 14.1 Technical Metrics
- **Uptime**: 99.9% target
- **Response time**: < 200ms API responses
- **Error rate**: < 0.1% errors
- **Test coverage**: > 80%

### 14.2 Business Metrics
- **User adoption**: Feature usage tracking
- **Customer satisfaction**: NPS scores
- **Revenue growth**: Monthly recurring revenue
- **Churn rate**: Customer retention metrics

## 📝 15. Documentation Maintenance

### 15.1 Regular Updates
- **Weekly**: Check outdated documentation
- **Monthly**: Architecture review
- **Quarterly**: Security audit
- **Annually**: Complete documentation review

### 15.2 Quality Assurance
- **Peer review**: Documentation reviews
- **User feedback**: Documentation usability
- **Automated checks**: Broken link detection
- **Version control**: Documentation versioning

---

## 📋 Checklist voor Nieuwe Features

### Pre-Development
- [ ] Feature requirements gedocumenteerd
- [ ] Design review voltooid
- [ ] API contract gedefinieerd
- [ ] Database schema gepland
- [ ] Test scenarios geïdentificeerd

### During Development
- [ ] Code volgt established patterns
- [ ] Unit tests geschreven
- [ ] Documentation bijgewerkt
- [ ] Security review gedaan
- [ ] Performance getest

### Pre-Release
- [ ] Integration tests geslaagd
- [ ] E2E tests geslaagd
- [ ] Load testing gedaan
- [ ] Security audit voltooid
- [ ] Documentation goedgekeurd

### Post-Release
- [ ] Monitoring alerts geconfigureerd
- [ ] User feedback verzameld
- [ ] Performance metrics gemonitord
- [ ] Lessons learned gedocumenteerd

Deze regels zorgen voor consistente, onderhoudbare en schaalbare development van het CRM automatisering systeem.
