#!/bin/bash

# Quick startup script for Smart Facility Monitoring System

echo ""
echo "========================================"
echo "Smart Facility Monitoring System"
echo "Quick Start"
echo "========================================"
echo ""

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install dependencies if needed
echo ""
echo "Checking dependencies..."
pip install -q -r requirements.txt

# Run migrations
echo ""
echo "Running migrations..."
python manage.py migrate --noinput

# Populate test data
echo ""
echo "Populating test data..."
python manage.py populate_test_data

# Start Django server
echo ""
echo "========================================"
echo "Starting Django development server..."
echo "Server will be available at: http://localhost:8000"
echo "API Base URL: http://localhost:8000/api/"
echo "Admin Panel: http://localhost:8000/admin/"
echo "========================================"
echo ""
python manage.py runserver
