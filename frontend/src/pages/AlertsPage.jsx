import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Typography,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stack,
} from '@mui/material'
import { Check as CheckIcon, Close as CloseIcon } from '@mui/icons-material'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { AlertService } from '../services/AlertService'
import {
  fetchAlertsStart,
  fetchAlertsSuccess,
  fetchAlertsFailure,
  setFilters,
} from '../store/alertSlice'
import { ALERT_STATUSES, ALERT_SEVERITIES } from '../constants'

const AlertsPage = () => {
  const dispatch = useDispatch()
  const { alerts = [], loading = false, filters = { status: '', severity: '' } } = useSelector((state) => state.alerts || {})
  const [page, setPage] = useState(1)

  useEffect(() => {
    const fetchAlerts = async () => {
      dispatch(fetchAlertsStart())
      try {
        const response = await AlertService.getAlerts(page, filters.status, filters.severity)
        dispatch(fetchAlertsSuccess(response.data))
      } catch (err) {
        dispatch(fetchAlertsFailure(err.message))
      }
    }

    fetchAlerts()
  }, [dispatch, page, filters])

  const handleAcknowledge = async (id) => {
    try {
      await AlertService.acknowledgeAlert(id)
      const response = await AlertService.getAlerts(page, filters.status, filters.severity)
      dispatch(fetchAlertsSuccess(response.data))
    } catch (err) {
      console.error('Error acknowledging alert:', err)
    }
  }

  const handleResolve = async (id) => {
    try {
      await AlertService.resolveAlert(id, 'Resolved')
      const response = await AlertService.getAlerts(page, filters.status, filters.severity)
      dispatch(fetchAlertsSuccess(response.data))
    } catch (err) {
      console.error('Error resolving alert:', err)
    }
  }

  if (loading && alerts.length === 0) {
    return <LoadingSpinner message="Loading alerts..." />
  }

  const getSeverityColor = (severity) => {
    if (severity === 'critical') return 'error'
    if (severity === 'warning') return 'warning'
    return 'info'
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Alerts
      </Typography>

      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={filters.status || ''}
            label="Status"
            onChange={(e) => {
              dispatch(setFilters({ ...filters, status: e.target.value || null }))
              setPage(1)
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value={ALERT_STATUSES.ACTIVE}>Active</MenuItem>
            <MenuItem value={ALERT_STATUSES.ACKNOWLEDGED}>Acknowledged</MenuItem>
            <MenuItem value={ALERT_STATUSES.RESOLVED}>Resolved</MenuItem>
          </Select>
        </FormControl>

        <FormControl sx={{ minWidth: 200 }}>
          <InputLabel>Severity</InputLabel>
          <Select
            value={filters.severity || ''}
            label="Severity"
            onChange={(e) => {
              dispatch(setFilters({ ...filters, severity: e.target.value || null }))
              setPage(1)
            }}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value={ALERT_SEVERITIES.CRITICAL}>Critical</MenuItem>
            <MenuItem value={ALERT_SEVERITIES.WARNING}>Warning</MenuItem>
            <MenuItem value={ALERT_SEVERITIES.INFO}>Info</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Server</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Message</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Severity</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Created</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {alerts.map((alert) => (
              <TableRow key={alert.id} hover>
                <TableCell>{alert.server_name}</TableCell>
                <TableCell>{alert.message}</TableCell>
                <TableCell>
                  <Chip label={alert.severity} color={getSeverityColor(alert.severity)} size="small" />
                </TableCell>
                <TableCell>
                  <Chip label={alert.status} size="small" />
                </TableCell>
                <TableCell>{new Date(alert.created_at).toLocaleString()}</TableCell>
                <TableCell>
                  {alert.status === 'active' && (
                    <>
                      <Button
                        size="small"
                        startIcon={<CheckIcon />}
                        onClick={() => handleAcknowledge(alert.id)}
                        sx={{ mr: 1 }}
                      >
                        Acknowledge
                      </Button>
                      <Button
                        size="small"
                        startIcon={<CloseIcon />}
                        color="error"
                        onClick={() => handleResolve(alert.id)}
                      >
                        Resolve
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

export default AlertsPage
