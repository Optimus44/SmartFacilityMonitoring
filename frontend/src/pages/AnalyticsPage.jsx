import { useState, useEffect } from 'react'
import {
  Box,
  Paper,
  Typography,
  Grid,
  FormControlLabel,
  Switch,
  Stack,
  Button,
} from '@mui/material'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { NotificationService } from '../services/NotificationService'
import AnalyticsService from '../services/AnalyticsService'


const AnalyticsPage = () => {
  const [loading, setLoading] = useState(true)
  const [preferences, setPreferences] = useState({
    email_alerts: true,
    email_notifications: true,
    sms_alerts: false,
  })
  const [analytics, setAnalytics] = useState(null)
  const [analyticsError, setAnalyticsError] = useState(null)

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true)
      try {
        // Fetch notification preferences
        const prefResponse = await NotificationService.getPreferences()
        setPreferences(prefResponse.data)
      } catch (err) {
        console.error('Error fetching preferences:', err)
      }
      try {
        // Fetch analytics data
        const analyticsData = await AnalyticsService.getAnalyticsData()
        setAnalytics(analyticsData)
        setAnalyticsError(null)
      } catch (err) {
        setAnalyticsError('Error loading analytics data')
        setAnalytics(null)
        console.error('Error fetching analytics:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [])

  const handleSavePreferences = async () => {
    try {
      await NotificationService.updatePreferences(preferences)
      alert('Preferences saved successfully')
    } catch (err) {
      console.error('Error saving preferences:', err)
      alert('Error saving preferences')
    }
  }


  if (loading) {
    return <LoadingSpinner message="Loading analytics..." />
  }


  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Analytics & Reports
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              System Overview
            </Typography>
            {analyticsError ? (
              <Typography color="error">{analyticsError}</Typography>
            ) : analytics ? (
              <>
                <Typography variant="body2" color="textSecondary">
                  {analytics.system_overview || 'Analytics dashboard showing system performance metrics and trends.'}
                </Typography>
                {/* Example: Display more analytics data here */}
              </>
            ) : (
              <Typography variant="body2" color="textSecondary">
                No analytics data available.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              Performance Trends
            </Typography>
            {analytics && analytics.performance_trends ? (
              <Typography variant="body2" color="textSecondary">
                {analytics.performance_trends}
              </Typography>
            ) : (
              <Typography variant="body2" color="textSecondary">
                Historical performance data and trend analysis.
              </Typography>
            )}
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
              Notification Preferences
            </Typography>
            <Stack spacing={2}>
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(preferences.email_alerts)}
                    onChange={(e) =>
                      setPreferences({ ...preferences, email_alerts: e.target.checked })
                    }
                  />
                }
                label="Email Alerts"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(preferences.email_notifications)}
                    onChange={(e) =>
                      setPreferences({ ...preferences, email_notifications: e.target.checked })
                    }
                  />
                }
                label="Email Notifications"
              />
              <FormControlLabel
                control={
                  <Switch
                    checked={Boolean(preferences.sms_alerts)}
                    onChange={(e) =>
                      setPreferences({ ...preferences, sms_alerts: e.target.checked })
                    }
                  />
                }
                label="SMS Alerts"
              />
              <Button
                variant="contained"
                color="primary"
                onClick={handleSavePreferences}
                sx={{ alignSelf: 'flex-start' }}
              >
                Save Preferences
              </Button>
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  )
}

export default AnalyticsPage
