#!/bin/bash

# Supabase Database Setup Script
# This script sets up the Supabase database with migrations and seed data

set -e

echo "🚀 Starting Supabase database setup..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed. Please install it first:"
    echo "   brew install supabase/tap/supabase"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker first."
    echo "   You can start Docker Desktop or run: sudo systemctl start docker"
    exit 1
fi

# Navigate to project directory
cd "$(dirname "$0")"

echo "📁 Project directory: $(pwd)"

# Check if supabase directory exists
if [ ! -d "supabase" ]; then
    echo "❌ Supabase directory not found. Please run 'supabase init' first."
    exit 1
fi

# Check if migrations directory exists
if [ ! -d "supabase/migrations" ]; then
    echo "❌ Migrations directory not found. Creating it..."
    mkdir -p supabase/migrations
fi

# Check if seed file exists
if [ ! -f "supabase/seed.sql" ]; then
    echo "❌ Seed file not found. Please create supabase/seed.sql first."
    exit 1
fi

echo "🔧 Starting Supabase local development environment..."

# Start Supabase local development
supabase start

echo "📊 Applying database migrations..."

# Apply migrations
supabase db reset

echo "🌱 Seeding database with test data..."

# The seed data is automatically applied during db reset
echo "✅ Database setup completed!"

echo ""
echo "🎉 Supabase is now running locally!"
echo ""
echo "📋 Local URLs:"
echo "   API URL: http://127.0.0.1:54321"
echo "   GraphQL URL: http://127.0.0.1:54321/graphql/v1"
echo "   DB URL: postgresql://postgres:postgres@127.0.0.1:54322/postgres"
echo "   Studio URL: http://127.0.0.1:54323"
echo "   Inbucket URL: http://127.0.0.1:54324"
echo ""
echo "🔑 Default credentials:"
echo "   Email: admin@supabase.com"
echo "   Password: password"
echo ""
echo "📝 Next steps:"
echo "   1. Update your .env.local with the local Supabase URL and keys"
echo "   2. Run 'pnpm dev' to start your Next.js application"
echo "   3. Visit http://localhost:3000 to see your application"
echo ""
echo "🛠️  Useful commands:"
echo "   supabase status          - Check status of local services"
echo "   supabase stop            - Stop local services"
echo "   supabase db reset        - Reset database and apply migrations"
echo "   supabase studio          - Open Supabase Studio"
echo "   supabase gen types typescript --local - Generate TypeScript types"
echo ""
