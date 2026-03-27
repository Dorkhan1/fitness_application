import api from '../../../shared/api/instance'

export const getMyProfile = async () => {
  const response = await api.get('/profile/me')
  return response.data
}

export const getUserProfile = async (userId) => {
  const response = await api.get(`/profile/${userId}`)
  return response.data
}