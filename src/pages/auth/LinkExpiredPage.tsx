import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { resendByExpiredLink } from '../../api/auth'
import { Button, Header, NetworkErrorModal } from '../../components/common'

/** 1-5g 인증 링크 만료. 메일의 링크(/signup/expired?token=...)로 들어온다 */
const LinkExpiredPage = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [networkError, setNetworkError] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleResend = async () => {
    setLoading(true)
    try {
      const { email } = await resendByExpiredLink(searchParams.get('token') ?? '')
      navigate('/signup/verify', { replace: true, state: { email, sentAt: Date.now() } })
    } catch {
      setNetworkError(true)
      setLoading(false)
    }
  }

  return (
    <>
      <Header title="이메일 인증" onBack={() => navigate('/login')} />
      <main className="flex flex-1 flex-col px-5 pt-4 pb-8.5 text-center">
        <h2 className="text-2xl/[1.45] font-bold">링크가 만료됐어요</h2>
        <p className="mt-6 text-sm/[1.45] text-ink-desc">
          인증 링크는 발송 후 1시간 동안만 유효해요.
          <br />새 인증 메일을 받아 가입을 계속해 주세요.
        </p>
        <Button className="mt-auto" loading={loading} onClick={handleResend}>
          인증 메일 다시 보내기
        </Button>
      </main>
      <NetworkErrorModal open={networkError} onRetry={handleResend} onClose={() => setNetworkError(false)} />
    </>
  )
}

export default LinkExpiredPage
