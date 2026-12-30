import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Checkbox, Header, Toast } from '../../../components/common'
import { useSignupDraft } from './signupDraft'

const TERMS = [
  { id: 'service', label: '[필수] 서비스 이용약관', required: true, hasDetail: true },
  { id: 'privacy', label: '[필수] 개인정보 수집·이용 동의', required: true, hasDetail: true },
  { id: 'age', label: '[필수] 만 14세 이상입니다', required: true, hasDetail: false },
  { id: 'marketing', label: '[선택] 마케팅 알림 수신 동의', required: false, hasDetail: true },
]
const ALL_IDS = TERMS.map(({ id }) => id)

/** 1-6-1 약관 동의 */
const TermsPage = () => {
  const navigate = useNavigate()
  const { draft, updateDraft } = useSignupDraft()
  const [agreed, setAgreed] = useState<string[]>(() =>
    draft.termsAgreed ? ALL_IDS.filter((id) => id !== 'marketing' || draft.marketingAgreed) : [],
  )
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const isAllAgreed = agreed.length === ALL_IDS.length
  const canContinue = TERMS.every(({ id, required }) => !required || agreed.includes(id))

  const toggleTerm = (id: string) =>
    setAgreed((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]))

  const handleContinue = () => {
    updateDraft({ termsAgreed: true, marketingAgreed: agreed.includes('marketing') })
    navigate('/signup/profile')
  }

  return (
    <>
      <Header title="약관 동의" onBack={() => navigate('/login')} />
      <main className="flex flex-1 flex-col px-5 pt-4 pb-8.5">
        <h2 className="text-[22px]/6.5 font-bold">
          서비스 이용을 위해
          <br />
          약관에 동의해 주세요
        </h2>
        <div className="mt-6 mb-6">
          <Checkbox
            size="lg"
            label="전체 동의"
            checked={isAllAgreed}
            onChange={() => setAgreed(isAllAgreed ? [] : ALL_IDS)}
          />
          <hr className="border-line" />
          {TERMS.map(({ id, label, hasDetail }) => (
            <div key={id} className="flex items-center">
              <Checkbox className="flex-1" label={label} checked={agreed.includes(id)} onChange={() => toggleTerm(id)} />
              {hasDetail && (
                // TODO: 약관 전문이 나오면 연결한다
                <button
                  type="button"
                  aria-label={`${label} 보기`}
                  className="py-3 pl-4 text-[13px]/4 text-ink-sub"
                  onClick={() => setToast('약관 내용은 준비 중이에요')}
                >
                  보기 ›
                </button>
              )}
            </div>
          ))}
        </div>
        <Button className="mt-auto" disabled={!canContinue} onClick={handleContinue}>
          동의하고 계속하기
        </Button>
      </main>
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default TermsPage
