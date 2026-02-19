# Smart Facility Monitoring System - Frontend

A premium React frontend for the Smart Facility Monitoring System backend, featuring real-time server and alert monitoring with an intuitive Material-UI design.
## Overview
This frontend is a modern React application for the Smart Facility Monitoring system. It provides dashboards, analytics, alerts, and management tools for facility administrators and users. AJAX (Axios) is used for all API communication.

## Features
- Real-time dashboards and analytics
- Alerts and notifications
- User authentication and role-based UI
- Responsive, modern design
- Modular React components

## Architecture
- **React**: UI framework
- **Axios**: AJAX requests
- **Vite**: Build tool
- **Component structure**: `src/components/`, `src/pages/`, `src/services/`
- **State management**: Context/hooks (extendable)

```
[User]
	|
[React Components]
	|
[Services (Axios)]
	|
[Backend API]
```

## Setup & Installation
1. Clone the repository
2. Install dependencies:
	```sh
	npm install
	```
3. Start the development server:
	```sh
	npm run dev
	```

## Configuration
- API base URL in `src/services/axiosInstance.js`
- Environment variables via `.env`

## Usage
- Login to access dashboards and analytics
- Navigate via sidebar/menu
- Analytics and reports update via AJAX (Axios)

## Analytics & Reporting (AJAX)
- All analytics/reporting data fetched via Axios
- See `src/pages/AnalyticsPage.jsx` and `src/services/AnalyticsService.js`
- Extend by adding new service methods and UI components

## Deployment
- Build for production:
	```sh
	npm run build
	```
- Deploy `dist/` to static hosting

## Troubleshooting
- API errors: check browser console and network tab
- Auth issues: verify token/session
- For build errors, check Vite and npm logs

## Contribution
- Fork, branch, and submit PRs
- Use clear commit messages
- Add/maintain code comments
- Test UI before PR

## Changelog
- See Git history for recent changes

---
For more details, see code comments and component documentation if present.
# Smart Facility Monitoring System - Frontend

A premium React frontend for the Smart Facility Monitoring System backend, featuring real-time server and alert monitoring with an intuitive Material-UI design.

## 🎯 Features

- **Dashboard**: Real-time metrics and charts for CPU usage, memory, server status, and alerts
- **Server Management**: Create, read, update, and delete servers with status monitoring
- **Alert Management**: Track, filter, and manage system alerts by severity and status
- **Notifications**: Receive and manage system notifications with preferences
- **Analytics**: View performance trends and historical data
- **Settings**: Manage user profile, change password, and notification preferences
- **Theme Support**: Light and dark mode with persistent storage
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## 📋 Prerequisites

- Node.js 16+ and npm
- Backend API running at `http://localhost:8000`

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env.local` file in the root directory:

```env
VITE_API_URL=http://localhost:8000/api
```

### 3. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

Output will be in the `dist/` directory.

## 🏗️ Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── LoginPage.jsx           # Authentication page
│   │   ├── DashboardPage.jsx       # Main dashboard
│   │   ├── ServersPage.jsx         # Server management
│   │   ├── AlertsPage.jsx          # Alert management
│   │   ├── NotificationsPage.jsx   # Notifications
│   │   ├── AnalyticsPage.jsx       # Analytics & reports
│   │   └── SettingsPage.jsx        # User settings
│   │
│   ├── components/
│   │   ├── auth/
│   │   │   └── ProtectedRoute.jsx  # Route protection wrapper
│   │   ├── layout/
│   │   │   ├── AppLayout.jsx       # Main layout wrapper
│   │   │   ├── Header.jsx          # Top navigation bar
│   │   │   └── Sidebar.jsx         # Side navigation
│   │   ├── dashboard/
│   │   │   ├── ServerSummaryCard.jsx
│   │   │   └── AlertSummaryCard.jsx
│   │   ├── charts/
│   │   │   ├── CPUChart.jsx
│   │   │   ├── MemoryChart.jsx
│   │   │   ├── ServerStatusChart.jsx
│   │   │   └── AlertSeverityChart.jsx
│   │   └── common/
│   │       ├── LoadingSpinner.jsx
│   │       ├── ErrorBoundary.jsx
│   │       └── SnackbarNotification.jsx
│   │
│   ├── services/
│   │   ├── axiosInstance.js        # Axios config with interceptors
│   │   ├── AuthService.js          # Authentication API calls
│   │   ├── ServerService.js        # Server API calls
│   │   ├── SensorService.js        # Sensor API calls
│   │   ├── AlertService.js         # Alert API calls
│   │   ├── NotificationService.js  # Notification API calls
│   │   └── DashboardService.js     # Dashboard API calls
│   │
│   ├── store/
│   │   ├── index.js                # Redux store configuration
│   │   ├── authSlice.js            # Auth state
│   │   ├── serverSlice.js          # Server state
│   │   ├── alertSlice.js           # Alert state
│   │   ├── notificationSlice.js    # Notification state
│   │   ├── dashboardSlice.js       # Dashboard state
│   │   └── uiSlice.js              # UI state
│   │
│   ├── hooks/
│   │   ├── useTheme.js             # Theme toggle hook
│   │   └── useApi.js               # Generic API hook
│   │
│   ├── themes/
│   │   └── index.js                # MUI light/dark themes
│   │
│   ├── constants/
│   │   ├── colors.js               # Color palette
│   │   └── index.js                # App constants
│   │
│   ├── utils/                      # Utility functions
│   │
│   ├── App.jsx                     # Main component
│   ├── main.jsx                    # React entry point
│   ├── App.css                     # App styles
│   └── index.css                   # Global styles
│
├── package.json
├── vite.config.js
├── .env.example
├── .gitignore
├── index.html
└── README.md
```

## 🔐 Authentication

The application uses token-based authentication. Demo credentials are pre-filled in the login form:

- **Username**: `admin`
- **Password**: `AdminPass123!`

The token is stored in localStorage and automatically sent with API requests via the Axios interceptor.

## 📦 Dependencies

### Core
- **React 18.2** - UI framework
- **Vite 5.0** - Build tool
- **React Router DOM 6.20** - Routing

### UI & Styling
- **Material-UI (MUI) 5.14** - Component library
- **@emotion/react & @emotion/styled** - Styling engine

### State Management
- **Redux Toolkit 1.9** - State management
- **react-redux 8.1** - React bindings

### Data & Charts
- **Axios 1.6** - HTTP client
- **Chart.js 4.4** - Charts library
- **react-chartjs-2 5.2** - React wrapper for Chart.js

### Development
- **Eslint & Prettier** - Code quality
- **Vite plugins** - Build optimization

## 🎨 Theme System

The application supports light and dark modes which persist to localStorage. Toggle the theme using the button in the header.

### Color Palette

**Light Theme:**
- Primary: #1976d2 (Blue)
- Secondary: #dc004e (Pink)
- Success: #4caf50, Warning: #ff9800, Error: #f44336

**Dark Theme:**
- Primary: #42a5f5 (Light Blue)
- Secondary: #f73378 (Pink)
- Success: #4caf50, Warning: #ff9800, Error: #f44336

## 📊 API Integration

The frontend communicates with the backend REST API at `http://localhost:8000/api`. All API calls go through `axiosInstance.js` which handles:

- Request authentication (Token header)
- Response error handling
- 401 redirect to login
- JSON serialization

### Available Endpoints

- `/auth/login/` - User authentication
- `/servers/` - Server CRUD
- `/sensors/` - Sensor data
- `/alerts/` - Alert management
- `/notifications/` - User notifications
- `/dashboard/` - Dashboard metrics
- `/charts/` - Chart data

## 🛠️ Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Lint code
npm run lint

# Format code
npm run format
```

### Debugging

The application includes an ErrorBoundary component that catches React errors and displays a user-friendly error message. Check the browser console for detailed error information.

## 📱 Responsive Design

The application is fully responsive using MUI's Grid system:

- **Mobile**: Single column layout
- **Tablet**: Two-column layout
- **Desktop**: Multi-column layouts

The sidebar collapses on small screens and can be toggled via the menu icon.

## 🔄 Real-time Updates

The Dashboard automatically refreshes every 30 seconds. The refresh interval is defined in `DashboardPage.jsx` and can be customized.

## 🚨 Error Handling

- **API Errors**: Caught and displayed via snackbar notifications
- **React Errors**: Caught by ErrorBoundary and displayed to user
- **Unauthorized**: Automatic redirect to login on 401 response
- **Network Errors**: User-friendly error messages

## 📈 Performance Optimization

- Code splitting by route
- Lazy loading of components
- Async data fetching
- Redux selectors to prevent unnecessary re-renders
- Production build optimization (Vite)

## 🔒 Security

- Token stored securely in localStorage
- Sensitive data not logged
- Protected routes prevent unauthorized access
- API responses validated before use
- CORS configured on backend

## 📝 Best Practices

- Components are functional with hooks
- Redux for global state management
- Custom hooks for reusable logic
- Atomic component structure
- Consistent naming conventions
- Proper error handling throughout

## 🤝 Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Troubleshooting

### Port 3000 already in use
```bash
npm run dev -- --port 3001
```

### Backend connection error
- Ensure backend is running at `http://localhost:8000`
- Check `.env.local` has correct API URL
- Verify CORS is enabled on backend

### Style conflicts
- Clear browser cache (Ctrl+Shift+Del)
- Delete `node_modules` and `dist`, then run `npm install && npm run dev`

### Login not working
- Check backend API is running
- Verify credentials are correct
- Check browser console for API errors

## 📞 Support

For issues or questions, please refer to the backend documentation or contact the development team.

---

**Built with ❤️ for Smart Facility Monitoring**
