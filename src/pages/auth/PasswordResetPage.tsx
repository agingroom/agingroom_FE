import { useCallback, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestPasswordReset } from '../../api/auth'
import { ERROR, isApiError } from '../../api/error'
import { Button, Header, Input, NetworkErrorModal, Toast } from '../../components/common'
import { isValidEmail } from '../../utils/validation'

/** 1-5d 비밀번호 찾기 */
const PasswordResetPage = () => {
  const navigate = useNavigate()
  const [value, setValue] = useState('')
  const [touched, setTouched] = useState(false)
  const [loading, setLoading] = useState(false)
  const [networkError, setNetworkError] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const email = value.trim()
  const canSubmit = isValidEmail(email)

  const submit = async () => {
    if (!canSubmit || loading) return
    setLoading(true)
    try {
      await requestPasswordReset(email)
      // 가입된 이메일인지 드러나지 않게 항상 같은 안내를 보여준다
      setToast('재설정 링크를 보냈어요. 메일함을 확인해 주세요')
    } catch (err) {
      if (isApiError(err, ERROR.RESET_TOO_MANY)) setToast('요청이 너무 많아요. 잠시 후 다시 시도해 주세요')
      else setNetworkError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header title="비밀번호 찾기" onBack={() => navigate('/login/email')} />
      <form
        noValidate
        onSubmit={(e: FormEvent) => {
          e.preventDefault()
          submit()
        }}
        className="flex flex-1 flex-col px-5 pt-4 pb-8.5"
      >
        <Input
          label="이메일"
          type="email"
          autoComplete="email"
          placeholder="example@email.com"
          hint="가입한 이메일로 비밀번호 재설정 링크를 보내드려요"
          error={touched && email !== '' && !canSubmit ? '이메일 형식을 확인해 주세요' : undefined}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onBlur={() => setTouched(true)}
        />
        <Button type="submit" className="mt-auto" disabled={!canSubmit} loading={loading}>
          재설정 링크 보내기
        </Button>
      </form>
      <Toast message={toast} onClose={closeToast} />
      <NetworkErrorModal open={networkError} onRetry={submit} onClose={() => setNetworkError(false)} />
    </>
  )
}

export default PasswordResetPage
