import { useQuery } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { changePassword, verifyResetToken } from '../../api/auth'
import { ERROR, isApiError } from '../../api/error'
import { Button, Header, Input, NetworkErrorModal } from '../../components/common'
import { useAuthStore } from '../../stores/authStore'
import { isValidPassword } from '../../utils/validation'

const PASSWORD_RULE = '영문·숫자·특수문자 포함 8~20자'

const isLinkExpired = (err: unknown) =>
  isApiError(
    err,
    ERROR.RESET_TOKEN_MISSING,
    ERROR.RESET_TOKEN_INVALID,
    ERROR.RESET_TOKEN_EXPIRED,
    ERROR.RESET_TOKEN_USED,
  )

/** 1-5h 새 비밀번호 설정, 1-5i 입력 오류. 메일의 링크(/password/new?token=...)로 들어온다 */
const NewPasswordPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  // 다 입력한 뒤에야 만료를 알게 되지 않도록 들어오자마자 확인한다
  const { error: linkError } = useQuery({
    queryKey: ['resetToken', token],
    queryFn: () => verifyResetToken(token),
    enabled: token !== '',
    staleTime: Infinity,
    gcTime: 0,
  })
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  // 입력을 마치고 칸을 벗어난 뒤부터 오류를 보여준다
  const [touched, setTouched] = useState({ password: false, confirm: false })
  const [loading, setLoading] = useState(false)
  const [networkError, setNetworkError] = useState(false)

  if (token === '' || isLinkExpired(linkError)) return <Navigate to="/password/expired" replace />

  const isPasswordOk = isValidPassword(password)
  const isConfirmOk = confirm !== '' && confirm === password
  const canSubmit = isPasswordOk && isConfirmOk

  const submit = async () => {
    if (!canSubmit || loading) return
    setLoading(true)
    try {
      await changePassword({ token, password, passwordConfirm: confirm })
      // 비밀번호가 바뀌면 서버가 기존 로그인을 모두 푼다
      useAuthStore.getState().clearSession()
      navigate('/login/email', { replace: true, state: { toast: '비밀번호를 변경했어요' } })
    } catch (err) {
      if (isLinkExpired(err)) navigate('/password/expired', { replace: true })
      else setNetworkError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header title="새 비밀번호 설정" onBack={() => navigate('/login/email')} />
      <form
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          submit()
        }}
        className="flex flex-1 flex-col px-5 pt-4 pb-8.5"
      >
        <div className="mb-6 flex flex-col gap-6">
          <Input
            label="새 비밀번호"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호 입력"
            hint={PASSWORD_RULE}
            error={touched.password && password !== '' && !isPasswordOk ? PASSWORD_RULE : undefined}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
          />
          <Input
            label="새 비밀번호 확인"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호 다시 입력"
            error={touched.confirm && confirm !== '' && !isConfirmOk ? '비밀번호가 일치하지 않아요' : undefined}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            onBlur={() => setTouched((prev) => ({ ...prev, confirm: true }))}
          />
        </div>
        <Button type="submit" className="mt-auto" disabled={!canSubmit} loading={loading}>
          비밀번호 변경하기
        </Button>
      </form>
      <NetworkErrorModal open={networkError} onRetry={submit} onClose={() => setNetworkError(false)} />
    </>
  )
}

export default NewPasswordPage
