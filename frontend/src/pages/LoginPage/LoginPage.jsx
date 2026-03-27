import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import { loginUser } from '../../features/auth/api/authApi'
import SportBackground from '../../shared/ui/SportBackground'

const LoginPage = () => {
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
      const data = await loginUser(email, password)
      login(data.token, data.user)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка входа')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#141414] relative">
      <SportBackground />
      <div className="relative z-10 min-h-screen flex">

        {/* Левая панель */}
        <div className="hidden lg:flex flex-1 flex-col justify-center items-center bg-[#111111] p-12 relative anim-fade-right">
          <div className="absolute top-8 left-8 flex items-center gap-2">
            <div className="w-7 h-7 bg-[#E07B39] rounded-md flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M13 10V3L4 14h7v7l9-11h-7z"/>
              </svg>
            </div>
            <span className="text-white font-medium text-sm">FitMatch</span>
          </div>

          <div className="text-center max-w-xs anim-scale-in delay-2">
            <div className="w-16 h-16 bg-[#E07B39]/10 rounded-full flex items-center justify-center mx-auto mb-6 pulse-orange">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#E07B39" strokeWidth="1.8">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <h2 className="text-white text-xl font-medium mb-3">Find your workout partner</h2>
            <p className="text-[#666] text-sm leading-relaxed">
              Connect with athletes in your city. Match by sport, level and schedule.
            </p>
          </div>

          <div className="absolute bottom-8 flex gap-8 anim-fade-up delay-4">
            <div className="text-center">
              <p className="text-[#E07B39] text-lg font-medium">2.4k+</p>
              <p className="text-[#444] text-xs mt-1">Athletes</p>
            </div>
            <div className="w-px bg-[#2a2a2a]"></div>
            <div className="text-center">
              <p className="text-[#E07B39] text-lg font-medium">12</p>
              <p className="text-[#444] text-xs mt-1">Sports</p>
            </div>
            <div className="w-px bg-[#2a2a2a]"></div>
            <div className="text-center">
              <p className="text-[#E07B39] text-lg font-medium">5</p>
              <p className="text-[#444] text-xs mt-1">Cities</p>
            </div>
          </div>
        </div>

        {/* Правая панель — форма */}
        <div className="flex-1 flex flex-col justify-center px-8 sm:px-16 lg:px-20 anim-fade-left">
          <div className="max-w-sm w-full mx-auto">

            <h1 className="text-white text-2xl font-medium mb-1 anim-fade-up delay-1">
              Welcome back
            </h1>
            <p className="text-[#666] text-sm mb-8 anim-fade-up delay-2">
              Sign in to your account
            </p>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-6 anim-scale-in">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5 anim-fade-up delay-3">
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
                className="w-full h-11 bg-[#E07B39] hover:bg-[#c96d2e] text-white font-medium text-sm rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
                      <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
                    </svg>
                    Входим...
                  </span>
                ) : 'Sign in'}
              </button>
            </form>

            <div className="flex items-center gap-3 my-6 anim-fade-up delay-4">
              <div className="flex-1 h-px bg-[#2a2a2a]"></div>
              <span className="text-[#444] text-xs">or</span>
              <div className="flex-1 h-px bg-[#2a2a2a]"></div>
            </div>

            <p className="text-center text-sm text-[#555] anim-fade-up delay-5">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#E07B39] hover:text-[#c96d2e] transition-colors">
                Sign up
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage