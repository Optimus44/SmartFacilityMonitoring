import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Box, AppBar, Toolbar, IconButton, Badge, Menu, MenuItem, Avatar } from '@mui/material'
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Logout as LogoutIcon,
  Brightness4 as DarkIcon,
  Brightness7 as LightIcon,
} from '@mui/icons-material'
import { useDispatch, useSelector } from 'react-redux'
import { logout } from '../../store/authSlice'
import { toggleTheme } from '../../store/uiSlice'
import { useTheme } from '../../hooks/useTheme'
import { AuthService } from '../../services/AuthService'

const Header = ({ onMenuOpen }) => {
  const [anchorEl, setAnchorEl] = useState(null)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isDarkMode } = useTheme()
  const user = useSelector((state) => state.auth.user)
  const unreadCount = useSelector((state) => state.notifications.unreadCount)

  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
  }

  const handleLogout = async () => {
    try {
      await AuthService.logout()
    } catch (err) {
      console.error('Logout error:', err)
    }
    dispatch(logout())
    navigate('/login')
  }

  const handleSettings = () => {
    handleMenuClose()
    navigate('/settings')
  }

  return (
    <AppBar position="fixed" sx={{ zIndex: 1300 }}>
      <Toolbar>
        <IconButton
          color="inherit"
          edge="start"
          onClick={onMenuOpen}
          sx={{ mr: 2 }}
        >
          <MenuIcon />
        </IconButton>

        <Box sx={{ flexGrow: 1 }} />

        <IconButton
          color="inherit"
          onClick={() => dispatch(toggleTheme())}
          title={isDarkMode ? 'Light mode' : 'Dark mode'}
        >
          {isDarkMode ? <LightIcon /> : <DarkIcon />}
        </IconButton>

        <IconButton
          color="inherit"
          onClick={() => navigate('/notifications')}
        >
          <Badge badgeContent={unreadCount} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        <IconButton
          color="inherit"
          onClick={handleMenuOpen}
          sx={{ ml: 2 }}
        >
          <Avatar sx={{ width: 32, height: 32, cursor: 'pointer' }}>
            {user?.username?.[0]?.toUpperCase()}
          </Avatar>
        </IconButton>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem disabled>
            {user?.first_name || user?.username}
          </MenuItem>
          <MenuItem onClick={handleSettings}>
            <SettingsIcon sx={{ mr: 2 }} />
            Settings
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <LogoutIcon sx={{ mr: 2 }} />
            Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  )
}

export default Header
