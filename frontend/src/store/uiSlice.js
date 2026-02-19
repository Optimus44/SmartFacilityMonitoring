import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  isDarkMode: localStorage.getItem('theme') === 'dark',
  sidebarOpen: true,
  notificationFilter: 'all',
  alertFilter: 'all',
}

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.isDarkMode = !state.isDarkMode
      localStorage.setItem('theme', state.isDarkMode ? 'dark' : 'light')
    },
    setSidebarOpen: (state, action) => {
      state.sidebarOpen = action.payload
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen
    },
    setNotificationFilter: (state, action) => {
      state.notificationFilter = action.payload
    },
    setAlertFilter: (state, action) => {
      state.alertFilter = action.payload
    },
  },
})

export const {
  toggleTheme,
  setSidebarOpen,
  toggleSidebar,
  setNotificationFilter,
  setAlertFilter,
} = uiSlice.actions
export default uiSlice.reducer
