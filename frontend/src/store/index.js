import { configureStore } from '@reduxjs/toolkit'
import authReducer from './authSlice'
import serverReducer from './serverSlice'
import alertReducer from './alertSlice'
import notificationReducer from './notificationSlice'
import dashboardReducer from './dashboardSlice'
import uiReducer from './uiSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    servers: serverReducer,
    alerts: alertReducer,
    notifications: notificationReducer,
    dashboard: dashboardReducer,
    ui: uiReducer,
  },
})

export default store
