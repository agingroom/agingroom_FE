import { useCallback, useState } from 'react'
import { Badge, BottomNav, Button, Checkbox, Chip, Header, Input, Modal, Toast, Toggle } from '../components/common'

const CATEGORIES = ['데님', '가죽 자켓', '부츠', '워크웨어']

/** 공통 컴포넌트 확인용 페이지. 배포 전에 라우트에서 뺀다. */
const ComponentsPreview = () => {
  const [selected, setSelected] = useState<string[]>(['데님'])
  const [agreed, setAgreed] = useState(true)
  const [reminder, setReminder] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const toggleCategory = (name: string) =>
    setSelected((prev) => (prev.includes(name) ? prev.filter((v) => v !== name) : [...prev, name]))

  return (
    <div className="mx-auto flex min-h-dvh max-w-103 flex-col">
      <Header title="공통 컴포넌트" />
      <main className="flex flex-1 flex-col gap-5 px-5 py-4">
        <Input label="이메일" type="email" placeholder="example@email.com" hint="가입 확인을 위해 인증 메일을 보내드려요" />
        <Input label="비밀번호" type="password" placeholder="비밀번호 입력" error="이메일 또는 비밀번호를 확인해 주세요 (4/5회)" />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((name) => (
            <Chip key={name} selected={selected.includes(name)} onClick={() => toggleCategory(name)}>
              {name}
            </Chip>
          ))}
          <Chip disabled>비활성</Chip>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge type="guide" />
          <Badge type="album" />
          <Badge type="reviewing" />
          <Badge type="needsFix" />
          <Badge type="beforeWear" />
        </div>
        <Checkbox label="[필수] 서비스 이용약관" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold">착용 기록 리마인더 받기</span>
          <Toggle label="착용 기록 리마인더 받기" checked={reminder} onChange={setReminder} />
        </div>
        <Button onClick={() => setModalOpen(true)}>모달 열기</Button>
        <Button variant="secondary">카카오로 시작하기</Button>
        <Button variant="outline" onClick={() => setToast('저장했어요')}>
          토스트 띄우기
       </Button>
        <Button loading>로그인 중</Button>
        <Button disabled>비활성 버튼</Button>
      </main>
      <BottomNav />
      <Toast message={toast} onClose={closeToast} />
      <Modal
        open={modalOpen}
        title="네트워크 연결을 확인해 주세요"
        description="요청을 처리하지 못했어요. 입력한 내용은 그대로 남아 있어요."
        cancelText="닫기"
        confirmText="다시 시도"
        onConfirm={() => setModalOpen(false)}
        onClose={() => setModalOpen(false)}
      />
    </div>
  )
}

export default ComponentsPreview
