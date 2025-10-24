#!/bin/bash

# Skiper UI Clone Development Setup Script
# Dit script helpt bij het opzetten van de development omgeving

set -e

echo "🚀 Skiper UI Clone Development Setup"
echo "====================================="

# Check of pnpm geïnstalleerd is
if ! command -v pnpm &> /dev/null; then
    echo "❌ pnpm is niet geïnstalleerd. Installeer pnpm eerst:"
    echo "npm install -g pnpm"
    exit 1
fi

echo "📦 Installing dependencies..."
pnpm install

# Check of .env.local bestaat
if [ ! -f .env.local ]; then
    echo "⚙️  Creating .env.local from template..."
    cp env.example .env.local
    
    echo ""
    echo "⚠️  BELANGRIJK: Vul je environment variables in .env.local aan:"
    echo "   - NEXT_PUBLIC_SUPABASE_URL"
    echo "   - NEXT_PUBLIC_SUPABASE_ANON_KEY" 
    echo "   - GOOGLE_GEMINI_API_KEY (optioneel)"
    echo "   - NEXTAUTH_SECRET (genereer een random secret)"
    echo ""
    echo "📝 Edit .env.local en voer dit script opnieuw uit:"
    echo "   ./scripts/setup-dev.sh"
    exit 0
fi

# Check of required env vars zijn ingesteld
if grep -q "your_supabase_url" .env.local || \
   grep -q "your_supabase_anon_key" .env.local; then
    echo "❌ Vul eerst je Supabase credentials in .env.local aan"
    exit 1
fi

echo "✅ Environment variables zijn correct ingesteld"

# Generate Supabase types
echo "📝 Generating Supabase TypeScript types..."
pnpm run supabase:types

echo "🔧 Setting up git hooks..."
pnpm run prepare

echo "✅ Development setup voltooid!"

echo ""
echo "🎉 Klaar om te ontwikkelen! Start de development server met:"
echo "   pnpm dev"
echo ""
echo "📖 Bekijk de README.md voor meer informatie over de projectstructuur."
echo "🔗 De app zal beschikbaar zijn op: http://localhost:3000"