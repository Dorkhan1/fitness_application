import api from '../../../shared/api/instance'

export const getSuggestions = async (filters = {}) => {
  const params = new URLSearchParams()
  if (filters.sport) params.append('sport', filters.sport)
  if (filters.level) params.append('fitness_level', filters.level)
  if (filters.name) params.append('name', filters.name)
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