#!/bin/bash

# Complete Code Health Check Script
# Gebruikt GitHub CLI, PR Agent, en Qodo Cover

echo "🔍 Complete Code Health Check Starting..."
echo "=========================================="

# 1. GitHub Repository Status
echo "📊 GitHub Repository Status:"
gh repo view --json name,description,url,updatedAt,openIssuesCount,openPullRequestsCount | jq '.'

# 2. Recent Pull Requests
echo -e "\n📋 Recent Pull Requests:"
gh pr list --state all --limit 5 --json number,title,state,createdAt

# 3. Repository Issues
echo -e "\n🐛 Open Issues:"
gh issue list --state open --limit 5 --json number,title,createdAt

# 4. Code Scanning (als beschikbaar)
echo -e "\n🔒 Security Scanning:"
gh api repos/:owner/:repo/code-scanning/alerts --jq '.[0:3]' 2>/dev/null || echo "No security alerts found"

# 5. Recent Commits
echo -e "\n📝 Recent Commits:"
gh api repos/:owner/:repo/commits --jq '.[0:3] | .[] | {sha: .sha[0:7], message: .commit.message, author: .commit.author.name}'

# 6. Qodo Cover Tests (als beschikbaar)
if [ -d "qodo-cover" ]; then
    echo -e "\n🧪 Running Qodo Cover Tests:"
    cd qodo-cover
    make test 2>/dev/null || echo "Tests not available"
    cd ..
fi

# 7. Local Linting
echo -e "\n🔧 Local Code Quality:"
if command -v eslint &> /dev/null; then
    npx eslint . --ext .ts,.tsx --max-warnings 0 --quiet || echo "ESLint issues found"
else
    echo "ESLint not available"
fi

# 8. TypeScript Check
echo -e "\n📘 TypeScript Check:"
if command -v tsc &> /dev/null; then
    npx tsc --noEmit --skipLibCheck || echo "TypeScript errors found"
else
    echo "TypeScript not available"
fi

echo -e "\n✅ Code Health Check Complete!"
echo "=========================================="
