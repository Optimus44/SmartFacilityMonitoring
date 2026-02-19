import React, { useEffect, useState } from 'react'
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'
import { Box, Typography, CircularProgress } from '@mui/material'
import { DashboardService } from '../../services/DashboardService'
import { COLORS } from '../../constants/colors'

ChartJS.register(ArcElement, Tooltip, Legend)

const AlertSeverityChart = () => {
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await DashboardService.getAlertSeverityChartData()
        setChartData(response.data)
      } catch (err) {
        console.error('Error fetching alert severity data:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (!chartData) {
    return <Typography>No data available</Typography>
  }

  const data = {
    labels: chartData.labels || [],
    datasets: [
      {
        ...chartData.datasets?.[0],
        backgroundColor: [COLORS.error, COLORS.warning, COLORS.info, COLORS.success],
      },
    ],
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
        Alert Severity
      </Typography>
      <Doughnut data={data} options={{ responsive: true, maintainAspectRatio: true }} />
    </Box>
  )
}

export default AlertSeverityChart
