import axiosInstance from './axiosInstance'

export const AuthService = {
  login: (username, password) =>
    axiosInstance.post('/auth/login/', { username, password }),

  logout: () =>
    axiosInstance.post('/auth/logout/'),

  getCurrentUser: () =>
    axiosInstance.get('/users/me/'),

  changePassword: (oldPassword, newPassword, newPasswordConfirm) =>
    axiosInstance.post('/users/change_password/', {
      old_password: oldPassword,
      new_password: newPassword,
      new_password_confirm: newPasswordConfirm,
    }),
}
