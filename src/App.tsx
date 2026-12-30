import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MobileLayout from './components/layout/MobileLayout'
import EmailLoginPage from './pages/auth/EmailLoginPage'
import EmailSignupPage from './pages/auth/EmailSignupPage'
import LinkExpiredPage from './pages/auth/LinkExpiredPage'
import LoginPage from './pages/auth/LoginPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ComponentsPreview from './pages/ComponentsPreview'
import PlaceholderPage from './pages/PlaceholderPage'

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<MobileLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/email" element={<EmailLoginPage />} />
        <Route path="/signup/email" element={<EmailSignupPage />} />
        <Route path="/signup/verify" element={<VerifyEmailPage />} />
        <Route path="/signup/expired" element={<LinkExpiredPage />} />
        <Route path="/signup/terms" element={<PlaceholderPage title="약관 동의" />} />
        <Route path="/password/reset" element={<PlaceholderPage title="비밀번호 찾기" />} />
        <Route path="/home" element={<PlaceholderPage title="홈" />} />
      </Route>
      <Route path="/components" element={<ComponentsPreview />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  </BrowserRouter>
)

export default App
