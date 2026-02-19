# Smart Facility Monitoring

This repository contains the cleaned source code for the Smart Facility Monitoring project, including both frontend and backend applications.

## Project Structure

- `frontend/` — React-based frontend application
- `backend/` — Django-based backend API

## How to Use

1. **Clone the repository**
  ```sh
  git clone https://github.com/Optimus44/SmartFacilityMonitoring.git
  cd SmartFacilityMonitoring
  ```

2. **Frontend Setup**
   - Navigate to `frontend/`
   - Install dependencies:
     ```sh
     npm install
     ```
   - Start the development server:
     ```sh
     npm run dev
     ```

3. **Backend Setup**
   - Navigate to `backend/`
   - Create and activate a Python virtual environment (recommended)
   - Install dependencies:
     ```sh
     pip install -r requirements.txt
     ```
   - Run migrations:
     ```sh
     python manage.py migrate
     ```
   - Start the Django server:
     ```sh
     python manage.py runserver
     ```

4. **Configuration**
  - See the individual `README.md` files in `frontend/` and `backend/` for more details and environment configuration.

## License

This project is for educational and demonstration purposes. Please see individual files for license details if present.
