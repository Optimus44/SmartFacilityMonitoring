import { Warning as AlertIcon } from '@mui/icons-material'
import { useSelector } from 'react-redux'
import { Card, CardContent, Typography, Box } from '@mui/material'

const AlertSummaryCard = () => {
  const metrics = useSelector((state) => state.dashboard.metrics)
  const safeMetrics = metrics || { active_alerts: 0, critical_alerts: 0, warning_alerts: 0 }

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <AlertIcon sx={{ fontSize: 40, mr: 2, color: 'error.main' }} />
          <Typography variant="h6">Alerts</Typography>
        </Box>
        <Typography variant="h3" sx={{ mb: 1, fontWeight: 'bold' }}>
          {safeMetrics.active_alerts}
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
          {safeMetrics.critical_alerts} critical · {safeMetrics.warning_alerts} warnings
        </Typography>
      </CardContent>
    </Card>
  )
}

export default AlertSummaryCard
