import axiosInstance from './axiosInstance'

export const AlertService = {
  getAlerts: (page = 1, status = null, severity = null, serverId = null) => {
    const params = { page }
    // Only add status/severity if not 'all' and not empty
    if (status && status !== 'all') params.status = status
    if (severity && severity !== 'all') params.severity = severity
    if (serverId) params.server_id = serverId
    return axiosInstance.get('/alerts/', { params })
  },

  getAlertById: (id) =>
    axiosInstance.get(`/alerts/${id}/`),

  getActive: (page = 1) =>
    axiosInstance.get('/alerts/active/', { params: { page } }),

  getCritical: (page = 1) =>
    axiosInstance.get('/alerts/critical/', { params: { page } }),

  getSummary: () =>
    axiosInstance.get('/alerts/summary/'),

  createAlert: (data) =>
    axiosInstance.post('/alerts/', data),

  acknowledgeAlert: (id) =>
    axiosInstance.post(`/alerts/${id}/acknowledge/`),

  resolveAlert: (id, notes = '') =>
    axiosInstance.post(`/alerts/${id}/resolve/`, { notes }),

  bulkAcknowledge: (alertIds) =>
    axiosInstance.post('/alerts/bulk_acknowledge/', { alert_ids: alertIds }),
}
