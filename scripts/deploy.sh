#!/bin/bash

# Advanced Deployment Script for Skiper UI Clone
# This script handles deployment to multiple environments

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="skiper-ui-clone"
VERCEL_PROJECT_ID=""
ENVIRONMENT=${1:-"production"}

echo -e "${BLUE}🚀 Starting deployment process for ${PROJECT_NAME}${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️ $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Step 1: Pre-deployment checks
echo -e "\n${BLUE}📋 Running pre-deployment checks...${NC}"

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    print_error "package.json not found. Are you in the project root?"
    exit 1
fi

# Check if required tools are installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi

if ! command -v pnpm &> /dev/null; then
    print_error "pnpm is not installed"
    exit 1
fi

if ! command -v vercel &> /dev/null; then
    print_warning "Vercel CLI not found. Installing..."
    npm install -g vercel
fi

print_status "Pre-deployment checks passed"

# Step 2: Environment validation
echo -e "\n${BLUE}🔍 Validating environment configuration...${NC}"

if [ ! -f ".env.local" ] && [ ! -f ".env.production" ]; then
    print_warning "No environment file found. Using defaults..."
    cp env.example .env.local
fi

# Check critical environment variables
if [ "$ENVIRONMENT" = "production" ]; then
    if [ -z "$NEXT_PUBLIC_SUPABASE_URL" ]; then
        print_error "NEXT_PUBLIC_SUPABASE_URL is required for production"
        exit 1
    fi
    
    if [ -z "$GOOGLE_GEMINI_API_KEY" ]; then
        print_error "GOOGLE_GEMINI_API_KEY is required for production"
        exit 1
    fi
fi

print_status "Environment validation passed"

# Step 3: Clean and install dependencies
echo -e "\n${BLUE}🧹 Cleaning and installing dependencies...${NC}"

# Clean previous builds
rm -rf .next
rm -rf node_modules/.cache
rm -rf coverage
rm -rf playwright-report

# Install dependencies
pnpm install --frozen-lockfile

print_status "Dependencies installed"

# Step 4: Run tests
echo -e "\n${BLUE}🧪 Running tests...${NC}"

# Type checking
echo "Running TypeScript type check..."
pnpm run type-check

# Linting
echo "Running ESLint..."
pnpm run lint

# Unit tests
echo "Running unit tests..."
pnpm run test:unit:ci

# E2E tests (only in CI or when explicitly requested)
if [ "$CI" = "true" ] || [ "$2" = "--e2e" ]; then
    echo "Running E2E tests..."
    pnpm run test:e2e
fi

print_status "All tests passed"

# Step 5: Build application
echo -e "\n${BLUE}🔨 Building application...${NC}"

if [ "$ENVIRONMENT" = "production" ]; then
    pnpm run build:production
else
    pnpm run build
fi

print_status "Build completed successfully"

# Step 6: Security audit
echo -e "\n${BLUE}🔒 Running security audit...${NC}"

pnpm run security:audit || print_warning "Security audit found issues (non-blocking)"

# Step 7: Deploy to Vercel
echo -e "\n${BLUE}🚀 Deploying to Vercel...${NC}"

# Set environment variables for Vercel
export VERCEL_PROJECT_ID=$VERCEL_PROJECT_ID
export VERCEL_ORG_ID=""

# Deploy based on environment
if [ "$ENVIRONMENT" = "production" ]; then
    vercel --prod --confirm
else
    vercel --confirm
fi

print_status "Deployment completed successfully"

# Step 8: Post-deployment verification
echo -e "\n${BLUE}🔍 Running post-deployment verification...${NC}"

# Get deployment URL
DEPLOYMENT_URL=$(vercel ls --json | jq -r '.[0].url')

if [ -n "$DEPLOYMENT_URL" ]; then
    echo "Deployment URL: https://$DEPLOYMENT_URL"
    
    # Basic health check
    if curl -f -s "https://$DEPLOYMENT_URL" > /dev/null; then
        print_status "Health check passed"
    else
        print_warning "Health check failed - deployment may still be processing"
    fi
fi

# Step 9: Performance audit (optional)
if [ "$2" = "--audit" ]; then
    echo -e "\n${BLUE}📊 Running performance audit...${NC}"
    pnpm run performance:audit
fi

# Step 10: Cleanup
echo -e "\n${BLUE}🧹 Cleaning up...${NC}"

# Remove temporary files
rm -rf .next
rm -rf test-results

print_status "Cleanup completed"

# Final status
echo -e "\n${GREEN}🎉 Deployment completed successfully!${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"
echo -e "${BLUE}Project: ${PROJECT_NAME}${NC}"

if [ -n "$DEPLOYMENT_URL" ]; then
    echo -e "${BLUE}URL: https://${DEPLOYMENT_URL}${NC}"
fi

echo -e "\n${YELLOW}Next steps:${NC}"
echo "1. Verify the deployment in your browser"
echo "2. Check Vercel dashboard for logs"
echo "3. Monitor performance metrics"
echo "4. Update DNS if needed"

exit 0
