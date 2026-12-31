import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { restoreSession } from './api/auth'
import { GuestRoute, MemberRoute } from './components/auth/routes'
import MobileLayout from './components/layout/MobileLayout'
import EmailLoginPage from './pages/auth/EmailLoginPage'
import EmailSignupPage from './pages/auth/EmailSignupPage'
import KakaoCallbackPage from './pages/auth/KakaoCallbackPage'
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

const App = () => {
  useEffect(() => {
    restoreSession()
  }, [])

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MobileLayout />}>
          <Route element={<GuestRoute />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/login/email" element={<EmailLoginPage />} />
          </Route>
          <Route path="/login/kakao/callback" element={<KakaoCallbackPage />} />
          <Route path="/signup/email" element={<EmailSignupPage />} />
          <Route path="/signup/verify" element={<VerifyEmailPage />} />
          {/* 메일의 인증 링크를 누르면 서버가 아래 세 주소 중 하나로 보낸다 */}
          <Route
            path="/signup/verified"
            element={<Navigate to="/login/email" replace state={{ toast: '이메일 인증이 완료됐어요' }} />}
          />
          <Route
            path="/signup/invalid"
            element={<Navigate to="/signup/email" replace state={{ toast: '유효하지 않은 링크예요. 다시 가입해 주세요' }} />}
          />
          <Route path="/signup/expired" element={<LinkExpiredPage />} />
          <Route element={<SignupLayout />}>
            <Route path="/signup/terms" element={<TermsPage />} />
            <Route path="/signup/profile" element={<ProfilePage />} />
            <Route path="/signup/categories" element={<CategoriesPage />} />
          </Route>
          <Route path="/password/reset" element={<PasswordResetPage />} />
          <Route path="/password/new" element={<NewPasswordPage />} />
          <Route path="/password/expired" element={<ResetLinkExpiredPage />} />
          {/* 로그인해야 볼 수 있는 화면은 이 안에 추가한다 */}
          <Route element={<MemberRoute />}>
            <Route path="/home" element={<PlaceholderPage title="홈" />} />
          </Route>
        </Route>
        <Route path="/components" element={<ComponentsPreview />} />
        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
