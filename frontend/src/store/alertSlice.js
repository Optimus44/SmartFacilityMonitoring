import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  alerts: [],
  selectedAlert: null,
  summary: { total: 0, open: 0, critical: 0, warning: 0 },
  loading: false,
  error: null,
  filters: { status: 'all', severity: 'all' },
  page: 1,
  totalCount: 0,
}

const alertSlice = createSlice({
  name: 'alerts',
  initialState,
  reducers: {
    fetchAlertsStart: (state) => {
      state.loading = true
      state.error = null
    },
    fetchAlertsSuccess: (state, action) => {
      const { results, count } = action.payload
      state.alerts = results || []
      state.totalCount = count || 0
      state.loading = false
    },
    fetchAlertsFailure: (state, action) => {
      state.loading = false
      state.error = action.payload
    },
    fetchSummarySuccess: (state, action) => {
      state.summary = action.payload
    },
    setSelectedAlert: (state, action) => {
      state.selectedAlert = action.payload
    },
    setFilters: (state, action) => {
      state.filters = action.payload
      state.page = 1
    },
    setPage: (state, action) => {
      state.page = action.payload
    },
    acknowledgeAlert: (state, action) => {
      const alert = state.alerts.find((a) => a.id === action.payload)
      if (alert) {
        alert.status = 'acknowledged'
      }
    },
    resolveAlert: (state, action) => {
      const alert = state.alerts.find((a) => a.id === action.payload)
      if (alert) {
        alert.status = 'resolved'
      }
    },
  },
})

export const {
  fetchAlertsStart,
  fetchAlertsSuccess,
  fetchAlertsFailure,
  fetchSummarySuccess,
  setSelectedAlert,
  setFilters,
  setPage,
  acknowledgeAlert,
  resolveAlert,
} = alertSlice.actions
export default alertSlice.reducer
