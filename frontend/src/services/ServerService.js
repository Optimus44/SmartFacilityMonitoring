import axiosInstance from './axiosInstance'

export const ServerService = {
  getServers: (page = 1) =>
    axiosInstance.get('/servers/', { params: { page } }),

  getServerById: (id) =>
    axiosInstance.get(`/servers/${id}/`),

  getSummary: () =>
    axiosInstance.get('/servers/summary/'),

  getLatestMetrics: (id) =>
    axiosInstance.get(`/servers/${id}/latest_metrics/`),

  createServer: (data) =>
    axiosInstance.post('/servers/', data),

  updateServer: (id, data) =>
    axiosInstance.put(`/servers/${id}/`, data),

  deleteServer: (id) =>
    axiosInstance.delete(`/servers/${id}/`),

  markOnline: (id) =>
    axiosInstance.post(`/servers/${id}/mark_online/`),

  markOffline: (id) =>
    axiosInstance.post(`/servers/${id}/mark_offline/`),

  getAlerts: (id) =>
    axiosInstance.get(`/servers/${id}/alerts/`),
}
