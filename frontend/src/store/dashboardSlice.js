import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  metrics: null,
  cpuChartData: null,
  memoryChartData: null,
  statusChartData: null,
  severityChartData: null,
  loading: false,
  error: null,
  lastUpdated: null,
}

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    fetchDashboardStart: (state) => {
      state.loading = true
      state.error = null
    },
    setMetrics: (state, action) => {
      state.metrics = action.payload
      state.lastUpdated = new Date().toISOString()
    },
    setCpuChartData: (state, action) => {
      state.cpuChartData = action.payload
    },
    setMemoryChartData: (state, action) => {
      state.memoryChartData = action.payload
    },
    setStatusChartData: (state, action) => {
      state.statusChartData = action.payload
    },
    setSeverityChartData: (state, action) => {
      state.severityChartData = action.payload
    },
    fetchDashboardFailure: (state, action) => {
      state.loading = false
      state.error = action.payload
    },
    fetchDashboardSuccess: (state) => {
      state.loading = false
    },
  },
})

export const {
  fetchDashboardStart,
  setMetrics,
  setCpuChartData,
  setMemoryChartData,
  setStatusChartData,
  setSeverityChartData,
  fetchDashboardFailure,
  fetchDashboardSuccess,
} = dashboardSlice.actions
export default dashboardSlice.reducer
