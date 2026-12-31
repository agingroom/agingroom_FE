import { useNavigate } from 'react-router-dom'
import { Button, Header } from '../../components/common'

/** 1-5j 재설정 링크 만료 */
const ResetLinkExpiredPage = () => {
  const navigate = useNavigate()

  return (
    <>
      <Header title="새 비밀번호 설정" onBack={() => navigate('/login/email')} />
      <main className="flex flex-1 flex-col px-5 pt-4 pb-8.5 text-center">
        <h2 className="text-2xl/[1.45] font-bold">링크가 만료됐어요</h2>
        <p className="mt-6 text-sm/[1.45] text-ink-desc">
          재설정 링크는 발송 후 30분 동안만 유효해요.
          <br />새 링크를 받아 비밀번호를 변경해 주세요.
        </p>
        <Button className="mt-auto" onClick={() => navigate('/password/reset')}>
          재설정 링크 다시 받기
        </Button>
      </main>
    </>
  )
}

export default ResetLinkExpiredPage
