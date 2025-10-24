#!/bin/bash

# Playwright E2E Test Runner voor QuoteFast
# Dit script start de dev server en voert alle tests uit

set -e

echo "🚀 Starting QuoteFast E2E Tests..."
echo "================================="

# Controleer of Node.js draait
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is niet geïnstalleerd. Installeer Node.js eerst."
    exit 1
fi

# Controleer of pnpm beschikbaar is
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm niet gevonden, gebruik npm..."
    PACKAGE_MANAGER="npm"
else
    PACKAGE_MANAGER="pnpm"
fi

echo "📦 Package manager: $PACKAGE_MANAGER"

# Controleer of dependencies geïnstalleerd zijn
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    $PACKAGE_MANAGER install
fi

# Controleer of browsers geïnstalleerd zijn
if [ ! -d "node_modules/.cache/ms-playwright" ]; then
    echo "🌐 Installing Playwright browsers..."
    npx playwright install
fi

echo "🧪 Running Playwright tests..."
echo ""

# Voer tests uit
if [ "$1" = "ui" ]; then
    echo "🎭 Starting UI mode..."
    $PACKAGE_MANAGER run test:ui
elif [ "$1" = "headed" ]; then
    echo "👁️  Starting headed mode..."
    $PACKAGE_MANAGER run test:headed
elif [ "$1" = "debug" ]; then
    echo "🐛 Starting debug mode..."
    $PACKAGE_MANAGER run test:debug
else
    echo "🤖 Starting automated tests..."
    $PACKAGE_MANAGER run test
fi

EXIT_CODE=$?

echo ""
echo "================================="

if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ All tests passed!"
    echo "📊 View detailed report: $PACKAGE_MANAGER run test:report"
else
    echo "❌ Some tests failed!"
    echo "📊 View detailed report: $PACKAGE_MANAGER run test:report"
    echo "🔍 Check test-results/ for screenshots and traces"
fi

exit $EXIT_CODE
