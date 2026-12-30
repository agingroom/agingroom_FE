import { useCallback, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { checkVerified, resendVerification } from '../../api/auth'
import { Button, Header, NetworkErrorModal, Toast } from '../../components/common'

const RESEND_WAIT_SECONDS = 60

interface VerifyState {
  email: string
  /** 인증 메일을 마지막으로 보낸 시각(ms). 새로고침해도 재발송 대기가 유지된다 */
  sentAt: number
}

/** 1-5c 인증 메일 확인 */
const VerifyEmailPage = () => {
  const navigate = useNavigate()
  const state = useLocation().state as VerifyState | null
  const [toast, setToast] = useState<string | null>(null)
  const [retry, setRetry] = useState<'resend' | 'check' | null>(null)
  const [checking, setChecking] = useState(false)
  const [resending, setResending] = useState(false)
  const closeToast = useCallback(() => setToast(null), [])

  // 주소로 바로 들어오면 어떤 이메일인지 알 수 없다
  if (!state?.email) return <Navigate to="/signup/email" replace />
  const { email, sentAt } = state

  const handleResend = async () => {
    const waitSeconds = Math.ceil(RESEND_WAIT_SECONDS - (Date.now() - sentAt) / 1000)
    if (waitSeconds > 0) {
      setToast(`${waitSeconds}초 뒤에 다시 보낼 수 있어요`)
      return
    }

    setResending(true)
    try {
      await resendVerification(email)
      navigate('/signup/verify', { replace: true, state: { email, sentAt: Date.now() } })
      setToast('인증 메일을 다시 보냈어요')
    } catch {
      setRetry('resend')
    } finally {
      setResending(false)
    }
  }

  const handleComplete = async () => {
    setChecking(true)
    try {
      if (await checkVerified(email)) navigate('/signup/terms', { replace: true })
      else setToast('아직 인증되지 않았어요. 메일 속 링크를 눌러 주세요')
    } catch {
      setRetry('check')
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
