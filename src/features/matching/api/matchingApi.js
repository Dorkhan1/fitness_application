import api from '../../../shared/api/instance'

export const getSuggestions = async () => {
  const response = await api.get('/match/suggestions')
  return response.data
}