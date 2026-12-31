import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { completeSignup, type Interest } from '../../../api/auth'
import { ERROR, isApiError } from '../../../api/error'
import { uploadProfileImage } from '../../../api/user'
import { Button, Header, NetworkErrorModal } from '../../../components/common'
import { AGREEMENT_VERSION } from '../../../constants/terms'
import { useRestartSignup } from '../../../hooks/useRestartSignup'
import { useAuthStore } from '../../../stores/authStore'
import { useSignupStore } from '../../../stores/signupStore'
import { useSignupDraft } from './signupDraft'

// TODO: 카테고리 사진이 나오면 카드 배경에 넣는다
const CATEGORIES: { id: Interest; name: string }[] = [
  { id: 'DENIM', name: '데님' },
  { id: 'LEATHER_JACKET', name: '가죽 자켓' },
  { id: 'BOOTS', name: '부츠' },
  { id: 'WORKWEAR', name: '워크웨어' },
  { id: 'MILITARY', name: '밀리터리' },
  { id: 'BAG_ACCESSORIES', name: '가방·소품' },
]

/** 1-7 관심 카테고리. 고르지 않아도 가입할 수 있다 */
const CategoriesPage = () => {
  const navigate = useNavigate()
  const restartSignup = useRestartSignup()
  const { signupToken, draft, updateDraft } = useSignupDraft()
  const { categories } = draft
  const [loading, setLoading] = useState(false)
  const [networkError, setNetworkError] = useState(false)

  if (!draft.termsAgreed) return <Navigate to="/signup/terms" replace />
  if (!draft.nickname) return <Navigate to="/signup/profile" replace />

  const toggleCategory = (id: Interest) =>
    updateDraft({
      categories: categories.includes(id) ? categories.filter((v) => v !== id) : [...categories, id],
    })

  const handleError = (err: unknown) => {
    if (restartSignup(err)) return
    if (isApiError(err, ERROR.NICKNAME_TAKEN)) {
      navigate('/signup/profile', { replace: true, state: { takenNickname: draft.nickname } })
    } else if (isApiError(err, ERROR.IMAGE_INVALID, ERROR.IMAGE_TOO_LARGE, ERROR.IMAGE_TYPE)) {
      updateDraft({ photo: null })
      navigate('/signup/profile', {
        replace: true,
        state: { toast: '사진을 올리지 못했어요. 다른 사진을 골라 주세요' },
      })
    } else if (isApiError(err, ERROR.TERMS_OUTDATED)) {
      navigate('/signup/terms', { replace: true, state: { toast: '약관이 바뀌었어요. 다시 동의해 주세요' } })
    } else if (isApiError(err, ERROR.EMAIL_NOT_VERIFIED)) navigate('/signup/verify', { replace: true })
    else setNetworkError(true)
  }

  const handleComplete = async () => {
    setLoading(true)
    try {
      const { photo } = draft
      let profileImageKey = photo?.key ?? null
      if (photo && !profileImageKey) {
        profileImageKey = await uploadProfileImage(signupToken, photo.file)
        // 다음 요청이 실패해도 사진을 다시 올리지 않게 기억한다
        updateDraft({ photo: { ...photo, key: profileImageKey } })
      }

      const { accessToken } = await completeSignup(signupToken, {
        nickname: draft.nickname,
        profileImageKey,
        interests: categories,
        agreementVersion: AGREEMENT_VERSION,
        // 필수 약관에 동의해야 이 화면까지 올 수 있다
        agreements: {
          termsOfService: true,
          privacyPolicy: true,
          ageConfirmation: true,
          marketing: draft.marketingAgreed,
        },
      })
      useAuthStore.getState().setSession(accessToken)
      useSignupStore.getState().clearSignup()
      navigate('/home', { replace: true })
    } catch (err) {
      setLoading(false)
      handleError(err)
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
            {CATEGORIES.map(({ id, name }) => {
              const selected = categories.includes(id)
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleCategory(id)}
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
      <NetworkErrorModal open={networkError} onRetry={handleComplete} onClose={() => setNetworkError(false)} />
    </>
  )
}

export default CategoriesPage
