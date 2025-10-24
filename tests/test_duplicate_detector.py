#!/usr/bin/env python3
"""
Unit tests for duplicate_detector.py
"""

import pytest
from duplicate_detector import DuplicateDetector
import shutil
import os
import tempfile


def test_duplicate_detector_init():
    """Test DuplicateDetector initialization."""
    detector = DuplicateDetector()
    assert detector.lm_studio_url == "http://127.0.0.1:1234/v1"
    assert isinstance(detector.relevant_extensions, set)
    assert isinstance(detector.exclude_dirs, set)


import os
import tempfile
import shutil
import pytest

def test_find_files():
    detector = DuplicateDetector()
    # Create a temporary directory
    temp_dir = tempfile.mkdtemp()

    # Create some dummy files
    with open(os.path.join(temp_dir, "test_file.txt"), "w") as f:
        f.write("test content")
    with open(os.path.join(temp_dir, "test_file.py"), "w") as f:
        f.write("test content")
    os.makedirs(os.path.join(temp_dir, "node_modules"))
    with open(os.path.join(temp_dir, "node_modules", "test_file.js"), "w") as f:
        f.write("test content")

    # Find the files
    files = detector.find_files(temp_dir)

    # Assert that the files are found and the excluded directory is excluded
    assert len(files) == 2
    assert os.path.join(temp_dir, "test_file.txt") in files
    assert os.path.join(temp_dir, "test_file.py") in files

    # Clean up the temporary directory
    shutil.rmtree(temp_dir)


def test_read_file_content_exception():
    detector = DuplicateDetector()
    # Test reading a non-existent file
    content = detector.read_file_content("non_existent_file.txt")
    assert "Error reading file" in content


import os
import tempfile

def test_read_file_content():
    detector = DuplicateDetector()
    # Create a temporary file with content exceeding max_chars
    with tempfile.NamedTemporaryFile(delete=False, mode='w', suffix=".txt") as temp_file:
        content = "a" * 10001
        temp_file.write(content)
        temp_file_path = temp_file.name

    # Read the file content
    file_content = detector.read_file_content(temp_file_path)

    # Assert that the content is truncated and contains the truncation message
    assert len(file_content) == 10000 + len("\n...[CONTENT TRUNCATED]")
    assert file_content.endswith("\n...[CONTENT TRUNCATED]")

    # Clean up the temporary file
    os.remove(temp_file_path)


import os
import tempfile

def test_get_file_hash():
    detector = DuplicateDetector()
    # Create a temporary file
    with tempfile.NamedTemporaryFile(delete=False, mode='w', suffix=".txt") as temp_file:
        temp_file.write("test content")
        temp_file_path = temp_file.name

    # Get the hash of the file
    file_hash = detector.get_file_hash(temp_file_path)

    # Assert that the hash is not empty
    assert file_hash != ""

    # Clean up the temporary file
    os.remove(temp_file_path)
