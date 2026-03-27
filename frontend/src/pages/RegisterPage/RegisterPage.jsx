import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { registerUser } from '../../features/auth/api/authApi'

const RegisterPage = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await registerUser(email, password)
      login(data.token, data.user)
      navigate('/profile/setup')  // после регистрации — создание профиля
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка регистрации')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#141414] flex">

      {/* Левая панель */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-center bg-[#111111] p-12 relative">
        <div className="absolute top-8 left-8 flex items-center gap-2">
          <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <span className="text-white font-medium text-sm">FitMatch</span>
        </div>

        <div className="text-center max-w-xs">
          <div className="w-16 h-16 bg-[#E07B39]/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="1.8">
              <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <h2 className="text-white text-xl font-medium mb-3">Start your fitness journey</h2>
          <p className="text-[#666] text-sm leading-relaxed">
            Create your profile, pick your sports and find the perfect training partner.
          </p>
        </div>
      </div>

      {/* Правая панель — форма */}
      <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-20">
        <div className="max-w-sm w-full mx-auto">
          <h1 className="text-white text-2xl font-medium mb-1">Create account</h1>
          <p className="text-[#666] text-sm mb-8">Join FitMatch today</p>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">
                Email
              </label>
              <div className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg px-4 h-11 flex items-center gap-3 focus-within:border-[#E07B39]/50 transition-colors">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="16" rx="2"/>
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                </svg>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="user@gmail.com"
                  required
                  className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#444]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[#888] text-xs uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="bg-[#1e1e1e] border border-[#2a2a2a] rounded-lg px-4 h-11 flex items-center gap-3 focus-within:border-[#E07B39]/50 transition-colors">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="1.8">
                  <rect x="3" y="11" width="18" height="11" rx="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="flex-1 bg-transparent text-white text-sm outline-none placeholder-[#444]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-[#E07B39] hover:bg-[#c96d2e] text-white font-medium text-sm rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Создаём аккаунт...' : 'Create account'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-[#2a2a2a]"></div>
            <span className="text-[#444] text-xs">or</span>
            <div className="flex-1 h-px bg-[#2a2a2a]"></div>
          </div>

          <p className="text-center text-sm text-[#555]">
            Already have an account?{' '}
            <Link to="/login" className="text-[#E07B39] hover:text-[#c96d2e] transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage