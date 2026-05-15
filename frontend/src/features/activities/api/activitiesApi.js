import api from '../../../shared/api/instance'

export const getActivities = async (filters = {}) => {
  const params = new URLSearchParams()
  if (filters.sport) params.append('sport', filters.sport)
  if (filters.city) params.append('city', filters.city)
  const response = await api.get(`/activities?${params.toString()}`)
  return response.data
}

export const getActivityById = async (id) => {
  const response = await api.get(`/activities/${id}`)
  return response.data
}

export const getMyActivities = async () => {
  const response = await api.get('/activities/my')
  return response.data
}

export const getJoinedActivities = async () => {
  const response = await api.get('/activities/joined')
  return response.data
}

export const createActivity = async (data) => {
  const response = await api.post('/activities', data)
  return response.data
}

export const joinActivity = async (id) => {
  const response = await api.post(`/activities/${id}/join`)
  return response.data
}
export const leaveActivity = async (id) => {
  const response = await api.delete(`/activities/${id}/leave`)
  return response.data
}