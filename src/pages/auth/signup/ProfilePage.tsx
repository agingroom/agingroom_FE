import { useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { checkNicknameAvailable } from '../../../api/user'
import { Button, Header, Input, Toast } from '../../../components/common'
import { useLocationToast } from '../../../hooks/useLocationToast'
import { useRestartSignup } from '../../../hooks/useRestartSignup'
import { isValidNickname } from '../../../utils/validation'
import { useSignupDraft } from './signupDraft'

const NICKNAME_RULE = '한글·영문·숫자 2~10자 (공백·특수문자 불가)'
const PHOTO_TYPES = ['image/jpeg', 'image/png']
const MAX_PHOTO_SIZE = 10 * 1024 * 1024

/** 1-7 프로필 설정 */
const ProfilePage = () => {
  const navigate = useNavigate()
  const restartSignup = useRestartSignup()
  const { signupToken, draft, updateDraft } = useSignupDraft()
  const { nickname, photo } = draft
  const [touched, setTouched] = useState(false)
  const [takenNickname, setTakenNickname] = useState<string>(useLocation().state?.takenNickname ?? '')
  const [loading, setLoading] = useState(false)
  const { toast, setToast, closeToast } = useLocationToast()

  if (!draft.termsAgreed) return <Navigate to="/signup/terms" replace />

  const isValid = isValidNickname(nickname)
  const isTaken = nickname !== '' && nickname === takenNickname

  const getNicknameError = () => {
    if (isTaken) return '이미 사용 중인 닉네임이에요'
    return touched && nickname !== '' && !isValid ? NICKNAME_RULE : undefined
  }

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = '' // 같은 사진을 다시 골라도 동작하게 한다
    if (!file) return
    if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_SIZE) {
      setToast('10MB 이하의 jpg·png 사진만 올릴 수 있어요')
      return
    }
    if (photo) URL.revokeObjectURL(photo.url)
    updateDraft({ photo: { file, url: URL.createObjectURL(file) } })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isValid || isTaken || loading) return

    setLoading(true)
    try {
      if (await checkNicknameAvailable(signupToken, nickname)) navigate('/signup/categories')
      else setTakenNickname(nickname)
    } catch (err) {
      if (!restartSignup(err)) setToast('닉네임을 확인하지 못했어요. 잠시 후 다시 시도해 주세요')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Header title="프로필 설정" onBack={() => navigate('/signup/terms')} />
      <form noValidate onSubmit={handleSubmit} className="flex flex-1 flex-col px-5 pt-10.25 pb-8.5">
        <div className="mb-6 flex flex-col gap-8">
          <label className="flex cursor-pointer flex-col items-center gap-2 self-center rounded-xl focus-within:outline-2 focus-within:outline-point">
            <span className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-[#e4e4e7] text-ink-sub">
              {photo ? (
                <img src={photo.url} alt="선택한 프로필 사진" className="size-full object-cover" />
              ) : (
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <circle cx="8.5" cy="9.5" r="1.5" />
                  <path d="m4 17 5-4 3 2.5L16 12l4 3.5" />
                </svg>
              )}
            </span>
            <span className="text-[13px]/[1.45] font-bold text-brown-text">사진 변경</span>
            <input type="file" accept={PHOTO_TYPES.join()} className="sr-only" onChange={handlePhotoChange} />
          </label>
          <Input
            label="닉네임"
            labelSize="lg"
            autoComplete="nickname"
            placeholder="닉네임을 입력해 주세요"
            hint={NICKNAME_RULE}
            error={getNicknameError()}
            value={nickname}
            onChange={(e) => updateDraft({ nickname: e.target.value })}
            onBlur={() => setTouched(true)}
          />
        </div>
        <Button type="submit" className="mt-auto" disabled={!isValid || isTaken} loading={loading}>
          다음
        </Button>
      </form>
      <Toast message={toast} onClose={closeToast} />
    </>
  )
}

export default ProfilePage
