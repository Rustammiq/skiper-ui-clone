#!/usr/bin/env python3
"""
Advanced Duplicate File Detector using Nomic Embeddings
Detects duplicate and conflicting files in the codebase using semantic similarity.
"""

import os
import json
import requests
import numpy as np
from pathlib import Path
from typing import List, Dict, Tuple, Set
from sklearn.metrics.pairwise import cosine_similarity
import hashlib
from collections import defaultdict

class DuplicateDetector:
    def __init__(self, lm_studio_url: str = "http://127.0.0.1:1234/v1"):
        self.lm_studio_url = lm_studio_url
        self.embeddings_cache = {}
        self.file_contents = {}

        # File extensions to scan
        self.relevant_extensions = {
            '.ts', '.tsx', '.js', '.jsx', '.py', '.java', '.cpp', '.c', '.h',
            '.css', '.scss', '.sass', '.less', '.html', '.xml', '.json',
            '.md', '.txt', '.yml', '.yaml', '.toml', '.ini', '.cfg'
        }

        # Directories to exclude
        self.exclude_dirs = {
            'node_modules', '.git', '.next', 'dist', 'build', 'out',
            '.vscode', '.idea', '__pycache__', '.pytest_cache',
            'coverage', '.nyc_output', 'tmp', '.cursor'
        }

    def get_file_hash(self, filepath: str) -> str:
        """Calculate MD5 hash of file content."""
        with open(filepath, 'rb') as f:
            return hashlib.md5(f.read()).hexdigest()

    def find_files(self, root_dir: str) -> List[str]:
        """Find all relevant files to analyze."""
        files = []
        root_path = Path(root_dir)

        for file_path in root_path.rglob('*'):
            if file_path.is_file():
                # Check if file extension is relevant
                if file_path.suffix.lower() in self.relevant_extensions:
                    # Check if any parent directory should be excluded
                    should_exclude = False
                    for parent in file_path.parents:
                        if parent.name in self.exclude_dirs:
                            should_exclude = True
                            break

                    if not should_exclude:
                        files.append(str(file_path))

        return sorted(files)

    def read_file_content(self, filepath: str, max_chars: int = 10000) -> str:
        """Read file content with size limit."""
        try:
            with open(filepath, 'r', encoding='utf-8', errors='ignore') as f:
                content = f.read(max_chars)
                if len(content) == max_chars:
                    content += "\n...[CONTENT TRUNCATED]"
                return content
        except Exception as e:
            return f"Error reading file: {str(e)}"

    def get_embedding(self, text: str) -> np.ndarray:
        """Get embedding for text using Nomic model via LM Studio."""
        # Check cache first
        text_hash = hashlib.md5(text.encode()).hexdigest()
        if text_hash in self.embeddings_cache:
            return self.embeddings_cache[text_hash]

        try:
            payload = {
                "model": "text-embedding-nomic-embed-text-v1.5",
                "input": text,
                "encoding_format": "float"
            }

            response = requests.post(
                f"{self.lm_studio_url}/embeddings",
                json=payload,
                timeout=30
            )

            if response.status_code == 200:
                data = response.json()
                embedding = np.array(data['data'][0]['embedding'])
                self.embeddings_cache[text_hash] = embedding
                return embedding
            else:
                print(f"Error getting embedding: {response.status_code} - {response.text}")
                return None

        except Exception as e:
            print(f"Error connecting to LM Studio: {str(e)}")
            return None

    def calculate_similarity_matrix(self, embeddings: Dict[str, np.ndarray]) -> Dict[Tuple[str, str], float]:
        """Calculate cosine similarity between all file pairs."""
        similarities = {}
        file_list = list(embeddings.keys())

        for i, file1 in enumerate(file_list):
            for j, file2 in enumerate(file_list):
                if i < j:  # Only calculate each pair once
                    if embeddings[file1] is not None and embeddings[file2] is not None:
                        try:
                            sim = cosine_similarity(
                                embeddings[file1].reshape(1, -1),
                                embeddings[file2].reshape(1, -1)
                            )[0][0]
                            similarities[(file1, file2)] = float(sim)
                        except Exception as e:
                            print(f"Error calculating similarity for {file1} vs {file2}: {str(e)}")

        return similarities

    def identify_duplicates(self, similarities: Dict[Tuple[str, str], float],
                          threshold: float = 0.95) -> List[Dict]:
        """Identify duplicate files based on similarity threshold."""
        duplicates = []

        for (file1, file2), similarity in similarities.items():
            if similarity >= threshold:
                # Check if these are exact duplicates by comparing hashes
                hash1 = self.get_file_hash(file1)
                hash2 = self.get_file_hash(file2)

                is_exact_duplicate = hash1 == hash2

                duplicates.append({
                    'file1': file1,
                    'file2': file2,
                    'similarity': similarity,
                    'is_exact_duplicate': is_exact_duplicate,
                    'size1': os.path.getsize(file1),
                    'size2': os.path.getsize(file2),
                    'hash1': hash1,
                    'hash2': hash2
                })

        return duplicates

    def identify_conflicts(self, similarities: Dict[Tuple[str, str], float],
                          threshold: float = 0.85) -> List[Dict]:
        """Identify potential conflicts (similar but different files)."""
        conflicts = []

        for (file1, file2), similarity in similarities.items():
            if threshold <= similarity < 0.95:  # Similar but not identical
                hash1 = self.get_file_hash(file1)
                hash2 = self.get_file_hash(file2)

                # Only flag as conflict if hashes are different
                if hash1 != hash2:
                    conflicts.append({
                        'file1': file1,
                        'file2': file2,
                        'similarity': similarity,
                        'size1': os.path.getsize(file1),
                        'size2': os.path.getsize(file2),
                        'hash1': hash1,
                        'hash2': hash2
                    })

        return conflicts

    def analyze_directory(self, root_dir: str) -> Dict:
        """Main analysis function."""
        print(f"🔍 Scanning directory: {root_dir}")
        files = self.find_files(root_dir)
        print(f"📁 Found {len(files)} relevant files to analyze")

        # Read file contents
        print("📖 Reading file contents...")
        for filepath in files:
            self.file_contents[filepath] = self.read_file_content(filepath)

        # Generate embeddings
        print("🧠 Generating embeddings using Nomic model...")
        embeddings = {}
        for i, filepath in enumerate(files):
            if (i + 1) % 10 == 0:
                print(f"   Processed {i + 1}/{len(files)} files...")

            content = self.file_contents[filepath]
            embedding = self.get_embedding(content)
            embeddings[filepath] = embedding

        # Filter out files where embedding failed
        valid_embeddings = {k: v for k, v in embeddings.items() if v is not None}
        failed_count = len(embeddings) - len(valid_embeddings)

        if failed_count > 0:
            print(f"⚠️  Failed to generate embeddings for {failed_count} files")

        print(f"✅ Generated embeddings for {len(valid_embeddings)} files")

        # Calculate similarities
        print("🔍 Calculating similarities...")
        similarities = self.calculate_similarity_matrix(valid_embeddings)

        # Identify duplicates and conflicts
        print("🎯 Identifying duplicates and conflicts...")
        duplicates = self.identify_duplicates(similarities)
        conflicts = self.identify_conflicts(similarities)

        # Group duplicates by content
        duplicate_groups = self.group_duplicates(duplicates)

        return {
            'total_files': len(files),
            'analyzed_files': len(valid_embeddings),
            'duplicates': duplicates,
            'duplicate_groups': duplicate_groups,
            'conflicts': conflicts,
            'similarities': similarities,
            'embeddings_failed': failed_count
        }

    def group_duplicates(self, duplicates: List[Dict]) -> List[List[str]]:
        """Group duplicate files by their content."""
        groups = defaultdict(list)

        for dup in duplicates:
            if dup['is_exact_duplicate']:
                # Use hash as group key for exact duplicates
                groups[dup['hash1']].extend([dup['file1'], dup['file2']])

        # Remove duplicates within groups and convert to list
        result_groups = []
        for group in groups.values():
            unique_files = list(set(group))
            if len(unique_files) > 1:
                result_groups.append(unique_files)

        return result_groups

    def print_report(self, results: Dict):
        """Print analysis results."""
        print("\n" + "="*80)
        print("📊 DUPLICATE FILE ANALYSIS REPORT")
        print("="*80)

        print(f"\n📁 Total files scanned: {results['total_files']}")
        print(f"✅ Files successfully analyzed: {results['analyzed_files']}")

        if results['embeddings_failed'] > 0:
            print(f"⚠️  Failed embeddings: {results['embeddings_failed']}")

        print(f"\n🔍 Similar file pairs found: {len(results['similarities'])}")

        # Report exact duplicates
        duplicate_groups = results['duplicate_groups']
        if duplicate_groups:
            print(f"\n🚨 EXACT DUPLICATES FOUND: {len(duplicate_groups)} groups")
            print("-" * 50)

            for i, group in enumerate(duplicate_groups, 1):
                print(f"\n📋 Duplicate Group {i} ({len(group)} files):")
                for file in group:
                    size = os.path.getsize(file)
                    print(f"   • {file} ({size} bytes)")
        else:
            print("\n✅ No exact duplicates found")

        # Report conflicts
        conflicts = results['conflicts']
        if conflicts:
            print(f"\n⚠️  POTENTIAL CONFLICTS FOUND: {len(conflicts)} pairs")
            print("-" * 50)

            # Sort by similarity (highest first)
            conflicts.sort(key=lambda x: x['similarity'], reverse=True)

            for i, conflict in enumerate(conflicts[:20], 1):  # Show top 20
                print(f"\n🔄 Conflict {i} (Similarity: {conflict['similarity']:.3f}):")
                print(f"   📄 {conflict['file1']}")
                print(f"   📄 {conflict['file2']}")
                print(f"   💾 Sizes: {conflict['size1']} vs {conflict['size2']} bytes")
        else:
            print("\n✅ No potential conflicts found")

        # Known duplicates from manual inspection
        print(f"\n🎯 KNOWN ISSUES FROM MANUAL INSPECTION:")
        print("-" * 50)
        print("1. 🚨 app/globals.css vs styles/globals.css")
        print("   - Verschillende CSS configuraties")
        print("   - app/globals.css heeft meer animaties en styling")
        print("   - styles/globals.css is basis configuratie")
        print()
        print("2. 🚨 lib/validation/error-handler.ts vs errorHandler.ts")
        print("   - Twee verschillende error handling systemen")
        print("   - error-handler.ts: Uitgebreide singleton implementatie")
        print("   - errorHandler.ts: Eenvoudigere utility functies")
        print()
        print("3. 🚨 types/forms/settings.ts vs types/settings.ts")
        print("   - Exact dezelfde bestanden")
        print("   - Volledig identieke inhoud")
        print()
        print("4. 🚨 tmp/summary-*.json bestanden")
        print("   - {len([f for f in os.listdir('tmp') if f.startswith('summary-')])} summary bestanden")
        print("   - Periodieke status updates")

    def save_results(self, results: Dict, output_file: str = "duplicate_analysis.json"):
        """Save analysis results to JSON file."""
        # Convert numpy arrays to lists for JSON serialization
        serializable_results = results.copy()

        # Remove large similarity matrix to reduce file size
        if 'similarities' in serializable_results:
            del serializable_results['similarities']

        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(serializable_results, f, indent=2, ensure_ascii=False)

        print(f"\n💾 Results saved to {output_file}")

def main():
    detector = DuplicateDetector()

    # Check LM Studio connection
    print("🔌 Checking LM Studio connection...")
    try:
        response = requests.get(f"{detector.lm_studio_url}/models", timeout=5)
        if response.status_code == 200:
            models = response.json().get('data', [])
            nomic_available = any('nomic' in model['id'].lower() for model in models)

            if nomic_available:
                print("✅ LM Studio connected and Nomic model available")
            else:
                print("⚠️  LM Studio connected but Nomic model not found")
                print("   Available models:", [m['id'] for m in models])
                return
        else:
            print(f"❌ LM Studio connection failed: {response.status_code}")
            return
    except Exception as e:
        print(f"❌ Cannot connect to LM Studio: {str(e)}")
        print("   Make sure LM Studio is running on http://127.0.0.1:1234")
        return

    # Run analysis
    results = detector.analyze_directory(".")

    # Print report
    detector.print_report(results)

    # Save results
    detector.save_results(results)

if __name__ == "__main__":
    main()
