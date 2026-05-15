import api from '../../../shared/api/instance'

// ==========================================
// MATCHING & MATCHES (Мэтчинг пользователей)
// ==========================================

export const getSuggestions = async (filters = {}) => {
  const params = new URLSearchParams()
  if (filters.sport) params.append('sport', filters.sport)
  if (filters.level) params.append('fitness_level', filters.level)
  if (filters.name) params.append('name', filters.name)
  if (filters.gender) params.append('gender', filters.gender)
  if (filters.minAge) params.append('min_age', filters.minAge)
  if (filters.maxAge) params.append('max_age', filters.maxAge)
  params.append('page', filters.page || 1)
  params.append('limit', filters.limit || 10)
  
  const response = await api.get(`/match/suggestions?${params.toString()}`)
  return response.data
}

export const likeUser = async (userId) => {
  const response = await api.post(`/likes/${userId}`)
  return response.data // { is_match, message }
}

export const skipUser = async (userId) => {
  const response = await api.post(`/skip/${userId}`)
  return response.data
}

export const getMatches = async () => {
  const response = await api.get('/matches')
  return response.data // { matches, total }
}

export const deleteMatch = async (matchId) => {
  const response = await api.delete(`/matches/${matchId}`)
  return response.data
}

// ==========================================
// CHAT (Чат)
// ==========================================

export const getChatHistory = async (userId) => {
  const response = await api.get(`/chat/history/${userId}`)
  return response.data
}

// ==========================================
// ACTIVITIES (Активности / Мероприятия)
// ==========================================

export const getActivities = async (filters = {}) => {
  const params = new URLSearchParams()
  if (filters.sport) params.append('sport', filters.sport)
  if (filters.city) params.append('city', filters.city)
  params.append('page', filters.page || 1)
  params.append('limit', filters.limit || 10)
  
  const response = await api.get(`/activities?${params.toString()}`)
  return response.data
}

export const getMyActivities = async (filters = {}) => {
  const params = new URLSearchParams()
  params.append('page', filters.page || 1)
  params.append('limit', filters.limit || 10)
  
  const response = await api.get(`/activities/my?${params.toString()}`)
  return response.data
}

export const getJoinedActivities = async (filters = {}) => {
  const params = new URLSearchParams()
  params.append('page', filters.page || 1)
  params.append('limit', filters.limit || 10)
  
  const response = await api.get(`/activities/joined?${params.toString()}`)
  return response.data
}
export const getChatHistory = async (userId, page = 1, limit = 20) => {
  const response = await api.get(`/chat/history/${userId}?page=${page}&limit=${limit}`)
  return response.data
}