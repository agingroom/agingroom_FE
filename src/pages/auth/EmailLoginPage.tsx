import { useCallback, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, LoginFailedError, SuspendedAccountError } from '../../api/auth'
import { Button, Header, Input, Modal, NetworkErrorModal, Toast } from '../../components/common'

const MAX_FAIL_COUNT = 5

/** 1-5a 이메일 로그인, 1-5e 입력 오류 */
const EmailLoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [suspended, setSuspended] = useState<SuspendedAccountError | null>(null)
  const [networkError, setNetworkError] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const canSubmit = email.trim() !== '' && password !== ''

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
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="비밀번호"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호 입력"
            value={password}
            error={error}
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
        // TODO: 문의 방법이 정해지면 연결한다
        onCancel={() => {
          setSuspended(null)
          setToast('문의 방법은 준비 중이에요')
        }}
        onConfirm={() => setSuspended(null)}
        onClose={() => setSuspended(null)}
      />
      <NetworkErrorModal open={networkError} onRetry={submit} onClose={() => setNetworkError(false)} />
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default EmailLoginPage
