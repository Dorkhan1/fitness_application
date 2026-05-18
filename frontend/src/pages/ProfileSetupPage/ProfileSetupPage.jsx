import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../shared/api/instance'
import SportBackground from '../../shared/ui/SportBackground'

const SPORTS = ['tennis', 'running', 'football', 'basketball', 'swimming', 'cycling', 'boxing', 'volleyball']
const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const inputStyle = {
  width: '100%',
  backgroundColor: 'var(--bg-input)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '0 16px',
  height: '44px',
  color: 'var(--text-primary)',
  fontSize: '14px',
  outline: 'none',
  transition: 'border-color 0.2s ease',
}

const ProfileSetupPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    age: '',
    gender: '',
    city: '',
    bio: '',
    fitness_level: 'beginner',
    sports: [],
    availability: [],
    weight: '',
    height: '',
    goal: '',
  })

  const toggleItem = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(i => i !== value)
        : [...prev[field], value]
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/profile', {
        ...form,
        age: Number(form.age),
        weight: Number(form.weight),
        height: Number(form.height),
        sports: form.sports.join(','),
        availability: form.availability.join(','),
      })
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10 py-12 px-4">
        <div className="max-w-xl mx-auto">

          {/* Header */}
          <div className="flex items-center gap-2 mb-10 anim-fade-down">
            <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span style={{ color: 'var(--text-primary)' }} className="font-medium text-sm">FitMatch</span>
          </div>

          <h1 style={{ color: 'var(--text-primary)' }} className="text-2xl font-medium mb-1 anim-fade-up delay-1">
            Set up your profile
          </h1>
          <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-8 anim-fade-up delay-2">
            Tell us about yourself to find the best partners
          </p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6 anim-scale-in">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Name */}
            <div className="grid grid-cols-2 gap-4 anim-fade-up delay-2">
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  First name
                </label>
                <input
                  type="text"
                  value={form.first_name}
                  onChange={e => setForm({...form, first_name: e.target.value})}
                  placeholder="John"
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Last name
                </label>
                <input
                  type="text"
                  value={form.last_name}
                  onChange={e => setForm({...form, last_name: e.target.value})}
                  placeholder="Smith"
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Age & Gender */}
            <div className="grid grid-cols-2 gap-4 anim-fade-up delay-3">
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Age
                </label>
                <input
                  type="number"
                  value={form.age}
                  onChange={e => setForm({...form, age: e.target.value})}
                  placeholder="25"
                  min="16"
                  max="80"
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Gender
                </label>
                <select
                  value={form.gender}
                  onChange={e => setForm({...form, gender: e.target.value})}
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                >
                  <option value="" disabled hidden>Select...</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            {/* City */}
            <div className="anim-fade-up delay-3">
              <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                City
              </label>
              <input
                type="text"
                value={form.city}
                onChange={e => setForm({...form, city: e.target.value})}
                placeholder="Your city"
                required
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            {/* Weight & Height */}
            <div className="grid grid-cols-2 gap-4 anim-fade-up delay-4">
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={form.weight}
                  onChange={e => setForm({...form, weight: e.target.value})}
                  placeholder="70"
                  min="30"
                  max="200"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={form.height}
                  onChange={e => setForm({...form, height: e.target.value})}
                  placeholder="175"
                  min="100"
                  max="250"
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                  onBlur={e => e.target.style.borderColor = 'var(--border)'}
                />
              </div>
            </div>

            {/* Fitness level */}
            <div className="anim-fade-up delay-4">
              <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-3">
                Fitness level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {['beginner', 'intermediate', 'advanced'].map(level => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm({...form, fitness_level: level})}
                    className="h-11 rounded-lg text-sm font-medium capitalize transition-all hover:scale-[1.02]"
                    style={{
                      backgroundColor: form.fitness_level === level ? '#E07B39' : 'var(--bg-input)',
                      border: `1px solid ${form.fitness_level === level ? '#E07B39' : 'var(--border)'}`,
                      color: form.fitness_level === level ? 'white' : 'var(--text-muted)',
                    }}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Sports */}
            <div className="anim-fade-up delay-5">
              <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-3">
                Sports
                <span style={{ color: 'var(--text-dim)' }} className="ml-2 normal-case">
                  — pick all you enjoy
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {SPORTS.map(sport => (
                  <button
                    key={sport}
                    type="button"
                    onClick={() => toggleItem('sports', sport)}
                    className="px-4 h-9 rounded-full text-sm capitalize transition-all hover:scale-105"
                    style={{
                      backgroundColor: form.sports.includes(sport) ? '#E07B39' : 'var(--bg-input)',
                      border: `1px solid ${form.sports.includes(sport) ? '#E07B39' : 'var(--border)'}`,
                      color: form.sports.includes(sport) ? 'white' : 'var(--text-muted)',
                    }}
                  >
                    {sport}
                  </button>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div className="anim-fade-up delay-5">
              <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-3">
                Availability
                <span style={{ color: 'var(--text-dim)' }} className="ml-2 normal-case">
                  — when can you train?
                </span>
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS.map(day => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleItem('availability', day)}
                    className="px-4 h-9 rounded-full text-sm capitalize transition-all hover:scale-105"
                    style={{
                      backgroundColor: form.availability.includes(day) ? '#E07B39' : 'var(--bg-input)',
                      border: `1px solid ${form.availability.includes(day) ? '#E07B39' : 'var(--border)'}`,
                      color: form.availability.includes(day) ? 'white' : 'var(--text-muted)',
                    }}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Goal */}
            <div className="anim-fade-up delay-6">
              <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                Goal
              </label>
              <input
                type="text"
                value={form.goal}
                onChange={e => setForm({...form, goal: e.target.value})}
                placeholder="e.g. lose weight, build strength, run a marathon"
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            {/* Bio */}
            <div className="anim-fade-up delay-6">
              <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                Bio
              </label>
              <textarea
                value={form.bio}
                onChange={e => setForm({...form, bio: e.target.value})}
                placeholder="Tell others a bit about yourself and what kind of training partner you're looking for..."
                rows={3}
                style={{
                  ...inputStyle,
                  height: 'auto',
                  padding: '12px 16px',
                  resize: 'none',
                }}
                onFocus={e => e.target.style.borderColor = 'rgba(224,123,57,0.5)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 text-white font-medium text-sm rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed anim-fade-up delay-7"
              style={{ background: 'linear-gradient(to right, #E07B39, #c96d2e)' }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                  </svg>
                  Saving...
                </span>
              ) : 'Complete setup →'}
            </button>

          </form>
        </div>
      </div>
    </div>
  )
}

export default ProfileSetupPage