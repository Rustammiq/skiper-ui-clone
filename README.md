# Skiper UI Clone

Een moderne Next.js applicatie met AI-functies, automatisering en facturatie.

## 🚀 Features

- **AI Integration**: Gemini API voor geavanceerde AI-functionaliteiten
- **Automation Engine**: Automatische workflows voor email, WhatsApp en taken
- **Stripe Payments**: Geïntegreerde betalingsverwerking
- **Supabase Database**: Realtime database met authenticatie
- **Responsive UI**: Moderne UI met Tailwind CSS en Radix UI
- **TypeScript**: Volledige type safety

## 📦 Quick Start

### Vereisten

- Node.js 18+ 
- pnpm 8+
- Supabase account
- Stripe account (optioneel)

### Installatie

1. **Clone de repository**
   ```bash
   git clone <repository-url>
   cd skiper-ui-clone
   ```

2. **Installeer dependencies**
   ```bash
   pnpm install
   ```

3. **Configureer environment variables**
   ```bash
   cp env.example .env.local
   # Vul je eigen waarden in .env.local in
   ```

4. **Setup Supabase**
   ```bash
   pnpm run supabase:setup
   ```

5. **Start development server**
   ```bash
   pnpm dev
   ```

6. **Open in browser**
   ```
   http://localhost:3000
   ```

## 🔧 Environment Variables

Zie [`env.example`](env.example) voor een complete lijst van benodigde environment variables.

**Belangrijke variabelen:**
```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

# Stripe (optioneel)
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# AI Services
GOOGLE_GEMINI_API_KEY=your_gemini_key

# Authentication
NEXTAUTH_SECRET=secure_random_secret
NEXTAUTH_URL=http://localhost:3000
```

## 🛠️ Development Commands

```bash
# Development server
pnpm dev

# Build voor production
pnpm build

# Start production server
pnpm start

# Linting
pnpm lint
pnpm lint:fix

# Testing
pnpm test          # Alle tests
pnpm test:ui       # Playwright UI mode
pnpm test:headed   # Headed browser tests

# Type checking
pnpm type-check

# Supabase commands
pnpm supabase:start    # Start local Supabase
pnpm supabase:studio   # Open Supabase Studio
pnpm supabase:types    # Genereer TypeScript types
```

## 📁 Project Structuur

```
app/
├── api/                 # API routes
├── dashboard/           # Dashboard pages
├── login/               # Authentication
├── signup/              # User registration
└── layout.tsx           # Root layout

components/
├── ui/                  # Reusable UI components
├── home/                # Home page components
└── magicui/             # Animated UI components

lib/
├── ai/                  # AI services
├── automation/          # Automation engine
├── database/            # Database operations
├── stripe/              # Payment processing
└── supabase/            # Supabase client

contexts/               # React contexts
hooks/                  # Custom React hooks
tests/                  # E2E tests
types/                  # TypeScript definitions
```

## 🧪 Testing

De applicatie gebruikt Playwright voor end-to-end testing en Jest voor unit tests.

**Test bestanden:**
- `tests/home.spec.ts` - Home page navigatie
- `tests/login.spec.ts` - Authenticatie flows  
- `tests/dashboard.spec.ts` - Dashboard functionaliteit

Run tests met:
```bash
pnpm test          # Alle tests
pnpm test:ui       # Interactieve UI mode
pnpm test:headed   # Zichtbare browser tests
```

## 🔒 Security

- Environment variables worden niet gecommit dankzij `.gitignore`
- API keys worden veilig opgeslagen via environment variables
- Stripe webhook signature verification
- Supabase Row Level Security (RLS)

## 🚀 Deployment

### Vercel (Aanbevolen)

1. Connect repository met Vercel
2. Configureer environment variables in Vercel dashboard
3. Deploy automatisch via Git pushes

### Andere platforms

De applicatie ondersteunt standalone output:
```bash
pnpm build:production
```

## 🤝 Contributing

1. Fork het project
2. Maak een feature branch (`git checkout -b feature/amazing-feature`)
3. Commit je changes (`git commit -m 'Add amazing feature'`)
4. Push naar de branch (`git push origin feature/amazing-feature`)
5. Open een Pull Request

## 📄 License

Dit project is gelicenseerd onder de MIT License - zie [LICENSE](LICENSE) bestand voor details.

## 🆘 Troubleshooting

**Common issues:**
- **Environment variables niet gevonden**: Zorg dat `.env.local` bestaat en correct is ingevuld
- **Supabase connection errors**: Controleer je Supabase URL en anon key
- **TypeScript errors**: Run `pnpm type-check` voor details

**Need help?** 
Open een issue in de repository of raadpleeg de documentatie.