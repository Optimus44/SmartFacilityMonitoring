import axiosInstance from './axiosInstance'

export const DashboardService = {
  getDashboardData: () =>
    axiosInstance.get('/dashboard/data/'),

  getCpuChartData: () =>
    axiosInstance.get('/charts/cpu/'),

  getMemoryChartData: () =>
    axiosInstance.get('/charts/memory/'),

  getServerStatusChartData: () =>
    axiosInstance.get('/charts/server-status/'),

  getAlertSeverityChartData: () =>
    axiosInstance.get('/charts/alert-severity/'),
}
