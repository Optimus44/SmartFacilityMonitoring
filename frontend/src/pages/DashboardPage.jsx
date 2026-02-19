import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Grid, Paper, Box, Typography } from '@mui/material'
import LoadingSpinner from '../components/common/LoadingSpinner'
import ServerSummaryCard from '../components/dashboard/ServerSummaryCard'
import AlertSummaryCard from '../components/dashboard/AlertSummaryCard'
import CPUChart from '../components/charts/CPUChart'
import MemoryChart from '../components/charts/MemoryChart'
import ServerStatusChart from '../components/charts/ServerStatusChart'
import AlertSeverityChart from '../components/charts/AlertSeverityChart'
import { DashboardService } from '../services/DashboardService'
import {
  fetchDashboardStart,
  fetchDashboardSuccess,
  fetchDashboardFailure,
} from '../store/dashboardSlice'

const DashboardPage = () => {
  const dispatch = useDispatch()
  const { metrics, loading, error } = useSelector((state) => state.dashboard)

  useEffect(() => {
    const fetchData = async () => {
      dispatch(fetchDashboardStart())
      try {
        const response = await DashboardService.getDashboardData()
        dispatch(fetchDashboardSuccess(response.data))
      } catch (err) {
        dispatch(fetchDashboardFailure(err.message))
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [dispatch])

  if (loading && !metrics) {
    return <LoadingSpinner message="Loading dashboard..." />
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Dashboard
      </Typography>

      <Grid container spacing={3}>
        {/* Summary Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <ServerSummaryCard />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <AlertSummaryCard />
        </Grid>

        {/* Charts */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <CPUChart />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <MemoryChart />
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <ServerStatusChart />
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 2 }}>
            <AlertSeverityChart />
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default DashboardPage
