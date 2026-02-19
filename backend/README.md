# Smart Facility Monitoring Backend

## Overview
This backend powers the Smart Facility Monitoring system, providing RESTful APIs, real-time analytics, notifications, and integrations for facility management. Built with Django and Django REST Framework, it supports modular apps for accounts, sensors, servers, dashboards, and notifications.

## Features
- User authentication and role-based access
- Real-time analytics and reporting (AJAX-powered)
- Sensor and server monitoring
- Notification system (email, in-app, etc.)
- Dashboard and chart APIs
- Asynchronous task processing (Celery)

## Architecture
- **Django**: Core web framework
- **Django REST Framework**: API layer
- **Celery**: Background tasks
- **MySQL**: Database
- **Modular apps**: accounts, sensors, servers, dashboards, notifications, core

```
[Clients]
  |
[AJAX/REST API]
  |
[Django Views/Serializers] -- Celery --> [Async Tasks]
  |
[MySQL DB]
```

## Setup & Installation
1. Clone the repository
2. Install Python dependencies:
  ```sh
  pip install -r requirements.txt
  ```
3. Configure environment variables (see below)
4. Run migrations:
  ```sh
  python manage.py makemigrations && python manage.py migrate
  ```
5. Start the server:
  ```sh
  python manage.py runserver
  ```

## Configuration
- Environment variables: DB credentials, secret key, email, etc.
- Celery: Configure broker (e.g., Redis)
- See `.env.example` for template

## API Usage
- All endpoints return JSON
- Auth via token/session
- Key endpoints:
  - `/api/analytics/` (AJAX analytics)
  - `/api/dashboard/data/`
  - `/api/charts/*`
- See API docs for full list

## Analytics & Reporting (AJAX)
- Frontend uses AJAX (Axios) to fetch analytics/report data
- Endpoints return JSON for charts, dashboards, and reports
- Extend analytics by adding new views/serializers in `dashboards/`

## Deployment
- Use Gunicorn/UWSGI for production
- Configure static/media files
- Set up Celery worker and beat
- Secure environment variables

## Troubleshooting
- Common issues: DB connection, migrations, Celery setup
- See logs in `logs/` directory
- For API errors, check DRF error responses

## Contribution
- Fork, branch, and submit PRs
- Write clear commit messages
- Add/maintain docstrings and comments
- Run tests before PR

## Changelog
- See Git history for recent changes

---
For more details, see code comments and modular app READMEs if present.
│   ├── models.py                    # Server, AlertThreshold
│   ├── views.py                     # Server CRUD APIs
│   ├── serializers.py               # Server serializers
│   └── migrations/
│
├── sensors/                         # Sensor data collection
│   ├── models.py                    # Sensor, SensorReading
│   ├── views.py                     # Sensor data APIs
│   ├── serializers.py               # Sensor serializers
│   ├── tasks.py                     # Celery sensor simulation tasks
│   └── migrations/
│
├── notifications/                   # Alert & notification system
│   ├── models.py                    # Alert, Notification, NotificationLog
│   ├── views.py                     # Alert & notification APIs
│   ├── serializers.py               # Alert/notification serializers
│   ├── tasks.py                     # Email & SMS notification tasks
│   └── migrations/
│
├── dashboards/                      # Dashboard & reporting
│   ├── models.py                    # DashboardWidget, DashboardSnapshot
│   ├── views.py                     # Dashboard data & chart APIs
│   ├── serializers.py               # Dashboard serializers
│   └── migrations/
│
├── core/                            # Base app (templates, static)
│   ├── models.py                    # (empty)
│   ├── views.py                     # (empty)
│   └── static/                      # Bootstrap, Chart.js, custom CSS
│
├── templates/                       # Django HTML templates
├── logs/                            # Application logs & SMS log file
├── media/                           # User uploaded files
├── staticfiles/                     # Collected static files (production)
└── db.sqlite3                       # Development SQLite database
```

## Installation & Setup

### 1. Prerequisites
- Python 3.10+
- pip (Python package manager)
- Redis (for Celery broker) - optional, can use fallback
- MySQL 5.7+ (optional, defaults to SQLite for dev)

### 2. Clone & Navigate
```bash
cd d:\Documents\Optimus\WebTech\final_project\backend
```

### 3. Create Virtual Environment (Already Done)
```bash
python -m venv venv
.\venv\Scripts\activate
```

### 4. Install Dependencies (Already Done)
```bash
pip install -r requirements.txt
```

### 5. Configure Environment
```bash
# Copy example to actual .env file
copy .env.example .env

# Edit .env with your settings
# For MySQL: set DB_NAME, DB_USER, DB_PASSWORD, DB_HOST
# For Email: set EMAIL_HOST_USER, EMAIL_HOST_PASSWORD
```

### 6. Database Migrations (Already Done)
```bash
python manage.py migrate
```

### 7. Create Superuser
```bash
python manage.py createsuperuser
# Username: admin
# Email: admin@example.com
# Password: (choose one)
```

### 8. Run Development Server
```bash
python manage.py runserver
# Server runs at http://localhost:8000
```

## API Endpoints

### Authentication
```
POST   /api/auth/login/              - User login (get token)
POST   /api/auth/logout/             - User logout (delete token)
```

### Users & Accounts
```
GET    /api/users/                   - List all users (admin)
POST   /api/users/                   - Register new user
GET    /api/users/{id}/              - Get user details
PUT    /api/users/{id}/              - Update user
DELETE /api/users/{id}/              - Delete user (admin)
GET    /api/users/me/                - Get current user profile
POST   /api/users/{id}/change_password/ - Change user password
```

### Servers
```
GET    /api/servers/                 - List servers
POST   /api/servers/                 - Create server (admin)
GET    /api/servers/{id}/            - Server details
PUT    /api/servers/{id}/            - Update server
DELETE /api/servers/{id}/            - Delete server (admin)
GET    /api/servers/summary/         - Server statistics
GET    /api/servers/{id}/latest_metrics/ - Latest sensor readings for server
GET    /api/servers/{id}/alerts/     - Server alerts
POST   /api/servers/{id}/mark_online/ - Mark server as online
POST   /api/servers/{id}/mark_offline/ - Mark server as offline
```

### Sensors & Readings
```
GET    /api/sensors/                 - List sensors
POST   /api/sensors/                 - Create sensor (admin)
GET    /api/sensors/{id}/            - Sensor details
GET    /api/sensors/{id}/readings/   - Sensor reading history (24h default)
GET    /api/sensors/{id}/statistics/ - Sensor statistics
GET    /api/sensors/for_server/      - Sensors for specific server
POST   /api/sensors/bulk_create_readings/ - Bulk create readings

GET    /api/sensor-readings/         - List sensor readings
GET    /api/sensor-readings/for_server/ - Readings for server
```

### Alerts & Thresholds
```
GET    /api/alerts/                  - List alerts
POST   /api/alerts/                  - Create alert (system or manual)
GET    /api/alerts/{id}/             - Alert details
PUT    /api/alerts/{id}/             - Update alert
GET    /api/alerts/active/           - Active alerts only
GET    /api/alerts/critical/         - Critical alerts only
GET    /api/alerts/summary/          - Alert statistics
POST   /api/alerts/{id}/acknowledge/ - Acknowledge alert
POST   /api/alerts/{id}/resolve/     - Resolve alert

GET    /api/alert-thresholds/        - List thresholds
POST   /api/alert-thresholds/        - Create threshold
GET    /api/alert-thresholds/for_server/ - Thresholds for server
```

### Notifications
```
GET    /api/notifications/           - List current user's notifications
GET    /api/notifications/unread/    - Unread notifications only
GET    /api/notifications/summary/   - Notification statistics
POST   /api/notifications/{id}/mark_as_read/ - Mark as read
POST   /api/notifications/mark_all_as_read/ - Mark all as read
DELETE /api/notifications/clear_read/ - Delete read notifications
```

### Dashboard & Charts
```
GET    /api/dashboard/data/          - Aggregated dashboard data
GET    /api/charts/cpu/              - CPU usage chart data
GET    /api/charts/memory/           - Memory usage chart data
GET    /api/charts/server-status/    - Server status distribution
GET    /api/charts/alert-severity/   - Alert severity distribution

GET    /api/dashboard-widgets/       - User's dashboard widgets
POST   /api/dashboard-widgets/       - Create dashboard widget
```

## Data Models

### Server
- `id`, `name` (unique), `hostname` (unique), `ip_address`, `location`
- `cpu_cores`, `cpu_model`, `ram_gb`, `disk_gb`
- `status` (online/offline/maintenance/warning)
- `is_active`, `created_at`, `updated_at`, `last_heartbeat`

### Sensor
- `id`, `server_id` (FK), `sensor_type` (cpu/memory/disk/network_in/network_out/temperature/power)
- `unit` (%, Mbps, °C, W), `is_active`
- `created_at`, `updated_at`

### SensorReading
- `id`, `sensor_id` (FK), `value` (float), `is_anomaly`
- `recorded_at` (timestamp), `created_at`

### Alert
- `id`, `server_id` (FK), `alert_type`, `severity` (critical/warning/info)
- `message`, `metric_name`, `metric_value`, `threshold_value`
- `status` (active/acknowledged/resolved)
- `created_at`, `acknowledged_at`, `resolved_at`, `acknowledgement_by`

### CustomUser
- `id`, `username`, `email`, `password`, `first_name`, `last_name`
- `role` (admin/operator/viewer), `phone_number`, `department`
- `is_notification_enabled`, `sms_notification_enabled`
- `created_at`, `updated_at`

### Notification
- `id`, `alert_id` (FK), `user_id` (FK)
- `notification_type` (email/sms/in_app), `subject`, `message`
- `status` (pending/sent/failed/read), `is_read`
- `sent_at`, `read_at`, `created_at`

## Authentication & Permissions

### Token-Based Auth
1. POST to `/api/auth/login/` with `username` and `password`
2. Receive token in response
3. Include `Authorization: Token YOUR_TOKEN` in all subsequent requests

### Role-Based Permissions
- **Admin**: Full CRUD access to all resources
- **Operator**: Can view all data, acknowledge alerts, manage partial resources
- **Viewer**: Read-only access to dashboards and reports

## Celery Configuration

The system uses Celery for asynchronous tasks:

### Start Celery Worker
```bash
celery -A facility_monitoring worker -l info
```

### Start Celery Beat (Scheduler)
```bash
celery -A facility_monitoring beat -l info
```

### Scheduled Tasks (In settings.py CELERY_BEAT_SCHEDULE)
- `generate-sensor-data-every-minute`: Simulates sensor readings every 60 seconds
- `check-sensor-thresholds-every-minute`: Checks thresholds and creates alerts
- `cleanup-old-data-daily`: Removes old data at 2:00 AM daily

## Email Configuration

### Gmail Setup (SMTP)
1. Enable 2-Factor Authentication on Gmail account
2. Generate App-Specific Password
3. Set in `.env`:
   ```
   EMAIL_HOST_USER=your-email@gmail.com
   EMAIL_HOST_PASSWORD=your-app-specific-password
   EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
   ```

### Test Email
```python
python manage.py shell
from django.core.mail import send_mail
send_mail('Test', 'Test message', 'from@example.com', ['to@example.com'])
```

## SMS Notifications

Currently logs to file: `logs/sms.log`

To integrate real SMS (Twilio):
1. Install: `pip install twilio`
2. Update `notifications/tasks.py` to use Twilio API
3. Add credentials to `.env`

## Testing with POSTMAN

### 1. Import API collection
- Use the endpoints listed above in POSTMAN
- Set `Authorization` header with Bearer token

### 2. Create Test Data
```bash
# 1. Login
POST /api/auth/login/
Body: {"username": "admin", "password": "your_password"}

# 2. Create servers
POST /api/servers/
Body: {
  "name": "prod-server-01",
  "hostname": "prod01.example.com",
  "ip_address": "192.168.1.100",
  "location": "Rack A1",
  "cpu_cores": 16,
  "ram_gb": 64,
  "disk_gb": 500
}

# 3. Create sensors
POST /api/sensors/
Body: {
  "server": 1,
  "sensor_type": "cpu",
  "unit": "%",
  "is_active": true
}

# 4. Create sensor readings
POST /api/sensors/bulk_create_readings/
Body: [
  {
    "sensor_id": 1,
    "value": 45.5,
    "recorded_at": "2026-02-18T10:30:00Z",
    "is_anomaly": false
  }
]
```

## Database Configuration

### Using SQLite (Development - Default)
Already configured, uses `db.sqlite3`

### Switching to MySQL
1. Install MySQL: `pip install PyMySQL`
2. Create database: `CREATE DATABASE facility_monitoring;`
3. Update `.env`:
   ```
   DB_ENGINE=django.db.backends.mysql
   DB_NAME=facility_monitoring
   DB_USER=root
   DB_PASSWORD=your_password
   DB_HOST=localhost
   DB_PORT=3306
   ```
4. Run migrations: `python manage.py migrate`

### AWS RDS MySQL
1. Create RDS instance
2. Update `.env`:
   ```
   DB_HOST=your-rds-endpoint.us-east-1.rds.amazonaws.com
   DB_USER=admin
   DB_PASSWORD=your_rds_password
   ```

## Deployment

### Using Gunicorn
```bash
pip install gunicorn
gunicorn facility_monitoring.wsgi:application --bind 0.0.0.0:8000
```

### Using Docker
(Create Dockerfile and docker-compose.yml as needed)

### Production Checklist
- [ ] Set `DEBUG = False` in settings.py
- [ ] Set strong `SECRET_KEY`
- [ ] Configure `ALLOWED_HOSTS`
- [ ] Use environment-specific settings
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for frontend domain
- [ ] Set up Redis for Celery
- [ ] Configure MySQL RDS
- [ ] Setup email with Gmail or SendGrid
- [ ] Enable database backups
- [ ] Configure logging to CloudWatch/ELK

## Common Commands

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Collect static files
python manage.py collectstatic

# Run Django shell
python manage.py shell

# Check configuration
python manage.py check

# Run development server
python manage.py runserver

# Start Celery worker
celery -A facility_monitoring worker -l info

# Start Celery beat
celery -A facility_monitoring beat -l info
```

## Next Steps - Frontend

This backend is ready for a React frontend. Key integration points:
1. **Authentication**: Use token from `/api/auth/login/`
2. **Real-time Updates**: Implement WebSocket or periodic polling from `/api/dashboard/data/`
3. **Charts**: Use Chart.js with data from `/api/charts/*` endpoints
4. **Notifications**: Poll `/api/notifications/unread/` or implement WebSocket

## Support & Documentation

- Django Docs: https://docs.djangoproject.com/
- DRF Docs: https://www.django-rest-framework.org/
- Celery Docs: https://docs.celeryproject.org/
- Chart.js Docs: https://www.chartjs.org/

## License

This project is for educational purposes as part of the WebTech course.
