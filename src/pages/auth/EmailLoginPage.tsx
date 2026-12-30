import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, LoginFailedError } from '../../api/auth'
import { Button, Header, Input } from '../../components/common'

const MAX_FAIL_COUNT = 5

/** 1-5a 이메일 로그인, 1-5e 입력 오류 */
const EmailLoginPage = () => {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const canSubmit = email.trim() !== '' && password !== ''

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!canSubmit || loading) return

    setError('')
    setLoading(true)
    try {
      await login({ email: email.trim(), password })
      navigate('/home', { replace: true })
    } catch (err) {
      setError(
        err instanceof LoginFailedError
          ? `이메일 또는 비밀번호를 확인해 주세요 (${err.failCount}/${MAX_FAIL_COUNT}회)`
          : '로그인하지 못했어요. 잠시 후 다시 시도해 주세요',
      )
    } finally {
      setLoading(false)
    }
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
    </>
  )
}

export default EmailLoginPage
