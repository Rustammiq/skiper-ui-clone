# 🚀 QuoteFast Dashboard - SaaS Deployment Guide

Deze gids helpt je bij het deployen van de QuoteFast Dashboard als een volledig werkende SaaS applicatie met multi-tenancy, subscription billing, en AI integratie.

## 📋 Overzicht

De QuoteFast Dashboard is een moderne SaaS applicatie gebouwd met:
- **Next.js 15** - React framework
- **Supabase** - Backend, database, en authentication
- **Stripe** - Payment processing en subscriptions
- **Qwen3-VL-30B** - AI model voor intelligente features
- **Vercel** - Hosting en deployment
- **Tailwind CSS** - Styling

## 🏗️ Architectuur

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vercel        │    │   Supabase      │    │   Stripe        │
│   Frontend      │◄──►│   Database      │◄──►│   Billing       │
│   API Routes    │    │   Auth          │    │   Subscriptions │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │   Qwen3-VL-30B  │
                    │   AI Model      │
                    │   (GPU Hosting) │
                    └─────────────────┘
```

## 📦 Prerequisites

- Node.js 18+
- Vercel account
- Supabase account
- Stripe account
- GPU hosting voor AI model (AWS EC2, GCP, etc.)

## 🚀 Snelle Start

1. **Clone en setup:**
   ```bash
   git clone <repository>
   cd quote-fast-dashboard
   npm install
   ```

2. **Environment configureren:**
   ```bash
   cp env.production.template .env.local
   # Bewerk .env.local met je echte waarden
   ```

3. **Deploy script uitvoeren:**
   ```bash
   chmod +x scripts/deploy-saas.sh
   ./scripts/deploy-saas.sh
   ```

## 🔧 Gedetailleerde Setup

### 1. Supabase Production Setup

```bash
# Login en project aanmaken
supabase login
supabase projects create "quotefast-dashboard" --org "your-org"

# Database migraties toepassen
supabase link --project-ref "your-project-ref"
supabase db push

# RLS policies activeren (belangrijk voor security!)
supabase db reset  # Reset om policies te activeren
```

**Belangrijke Database Features:**
- ✅ Row Level Security (RLS) voor tenant isolatie
- ✅ Multi-tenancy met user-based data segregation
- ✅ Subscription management tabellen
- ✅ AI usage tracking
- ✅ Automatische user provisioning

### 2. Stripe Subscription Setup

**Maak producten aan in Stripe Dashboard:**

1. **Free Plan** - €0/month
   - 50 customers, 100 quotes/invoices, 25 projects, 1K AI requests

2. **Starter Plan** - €29/month (€290/year)
   - 500 customers, unlimited quotes/invoices, 100 projects, 10K AI requests

3. **Professional Plan** - €99/month (€990/year)
   - Unlimited customers/projects, 50K AI requests

4. **Enterprise Plan** - €299/month (€2990/year)
   - Unlimited everything, dedicated support

**Webhook Setup:**
- URL: `https://your-app.vercel.app/api/webhooks/stripe`
- Events: `customer.subscription.*`, `invoice.payment_*`

### 3. AI Model Hosting (Qwen3-VL-30B)

**Optie 1: Self-hosted op GPU instance**
```bash
# AWS EC2 g4dn.xlarge aanbevolen
# Ubuntu 22.04 met CUDA

# Installeer dependencies
pip install vllm
pip install qwen-vl-utils

# Start model server
vllm serve Qwen/Qwen3-VL-30B-A3B-Thinking \
    --served-model-name Qwen3-VL-Thinking \
    --host 0.0.0.0 \
    --port 8000 \
    --tensor-parallel-size 2
```

**Optie 2: Managed services**
- Hugging Face Inference API
- Replicate
- Together AI
- OpenAI API (als fallback)

### 4. Vercel Deployment

```bash
# Login en deploy
vercel login
vercel --prod

# Environment variables instellen
vercel env add NEXT_PUBLIC_SUPABASE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
# ... alle andere vars
```

## 🔒 Security Features

- **Row Level Security (RLS)** - Database-level tenant isolatie
- **JWT Authentication** - Secure user sessions
- **API Rate Limiting** - Bescherming tegen abuse
- **CORS Configuration** - Secure cross-origin requests
- **Environment Encryption** - Gevoelige data encrypted

## 📊 SaaS Features

### Multi-Tenancy
- ✅ User-based data isolatie
- ✅ Subscription-based feature access
- ✅ Usage tracking en limits
- ✅ Tenant-specific settings

### Billing & Subscriptions
- ✅ Stripe integration
- ✅ Multiple pricing tiers
- ✅ Usage-based billing
- ✅ Automatic plan changes

### AI Integration
- ✅ Qwen3-VL-30B voor intelligente features
- ✅ Usage tracking per tenant
- ✅ Fallback naar Google AI
- ✅ Context-aware responses

## 🔍 Monitoring & Analytics

### Vercel Analytics
```typescript
// Automatisch ingeschakeld via vercel.json
// Toegang via Vercel dashboard
```

### Custom Metrics
- User registration rates
- Subscription conversion
- AI usage per tenant
- Error rates en performance

### Logging
```typescript
// Centralized logging via lib/logger.ts
import { logger } from '@/lib/logger'

logger.info('User action', 'component', { userId, action })
```

## 🚨 Troubleshooting

### Veelvoorkomende Issues

**Database Connection Issues:**
```bash
# Check Supabase connection
supabase status
supabase db reset
```

**Stripe Webhook Failures:**
- Controleer webhook URL
- Verify webhook secret
- Check Stripe dashboard logs

**AI Model Timeouts:**
- Controleer GPU instance resources
- Monitor vLLM logs
- Implement retry logic

**Build Failures:**
```bash
# Lokale build test
npm run build
vercel build
```

## 📈 Scaling Strategy

### Vertical Scaling
- Upgrade GPU instances voor meer AI capacity
- Increase Vercel function memory limits
- Database read replicas voor performance

### Horizontal Scaling
- Load balancers voor multiple app instances
- Database sharding voor high-volume tenants
- CDN voor static assets

## 💰 Cost Optimization

### Infrastructure Costs
- **Vercel**: €0-50/month (afhankelijk van usage)
- **Supabase**: €25-200/month (afhankelijk van database size)
- **Stripe**: 2.9% + €0.30 per transaction
- **GPU Hosting**: €100-500/month (AWS g4dn.xlarge)

### Optimization Tips
- Implement caching voor AI responses
- Database query optimization
- CDN voor static assets
- Usage-based billing om costs te controleren

## 🔄 CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy SaaS
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: npm test

      - name: Build
        run: npm run build

      - name: Deploy to Vercel
        run: vercel --prod --token ${{ secrets.VERCEL_TOKEN }}
```

## 📞 Support & Maintenance

### Regular Tasks
- **Weekly**: Monitor usage metrics
- **Monthly**: Database backups verifiëren
- **Quarterly**: Security updates toepassen

### Emergency Contacts
- Vercel support voor hosting issues
- Supabase support voor database issues
- Stripe support voor billing issues
- GPU provider support voor AI model issues

---

## 🎯 Succes Metrics

**Key Performance Indicators:**
- Monthly Recurring Revenue (MRR)
- Customer Acquisition Cost (CAC)
- Customer Lifetime Value (LTV)
- Churn Rate
- User Engagement (DAU/MAU)
- AI Usage per tenant

**Growth Targets:**
- Q1: 100 active users, €2,900 MRR
- Q2: 500 users, €15,000 MRR
- Q3: 1,000 users, €30,000 MRR
- Q4: 2,500 users, €75,000 MRR

---

**🚀 Gefeliciteerd! Je SaaS applicatie is klaar voor productie. Veel succes met je QuoteFast Dashboard!**
