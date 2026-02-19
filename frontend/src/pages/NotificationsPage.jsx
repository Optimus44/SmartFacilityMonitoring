import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  Box,
  List,
  ListItem,
  ListItemText,
  Paper,
  Typography,
  Button,
  Divider,
} from '@mui/material'
import { Delete as DeleteIcon } from '@mui/icons-material'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { NotificationService } from '../services/NotificationService'
import {
  fetchNotificationsStart,
  fetchNotificationsSuccess,
  fetchNotificationsFailure,
  markAsRead,
} from '../store/notificationSlice'

const NotificationsPage = () => {
  const dispatch = useDispatch()
  const { notifications, loading } = useSelector((state) => state.notifications)
  const [page, setPage] = useState(1)

  useEffect(() => {
    const fetchNotifications = async () => {
      dispatch(fetchNotificationsStart())
      try {
        const response = await NotificationService.getNotifications(page)
        dispatch(fetchNotificationsSuccess(response.data))
      } catch (err) {
        dispatch(fetchNotificationsFailure(err.message))
      }
    }

    fetchNotifications()
  }, [dispatch, page])

  const handleMarkAsRead = async (id) => {
    try {
      await NotificationService.markAsRead(id)
      dispatch(markAsRead(id))
    } catch (err) {
      console.error('Error marking notification as read:', err)
    }
  }

  const handleDelete = async (id) => {
    try {
      await NotificationService.clearRead()
      const response = await NotificationService.getNotifications(page)
      dispatch(fetchNotificationsSuccess(response.data))
    } catch (err) {
      console.error('Error deleting notification:', err)
    }
  }

  if (loading && notifications.length === 0) {
    return <LoadingSpinner message="Loading notifications..." />
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ mb: 3, fontWeight: 'bold' }}>
        Notifications
      </Typography>

      <Paper>
        {notifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="textSecondary">No notifications</Typography>
          </Box>
        ) : (
          <List>
            {notifications.map((notification, index) => (
              <Box key={notification.id}>
                <ListItem
                  sx={{
                    backgroundColor: notification.is_read ? 'transparent' : 'action.hover',
                    '&:hover': { backgroundColor: 'action.selected' },
                  }}
                  secondaryAction={
                    <Button
                      edge="end"
                      size="small"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDelete(notification.id)}
                    >
                      Delete
                    </Button>
                  }
                >
                  <ListItemText
                    primary={notification.title}
                    secondary={
                      <>
                        <Typography variant="body2" color="textSecondary">
                          {notification.message}
                        </Typography>
                        <Typography variant="caption" color="textSecondary">
                          {new Date(notification.created_at).toLocaleString()}
                        </Typography>
                      </>
                    }
                  />
                </ListItem>
                {index < notifications.length - 1 && <Divider />}
              </Box>
            ))}
          </List>
        )}
      </Paper>
    </Box>
  )
}

export default NotificationsPage
