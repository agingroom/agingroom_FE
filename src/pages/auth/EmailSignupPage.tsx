import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requestSignup, type ResendWait } from '../../api/auth'
import { ERROR, isApiError, type ApiError } from '../../api/error'
import { Button, Header, Input, NetworkErrorModal, Toast } from '../../components/common'
import { useLocationToast } from '../../hooks/useLocationToast'
import { useSignupStore } from '../../stores/signupStore'
import { isValidEmail, isValidPassword } from '../../utils/validation'

const PASSWORD_RULE = '영문·숫자·특수문자 포함 8~20자'

type Field = 'email' | 'password' | 'confirm'

/** 1-5b 이메일 회원가입, 1-5f 입력 오류 */
const EmailSignupPage = () => {
  const navigate = useNavigate()
  const [values, setValues] = useState<Record<Field, string>>({ email: '', password: '', confirm: '' })
  // 입력을 마치고 칸을 벗어난 뒤부터 오류를 보여준다
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [taken, setTaken] = useState<{ email: string; error: ApiError } | null>(null)
  const [networkError, setNetworkError] = useState(false)
  const [loading, setLoading] = useState(false)
  const { toast, setToast, closeToast } = useLocationToast()

  const email = values.email.trim()
  const isTaken = email !== '' && email === taken?.email
  const isEmailOk = isValidEmail(email) && !isTaken
  const isPasswordOk = isValidPassword(values.password)
  const isConfirmOk = values.confirm !== '' && values.confirm === values.password
  const canSubmit = isEmailOk && isPasswordOk && isConfirmOk

  const bind = (field: Field) => ({
    value: values[field],
    onChange: (e: { target: { value: string } }) => setValues((prev) => ({ ...prev, [field]: e.target.value })),
    onBlur: () => setTouched((prev) => ({ ...prev, [field]: true })),
  })

  const shouldShowError = (field: Field) => touched[field] && values[field] !== ''

  const getEmailError = () => {
    if (isTaken) {
      if (isApiError(taken?.error, ERROR.EMAIL_TAKEN_BY_KAKAO)) return taken?.error.message
      return (
        <>
          이미 가입된 이메일이에요 · <Link to="/login/email">로그인하기 ›</Link>
        </>
      )
    }
    return shouldShowError('email') && !isEmailOk ? '이메일 형식을 확인해 주세요' : undefined
  }

  const submit = async () => {
    if (!canSubmit || loading) return

    setLoading(true)
    try {
      const result = await requestSignup({ email, password: values.password, passwordConfirm: values.confirm })
      useSignupStore.getState().startSignup({ ...result, email })
      navigate('/signup/verify')
    } catch (err) {
      if (isApiError(err, ERROR.EMAIL_TAKEN, ERROR.EMAIL_TAKEN_BY_KAKAO)) setTaken({ email, error: err })
      else if (isApiError(err, ERROR.RESEND_TOO_SOON)) {
        setToast(`${(err.data as ResendWait).resendAvailableIn}초 뒤에 다시 보낼 수 있어요`)
      } else setNetworkError(true)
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
      <Header title="이메일로 가입하기" onBack={() => navigate('/login/email')} />
      <form noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col px-5 pt-4 pb-8.5">
        <div className="mb-6 flex flex-col gap-6">
          <Input
            label="이메일"
            type="email"
            autoComplete="email"
            placeholder="example@email.com"
            hint="가입 확인을 위해 인증 메일을 보내드려요"
            error={getEmailError()}
            {...bind('email')}
          />
          <Input
            label="비밀번호"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호 입력"
            hint={PASSWORD_RULE}
            error={shouldShowError('password') && !isPasswordOk ? PASSWORD_RULE : undefined}
            {...bind('password')}
          />
          <Input
            label="비밀번호 확인"
            type="password"
            autoComplete="new-password"
            placeholder="비밀번호 다시 입력"
            error={shouldShowError('confirm') && !isConfirmOk ? '비밀번호가 일치하지 않아요' : undefined}
            {...bind('confirm')}
          />
        </div>
        <Button type="submit" className="mt-auto" disabled={!canSubmit} loading={loading}>
          인증 메일 보내기
        </Button>
      </form>
      <NetworkErrorModal open={networkError} onRetry={submit} onClose={() => setNetworkError(false)} />
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default EmailSignupPage
