import api from '../../../shared/api/instance'

export const getWorkoutPlan = async () => {
  const response = await api.get('/ai/workout-plan')
  return response.data
}

export const getNutritionPlan = async () => {
  const response = await api.get('/ai/nutrition-plan')
  return response.data
}

export const sendAiMessage = async (message) => {
  const response = await api.post('/ai/chat', { message })
  return response.data
}