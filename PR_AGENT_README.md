# PR Agent - AI-Powered Code Reviews

De PR Agent is een geavanceerde tool die AI gebruikt om pull requests te analyseren, reviews te genereren en de code kwaliteit te verbeteren. Het is vergelijkbaar met Qodo Merge maar volledig geïntegreerd in je eigen dashboard.

## 🚀 Features

- **Automatische PR Analyse**: Beoordeel code kwaliteit, security en onderhoudbaarheid
- **AI-Generated Reviews**: Genereer gedetailleerde code reviews met specifieke suggesties
- **Smart Descriptions**: Creëer duidelijke PR beschrijvingen voor incomplete PRs
- **GitHub Webhook Integratie**: Automatische reviews bij PR events
- **Command Support**: Reageer op comments zoals `/review` en `/analyze`
- **Dashboard Interface**: Gebruiksvriendelijke interface in je eigen app

## 📋 Vereisten

### Environment Variables

Voeg deze variabelen toe aan je `.env.local` bestand:

```bash
# GitHub Integration
GITHUB_TOKEN=your_github_personal_access_token
GITHUB_WEBHOOK_SECRET=your_webhook_secret_here

# AI (reeds aanwezig)
GOOGLE_GEMINI_API_KEY=your_gemini_api_key
```

### GitHub Token Setup

1. Ga naar GitHub Settings → Developer settings → Personal access tokens
2. Genereer een nieuwe token met deze permissions:
   - `repo` (volledige repository toegang)
   - `pull_requests` (read/write)
   - `issues` (read/write)
3. Kopieer de token naar je environment variables

### Webhook Secret

Genereer een random secret voor webhook verificatie:
```bash
openssl rand -base64 32
```

## 🔧 Installatie

### 1. Dependencies Installeren

```bash
pnpm add @octokit/rest @octokit/webhooks crypto
```

### 2. GitHub Webhook Configureren

1. Ga naar je repository Settings → Webhooks
2. Klik "Add webhook"
3. Payload URL: `https://your-app.vercel.app/api/webhooks/github`
4. Content type: `application/json`
5. Secret: jouw `GITHUB_WEBHOOK_SECRET`
6. Events: Select "Pull requests" en "Issue comments"

### 3. Dashboard Toegang

De PR Agent is beschikbaar via: `/dashboard/pr-agent`

## 📖 Gebruik

### Handmatig Gebruik

1. Ga naar het PR Agent dashboard
2. Voer repository owner, naam en PR nummer in
3. Klik op "PR Analyseren" voor quality metrics
4. Genereer reviews met "Review Genereren"
5. Post reviews direct naar GitHub

### Automatische Features

#### Webhook Triggers
- **PR Geopend**: Automatische analyse en review
- **PR Bijgewerkt**: Kwaliteit check bij grote wijzigingen
- **PR Gesloten**: Analytics logging

#### Comment Commands
Reageer op PR comments met:
- `/review` - Genereer en post een volledige review
- `/analyze` - Toon alleen analyse resultaten

## 🎯 Analyse Metrics

De PR Agent beoordeelt:

- **Overall Score** (0-100): Algemene code kwaliteit
- **Security Issues**: Beveiligingsproblemen gedetecteerd
- **Performance Issues**: Prestatieoptimalisaties
- **Complexity Score**: Code onderhoudbaarheid
- **Files Changed**: Impact assessment
- **Code Coverage**: Test kwaliteit indicatoren

## 🔍 Review Types

### Approve (80+ score)
- Code voldoet aan kwaliteit standaarden
- Positieve feedback en minor suggesties

### Comment (60-79 score)
- Code heeft ruimte voor verbetering
- Gedetailleerde suggesties voor optimalisatie

### Request Changes (< 60 score)
- Kritieke problemen gedetecteerd
- Specifieke wijzigingen vereist voordat merge

## 🛠️ API Endpoints

### PR Agent API
```
POST /api/ai/pr-agent
```

Actions:
- `analyze_pr` - Analyseer PR kwaliteit
- `generate_review` - Genereer AI review
- `post_review` - Post review naar GitHub
- `describe_pr` - Genereer PR beschrijving
- `get_pr_data` - Haal PR gegevens op

### GitHub Webhooks
```
POST /api/webhooks/github
```

Verwerkt:
- Pull request events
- Issue comment events
- Review submissions

## 🔒 Security & Privacy

- **Token Security**: GitHub tokens worden encrypted opgeslagen
- **Webhook Verification**: Alle webhooks worden geverifieerd
- **Data Privacy**: Alleen PR data wordt geanalyseerd, geen code wordt opgeslagen
- **Rate Limiting**: Automatische rate limiting voor API calls

## 🚨 Troubleshooting

### "PR Agent not configured"
- Controleer `GITHUB_TOKEN` en `GOOGLE_GEMINI_API_KEY`
- Restart de applicatie na environment changes

### "Invalid signature" webhook errors
- Controleer `GITHUB_WEBHOOK_SECRET` configuratie
- Zorg dat de secret gelijk is in GitHub en environment

### "Repository not found"
- Controleer repository permissions
- Zorg dat de GitHub token repo access heeft

### AI Generation Fails
- Controleer `GOOGLE_GEMINI_API_KEY` geldigheid
- Controleer API quota limits

## 📈 Analytics & Monitoring

- **PR Metrics**: Kwaliteit scores over tijd
- **Review Performance**: AI confidence levels
- **Automation Rate**: Percentage automatisch verwerkte PRs
- **Response Times**: Gemiddelde review generatie tijd

## 🔄 Continuous Integration

Voor geautomatiseerde workflows:

```yaml
# .github/workflows/pr-agent.yml
name: PR Agent Review
on:
  pull_request:
    types: [opened, reopened, ready_for_review]
  issue_comment:
    types: [created]

jobs:
  pr_agent:
    if: github.event.sender.type != 'Bot'
    runs-on: ubuntu-latest
    steps:
      - name: PR Agent
        run: |
          # Trigger je eigen PR Agent via webhook
          curl -X POST https://your-app.vercel.app/api/webhooks/github \
            -H "Content-Type: application/json" \
            -H "X-GitHub-Event: ${{ github.event_name }}" \
            -d '${{ toJSON(github.event) }}'
```

## 🤝 Contributing

De PR Agent is volledig open-source en kan worden uitgebreid met:

- Extra AI providers (Claude, GPT-4)
- Custom review templates
- Integration met andere code quality tools
- Advanced analytics dashboards
- Team-specific review rules

## 📞 Support

Voor vragen en ondersteuning:
- Check de logs in je dashboard
- Controleer GitHub webhook delivery status
- Test API endpoints handmatig via dashboard

---

**Let op**: Dit is een AI-powered tool. Reviews zijn suggesties en moeten altijd door menselijke developers worden beoordeeld voordat ze worden geïmplementeerd.
