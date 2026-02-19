import { CircularProgress, Box } from '@mui/material'

const LoadingSpinner = ({ size = 40, message = '' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px',
        gap: 2,
      }}
    >
      <CircularProgress size={size} />
      {message && <span>{message}</span>}
    </Box>
  )
}

export default LoadingSpinner
