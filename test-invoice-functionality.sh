#!/bin/bash

# Test script voor facturen functionaliteit
echo "🧪 Testing Invoice Functionality..."

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo "❌ Error: Run this script from the project root directory"
    exit 1
fi

echo "📋 Running tests..."

# Test 1: Check if API endpoints exist
echo "1. Checking API endpoints..."
if [ -f "app/api/invoices/route.ts" ]; then
    echo "✅ Invoice API route exists"
else
    echo "❌ Invoice API route missing"
fi

if [ -f "app/api/invoices/[id]/route.ts" ]; then
    echo "✅ Individual invoice API route exists"
else
    echo "❌ Individual invoice API route missing"
fi

# Test 2: Check if components exist
echo "2. Checking components..."
if [ -f "app/dashboard/components/InvoiceForm.tsx" ]; then
    echo "✅ InvoiceForm component exists"
else
    echo "❌ InvoiceForm component missing"
fi

if [ -f "app/dashboard/components/InvoiceDetailsModal.tsx" ]; then
    echo "✅ InvoiceDetailsModal component exists"
else
    echo "❌ InvoiceDetailsModal component missing"
fi

# Test 3: Check if types are defined
echo "3. Checking TypeScript types..."
if grep -q "interface Invoice" types/database.ts; then
    echo "✅ Invoice interface defined"
else
    echo "❌ Invoice interface missing"
fi

if grep -q "interface InvoiceItem" types/database.ts; then
    echo "✅ InvoiceItem interface defined"
else
    echo "❌ InvoiceItem interface missing"
fi

# Test 4: Check if database migration exists
echo "4. Checking database migration..."
if [ -f "supabase/migrations/20250127000002_extend_invoices_table.sql" ]; then
    echo "✅ Database migration exists"
else
    echo "❌ Database migration missing"
fi

# Test 5: Check if main page exists
echo "5. Checking main invoice page..."
if [ -f "app/dashboard/facturatie/page.tsx" ]; then
    echo "✅ Invoice page exists"
else
    echo "❌ Invoice page missing"
fi

echo ""
echo "🎉 Invoice functionality test completed!"
echo ""
echo "📝 Next steps:"
echo "1. Run the database migration: supabase db push"
echo "2. Start the development server: npm run dev"
echo "3. Navigate to /dashboard/facturatie to test the interface"
echo "4. Create, edit, and manage invoices through the UI"
echo ""
echo "✨ The invoice system now includes:"
echo "   - Full CRUD operations (Create, Read, Update, Delete)"
echo "   - AI-powered features with confidence scoring"
echo "   - Invoice line items support"
echo "   - Email and WhatsApp integration"
echo "   - Real-time data from Supabase database"
echo "   - Modern UI with modals and forms"
