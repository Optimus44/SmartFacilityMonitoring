import { Navigate, Outlet } from 'react-router-dom'
import { useSelector } from 'react-redux'
import AppLayout from '../layout/AppLayout'

const ProtectedRoute = () => {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}

export default ProtectedRoute
