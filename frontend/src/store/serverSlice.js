import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  servers: [],
  selectedServer: null,
  loading: false,
  error: null,
  totalCount: 0,
  page: 1,
}

const serverSlice = createSlice({
  name: 'servers',
  initialState,
  reducers: {
    fetchServersStart: (state) => {
      state.loading = true
      state.error = null
    },
    fetchServersSuccess: (state, action) => {
      const { results, count } = action.payload
      state.servers = results || []
      state.totalCount = count || 0
      state.loading = false
    },
    fetchServersFailure: (state, action) => {
      state.loading = false
      state.error = action.payload
    },
    setSelectedServer: (state, action) => {
      state.selectedServer = action.payload
    },
    setPage: (state, action) => {
      state.page = action.payload
    },
    addServer: (state, action) => {
      state.servers.unshift(action.payload)
    },
    updateServer: (state, action) => {
      const index = state.servers.findIndex((s) => s.id === action.payload.id)
      if (index >= 0) {
        state.servers[index] = action.payload
      }
    },
    deleteServer: (state, action) => {
      state.servers = state.servers.filter((s) => s.id !== action.payload)
    },
  },
})

export const {
  fetchServersStart,
  fetchServersSuccess,
  fetchServersFailure,
  setSelectedServer,
  setPage,
  addServer,
  updateServer,
  deleteServer,
} = serverSlice.actions
export default serverSlice.reducer
