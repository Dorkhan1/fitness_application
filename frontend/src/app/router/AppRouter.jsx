import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../../shared/context/AuthContext'
import LoginPage from '../../pages/LoginPage/LoginPage'
import RegisterPage from '../../pages/RegisterPage/RegisterPage'
import HomePage from '../../pages/HomePage/HomePage'
import ProfilePage from '../../pages/ProfilePage/ProfilePage'
import ActivitiesPage from '../../pages/ActivitiesPage/ActivitiesPage'
import ChatPage from '../../pages/ChatPage/ChatPage'
import ProfileSetupPage from '../../pages/ProfileSetupPage/ProfileSetupPage'
import MyProfilePage from '../../pages/MyProfilePage/MyProfilePage'
import AiPage from '../../pages/AiPage/AiPage'
import FriendsPage from '../../pages/FriendsPage/Friendspage'

const PrivateRoute = ({ children }) => {
  const { token, loading } = useAuth()
  if (loading) return <div style={{ 
    minHeight: '100vh', 
    backgroundColor: 'var(--bg-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }}>
    <div style={{ 
      width: '32px', height: '32px',
      border: '2px solid #E07B39',
      borderTopColor: 'transparent',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite'
    }} />
  </div>
  return token ? children : <Navigate to="/login" />
}

const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        <Route path="/profile/setup" element={<PrivateRoute><ProfileSetupPage /></PrivateRoute>} />
        <Route path="/profile/me" element={<PrivateRoute><MyProfilePage /></PrivateRoute>} />
        <Route path="/profile/:userId" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
        <Route path="/activities" element={<PrivateRoute><ActivitiesPage /></PrivateRoute>} />
        <Route path="/chat" element={<PrivateRoute><ChatPage /></PrivateRoute>} />
        <Route path="/friends" element={<PrivateRoute><FriendsPage /></PrivateRoute>} />
        <Route path="/ai" element={<PrivateRoute><AiPage /></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter