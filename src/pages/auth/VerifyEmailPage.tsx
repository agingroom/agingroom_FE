import { useCallback, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { getVerification, resendVerification, type ResendWait } from '../../api/auth'
import { ERROR, isApiError } from '../../api/error'
import { Button, Header, NetworkErrorModal, Toast } from '../../components/common'
import { useRestartSignup } from '../../hooks/useRestartSignup'
import { useSignupStore } from '../../stores/signupStore'

const getWaitMessage = (seconds: number) => `${seconds}초 뒤에 다시 보낼 수 있어요`

/** 1-5c 인증 메일 확인 */
const VerifyEmailPage = () => {
  const navigate = useNavigate()
  const restartSignup = useRestartSignup()
  const { signupToken, email, resendAt, startSignup, setResendWait } = useSignupStore()
  const [toast, setToast] = useState<string | null>(null)
  const [retry, setRetry] = useState<'resend' | 'check' | null>(null)
  const [checking, setChecking] = useState(false)
  const [resending, setResending] = useState(false)
  const closeToast = useCallback(() => setToast(null), [])

  // 주소로 바로 들어오면 어떤 이메일인지 알 수 없다
  if (!signupToken || !email) return <Navigate to="/signup/email" replace />

  const handleResend = async () => {
    const waitSeconds = Math.ceil((resendAt - Date.now()) / 1000)
    if (waitSeconds > 0) {
      setToast(getWaitMessage(waitSeconds))
      return
    }

    setResending(true)
    try {
      const { resendAvailableIn, ...result } = await resendVerification(signupToken)
      startSignup({ signupToken: result.signupToken, email, resendAvailableIn })
      setToast('인증 메일을 다시 보냈어요')
    } catch (err) {
      if (isApiError(err, ERROR.RESEND_TOO_SOON)) {
        const { resendAvailableIn } = err.data as ResendWait
        setResendWait(resendAvailableIn)
        setToast(getWaitMessage(resendAvailableIn))
      } else if (isApiError(err, ERROR.ALREADY_VERIFIED)) {
        setToast('이미 인증했어요. 인증 완료 버튼을 눌러 주세요')
      } else if (!restartSignup(err)) setRetry('resend')
    } finally {
      setResending(false)
    }
  }

  const handleComplete = async () => {
    setChecking(true)
    try {
      const { verified, nextStep } = await getVerification(signupToken)
      if (!verified) setToast('아직 인증되지 않았어요. 메일 속 링크를 눌러 주세요')
      else if (nextStep === 'LOGIN') {
        // 만료된 링크에서 다시 보낸 경우. 로그인하면 약관 동의부터 이어진다
        navigate('/login/email', { replace: true, state: { toast: '이메일 인증이 완료됐어요' } })
      } else navigate('/signup/terms', { replace: true })
    } catch (err) {
      if (!restartSignup(err)) setRetry('check')
    } finally {
      setChecking(false)
    }
  }

  return (
    <>
      <Header title="이메일 인증" onBack={() => navigate('/signup/email')} />
      <main className="flex flex-1 flex-col px-5 pt-4 pb-8.5 text-center">
        <h2 className="text-2xl/[1.45] font-bold">메일함을 확인해 주세요</h2>
        <p className="mt-6 text-sm/[1.45] break-words text-ink-desc">
          {email}으로 인증 메일을 보냈어요.
          <br />
          메일 속 링크를 누르면 가입이 계속돼요.
        </p>
        <p className="mt-6 text-xs/3.5 text-point">
          메일이 오지 않았나요?{' '}
          <button type="button" disabled={resending} onClick={handleResend} className="relative underline after:absolute after:-inset-3">
            인증 메일 다시 보내기
          </button>
        </p>
        <Button className="mt-auto" loading={checking} onClick={handleComplete}>
          인증 완료했어요
        </Button>
      </main>
      <NetworkErrorModal
        open={retry !== null}
        onRetry={retry === 'resend' ? handleResend : handleComplete}
        onClose={() => setRetry(null)}
      />
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default VerifyEmailPage
