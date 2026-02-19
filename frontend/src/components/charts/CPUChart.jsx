import React, { useEffect, useState } from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js'
import { Line } from 'react-chartjs-2'
import { Box, Typography, CircularProgress } from '@mui/material'
import { DashboardService } from '../../services/DashboardService'
import { COLORS } from '../../constants/colors'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const CPUChart = () => {
  const [loading, setLoading] = useState(true)
  const [chartData, setChartData] = useState(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await DashboardService.getCpuChartData()
        setChartData(response.data)
      } catch (err) {
        console.error('Error fetching CPU data:', err)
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
    datasets: (chartData.datasets || []).map((dataset) => ({
      ...dataset,
      borderColor: COLORS.primary,
      backgroundColor: 'rgba(25, 118, 210, 0.1)',
      tension: 0.4,
    })),
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
        CPU Usage
      </Typography>
      <Line data={data} options={{ responsive: true, maintainAspectRatio: true }} />
    </Box>
  )
}

export default CPUChart
