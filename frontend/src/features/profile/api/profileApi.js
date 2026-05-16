import api from '../../../shared/api/instance'

export const getMyProfile = async () => {
  const response = await api.get('/profile/me')
  return response.data
}

export const getUserProfile = async (userId) => {
  const response = await api.get(`/profile/${userId}`)
  return response.data
}
export const getUserOnlineStatus = async (userId) => {
  const response = await api.get(`/users/${userId}/online`)
  return response.data
}
export const uploadAvatar = async (file) => {
  const formData = new FormData()
  formData.append('avatar', file)
  const response = await api.post('/profile/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return response.data
}
export const updateProfile = async (data) => {
  const response = await api.put('/profile', data)
  return response.data
}
export const getUserOnlineStatus = async (userId) => {
  const response = await instance.get(`/users/${userId}/online`)
  return response.data
  
}
