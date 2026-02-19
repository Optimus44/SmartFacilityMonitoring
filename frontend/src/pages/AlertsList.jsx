import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Stack,
  TextField,
  InputAdornment,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Avatar,
  Grid,
  Badge,
  IconButton,
  Menu,
  MenuItem
} from '@mui/material'
import {
  Search as SearchIcon,
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
  MoreVert as MoreVertIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  FileDownload as DownloadIcon
} from '@mui/icons-material'

const alertsData = [
  {
    id: 'ALR001',
    title: 'High Temperature in Server Room A',
    description: 'Temperature exceeded 28°C threshold',
    location: 'Server Room A',
    severity: 'error',
    status: 'Active',
    timestamp: '2024-02-18 14:30',
    deviceId: 'TEMP-001',
    acknowledgement: null
  },
  {
    id: 'ALR002',
    title: 'Low Power Supply Voltage',
    description: 'UPS battery level below 40%',
    location: 'Building B',
    severity: 'warning',
    status: 'Acknowledged',
    timestamp: '2024-02-18 12:15',
    deviceId: 'PWR-002',
    acknowledgement: { user: 'John Doe', time: '2024-02-18 13:00' }
  },
  {
    id: 'ALR003',
    title: 'Door Sensor Malfunction',
    description: 'Entrance B door sensor not responding',
    location: 'Main Entrance',
    severity: 'info',
    status: 'Resolved',
    timestamp: '2024-02-18 10:45',
    deviceId: 'DOOR-003',
    acknowledgement: { user: 'Jane Smith', time: '2024-02-18 11:30' }
  },
  {
    id: 'ALR004',
    title: 'Network Latency Detected',
    description: 'Network response time > 100ms',
    location: 'Data Center',
    severity: 'warning',
    status: 'Resolved',
    timestamp: '2024-02-18 08:20',
    deviceId: 'NET-004',
    acknowledgement: { user: 'Mike Johnson', time: '2024-02-18 09:15' }
  },
  {
    id: 'ALR005',
    title: 'Critical: Water Leak Detected',
    description: 'Water leak sensor triggered in zone 5',
    location: 'Floor 3',
    severity: 'error',
    status: 'Active',
    timestamp: '2024-02-18 06:10',
    deviceId: 'WATER-005',
    acknowledgement: null
  },
  {
    id: 'ALR006',
    title: 'HVAC System Offline',
    description: 'Climate control system in zone 2 not responding',
    location: 'Building A',
    severity: 'error',
    status: 'Active',
    timestamp: '2024-02-17 22:45',
    deviceId: 'HVAC-006',
    acknowledgement: null
  },
  {
    id: 'ALR007',
    title: 'Lighting System Issue',
    description: 'Multiple lights offline in conference room',
    location: 'Floor 2',
    severity: 'info',
    status: 'Resolved',
    timestamp: '2024-02-17 18:30',
    deviceId: 'LIGHT-007',
    acknowledgement: { user: 'Sarah Lee', time: '2024-02-17 19:00' }
  },
  {
    id: 'ALR008',
    title: 'Fire Alarm Test',
    description: 'Scheduled monthly fire alarm test',
    location: 'All Zones',
    severity: 'info',
    status: 'Resolved',
    timestamp: '2024-02-17 10:00',
    deviceId: 'FIRE-008',
    acknowledgement: { user: 'Admin', time: '2024-02-17 10:05' }
  }
]

const getSeverityColor = (severity) => {
  const colors = {
    error: '#f44336',
    warning: '#ff9800',
    info: '#2196f3'
  }
  return colors[severity] || '#666'
}

const getSeverityIcon = (severity) => {
  const icons = {
    error: ErrorIcon,
    warning: WarningIcon,
    info: InfoIcon
  }
  return icons[severity] || InfoIcon
}

const getStatusColor = (status) => {
  const colors = {
    'Active': '#f44336',
    'Acknowledged': '#ff9800',
    'Resolved': '#4caf50'
  }
  return colors[status] || '#666'
}

export default function AlertsList() {
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(5)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterSeverity, setFilterSeverity] = useState('all')
  const [selectedAlert, setSelectedAlert] = useState(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [anchorEl, setAnchorEl] = useState(null)
  const [menuAlertId, setMenuAlertId] = useState(null)

  const filteredAlerts = alertsData.filter((alert) => {
    const matchesSearch = alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         alert.id.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesSeverity = filterSeverity === 'all' || alert.severity === filterSeverity
    return matchesSearch && matchesSeverity
  })

  const handleChangePage = (event, newPage) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10))
    setPage(0)
  }

  const handleViewDetails = (alert) => {
    setSelectedAlert(alert)
    setDetailsOpen(true)
  }

  const handleMenuOpen = (event, alertId) => {
    setAnchorEl(event.currentTarget)
    setMenuAlertId(alertId)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setMenuAlertId(null)
  }

  const severity_counts = {
    error: alertsData.filter(a => a.severity === 'error').length,
    warning: alertsData.filter(a => a.severity === 'warning').length,
    info: alertsData.filter(a => a.severity === 'info').length
  }

  const status_counts = {
    'Active': alertsData.filter(a => a.status === 'Active').length,
    'Acknowledged': alertsData.filter(a => a.status === 'Acknowledged').length,
    'Resolved': alertsData.filter(a => a.status === 'Resolved').length
  }

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
          Alerts Management
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Monitor and manage system alerts across your facility
        </Typography>
      </Box>

      {/* Stats Overview */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, border: '1px solid #f4433630' }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Critical
                  </Typography>
                  <Badge
                    badgeContent={severity_counts.error}
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#f44336',
                        color: '#f44336'
                      }
                    }}
                  >
                    <ErrorIcon sx={{ color: '#f44336' }} />
                  </Badge>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {severity_counts.error}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, border: '1px solid #ff980030' }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Warning
                  </Typography>
                  <Badge
                    badgeContent={severity_counts.warning}
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#ff9800',
                        color: '#ff9800'
                      }
                    }}
                  >
                    <WarningIcon sx={{ color: '#ff9800' }} />
                  </Badge>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {severity_counts.warning}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, border: '1px solid #2196f330' }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Info
                  </Typography>
                  <Badge
                    badgeContent={severity_counts.info}
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#2196f3',
                        color: '#2196f3'
                      }
                    }}
                  >
                    <InfoIcon sx={{ color: '#2196f3' }} />
                  </Badge>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {severity_counts.info}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, border: '1px solid #4caf5030' }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Total
                  </Typography>
                  <Badge
                    badgeContent={alertsData.length}
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: '#2196f3',
                        color: '#2196f3'
                      }
                    }}
                  >
                    <CheckCircleIcon sx={{ color: '#2196f3' }} />
                  </Badge>
                </Stack>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {alertsData.length}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters and Search */}
      <Card sx={{ borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', mb: 3 }}>
        <CardContent>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              fullWidth
              placeholder="Search alerts by title, location, or ID..."
              variant="outlined"
              size="small"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setPage(0)
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: 'text.secondary' }} />
                  </InputAdornment>
                )
              }}
            />
            <Stack direction="row" spacing={1}>
              {['all', 'error', 'warning', 'info'].map((severity) => (
                <Button
                  key={severity}
                  variant={filterSeverity === severity ? 'contained' : 'outlined'}
                  size="small"
                  onClick={() => {
                    setFilterSeverity(severity)
                    setPage(0)
                  }}
                  sx={{
                    textTransform: 'capitalize',
                    backgroundColor: filterSeverity === severity && severity !== 'all' ? getSeverityColor(severity) : undefined
                  }}
                >
                  {severity.charAt(0).toUpperCase() + severity.slice(1)}
                </Button>
              ))}
            </Stack>
            <Button
              variant="outlined"
              startIcon={<DownloadIcon />}
              size="small"
            >
              Export
            </Button>
          </Stack>
        </CardContent>
      </Card>

      {/* Alerts Table */}
      <Card sx={{ borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Alert Title</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Location</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Time</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAlerts
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((alert) => {
                    const SeverityIcon = getSeverityIcon(alert.severity)
                    const severityColor = getSeverityColor(alert.severity)
                    return (
                      <TableRow
                        key={alert.id}
                        sx={{
                          '&:hover': { backgroundColor: '#f9f9f9' },
                          cursor: 'pointer',
                          borderBottom: '1px solid #e0e0e0'
                        }}
                      >
                        <TableCell>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 700,
                              color: 'primary.main'
                            }}
                          >
                            {alert.id}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Avatar
                              sx={{
                                width: 32,
                                height: 32,
                                backgroundColor: `${severityColor}20`,
                                color: severityColor
                              }}
                            >
                              <SeverityIcon sx={{ fontSize: 18 }} />
                            </Avatar>
                            <Box>
                              <Typography
                                variant="body2"
                                sx={{ fontWeight: 500, cursor: 'pointer' }}
                                onClick={() => handleViewDetails(alert)}
                              >
                                {alert.title}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {alert.description}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>{alert.location}</TableCell>
                        <TableCell>
                          <Chip
                            icon={<SeverityIcon />}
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
                        <TableCell>
                          <Chip
                            label={alert.status}
                            size="small"
                            variant="outlined"
                            sx={{
                              borderColor: getStatusColor(alert.status),
                              color: getStatusColor(alert.status),
                              fontWeight: 600
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ color: 'text.secondary' }}>
                          <Typography variant="body2">{alert.timestamp}</Typography>
                        </TableCell>
                        <TableCell align="center">
                          <IconButton
                            size="small"
                            onClick={(e) => handleMenuOpen(e, alert.id)}
                          >
                            <MoreVertIcon sx={{ fontSize: 20 }} />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    )
                  })}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredAlerts.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </CardContent>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem>
          <EditIcon sx={{ mr: 1, fontSize: 20 }} />
          Acknowledge
        </MenuItem>
        <MenuItem>
          <CheckCircleIcon sx={{ mr: 1, fontSize: 20 }} />
          Mark as Resolved
        </MenuItem>
        <MenuItem
          onClick={() => {
            setSelectedAlert(alertsData.find(a => a.id === menuAlertId))
            setDetailsOpen(true)
            handleMenuClose()
          }}
        >
          View Details
        </MenuItem>
      </Menu>

      {/* Alert Details Dialog */}
      <Dialog open={detailsOpen} onClose={() => setDetailsOpen(false)} maxWidth="sm" fullWidth>
        {selectedAlert && (
          <>
            <DialogTitle sx={{ fontWeight: 700, color: 'primary.main' }}>
              Alert Details: {selectedAlert.id}
            </DialogTitle>
            <DialogContent sx={{ pt: 3 }}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    Title
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAlert.title}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    Description
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAlert.description}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={3}>
                  <Box flex={1}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Location
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {selectedAlert.location}
                    </Typography>
                  </Box>
                  <Box flex={1}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Device ID
                    </Typography>
                    <Typography variant="body1" sx={{ fontWeight: 500 }}>
                      {selectedAlert.deviceId}
                    </Typography>
                  </Box>
                </Stack>
                <Stack direction="row" spacing={3}>
                  <Box flex={1}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Severity
                    </Typography>
                    <Chip
                      label={selectedAlert.severity.charAt(0).toUpperCase() + selectedAlert.severity.slice(1)}
                      size="small"
                      sx={{
                        mt: 1,
                        backgroundColor: `${getSeverityColor(selectedAlert.severity)}20`,
                        color: getSeverityColor(selectedAlert.severity)
                      }}
                    />
                  </Box>
                  <Box flex={1}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Status
                    </Typography>
                    <Chip
                      label={selectedAlert.status}
                      size="small"
                      variant="outlined"
                      sx={{
                        mt: 1,
                        borderColor: getStatusColor(selectedAlert.status),
                        color: getStatusColor(selectedAlert.status)
                      }}
                    />
                  </Box>
                </Stack>
                <Box>
                  <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                    Timestamp
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedAlert.timestamp}
                  </Typography>
                </Box>
                {selectedAlert.acknowledgement && (
                  <Box sx={{ backgroundColor: '#f5f5f5', p: 2, borderRadius: 1 }}>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 600 }}>
                      Acknowledged By
                    </Typography>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {selectedAlert.acknowledgement.user} at {selectedAlert.acknowledgement.time}
                    </Typography>
                  </Box>
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setDetailsOpen(false)}>Close</Button>
              <Button variant="contained" color="primary">
                Acknowledge
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  )
}
