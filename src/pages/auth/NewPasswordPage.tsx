import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { changePassword, ResetLinkExpiredError } from '../../api/auth'
import { Button, Header, Input, NetworkErrorModal } from '../../components/common'
import { isValidPassword } from '../../utils/validation'

const PASSWORD_RULE = '영문·숫자·특수문자 포함 8~20자'

/** 1-5h 새 비밀번호 설정, 1-5i 입력 오류. 메일의 링크(/password/new?token=...)로 들어온다 */
const NewPasswordPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  // 입력을 마치고 칸을 벗어난 뒤부터 오류를 보여준다
  const [touched, setTouched] = useState({ password: false, confirm: false })
  const [loading, setLoading] = useState(false)
  const [networkError, setNetworkError] = useState(false)

  const isPasswordOk = isValidPassword(password)
  const isConfirmOk = confirm !== '' && confirm === password
  const canSubmit = isPasswordOk && isConfirmOk

  const submit = async () => {
    if (!canSubmit || loading) return
    setLoading(true)
    try {
      await changePassword(searchParams.get('token') ?? '', password)
      navigate('/login/email', { replace: true, state: { toast: '비밀번호를 변경했어요' } })
    } catch (err) {
      if (err instanceof ResetLinkExpiredError) navigate('/password/expired', { replace: true })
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
