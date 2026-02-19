import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Stack,
  Divider,
  FormControlLabel,
  Switch,
} from '@mui/material'
import { Save as SaveIcon } from '@mui/icons-material'
import { AuthService } from '../services/AuthService'
import { logout } from '../store/authSlice'
import { useSnackbar } from '../components/common/SnackbarNotification'
import SnackbarNotification from '../components/common/SnackbarNotification'

const SettingsPage = () => {
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const snackbar = useSnackbar()

  const handleChangePassword = async (e) => {
    e.preventDefault()

    if (newPassword !== confirmPassword) {
      snackbar.showMessage('Passwords do not match', 'error')
      return
    }

    if (newPassword.length < 8) {
      snackbar.showMessage('Password must be at least 8 characters', 'error')
      return
    }

    setLoading(true)
    try {
      await AuthService.changePassword(currentPassword, newPassword, confirmPassword)
      snackbar.showMessage('Password changed successfully', 'success')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      snackbar.showMessage(
        err.response?.data?.detail || 'Error changing password',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Settings
      </Typography>

      <Stack spacing={3}>
        {/* User Profile */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            My Profile
          </Typography>
          <Stack spacing={2}>
            <TextField
              fullWidth
              label="Username"
              value={user?.username || ''}
              disabled
            />
            <TextField
              fullWidth
              label="Email"
              value={user?.email || ''}
              disabled
            />
            <TextField
              fullWidth
              label="Full Name"
              value={user?.first_name || ''}
              disabled
            />
            <TextField
              fullWidth
              label="Role"
              value={user?.role || 'User'}
              disabled
            />
          </Stack>
        </Paper>

        <Divider />

        {/* Change Password */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            Change Password
          </Typography>
          <Box component="form" onSubmit={handleChangePassword}>
            <Stack spacing={2}>
              <TextField
                fullWidth
                type="password"
                label="Current Password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
              <TextField
                fullWidth
                type="password"
                label="New Password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <TextField
                fullWidth
                type="password"
                label="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                disabled={loading}
                sx={{ alignSelf: 'flex-start' }}
              >
                Change Password
              </Button>
            </Stack>
          </Box>
        </Paper>

        <Divider />

        {/* Notification Settings */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            Notification Settings
          </Typography>
          <Stack spacing={2}>
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="Email Alerts"
            />
            <FormControlLabel
              control={<Switch defaultChecked />}
              label="System Notifications"
            />
            <FormControlLabel
              control={<Switch />}
              label="SMS Alerts"
            />
          </Stack>
        </Paper>

        <Divider />

        {/* Danger Zone */}
        <Paper sx={{ p: 3, backgroundColor: 'error.light' }}>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: 'error.main' }}>
            Danger Zone
          </Typography>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              if (window.confirm('Are you sure you want to logout?')) {
                dispatch(logout())
                window.location.href = '/login'
              }
            }}
          >
            Logout
          </Button>
        </Paper>
      </Stack>

      <SnackbarNotification
        open={snackbar.open}
        message={snackbar.message}
        severity={snackbar.severity}
        onClose={snackbar.handleClose}
      />
    </Box>
  )
}

export default SettingsPage
