import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Toast } from '../../components/common'

/** 1-5 로그인 시작 */
const LoginPage = () => {
  const navigate = useNavigate()
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  return (
    <main className="flex flex-1 flex-col bg-[#d3d3d3] bg-[url(/images/login-bg.jpg)] bg-cover bg-center px-5 pt-[min(296px,33dvh)] pb-8.5">
      <div className="flex flex-col items-center text-center">
        <div className="flex size-22 items-center justify-center rounded-3xl bg-logo font-bold text-white">LOGO</div>
        <h1 className="mt-3.5 text-2xl/[1.45] font-bold">간편하게 시작하기</h1>
        <p className="mt-3.5 text-sm/[1.45] text-ink">3초 만에 가입하고 첫 아이템을 등록해 보세요</p>
      </div>
      <div className="mt-auto flex flex-col gap-3.5">
        {/* TODO: 카카오 로그인 연결 */}
        <Button variant="kakao" onClick={() => setToast('카카오 로그인은 준비 중이에요')}>
          카카오로 시작하기
        </Button>
        <Button onClick={() => navigate('/login/email')}>
          이메일로 시작하기
        </Button>
      </div>
      <Toast message={toast} onClose={closeToast} />
    </main>
  )
}

export default LoginPage
