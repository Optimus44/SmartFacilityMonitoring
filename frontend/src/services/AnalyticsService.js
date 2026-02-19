// AnalyticsService.js
// Service for fetching analytics/report data using Axios

import axiosInstance from './axiosInstance';

const AnalyticsService = {
  getAnalyticsData: async () => {
    // Use the existing dashboard data endpoint (relative to baseURL)
    const response = await axiosInstance.get('dashboard/data/');
    return response.data;
  },
};

export default AnalyticsService;
