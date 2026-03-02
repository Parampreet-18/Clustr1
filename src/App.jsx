import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import MainLayout from '@/components/layout/MainLayout'
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import FeedPage from '@/pages/FeedPage'

// import OtpPage from '@/pages/otpPage'

import ProfilePage from '@/pages/ProfilePage'
import ExplorePage from '@/pages/ExplorePage'
import MessagesPage from '@/pages/MessagesPage'
import LoginPage from '@/pages/LoginPage'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/feed" replace />} />
          <Route path="/feed"     element={<FeedPage />} />


          {/* <Route path="/otp" element={<OtpPage />} /> */}


          <Route path="/profile"  element={<ProfilePage />} />
          <Route path="/profile/:userId" element={<ProfilePage />} />
          <Route path="/explore"  element={<ExplorePage />} />
          <Route path="/messages" element={<MessagesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}