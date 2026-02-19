import DnsIcon from '@mui/icons-material/Dns'
import { Card, CardContent, Typography, Box } from '@mui/material'
import { useSelector } from 'react-redux'

const ServerSummaryCard = () => {
  const metrics = useSelector((state) => state.dashboard.metrics);
  const safeMetrics = metrics || { total_servers: 0, online_servers: 0, offline_servers: 0 };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <DnsIcon sx={{ fontSize: 40, mr: 2, color: 'primary.main' }} />
          <Typography variant="h6">Servers</Typography>
        </Box>
        <Typography variant="h3" sx={{ mb: 1, fontWeight: 'bold' }}>
          {safeMetrics.total_servers}
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>
          {safeMetrics.online_servers} online · {safeMetrics.offline_servers} offline
        </Typography>
      </CardContent>
    </Card>
  )
}

export default ServerSummaryCard
