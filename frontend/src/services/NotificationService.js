import axiosInstance from './axiosInstance'

export const NotificationService = {
  getNotifications: (page = 1, isRead = null) => {
    const params = { page }
    if (isRead !== null) params.is_read = isRead
    return axiosInstance.get('/notifications/', { params })
  },

  getNotificationById: (id) =>
    axiosInstance.get(`/notifications/${id}/`),

  getUnread: (page = 1) =>
    axiosInstance.get('/notifications/unread/', { params: { page } }),

  getSummary: () =>
    axiosInstance.get('/notifications/summary/'),

  markAsRead: (id) =>
    axiosInstance.post(`/notifications/${id}/mark_as_read/`),

  markAllAsRead: () =>
    axiosInstance.post('/notifications/mark_all_as_read/'),

  clearRead: () =>
    axiosInstance.post('/notifications/clear_read/'),

  getPreferences: () =>
    axiosInstance.get('/notification-preferences/me/'),

  updatePreferences: (data) =>
    axiosInstance.put('/notification-preferences/update_me/', data),
}
