import { useCallback, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { completeSignup } from '../../../api/auth'
import { Button, Header, Toast } from '../../../components/common'
import { useSignupDraft } from './signupDraft'

// TODO: 카테고리 사진이 나오면 카드 배경에 넣는다
const CATEGORIES = ['데님', '가죽 자켓', '부츠', '워크웨어', '밀리터리', '가방·소품']

/** 1-7 관심 카테고리. 고르지 않아도 가입할 수 있다 */
const CategoriesPage = () => {
  const navigate = useNavigate()
  const { draft, updateDraft } = useSignupDraft()
  const { categories } = draft
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  if (!draft.termsAgreed) return <Navigate to="/signup/terms" replace />
  if (!draft.nickname) return <Navigate to="/signup/profile" replace />

  const toggleCategory = (name: string) =>
    updateDraft({
      categories: categories.includes(name) ? categories.filter((v) => v !== name) : [...categories, name],
    })

  const handleComplete = async () => {
    setLoading(true)
    try {
      await completeSignup({
        marketingAgreed: draft.marketingAgreed,
        nickname: draft.nickname,
        photo: draft.photo?.file ?? null,
        reminderEnabled: draft.reminderEnabled,
        categories,
      })
      navigate('/home', { replace: true })
    } catch {
      setToast('가입을 마치지 못했어요. 잠시 후 다시 시도해 주세요')
      setLoading(false)
    }
  }

  return (
    <>
      <Header title="관심 카테고리" onBack={() => navigate('/signup/profile')} />
      <main className="flex flex-1 flex-col px-5 pt-4.75 pb-8.5">
        <div className="mx-3.25 mb-6">
          <h2 className="text-[22px]/7.5 font-bold">
            관심있는 주제를
            <br />
            모두 선택해주세요
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-x-3.25 gap-y-3">
            {CATEGORIES.map((name) => {
              const selected = categories.includes(name)
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCategory(name)}
                  className={`flex aspect-square items-end justify-center rounded-card-sm pb-5.25 text-lg/5.25 font-semibold ${
                    // 선택 모습은 디자인에 없어 임시로 정했다
                    selected ? 'bg-primary text-point outline-2 -outline-offset-2 outline-point' : 'bg-[#d9d9d9]'
                  }`}
                >
                  {name}
                </button>
              )
            })}
          </div>
        </div>
        <Button className="mt-auto" loading={loading} onClick={handleComplete}>
          완료
        </Button>
      </main>
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default CategoriesPage
