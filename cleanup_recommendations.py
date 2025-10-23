#!/usr/bin/env python3
"""
Cleanup Recommendations Script
Provides actionable recommendations for resolving duplicate files and conflicts.
"""

import os
import json
from pathlib import Path
from typing import List, Dict

def load_analysis_results():
    """Load the duplicate analysis results."""
    try:
        with open('duplicate_analysis.json', 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print("❌ duplicate_analysis.json not found. Run duplicate_detector.py first.")
        return None

def generate_cleanup_recommendations(results: Dict) -> Dict:
    """Generate specific cleanup recommendations."""

    recommendations = {
        'critical_duplicates': [],
        'conflicting_implementations': [],
        'unnecessary_files': [],
        'refactoring_opportunities': [],
        'file_organization': []
    }

    # Critical exact duplicates
    duplicate_groups = results.get('duplicate_groups', [])
    for i, group in enumerate(duplicate_groups):
        if len(group) > 1:
            group_info = {
                'group_id': i + 1,
                'files': group,
                'recommendation': 'Remove duplicate files, keep one canonical version',
                'action': 'DELETE' if len(group) == 2 else 'REVIEW'
            }
            recommendations['critical_duplicates'].append(group_info)

    # Conflicting implementations
    known_conflicts = [
        {
            'issue': 'CSS Configuration Conflict',
            'files': ['app/globals.css', 'styles/globals.css'],
            'description': 'Twee verschillende CSS configuraties - app/globals.css heeft uitgebreide animaties en styling',
            'recommendation': 'Consolideer naar één globals.css bestand, migreer animaties naar juiste locatie',
            'priority': 'HIGH'
        },
        {
            'issue': 'Error Handler Implementation Conflict',
            'files': ['lib/validation/error-handler.ts', 'lib/validation/errorHandler.ts'],
            'description': 'Twee verschillende error handling systemen met verschillende complexiteit',
            'recommendation': 'Kies één error handling systeem en migreer alle imports',
            'priority': 'HIGH'
        },
        {
            'issue': 'Supabase Configuration Duplication',
            'files': ['lib/supabase-admin.ts', 'lib/supabase/admin.ts'],
            'description': 'Supabase admin configuratie verspreid over twee locaties',
            'recommendation': 'Consolideer naar lib/supabase/admin.ts',
            'priority': 'MEDIUM'
        }
    ]

    recommendations['conflicting_implementations'] = known_conflicts

    # Unnecessary files
    temp_files = []
    tmp_dir = Path('tmp')
    if tmp_dir.exists():
        summary_files = list(tmp_dir.glob('summary-*.json'))
        if len(summary_files) > 5:  # Keep last 5, remove older ones
            temp_files = [str(f) for f in summary_files[:-5]]

    recommendations['unnecessary_files'] = temp_files

    # Refactoring opportunities
    refactoring = [
        {
            'area': 'Hook Organization',
            'description': 'use-mobile en use-toast hooks bestaan in zowel components/ui als hooks directory',
            'recommendation': 'Centraliseer alle shared hooks in hooks/ directory',
            'impact': 'Betere code organisatie en consistentie'
        },
        {
            'area': 'Type Definitions',
            'description': 'Settings types gedupliceerd tussen types/ en types/forms/',
            'recommendation': 'Gebruik één centrale types/ directory',
            'impact': 'Voorkomt import conflicten en onderhoud overhead'
        },
        {
            'area': 'API Route Patterns',
            'description': 'API routes hebben veel vergelijkbare patronen maar verschillende implementaties',
            'recommendation': 'Creëer shared utilities voor common API patterns',
            'impact': 'DRY principle, minder duplicatie'
        }
    ]

    recommendations['refactoring_opportunities'] = refactoring

    # File organization improvements
    organization = [
        {
            'issue': 'Mixed Component Locations',
            'description': 'Sommige componenten in components/, anderen in app/dashboard/components/',
            'recommendation': 'Standaardiseer component organisatiestructuur',
            'benefit': 'Betere ontwikkelaar ervaring en consistentie'
        },
        {
            'issue': 'Utility Function Distribution',
            'description': 'Utils verspreid over lib/, components/, en andere locaties',
            'recommendation': 'Centraliseer utilities in lib/utils.ts',
            'benefit': 'Gemakkelijker onderhoud en hergebruik'
        }
    ]

    recommendations['file_organization'] = organization

    return recommendations

def print_cleanup_report(recommendations: Dict):
    """Print a detailed cleanup report."""

    print("\n" + "="*100)
    print("🧹 CODEBASE CLEANUP RECOMMENDATIONS")
    print("="*100)

    # Critical Duplicates
    critical = recommendations.get('critical_duplicates', [])
    if critical:
        print(f"\n🚨 CRITICAL DUPLICATES ({len(critical)} groups):")
        print("-" * 60)

        for dup in critical:
            print(f"\n📋 Group {dup['group_id']}:")
            for file in dup['files']:
                size = os.path.getsize(file) if os.path.exists(file) else 'N/A'
                print(f"   🗑️  {file} ({size} bytes)")
            print(f"   ✅ Action: {dup['recommendation']}")

    # Conflicting Implementations
    conflicts = recommendations.get('conflicting_implementations', [])
    if conflicts:
        print(f"\n⚠️  CONFLICTING IMPLEMENTATIONS ({len(conflicts)} issues):")
        print("-" * 60)

        for conflict in conflicts:
            print(f"\n🔄 {conflict['issue']} ({conflict['priority']} PRIORITY)")
            print(f"   📁 Files: {', '.join(conflict['files'])}")
            print(f"   📝 Issue: {conflict['description']}")
            print(f"   ✅ Solution: {conflict['recommendation']}")

    # Unnecessary Files
    unnecessary = recommendations.get('unnecessary_files', [])
    if unnecessary:
        print(f"\n🗑️  UNNECESSARY FILES ({len(unnecessary)} files):")
        print("-" * 60)

        for file in unnecessary:
            size = os.path.getsize(file) if os.path.exists(file) else 'N/A'
            print(f"   🗑️  {file} ({size} bytes)")
        print("   ✅ Action: Delete these temporary files")

    # Refactoring Opportunities
    refactoring = recommendations.get('refactoring_opportunities', [])
    if refactoring:
        print(f"\n🔧 REFACTORING OPPORTUNITIES ({len(refactoring)} suggestions):")
        print("-" * 60)

        for ref in refactoring:
            print(f"\n🏗️  {ref['area']}")
            print(f"   📝 Issue: {ref['description']}")
            print(f"   ✅ Solution: {ref['recommendation']}")
            print(f"   💡 Impact: {ref['impact']}")

    # File Organization
    organization = recommendations.get('file_organization', [])
    if organization:
        print(f"\n📁 FILE ORGANIZATION IMPROVEMENTS ({len(organization)} suggestions):")
        print("-" * 60)

        for org in organization:
            print(f"\n📂 {org['issue']}")
            print(f"   📝 Problem: {org['description']}")
            print(f"   ✅ Solution: {org['recommendation']}")
            print(f"   💡 Benefit: {org['benefit']}")

    print(f"\n{'='*100}")

def generate_cleanup_script(recommendations: Dict):
    """Generate a shell script to automate some cleanup tasks."""

    script_content = """#!/bin/bash
# Codebase Cleanup Script
# Generated cleanup recommendations

set -e

echo "🧹 Starting codebase cleanup..."

"""

    # Add commands for unnecessary files
    unnecessary = recommendations.get('unnecessary_files', [])
    if unnecessary:
        script_content += "\n# Remove unnecessary temporary files\necho \"Removing temporary files...\"\n"
        for file in unnecessary:
            script_content += f"rm -f \"{file}\"\n"

    # Add commands for critical duplicates (with confirmation)
    critical = recommendations.get('critical_duplicates', [])
    if critical:
        script_content += "\n# Critical duplicate removal (REVIEW BEFORE RUNNING!)\necho \"WARNING: Review these duplicates before deletion!\"\n"
        for dup in critical:
            files = dup['files']
            if len(files) == 2:
                # Keep the one in the more logical location
                if 'hooks/' in files[0] and 'components/ui/' in files[1]:
                    script_content += f"# rm \"{files[1]}\"  # Duplicate of {files[0]}\n"
                elif 'types/' in files[0] and 'types/forms/' in files[1]:
                    script_content += f"# rm \"{files[1]}\"  # Duplicate of {files[0]}\n"
                else:
                    script_content += f"# TODO: Decide which to keep: {files[0]} vs {files[1]}\n"

    script_content += '\necho "✅ Cleanup script completed. Review changes before committing!"\n'

    with open('cleanup.sh', 'w') as f:
        f.write(script_content)

    # Make executable
    os.chmod('cleanup.sh', 0o755)

    print("📝 Generated cleanup.sh script for automated cleanup")

def main():
    # Load results
    results = load_analysis_results()
    if not results:
        return

    # Generate recommendations
    recommendations = generate_cleanup_recommendations(results)

    # Print report
    print_cleanup_report(recommendations)

    # Generate cleanup script
    generate_cleanup_script(recommendations)

    # Save recommendations
    with open('cleanup_recommendations.json', 'w', encoding='utf-8') as f:
        json.dump(recommendations, f, indent=2, ensure_ascii=False)

    print("💾 Recommendations saved to cleanup_recommendations.json")

if __name__ == "__main__":
    main()
