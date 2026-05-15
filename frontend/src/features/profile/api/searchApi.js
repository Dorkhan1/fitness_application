import api from '../../../shared/api/instance'

export const searchUsers = async (name) => {
  const response = await api.get(`/users/search?name=${encodeURIComponent(name)}`)
  return response.data
}