import api from '../../../shared/api/instance'

export const getNotifications = async (page = 1, limit = 20) => {
  const response = await api.get(`/notifications?page=${page}&limit=${limit}`)
  return response.data
}

export const markAsRead = async (id) => {
  const response = await api.put(`/notifications/${id}/read`)
  return response.data
}

export const markAllAsRead = async () => {
  const response = await api.put(`/notifications/read-all`)
  return response.data
}