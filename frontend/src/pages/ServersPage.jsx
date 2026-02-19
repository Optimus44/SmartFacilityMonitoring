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
  Modal,
  TextField,
  Stack,
} from '@mui/material'
import { Add as AddIcon, Edit as EditIcon, Delete as DeleteIcon, Visibility as ViewIcon } from '@mui/icons-material'
import LoadingSpinner from '../components/common/LoadingSpinner'
import { ServerService } from '../services/ServerService'
import {
  fetchServersStart,
  fetchServersSuccess,
  fetchServersFailure,
} from '../store/serverSlice'

const ServersPage = () => {
  const dispatch = useDispatch()
  const { servers = [], loading = false } = useSelector((state) => state.servers || {})
  const [modalOpen, setModalOpen] = useState(false)
  const [editingServer, setEditingServer] = useState(null)
  const [formData, setFormData] = useState({
    name: '',
    hostname: '',
    ip_address: '',
    location: '',
    cpu_cores: 1,
    ram_gb: 0,
    disk_gb: 0,
    is_active: true,
  })
  const [formError, setFormError] = useState('')

  useEffect(() => {
    const fetchServers = async () => {
      dispatch(fetchServersStart())
      try {
        const response = await ServerService.getServers()
        dispatch(fetchServersSuccess(response.data))
      } catch (err) {
        dispatch(fetchServersFailure(err.message))
      }
    }

    fetchServers()
  }, [dispatch])

  const handleOpenModal = (server = null) => {
    if (server) {
      setEditingServer(server)
      setFormData({
        name: server.name || '',
        hostname: server.hostname || '',
        ip_address: server.ip_address || '',
        location: server.location || '',
        cpu_cores: server.cpu_cores || 1,
        ram_gb: server.ram_gb || 0,
        disk_gb: server.disk_gb || 0,
        is_active: typeof server.is_active === 'boolean' ? server.is_active : true,
      })
    } else {
      setEditingServer(null)
      setFormData({
        name: '',
        hostname: '',
        ip_address: '',
        location: '',
        cpu_cores: 1,
        ram_gb: 0,
        disk_gb: 0,
        is_active: true,
      })
    }
    setFormError('')
    setModalOpen(true)
  }

  const handleCloseModal = () => {
    setModalOpen(false)
    setEditingServer(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormError('')
    // Only send fields required by backend
    const payload = {
      name: formData.name,
      hostname: formData.hostname,
      ip_address: formData.ip_address,
      location: formData.location,
      cpu_cores: Number(formData.cpu_cores),
      ram_gb: Number(formData.ram_gb),
      disk_gb: Number(formData.disk_gb),
      is_active: formData.is_active,
    }
    try {
      if (editingServer) {
        await ServerService.updateServer(editingServer.id, payload)
      } else {
        await ServerService.createServer(payload)
      }
      handleCloseModal()
      // Refresh servers list
      const response = await ServerService.getServers()
      dispatch(fetchServersSuccess(response.data))
    } catch (err) {
      let msg = 'Unknown error'
      if (err.response && err.response.data) {
        if (typeof err.response.data === 'string') {
          msg = err.response.data
        } else if (typeof err.response.data === 'object') {
          msg = Object.entries(err.response.data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
            .join(' | ')
        }
      } else if (err.message) {
        msg = err.message
      }
      setFormError(msg)
      console.error('Error saving server:', err)
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this server?')) {
      try {
        await ServerService.deleteServer(id)
        const response = await ServerService.getServers()
        dispatch(fetchServersSuccess(response.data))
      } catch (err) {
        console.error('Error deleting server:', err)
      }
    }
  }

  if (loading && servers.length === 0) {
    return <LoadingSpinner message="Loading servers..." />
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
          Servers
        </Typography>
        <Button variant="contained" color="primary" startIcon={<AddIcon />} onClick={() => handleOpenModal()}>
          Add Server
        </Button>
      </Box>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow sx={{ backgroundColor: 'action.hover' }}>
              <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>IP Address</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Location</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {servers.map((server) => (
              <TableRow key={server.id} hover>
                <TableCell>{server.name}</TableCell>
                <TableCell>{server.ip_address}</TableCell>
                <TableCell>{server.location}</TableCell>
                <TableCell>
                  <Chip
                    label={server.status}
                    color={server.status === 'online' ? 'success' : 'error'}
                    size="small"
                  />
                </TableCell>
                <TableCell>
                  <Button
                    size="small"
                    startIcon={<ViewIcon />}
                    onClick={() => handleOpenModal(server)}
                    sx={{ mr: 1 }}
                  >
                    View
                  </Button>
                  <Button
                    size="small"
                    startIcon={<EditIcon />}
                    onClick={() => handleOpenModal(server)}
                    sx={{ mr: 1 }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="small"
                    startIcon={<DeleteIcon />}
                    color="error"
                    onClick={() => handleDelete(server.id)}
                  >
                    Delete
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Modal open={modalOpen} onClose={handleCloseModal}>
        <Box
          sx={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            bgcolor: 'background.paper',
            p: 4,
            borderRadius: 2,
            width: '90%',
            maxWidth: 500,
          }}
        >
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold' }}>
            {editingServer ? 'Edit Server' : 'Add New Server'}
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
            {formError && (
              <Typography color="error" sx={{ mb: 1 }}>{formError}</Typography>
            )}
            <TextField
              fullWidth
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Hostname"
              value={formData.hostname}
              onChange={(e) => setFormData({ ...formData, hostname: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="IP Address"
              value={formData.ip_address}
              onChange={(e) => setFormData({ ...formData, ip_address: e.target.value })}
              margin="normal"
              required
            />
            <TextField
              fullWidth
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              margin="normal"
            />
            <TextField
              fullWidth
              label="CPU Cores"
              type="number"
              value={formData.cpu_cores}
              onChange={(e) => setFormData({ ...formData, cpu_cores: e.target.value })}
              margin="normal"
              inputProps={{ min: 1 }}
              required
            />
            <TextField
              fullWidth
              label="RAM (GB)"
              type="number"
              value={formData.ram_gb}
              onChange={(e) => setFormData({ ...formData, ram_gb: e.target.value })}
              margin="normal"
              inputProps={{ min: 0 }}
              required
            />
            <TextField
              fullWidth
              label="Disk (GB)"
              type="number"
              value={formData.disk_gb}
              onChange={(e) => setFormData({ ...formData, disk_gb: e.target.value })}
              margin="normal"
              inputProps={{ min: 0 }}
              required
            />
            <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
              <Button variant="contained" color="primary" type="submit" fullWidth>
                {editingServer ? 'Update' : 'Create'}
              </Button>
              <Button variant="outlined" onClick={handleCloseModal} fullWidth>
                Cancel
              </Button>
            </Stack>
          </Box>
        </Box>
      </Modal>
    </Box>
  )
}

export default ServersPage
