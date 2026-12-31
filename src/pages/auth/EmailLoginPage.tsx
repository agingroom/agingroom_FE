import { useCallback, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login, LoginFailedError, LoginLockedError, SuspendedAccountError } from '../../api/auth'
import { Button, Header, Input, Modal, NetworkErrorModal, Toast } from '../../components/common'
import { INQUIRY_FORM_URL } from '../../constants/links'
import { useCountdown, type Countdown } from '../../hooks/useCountdown'

const MAX_FAIL_COUNT = 5

const formatRemaining = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  return minutes > 0 ? `${minutes}분 ${seconds % 60}초` : `${seconds}초`
}

/** 1-5a 이메일 로그인, 1-5e 입력 오류 */
const EmailLoginPage = () => {
  const navigate = useNavigate()
  // 비밀번호를 바꾸고 돌아왔을 때처럼, 다른 화면이 안내 문구를 넘겨줄 수 있다
  const state = useLocation().state as { toast?: string } | null
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [suspended, setSuspended] = useState<SuspendedAccountError | null>(null)
  const [networkError, setNetworkError] = useState(false)
  const [toast, setToast] = useState<string | null>(state?.toast ?? null)
  const [lock, setLock] = useState<(Countdown & { email: string }) | null>(null)
  const closeToast = useCallback(() => {
    setToast(null)
    // 새로고침했을 때 같은 안내가 다시 뜨지 않게 지운다
    navigate('/login/email', { replace: true, state: null })
  }, [navigate])

  const lockSeconds = useCountdown(lock)
  // 잠긴 이메일이 아니면 다른 계정으로는 로그인할 수 있다
  const isLocked = lockSeconds > 0 && lock?.email === email.trim()
  const canSubmit = email.trim() !== '' && password !== '' && !isLocked

  const submit = async () => {
    if (!canSubmit || loading) return

    setError('')
    setLoading(true)
    try {
      await login({ email: email.trim(), password })
      navigate('/home', { replace: true })
    } catch (err) {
      if (err instanceof LoginFailedError) {
        setError(`이메일 또는 비밀번호를 확인해 주세요 (${err.failCount}/${MAX_FAIL_COUNT}회)`)
      } else if (err instanceof LoginLockedError) {
        const startAt = Date.now()
        setLock({ email: email.trim(), startAt, endAt: startAt + err.retryAfterSeconds * 1000 })
      } else if (err instanceof SuspendedAccountError) setSuspended(err)
      else setNetworkError(true)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit()
  }

  const handleInquiry = () => {
    setSuspended(null)
    if (INQUIRY_FORM_URL) window.open(INQUIRY_FORM_URL, '_blank', 'noopener,noreferrer')
    else setToast('문의 방법은 준비 중이에요')
  }

  const lockMessage = (
    <>
      {/* 스크린리더가 1초마다 읽지 않게, 바뀌는 시간은 숨기고 한 번만 알린다 */}
      <span className="sr-only">로그인에 {MAX_FAIL_COUNT}회 실패해서 잠시 로그인할 수 없어요</span>
      <span aria-hidden>
        로그인에 {MAX_FAIL_COUNT}회 실패했어요. {formatRemaining(lockSeconds)} 후 다시 시도해 주세요
      </span>
    </>
  )

  return (
    <>
      <Header title="이메일 로그인" onBack={() => navigate('/login')} />
      <form noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col px-5 pt-4 pb-8.5">
        <div className="flex flex-col gap-6">
          <Input
            label="이메일"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setError('')
            }}
          />
          <Input
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호 입력"
            value={password}
            error={isLocked ? lockMessage : error}
            onChange={(e) => {
              setPassword(e.target.value)
              setError('')
            }}
          />
        </div>
        <div className="mt-3 flex items-center justify-center text-xs/none text-ink-sub">
          <Link to="/password/reset" className="p-3">비밀번호 찾기</Link>
          <span aria-hidden>|</span>
          <Link to="/signup/email" className="p-3">이메일로 회원가입</Link>
        </div>
        <Button type="submit" className="mt-auto" disabled={!canSubmit} loading={loading}>
          로그인
        </Button>
      </form>
      {/* 1-8 이용 제한 계정 */}
      <Modal
        open={suspended !== null}
        title="이용이 제한된 계정이에요"
        description={
          suspended
            ? `운영 정책 위반(${suspended.reason})으로 ${suspended.until}까지 서비스를 이용할 수 없어요.`
            : undefined
        }
        cancelText="문의하기"
        confirmText="확인"
        onCancel={handleInquiry}
        onConfirm={() => setSuspended(null)}
        onClose={() => setSuspended(null)}
      />
      <NetworkErrorModal open={networkError} onRetry={submit} onClose={() => setNetworkError(false)} />
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default EmailLoginPage
