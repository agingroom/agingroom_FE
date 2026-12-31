import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import MobileLayout from './components/layout/MobileLayout'
import EmailLoginPage from './pages/auth/EmailLoginPage'
import EmailSignupPage from './pages/auth/EmailSignupPage'
import LinkExpiredPage from './pages/auth/LinkExpiredPage'
import LoginPage from './pages/auth/LoginPage'
import NewPasswordPage from './pages/auth/NewPasswordPage'
import PasswordResetPage from './pages/auth/PasswordResetPage'
import ResetLinkExpiredPage from './pages/auth/ResetLinkExpiredPage'
import CategoriesPage from './pages/auth/signup/CategoriesPage'
import ProfilePage from './pages/auth/signup/ProfilePage'
import SignupLayout from './pages/auth/signup/SignupLayout'
import TermsPage from './pages/auth/signup/TermsPage'
import VerifyEmailPage from './pages/auth/VerifyEmailPage'
import ComponentsPreview from './pages/ComponentsPreview'
import OnboardingPage from './pages/OnboardingPage'
import PlaceholderPage from './pages/PlaceholderPage'
import { isOnboardingDone } from './utils/onboarding'

const StartRedirect = () => <Navigate to={isOnboardingDone() ? '/login' : '/onboarding'} replace />

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route element={<MobileLayout />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/login/email" element={<EmailLoginPage />} />
        <Route path="/signup/email" element={<EmailSignupPage />} />
        <Route path="/signup/verify" element={<VerifyEmailPage />} />
        <Route path="/signup/expired" element={<LinkExpiredPage />} />
        <Route element={<SignupLayout />}>
          <Route path="/signup/terms" element={<TermsPage />} />
          <Route path="/signup/profile" element={<ProfilePage />} />
          <Route path="/signup/categories" element={<CategoriesPage />} />
        </Route>
        <Route path="/password/reset" element={<PasswordResetPage />} />
        <Route path="/password/new" element={<NewPasswordPage />} />
        <Route path="/password/expired" element={<ResetLinkExpiredPage />} />
        <Route path="/home" element={<PlaceholderPage title="홈" />} />
      </Route>
      <Route path="/components" element={<ComponentsPreview />} />
      <Route path="*" element={<StartRedirect />} />
    </Routes>
  </BrowserRouter>
)

export default App
