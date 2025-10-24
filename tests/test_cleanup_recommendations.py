#!/usr/bin/env python3
"""
Unit tests for cleanup_recommendations.py
"""

import pytest
from cleanup_recommendations import load_analysis_results, generate_cleanup_recommendations
import os
from unittest.mock import patch


def test_load_analysis_results():
    """Test loading analysis results from JSON file."""
    results = load_analysis_results()
    assert results is not None
    assert isinstance(results, dict)


def test_generate_cleanup_recommendations_duplicate_groups():
    """Test generating recommendations with duplicate groups."""
    results = {'duplicate_groups': [['file1.txt', 'file2.txt']]}
    recommendations = generate_cleanup_recommendations(results)
    assert len(recommendations['critical_duplicates']) == 1
    assert recommendations['critical_duplicates'][0]['files'] == ['file1.txt', 'file2.txt']
    assert recommendations['critical_duplicates'][0]['recommendation'] == 'Remove duplicate files, keep one canonical version'
    assert recommendations['critical_duplicates'][0]['action'] == 'DELETE'


import os
from unittest.mock import patch

@patch('cleanup_recommendations.open', side_effect=FileNotFoundError)
@patch('cleanup_recommendations.print')
def test_load_analysis_results_file_not_found(mock_print, mock_open):
    """Test loading analysis results when the file is not found."""
    results = load_analysis_results()
    assert results is None
    mock_print.assert_called_with("❌ duplicate_analysis.json not found. Run duplicate_detector.py first.")
