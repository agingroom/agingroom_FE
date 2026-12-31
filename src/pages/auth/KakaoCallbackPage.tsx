import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { loginWithKakao, type Suspension } from '../../api/auth'
import { ERROR, isApiError } from '../../api/error'
import SuspendedModal from '../../components/auth/SuspendedModal'
import { NetworkErrorModal } from '../../components/common'
import { useLoginResult } from '../../hooks/useLoginResult'
import { isKakaoStateValid, startKakaoLogin } from '../../utils/kakao'

/** 카카오 로그인을 마치면 돌아오는 주소. 인가 코드를 서버에 넘긴다 */
const KakaoCallbackPage = () => {
  const navigate = useNavigate()
  const handleResult = useLoginResult()
  const [searchParams] = useSearchParams()
  const [suspension, setSuspension] = useState<Suspension | null>(null)
  const [networkError, setNetworkError] = useState(false)
  const started = useRef(false)

  useEffect(() => {
    // 인가 코드는 한 번만 쓸 수 있다
    if (started.current) return
    started.current = true

    const goLogin = (toast: string, to = '/login') => navigate(to, { replace: true, state: { toast } })
    const code = searchParams.get('code')
    if (!code || !isKakaoStateValid(searchParams.get('state'))) {
      goLogin('로그인이 취소되었어요')
      return
    }

    loginWithKakao(code)
      .then((result) => handleResult(result))
      .catch((err: unknown) => {
        if (isApiError(err, ERROR.SUSPENDED)) setSuspension(err.data as Suspension)
        else if (isApiError(err, ERROR.KAKAO_CODE_INVALID)) goLogin('로그인이 취소되었어요')
        else if (isApiError(err, ERROR.KAKAO_EMAIL_REQUIRED)) goLogin('카카오 계정의 이메일을 확인해 주세요')
        else if (isApiError(err, ERROR.EMAIL_TAKEN_BY_EMAIL)) goLogin(err.message, '/login/email')
        else setNetworkError(true)
      })
  }, [handleResult, navigate, searchParams])

  const goBack = () => navigate('/login', { replace: true })

  return (
    <main className="flex flex-1 items-center justify-center">
      <p role="status" className="text-sm text-ink-sub">
        로그인하고 있어요
      </p>
      <SuspendedModal suspension={suspension} onClose={goBack} />
      {/* 인가 코드를 다시 쓸 수 없어서 카카오 로그인부터 다시 한다 */}
      <NetworkErrorModal open={networkError} onRetry={startKakaoLogin} onClose={goBack} />
    </main>
  )
}

export default KakaoCallbackPage
