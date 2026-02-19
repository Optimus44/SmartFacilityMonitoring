import { useNavigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Avatar,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  Warning as AlertIcon,
  Notifications as NotificationsIcon,
  TrendingUp as AnalyticsIcon,
  Settings as SettingsIcon,
} from '@mui/icons-material'
import DnsIcon from '@mui/icons-material/Dns'
import { toggleSidebar } from '../../store/uiSlice'

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const dispatch = useDispatch()
  const user = useSelector((state) => state.auth.user)

  const menuItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    { text: 'Servers', icon: <DnsIcon />, path: '/servers' },
    { text: 'Alerts', icon: <AlertIcon />, path: '/alerts' },
    { text: 'Notifications', icon: <NotificationsIcon />, path: '/notifications' },
    { text: 'Analytics', icon: <AnalyticsIcon />, path: '/analytics' },
    { text: 'Settings', icon: <SettingsIcon />, path: '/settings' },
  ]

  const handleNavigate = (path) => {
    navigate(path)
    if (window.innerWidth < 900) {
      onClose()
    }
  }

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        width: 280,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: 280,
          boxSizing: 'border-box',
          mt: 8,
        },
      }}
    >
      <Box sx={{ p: 2, textAlign: 'center', mb: 2 }}>
        <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
          FM System
        </Typography>
        <Divider />
      </Box>

      <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
        <Avatar>
          {user?.username?.[0]?.toUpperCase()}
        </Avatar>
        <Box>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {user?.first_name || user?.username}
          </Typography>
          <Typography variant="caption" color="textSecondary">
            {user?.role || 'User'}
          </Typography>
        </Box>
      </Box>

      <Divider />

      <List sx={{ pt: 2 }}>
        {menuItems.map((item) => (
          <ListItem key={item.path} disablePadding>
            <ListItemButton
              onClick={() => handleNavigate(item.path)}
              selected={location.pathname === item.path}
              sx={{
                '&.Mui-selected': {
                  backgroundColor: 'action.selected',
                  '&:hover': { backgroundColor: 'action.selected' },
                },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.text} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Drawer>
  )
}

export default Sidebar
