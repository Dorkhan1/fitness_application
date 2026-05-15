import api from '../../../shared/api/instance'

export const registerUser = async (email, password) => {
  const response = await api.post('/auth/register', { email, password })
  return response.data
}

export const loginUser = async (email, password) => {
  const response = await api.post('/auth/login', { email, password })
  return response.data
}

export const refreshToken = async (refresh_token) => {
  const response = await api.post('/auth/refresh', { refresh_token })
  return response.data
}

export const logoutUser = async (refresh_token) => {
  const response = await api.post('/auth/logout', { refresh_token })
  return response.data
}