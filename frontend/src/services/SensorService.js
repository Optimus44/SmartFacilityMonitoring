import axiosInstance from './axiosInstance'

export const SensorService = {
  getSensors: (page = 1, serverId = null) => {
    const params = { page }
    if (serverId) params.server_id = serverId
    return axiosInstance.get('/sensors/', { params })
  },

  getSensorById: (id) =>
    axiosInstance.get(`/sensors/${id}/`),

  getReadings: (id, hours = 24) =>
    axiosInstance.get(`/sensors/${id}/readings/`, { params: { hours } }),

  getStatistics: (id, hours = 24) =>
    axiosInstance.get(`/sensors/${id}/statistics/`, { params: { hours } }),

  createSensor: (data) =>
    axiosInstance.post('/sensors/', data),

  bulkCreateReadings: (readings) =>
    axiosInstance.post('/sensors/bulk_create_readings/', readings),
}
