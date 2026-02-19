import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  LinearProgress,
  Chip,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Avatar,
  AvatarGroup
} from '@mui/material'
import {
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Info as InfoIcon
} from '@mui/icons-material'

const StatCard = ({ title, value, icon: Icon, color, trend, subtitle }) => (
  <Card
    sx={{
      background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
      border: `1px solid ${color}30`,
      borderRadius: 2,
      position: 'relative',
      overflow: 'hidden',
      transition: 'all 0.3s ease',
      '&:hover': {
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        transform: 'translateY(-4px)'
      }
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        top: -20,
        right: -20,
        width: 120,
        height: 120,
        borderRadius: '50%',
        background: `${color}10`,
        opacity: 0.5
      }}
    />
    <CardContent sx={{ position: 'relative', zIndex: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="body2" sx={{ fontWeight: 500 }}>
            {title}
          </Typography>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            {value}
          </Typography>
          {subtitle && (
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        <Avatar
          sx={{
            bgcolor: color,
            width: 48,
            height: 48
          }}
        >
          <Icon sx={{ fontSize: 28 }} />
        </Avatar>
      </Stack>
      {trend && (
        <Stack direction="row" alignItems="center" spacing={0.5} sx={{ mt: 2 }}>
          <TrendingUpIcon sx={{ fontSize: 16, color: trend > 0 ? '#4caf50' : '#f44336' }} />
          <Typography
            variant="caption"
            sx={{
              fontWeight: 600,
              color: trend > 0 ? '#4caf50' : '#f44336'
            }}
          >
            {trend > 0 ? '+' : ''}{trend}% from last month
          </Typography>
        </Stack>
      )}
    </CardContent>
  </Card>
)

const recentAlerts = [
  {
    id: 1,
    title: 'High Temperature',
    location: 'Server Room A',
    severity: 'error',
    time: '2 hours ago',
    status: 'Active'
  },
  {
    id: 2,
    title: 'Low Power Supply',
    location: 'Building B',
    severity: 'warning',
    time: '4 hours ago',
    status: 'Acknowledged'
  },
  {
    id: 3,
    title: 'Door Sensor Malfunction',
    location: 'Main Entrance',
    severity: 'info',
    time: '6 hours ago',
    status: 'Resolved'
  },
  {
    id: 4,
    title: 'Network Latency',
    location: 'Data Center',
    severity: 'warning',
    time: '8 hours ago',
    status: 'Resolved'
  }
]

const getSeverityColor = (severity) => {
  const colors = {
    error: '#f44336',
    warning: '#ff9800',
    info: '#2196f3',
    success: '#4caf50'
  }
  return colors[severity] || '#666'
}

const getSeverityIcon = (severity) => {
  const icons = {
    error: ErrorIcon,
    warning: WarningIcon,
    info: InfoIcon,
    success: CheckCircleIcon
  }
  return icons[severity] || InfoIcon
}

export default function Dashboard() {
  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Dashboard
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Welcome back! Here's what's happening with your facility today.
        </Typography>
      </Box>

      {/* Key Metrics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Active Alerts"
            value="12"
            icon={WarningIcon}
            color="#ff9800"
            trend={2.5}
            subtitle="3 critical"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Systems Online"
            value="48/52"
            icon={CheckCircleIcon}
            color="#4caf50"
            trend={-0.5}
            subtitle="92.3% uptime"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Temperature"
            value="22°C"
            icon={InfoIcon}
            color="#2196f3"
            trend={0}
            subtitle="Optimal range"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Alerts Resolved"
            value="89"
            icon={CheckCircleIcon}
            color="#4caf50"
            trend={8.2}
            subtitle="This month"
          />
        </Grid>
      </Grid>

      {/* System Health & Recent Alerts */}
      <Grid container spacing={3}>
        {/* System Health */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              border: '1px solid #e0e0e0'
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                System Health
              </Typography>
              <Stack spacing={2}>
                <Box>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      CPU Usage
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      65%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={65}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: '#e0e0e0',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 4,
                        background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)'
                      }
                    }}
                  />
                </Box>
                <Box>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Memory Usage
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      82%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={82}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: '#e0e0e0',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 4,
                        background: 'linear-gradient(90deg, #ff9800 0%, #ffb74d 100%)'
                      }
                    }}
                  />
                </Box>
                <Box>
                  <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      Disk Space
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      45%
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={45}
                    sx={{
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: '#e0e0e0',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 4,
                        background: 'linear-gradient(90deg, #4caf50 0%, #81c784 100%)'
                      }
                    }}
                  />
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Stats */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 2,
              boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              border: '1px solid #e0e0e0'
            }}
          >
            <CardContent>
              <Typography variant="h6" sx={{ fontWeight: 700, mb: 3 }}>
                Facility Stats
              </Typography>
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Building Zones</Typography>
                  <Chip
                    label="8 Active"
                    variant="outlined"
                    color="primary"
                    size="small"
                  />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Connected Devices</Typography>
                  <Chip
                    label="524 Online"
                    variant="outlined"
                    color="success"
                    size="small"
                  />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">Alerts This Week</Typography>
                  <Chip
                    label="23 Total"
                    variant="outlined"
                    color="warning"
                    size="small"
                  />
                </Stack>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2">System Uptime</Typography>
                  <Chip
                    label="99.8%"
                    variant="outlined"
                    color="success"
                    size="small"
                  />
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Recent Alerts */}
      <Card
        sx={{
          borderRadius: 2,
          boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
          border: '1px solid #e0e0e0',
          mt: 4
        }}
      >
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
            Recent Alerts
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 700 }}>Alert</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {recentAlerts.map((alert) => {
                  const SeverityIcon = getSeverityIcon(alert.severity)
                  const severityColor = getSeverityColor(alert.severity)
                  return (
                    <TableRow key={alert.id} sx={{ '&:last-child td': { border: 0 } }}>
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <SeverityIcon sx={{ color: severityColor, fontSize: 20 }} />
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {alert.title}
                          </Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{alert.location}</TableCell>
                      <TableCell>
                        <Chip
                          label={alert.severity.charAt(0).toUpperCase() + alert.severity.slice(1)}
                          size="small"
                          sx={{
                            backgroundColor: `${severityColor}20`,
                            color: severityColor,
                            fontWeight: 600,
                            border: `1px solid ${severityColor}40`
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{alert.time}</TableCell>
                      <TableCell>
                        <Chip
                          label={alert.status}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: alert.status === 'Active' ? '#f44336' : '#4caf50',
                            color: alert.status === 'Active' ? '#f44336' : '#4caf50'
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </Box>
  )
}
