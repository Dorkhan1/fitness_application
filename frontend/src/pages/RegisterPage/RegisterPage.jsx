import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { registerUser } from '../../features/auth/api/authApi'
import SportBackground from '../../shared/ui/SportBackground'

const RegisterPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [focusedField, setFocusedField] = useState(null) // ← для подсветки

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await registerUser(email, password)
      login(data)
      navigate('/profile/setup')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration error')
    } finally {
      setLoading(false)
    }
  }

  const getFieldStyle = (field) => ({
    backgroundColor: 'var(--bg-input)',
    border: `1px solid ${focusedField === field ? 'rgba(224,123,57,0.6)' : 'var(--border)'}`,
    boxShadow: focusedField === field ? '0 0 0 3px rgba(224,123,57,0.08)' : 'none',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  })

  return (
    <div className="min-h-screen relative" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <SportBackground />
      <div className="relative z-10 min-h-screen flex">

        {/* Левая панель */}
        <div
          className="hidden lg:flex flex-1 flex-col justify-center items-center p-12 relative anim-fade-right"
          style={{ backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border)' }}
        >
          {/* Logo */}
          <div className="absolute top-8 left-8 flex items-center gap-2">
            <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span style={{ color: 'var(--text-primary)' }} className="font-medium text-sm">FitMatch</span>
          </div>

          {/* Center content */}
          <div className="text-center max-w-xs anim-scale-in delay-2">
            <div className="w-16 h-16 bg-[#E07B39]/10 rounded-full flex items-center justify-center mx-auto mb-6 pulse-orange">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="1.8">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <h2 style={{ color: 'var(--text-primary)' }} className="text-xl font-medium mb-3">
              Start your fitness journey
            </h2>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm leading-relaxed">
              Create your profile, pick your sports and find the perfect training partner.
            </p>
          </div>

          {/* Steps */}
          <div className="absolute bottom-8 flex flex-col gap-4 anim-fade-up delay-4">
            {[
              { num: '1', text: 'Create account' },
              { num: '2', text: 'Set up profile' },
              { num: '3', text: 'Find partners' },
            ].map(step => (
              <div key={step.num} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-full bg-[#E07B39] flex items-center justify-center shrink-0">
                  <span className="text-white text-xs font-medium">{step.num}</span>
                </div>
                <span style={{ color: 'var(--text-muted)' }} className="text-sm">{step.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Правая панель — форма */}
        <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-20 anim-fade-left">
          <div className="max-w-sm w-full mx-auto">

            <h1 style={{ color: 'var(--text-primary)' }} className="text-2xl font-medium mb-1 anim-fade-up delay-1">
              Create account
            </h1>
            <p style={{ color: 'var(--text-muted)' }} className="text-sm mb-8 anim-fade-up delay-2">
              Join FitMatch today
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6 anim-scale-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 anim-fade-up delay-3">

              {/* Email */}
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Email
                </label>
                <div className="rounded-lg px-4 h-11 flex items-center gap-3" style={getFieldStyle('email')}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                    stroke={focusedField === 'email' ? '#E07B39' : 'var(--text-muted)'}
                    strokeWidth="1.8" style={{ transition: 'stroke 0.2s', flexShrink: 0 }}>
                    <rect x="2" y="4" width="20" height="16" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="yourname@gmail.com"
                    required
                    className="flex-1 bg-transparent text-sm outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  {/* Галочка если заполнено */}
                  {email && email.includes('@') && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4CAF82" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                  )}
                </div>
              </div>

              {/* Password */}
              <div>
                <label style={{ color: 'var(--text-muted)' }} className="block text-xs uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="rounded-lg px-4 h-11 flex items-center gap-3" style={getFieldStyle('password')}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                    stroke={focusedField === 'password' ? '#E07B39' : 'var(--text-muted)'}
                    strokeWidth="1.8" style={{ transition: 'stroke 0.2s', flexShrink: 0 }}>
                    <rect x="3" y="11" width="18" height="11" rx="2"/>
                    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                  </svg>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Minimum 8 characters"
                    required
                    className="flex-1 bg-transparent text-sm outline-none"
                    style={{ color: 'var(--text-primary)' }}
                  />
                  {/* Кнопка показать/скрыть пароль */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    style={{ color: 'var(--text-dim)', flexShrink: 0 }}
                    className="hover:text-[#E07B39] transition-colors"
                  >
                    {showPassword ? (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                        <line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    ) : (
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                        <circle cx="12" cy="12" r="3"/>
                      </svg>
                    )}
                  </button>
                </div>

                {/* Индикатор силы пароля */}
                {password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map(i => (
                        <div
                          key={i}
                          className="h-1 flex-1 rounded-full transition-all duration-300"
                          style={{
                            backgroundColor:
                              password.length < 6 && i <= 1 ? '#E05555' :
                              password.length < 8 && i <= 2 ? '#E07B39' :
                              password.length >= 8 && i <= 3 ? '#4CAF82' :
                              password.length >= 10 && i <= 4 ? '#4CAF82' :
                              'var(--border)',
                          }}
                        />
                      ))}
                    </div>
                    <p style={{
                      color:
                        password.length < 6 ? '#E05555' :
                        password.length < 8 ? '#E07B39' :
                        '#4CAF82',
                      fontSize: '11px',
                    }}>
                      {password.length < 6 ? 'Too short' :
                       password.length < 8 ? 'Almost there' :
                       password.length >= 10 ? 'Strong password' :
                       'Good password'}
                    </p>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 text-white font-medium text-sm rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(to right, #E07B39, #c96d2e)' }}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Creating account...
                  </span>
                ) : 'Create account →'}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6 anim-fade-up delay-4">
              <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }}></div>
              <span style={{ color: 'var(--text-dim)' }} className="text-xs">or</span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'var(--border)' }}></div>
            </div>

            <p style={{ color: 'var(--text-muted)' }} className="text-center text-sm anim-fade-up delay-5">
              Already have an account?{' '}
              <Link to="/login" className="text-[#E07B39] hover:text-[#c96d2e] transition-colors font-medium">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage