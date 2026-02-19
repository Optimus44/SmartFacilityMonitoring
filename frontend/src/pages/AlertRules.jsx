import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Stack,
  Grid,
  Chip,
  IconButton,
  Menu,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Divider
} from '@mui/material'
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  MoreVert as MoreVertIcon,
  Settings as SettingsIcon,
  NotificationsActive as NotificationsActiveIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon
} from '@mui/icons-material'

const alertRulesData = [
  {
    id: 'RULE001',
    name: 'High Temperature Alert',
    description: 'Triggers when temperature exceeds 28°C',
    device: 'Temperature Sensor',
    condition: 'temperature > 28',
    severity: 'error',
    enabled: true,
    notifications: ['email', 'sms'],
    createdAt: '2024-01-15',
    createdBy: 'Admin'
  },
  {
    id: 'RULE002',
    name: 'Low Power Supply',
    description: 'Alerts when UPS battery is below 40%',
    device: 'UPS System',
    condition: 'battery_level < 40',
    severity: 'warning',
    enabled: true,
    notifications: ['email', 'dashboard'],
    createdAt: '2024-01-20',
    createdBy: 'Admin'
  },
  {
    id: 'RULE003',
    name: 'Door Sensor Offline',
    description: 'Triggers when door sensor is not responding',
    device: 'Door Sensor',
    condition: 'status != "online"',
    severity: 'warning',
    enabled: true,
    notifications: ['email'],
    createdAt: '2024-02-01',
    createdBy: 'Security Team'
  },
  {
    id: 'RULE004',
    name: 'Network Latency',
    description: 'Alerts on high network latency',
    device: 'Network Monitor',
    condition: 'latency > 100ms',
    severity: 'info',
    enabled: false,
    notifications: ['dashboard'],
    createdAt: '2024-02-05',
    createdBy: 'IT Admin'
  },
  {
    id: 'RULE005',
    name: 'Water Leak Detection',
    description: 'Critical alert for water leak sensors',
    device: 'Water Sensor',
    condition: 'leak_detected = true',
    severity: 'error',
    enabled: true,
    notifications: ['email', 'sms', 'call'],
    createdAt: '2024-02-10',
    createdBy: 'Maintenance'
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
    warning: EditIcon,
    info: NotificationsActiveIcon
  }
  return icons[severity] || NotificationsActiveIcon
}

export default function AlertRules() {
  const [openDialog, setOpenDialog] = useState(false)
  const [editingRule, setEditingRule] = useState(null)
  const [anchorEl, setAnchorEl] = useState(null)
  const [selectedRuleId, setSelectedRuleId] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    device: '',
    condition: '',
    severity: 'warning',
    notifications: [],
    enabled: true
  })

  const handleOpenDialog = (rule = null) => {
    if (rule) {
      setEditingRule(rule)
      setFormData({
        name: rule.name,
        description: rule.description,
        device: rule.device,
        condition: rule.condition,
        severity: rule.severity,
        notifications: rule.notifications,
        enabled: rule.enabled
      })
    } else {
      setEditingRule(null)
      setFormData({
        name: '',
        description: '',
        device: '',
        condition: '',
        severity: 'warning',
        notifications: [],
        enabled: true
      })
    }
    setOpenDialog(true)
  }

  const handleCloseDialog = () => {
    setOpenDialog(false)
    setEditingRule(null)
  }

  const handleSaveRule = () => {
    // Handle save logic here
    console.log('Saving rule:', formData)
    handleCloseDialog()
  }

  const handleMenuOpen = (event, ruleId) => {
    setAnchorEl(event.currentTarget)
    setSelectedRuleId(ruleId)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedRuleId(null)
  }

  const handleNotificationToggle = (notification) => {
    setFormData((prev) => ({
      ...prev,
      notifications: prev.notifications.includes(notification)
        ? prev.notifications.filter((n) => n !== notification)
        : [...prev.notifications, notification]
    }))
  }

  const activeRules = alertRulesData.filter((r) => r.enabled).length
  const totalRules = alertRulesData.length

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
            Alert Rules
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            Configure and manage system alert rules
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          New Rule
        </Button>
      </Box>

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, border: '1px solid #2196f330' }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Total Rules
                  </Typography>
                  <SettingsIcon sx={{ color: '#2196f3' }} />
                </Stack>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {totalRules}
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
                    Active
                  </Typography>
                  <CheckCircleIcon sx={{ color: '#4caf50' }} />
                </Stack>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {activeRules}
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
                    Critical
                  </Typography>
                  <ErrorIcon sx={{ color: '#f44336' }} />
                </Stack>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {alertRulesData.filter((r) => r.severity === 'error').length}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ borderRadius: 2, border: '1px solid #f4433630' }}>
            <CardContent>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 500 }}>
                    Inactive
                  </Typography>
                  <EditIcon sx={{ color: '#f44336' }} />
                </Stack>
                <Typography variant="h5" sx={{ fontWeight: 700 }}>
                  {totalRules - activeRules}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Rules Table */}
      <Card sx={{ borderRadius: 2, boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                  <TableCell sx={{ fontWeight: 700 }}>ID</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Rule Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Device</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Severity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Notifications</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Created By</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 700 }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {alertRulesData.map((rule) => {
                  const SeverityIcon = getSeverityIcon(rule.severity)
                  const severityColor = getSeverityColor(rule.severity)
                  return (
                    <TableRow
                      key={rule.id}
                      sx={{
                        '&:hover': { backgroundColor: '#f9f9f9' },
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
                          {rule.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {rule.name}
                          </Typography>
                          <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                            {rule.description}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{rule.device}</TableCell>
                      <TableCell>
                        <Chip
                          icon={<SeverityIcon />}
                          label={rule.severity.charAt(0).toUpperCase() + rule.severity.slice(1)}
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
                          label={rule.enabled ? 'Enabled' : 'Disabled'}
                          size="small"
                          variant="outlined"
                          sx={{
                            borderColor: rule.enabled ? '#4caf50' : '#9e9e9e',
                            color: rule.enabled ? '#4caf50' : '#9e9e9e'
                          }}
                        />
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {rule.notifications.map((notif) => (
                            <Chip
                              key={notif}
                              label={notif}
                              size="small"
                              variant="outlined"
                              sx={{ textTransform: 'capitalize' }}
                            />
                          ))}
                        </Stack>
                      </TableCell>
                      <TableCell>{rule.createdBy}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={(e) => handleMenuOpen(e, rule.id)}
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
        </CardContent>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem
          onClick={() => {
            const rule = alertRulesData.find((r) => r.id === selectedRuleId)
            handleOpenDialog(rule)
            handleMenuClose()
          }}
        >
          <EditIcon sx={{ mr: 1, fontSize: 20 }} />
          Edit
        </MenuItem>
        <MenuItem>
          <CheckCircleIcon sx={{ mr: 1, fontSize: 20 }} />
          Toggle Status
        </MenuItem>
        <MenuItem>
          <DeleteIcon sx={{ mr: 1, fontSize: 20 }} />
          Delete
        </MenuItem>
      </Menu>

      {/* Create/Edit Rule Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, color: 'primary.main' }}>
          {editingRule ? 'Edit Alert Rule' : 'Create New Alert Rule'}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={3}>
            <TextField
              fullWidth
              label="Rule Name"
              variant="outlined"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., High Temperature Alert"
            />
            <TextField
              fullWidth
              label="Description"
              variant="outlined"
              multiline
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what this rule monitors"
            />
            <FormControl fullWidth>
              <InputLabel>Device Type</InputLabel>
              <Select
                value={formData.device}
                onChange={(e) => setFormData({ ...formData, device: e.target.value })}
                label="Device Type"
              >
                <MenuItem value="">Select a device</MenuItem>
                <MenuItem value="Temperature Sensor">Temperature Sensor</MenuItem>
                <MenuItem value="UPS System">UPS System</MenuItem>
                <MenuItem value="Door Sensor">Door Sensor</MenuItem>
                <MenuItem value="Network Monitor">Network Monitor</MenuItem>
                <MenuItem value="Water Sensor">Water Sensor</MenuItem>
                <MenuItem value="HVAC System">HVAC System</MenuItem>
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Condition"
              variant="outlined"
              value={formData.condition}
              onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
              placeholder="e.g., temperature > 28"
              helperText="Define the alert trigger condition"
            />
            <FormControl fullWidth>
              <InputLabel>Severity Level</InputLabel>
              <Select
                value={formData.severity}
                onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                label="Severity Level"
              >
                <MenuItem value="info">Info</MenuItem>
                <MenuItem value="warning">Warning</MenuItem>
                <MenuItem value="error">Critical</MenuItem>
              </Select>
            </FormControl>
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2 }}>
                Notification Channels
              </Typography>
              <Stack spacing={1}>
                {['email', 'sms', 'dashboard', 'call'].map((channel) => (
                  <FormControlLabel
                    key={channel}
                    control={
                      <Switch
                        checked={formData.notifications.includes(channel)}
                        onChange={() => handleNotificationToggle(channel)}
                      />
                    }
                    label={channel.charAt(0).toUpperCase() + channel.slice(1)}
                  />
                ))}
              </Stack>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={formData.enabled}
                  onChange={(e) => setFormData({ ...formData, enabled: e.target.checked })}
                />
              }
              label="Enable this rule"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button variant="contained" color="primary" onClick={handleSaveRule}>
            {editingRule ? 'Update Rule' : 'Create Rule'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
