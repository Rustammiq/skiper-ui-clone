#!/bin/bash
# SaaS Deployment Script for QuoteFast Dashboard
# This script automates the complete SaaS deployment process

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_NAME="quotefast-dashboard"
VERCEL_ORG="your-vercel-org"  # Update this
SUPABASE_ORG="your-supabase-org"  # Update this

echo -e "${BLUE}🚀 Starting SaaS Deployment for QuoteFast Dashboard${NC}"
echo "==============================================="

# Function to check if command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo -e "\n${YELLOW}📋 Checking prerequisites...${NC}"

if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

if ! command_exists vercel; then
    echo -e "${YELLOW}⚠️  Vercel CLI not found. Installing...${NC}"
    npm install -g vercel
fi

if ! command_exists supabase; then
    echo -e "${YELLOW}⚠️  Supabase CLI not found. Installing...${NC}"
    npm install -g supabase
fi

echo -e "${GREEN}✅ Prerequisites check completed${NC}"

# Step 1: Setup Supabase Production
echo -e "\n${BLUE}🗄️  Step 1: Setting up Supabase Production${NC}"
echo "-------------------------------------------"

read -p "Do you have a production Supabase project? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Creating new Supabase project...${NC}"

    # Login to Supabase (you'll need to do this manually)
    echo -e "${YELLOW}Please login to Supabase CLI:${NC}"
    supabase login

    # Create new project
    echo -e "${YELLOW}Creating Supabase project...${NC}"
    supabase projects create "$PROJECT_NAME" --org "$SUPABASE_ORG" --region "eu-west-1"

    # Wait for project to be ready
    echo -e "${YELLOW}Waiting for project to be ready...${NC}"
    sleep 30
fi

# Get Supabase project details
echo -e "${YELLOW}Getting Supabase project details...${NC}"
SUPABASE_PROJECTS=$(supabase projects list --json)
PROJECT_REF=$(echo "$SUPABASE_PROJECTS" | jq -r '.[] | select(.name == "'"$PROJECT_NAME"'") | .ref')

if [ -z "$PROJECT_REF" ]; then
    echo -e "${RED}❌ Could not find Supabase project. Please check your project name and try again.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Found Supabase project: $PROJECT_REF${NC}"

# Link to local project
supabase link --project-ref "$PROJECT_REF"

# Apply migrations
echo -e "${YELLOW}Applying database migrations...${NC}"
supabase db push

# Seed data (optional)
read -p "Do you want to seed the database with sample data? (y/n): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    supabase seed
fi

echo -e "${GREEN}✅ Supabase setup completed${NC}"

# Step 2: Setup Stripe
echo -e "\n${BLUE}💳 Step 2: Setting up Stripe${NC}"
echo "-------------------------------"

echo -e "${YELLOW}Please create the following products in your Stripe dashboard:${NC}"
echo "1. Free Plan (no price)"
echo "2. Starter Plan - Monthly: €29, Yearly: €290"
echo "3. Professional Plan - Monthly: €99, Yearly: €990"
echo "4. Enterprise Plan - Monthly: €299, Yearly: €2,990"
echo ""
echo -e "${YELLOW}Note the Price IDs and update your environment variables.${NC}"
echo -e "${YELLOW}Also create a webhook endpoint for: https://your-app.vercel.app/api/webhooks/stripe${NC}"

read -p "Have you created the Stripe products and webhook? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Please complete Stripe setup and run this script again.${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Stripe setup acknowledged${NC}"

# Step 3: Configure Environment Variables
echo -e "\n${BLUE}🔧 Step 3: Configuring Environment Variables${NC}"
echo "-----------------------------------------------"

if [ ! -f ".env.local" ]; then
    echo -e "${YELLOW}Creating .env.local from template...${NC}"
    cp env.production.template .env.local

    echo -e "${RED}⚠️  IMPORTANT: Please edit .env.local with your actual values!${NC}"
    echo "Required variables:"
    echo "- Supabase URL and keys"
    echo "- Stripe keys and price IDs"
    echo "- NextAuth secret"
    echo "- AI model endpoints"
    echo ""
    read -p "Press Enter when you've configured .env.local..."
else
    echo -e "${GREEN}✅ .env.local already exists${NC}"
fi

# Step 4: Setup Vercel
echo -e "\n${BLUE}☁️  Step 4: Setting up Vercel Deployment${NC}"
echo "-----------------------------------------"

# Check if already logged in to Vercel
if ! vercel whoami >/dev/null 2>&1; then
    echo -e "${YELLOW}Please login to Vercel:${NC}"
    vercel login
fi

# Check if project exists
if ! vercel ls | grep -q "$PROJECT_NAME"; then
    echo -e "${YELLOW}Creating Vercel project...${NC}"
    vercel --prod
else
    echo -e "${GREEN}✅ Vercel project already exists${NC}"
fi

# Set environment variables in Vercel
echo -e "${YELLOW}Setting environment variables in Vercel...${NC}"
if [ -f ".env.local" ]; then
    # Read .env.local and set variables in Vercel
    while IFS='=' read -r key value; do
        # Skip comments and empty lines
        [[ $key =~ ^#.*$ ]] && continue
        [[ -z $key ]] && continue

        echo -e "${YELLOW}Setting $key...${NC}"
        vercel env add "$key" production
    done < .env.local
fi

# Deploy to production
echo -e "${YELLOW}Deploying to Vercel...${NC}"
vercel --prod

echo -e "${GREEN}✅ Vercel deployment completed${NC}"

# Step 5: Setup AI Model Hosting
echo -e "\n${BLUE}🤖 Step 5: Setting up AI Model Hosting${NC}"
echo "------------------------------------------"

echo -e "${YELLOW}For production AI model hosting, you have several options:${NC}"
echo ""
echo "1. Self-hosted on cloud GPU instance (AWS EC2, GCP, etc.)"
echo "2. Use managed AI services (OpenAI, Anthropic, etc.)"
echo "3. Use Hugging Face Inference API"
echo "4. Use Replicate or similar platforms"
echo ""
echo -e "${YELLOW}Recommended setup for Qwen3-VL-30B:${NC}"
echo "- Use AWS EC2 with GPU (g4dn.xlarge or better)"
echo "- Install vLLM or Text Generation Inference"
echo "- Expose API endpoint with proper authentication"
echo ""
read -p "Do you have your AI model endpoint ready? (y/n): " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Please setup your AI model hosting and update the QWEN_MODEL_ENDPOINT in your environment variables.${NC}"
fi

# Step 6: Final Checks
echo -e "\n${BLUE}✅ Step 6: Final Deployment Checks${NC}"
echo "-------------------------------------"

echo -e "${YELLOW}Running final checks...${NC}"

# Check if build succeeds
echo -e "${YELLOW}Testing build...${NC}"
npm run build

# Check if all required environment variables are set
echo -e "${YELLOW}Checking environment variables...${NC}"
required_vars=("NEXT_PUBLIC_SUPABASE_URL" "NEXT_PUBLIC_SUPABASE_ANON_KEY" "SUPABASE_SERVICE_ROLE_KEY" "NEXTAUTH_SECRET" "STRIPE_SECRET_KEY")
missing_vars=()

for var in "${required_vars[@]}"; do
    if [ -z "${!var}" ]; then
        missing_vars+=("$var")
    fi
done

if [ ${#missing_vars[@]} -gt 0 ]; then
    echo -e "${RED}❌ Missing required environment variables: ${missing_vars[*]}${NC}"
    echo -e "${YELLOW}Please set these in your .env.local and Vercel dashboard.${NC}"
else
    echo -e "${GREEN}✅ All required environment variables are set${NC}"
fi

echo ""
echo -e "${GREEN}🎉 SaaS Deployment Setup Completed!${NC}"
echo "====================================="
echo ""
echo -e "${BLUE}Your QuoteFast Dashboard SaaS is now ready!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Configure your custom domain in Vercel"
echo "2. Setup DNS records for your domain"
echo "3. Test user registration and subscription flows"
echo "4. Monitor usage and performance"
echo "5. Setup backup and monitoring systems"
echo ""
echo -e "${BLUE}🚀 Happy deploying!${NC}"
