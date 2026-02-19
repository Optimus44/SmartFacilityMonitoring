@echo off
REM Quick startup script for Smart Facility Monitoring System

echo.
echo ========================================
echo Smart Facility Monitoring System
echo Quick Start
echo ========================================
echo.

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies if needed
echo.
echo Checking dependencies...
pip install -q -r requirements.txt

REM Run migrations
echo.
echo Running migrations...
python manage.py migrate --noinput

REM Populate test data
echo.
echo Populating test data...
python manage.py populate_test_data

REM Start Django server
echo.
echo ========================================
echo Starting Django development server...
echo Server will be available at: http://localhost:8000
echo API Base URL: http://localhost:8000/api/
echo Admin Panel: http://localhost:8000/admin/
echo ========================================
echo.
python manage.py runserver

pause
