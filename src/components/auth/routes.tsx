import { Navigate, Outlet } from 'react-router-dom'
import { restoreSession } from '../../api/auth'
import { useAuthStore } from '../../stores/authStore'
import { isOnboardingDone } from '../../utils/onboarding'
import { NetworkErrorModal } from '../common'

const getGuestStart = () => (isOnboardingDone() ? '/login' : '/onboarding')

/** 자동 로그인을 확인하는 동안 보여줄 화면. 확인하지 못했으면 다시 시도할 수 있게 한다 */
const SessionCheck = () => {
  const status = useAuthStore((state) => state.status)
  const setStatus = useAuthStore((state) => state.setStatus)

  return (
    <NetworkErrorModal
      open={status === 'error'}
      onRetry={() => {
        setStatus('checking')
        restoreSession()
      }}
      onClose={() => setStatus('guest')}
    />
  )
}

/** 로그인해야 볼 수 있는 화면을 감싼다 (정책 PERM-01) */
export const MemberRoute = () => {
  const { status, expired } = useAuthStore()

  if (status === 'member') return <Outlet />
  if (status === 'guest') {
    return expired ? (
      <Navigate to="/login" replace state={{ toast: '다시 로그인해 주세요' }} />
    ) : (
      <Navigate to={getGuestStart()} replace />
    )
  }
  return <SessionCheck />
}

/** 온보딩·로그인 화면을 감싼다. 이미 로그인했으면 홈으로 보낸다 */
export const GuestRoute = () => {
  const status = useAuthStore((state) => state.status)

  if (status === 'member') return <Navigate to="/home" replace />
  if (status === 'guest') return <Outlet />
  return <SessionCheck />
}
