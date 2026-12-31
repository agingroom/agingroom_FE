import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, type LoginFailure, type Suspension } from '../../api/auth'
import { ERROR, isApiError } from '../../api/error'
import SuspendedModal from '../../components/auth/SuspendedModal'
import { Button, Header, Input, NetworkErrorModal, Toast } from '../../components/common'
import { useCountdown, type Countdown } from '../../hooks/useCountdown'
import { useLocationToast } from '../../hooks/useLocationToast'
import { useLoginResult } from '../../hooks/useLoginResult'

const MAX_FAIL_COUNT = 5

const formatRemaining = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  return minutes > 0 ? `${minutes}분 ${seconds % 60}초` : `${seconds}초`
}

/** 1-5a 이메일 로그인, 1-5e 입력 오류 */
const EmailLoginPage = () => {
  const navigate = useNavigate()
  const handleResult = useLoginResult()
  const { toast, closeToast } = useLocationToast()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [suspension, setSuspension] = useState<Suspension | null>(null)
  const [networkError, setNetworkError] = useState(false)
  const [lock, setLock] = useState<(Countdown & { email: string }) | null>(null)

  const lockSeconds = useCountdown(lock)
  // 잠긴 이메일이 아니면 다른 계정으로는 로그인할 수 있다
  const isLocked = lockSeconds > 0 && lock?.email === email.trim()
  const canSubmit = email.trim() !== '' && password !== '' && !isLocked

  const submit = async () => {
    if (!canSubmit || loading) return

    setError('')
    setLoading(true)
    try {
      handleResult(await login({ email: email.trim(), password }), email.trim())
    } catch (err) {
      if (isApiError(err, ERROR.LOGIN_FAILED)) {
        setError(`이메일 또는 비밀번호를 확인해 주세요 (${(err.data as LoginFailure).failedCount}/${MAX_FAIL_COUNT}회)`)
      } else if (isApiError(err, ERROR.LOGIN_LOCKED)) {
        const startAt = Date.now()
        const { retryAfter = 0 } = err.data as LoginFailure
        setLock({ email: email.trim(), startAt, endAt: startAt + retryAfter * 1000 })
      } else if (isApiError(err, ERROR.SUSPENDED)) setSuspension(err.data as Suspension)
      else setNetworkError(true)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    submit()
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
      <SuspendedModal suspension={suspension} onClose={() => setSuspension(null)} />
      <NetworkErrorModal open={networkError} onRetry={submit} onClose={() => setNetworkError(false)} />
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default EmailLoginPage
