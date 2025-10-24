#!/bin/bash
# Codebase Cleanup Script
# Generated cleanup recommendations

set -e

echo "🧹 Starting codebase cleanup..."


# Remove unnecessary temporary files
echo "Removing temporary files..."
rm -f "tmp/summary-20250127-143022.json"
rm -f "tmp/summary-20251023-184030.json"
rm -f "tmp/summary-20251023-183843.json"
rm -f "tmp/summary-20250127-151500.json"
rm -f "tmp/summary-20251023-183434.json"
rm -f "tmp/summary-20250127-150700.json"
rm -f "tmp/summary-20250127-145000.json"
rm -f "tmp/summary-20250127-150500.json"
rm -f "tmp/summary-20250127-143156.json"
rm -f "tmp/summary-20251023-182753.json"
rm -f "tmp/summary-20250127-150000.json"
rm -f "tmp/summary-20250127-144500.json"
rm -f "tmp/summary-20251023-182958.json"
rm -f "tmp/summary-20250127-150600.json"

# Critical duplicate removal (REVIEW BEFORE RUNNING!)
echo "WARNING: Review these duplicates before deletion!"
# TODO: Decide which to keep: components/ui/use-mobile.tsx vs hooks/use-mobile.ts
# TODO: Decide which to keep: components/ui/use-toast.ts vs hooks/use-toast.ts
# rm "types/forms/settings.ts"  # Duplicate of types/settings.ts

echo "✅ Cleanup script completed. Review changes before committing!"
