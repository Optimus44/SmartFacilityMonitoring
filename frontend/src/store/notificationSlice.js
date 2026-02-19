import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,
  page: 1,
  totalCount: 0,
}

const notificationSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    fetchNotificationsStart: (state) => {
      state.loading = true
      state.error = null
    },
    fetchNotificationsSuccess: (state, action) => {
      const { results, count } = action.payload
      state.notifications = results || []
      state.totalCount = count || 0
      state.loading = false
    },
    fetchNotificationsFailure: (state, action) => {
      state.loading = false
      state.error = action.payload
    },
    setUnreadCount: (state, action) => {
      state.unreadCount = action.payload
    },
    setPage: (state, action) => {
      state.page = action.payload
    },
    markAsRead: (state, action) => {
      const notif = state.notifications.find((n) => n.id === action.payload)
      if (notif) {
        notif.is_read = true
      }
    },
    markAllAsRead: (state) => {
      state.notifications.forEach((n) => {
        n.is_read = true
      })
      state.unreadCount = 0
    },
  },
})

export const {
  fetchNotificationsStart,
  fetchNotificationsSuccess,
  fetchNotificationsFailure,
  setUnreadCount,
  setPage,
  markAsRead,
  markAllAsRead,
} = notificationSlice.actions
export default notificationSlice.reducer
