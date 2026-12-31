import { useCallback, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { resendByExpiredLink, type ResendWait } from '../../api/auth'
import { ERROR, isApiError } from '../../api/error'
import { Button, Header, NetworkErrorModal, Toast } from '../../components/common'
import { useSignupStore } from '../../stores/signupStore'

/** 1-5g 인증 링크 만료. 메일의 링크(/signup/expired?token=...)로 들어온다 */
const LinkExpiredPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [networkError, setNetworkError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const handleResend = async () => {
    setLoading(true)
    try {
      const result = await resendByExpiredLink(searchParams.get('token') ?? '')
      useSignupStore.getState().startSignup(result)
      navigate('/signup/verify', { replace: true })
    } catch (err) {
      setLoading(false)
      if (isApiError(err, ERROR.RESEND_TOO_SOON)) {
        setToast(`${(err.data as ResendWait).resendAvailableIn}초 뒤에 다시 보낼 수 있어요`)
      } else if (isApiError(err, ERROR.ALREADY_VERIFIED)) navigate('/signup/verified', { replace: true })
      else if (isApiError(err, ERROR.RESEND_TOKEN_INVALID, ERROR.SIGNUP_TOKEN_MISSING, ERROR.SIGNUP_EXPIRED)) {
        navigate('/signup/invalid', { replace: true })
      } else setNetworkError(true)
    }
  }

  return (
    <>
      <Header title="이메일 인증" onBack={() => navigate('/login')} />
      <main className="flex flex-1 flex-col px-5 pt-4 pb-8.5 text-center">
        <h2 className="text-2xl/[1.45] font-bold">링크가 만료됐어요</h2>
        <p className="mt-6 text-sm/[1.45] text-ink-desc">
          인증 링크는 발송 후 1시간 동안만 유효해요.
          <br />새 인증 메일을 받아 가입을 계속해 주세요.
        </p>
        <Button className="mt-auto" loading={loading} onClick={handleResend}>
          인증 메일 다시 보내기
        </Button>
      </main>
      <NetworkErrorModal open={networkError} onRetry={handleResend} onClose={() => setNetworkError(false)} />
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default LinkExpiredPage
