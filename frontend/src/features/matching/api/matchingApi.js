import api from '../../../shared/api/instance'

export const getSuggestions = async (filters = {}) => {
  const params = new URLSearchParams()
  if (filters.sport) params.append('sport', filters.sport)
  if (filters.level) params.append('fitness_level', filters.level)
  const response = await api.get(`/match/suggestions?${params.toString()}`)
  return response.data
}