import { useCallback, useState, type ChangeEvent, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { checkNicknameAvailable } from '../../../api/auth'
import { Button, Header, Input, Toast, Toggle } from '../../../components/common'
import { isNotificationSupported, requestNotificationPermission } from '../../../utils/notification'
import { isValidNickname } from '../../../utils/validation'
import { useSignupDraft } from './signupDraft'

const NICKNAME_RULE = '한글·영문·숫자 2~10자 (공백·특수문자 불가)'

/** 1-7 프로필 설정 */
const ProfilePage = () => {
  const navigate = useNavigate()
  const { draft, updateDraft } = useSignupDraft()
  const { nickname, photo, reminderEnabled } = draft
  const [touched, setTouched] = useState(false)
  const [takenNickname, setTakenNickname] = useState('')
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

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
    if (!file.type.startsWith('image/')) {
      setToast('이미지 파일만 올릴 수 있어요')
      return
    }
    if (photo) URL.revokeObjectURL(photo.url)
    updateDraft({ photo: { file, url: URL.createObjectURL(file) } })
  }

  const handleReminderChange = async (checked: boolean) => {
    if (!checked || (await requestNotificationPermission())) {
      updateDraft({ reminderEnabled: checked })
      return
    }
    setToast(
      isNotificationSupported()
        ? '브라우저 설정에서 알림을 허용해 주세요'
        : '홈 화면에 추가하면 알림을 받을 수 있어요',
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!isValid || isTaken || loading) return

    setLoading(true)
    try {
      // 처음부터 켜져 있던 경우 여기서 권한을 묻는다. 거절하면 끄고 계속 진행한다
      if (reminderEnabled) updateDraft({ reminderEnabled: await requestNotificationPermission() })
      if (await checkNicknameAvailable(nickname)) navigate('/signup/categories')
      else setTakenNickname(nickname)
    } catch {
      setToast('닉네임을 확인하지 못했어요. 잠시 후 다시 시도해 주세요')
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
            <input type="file" accept="image/*" className="sr-only" onChange={handlePhotoChange} />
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
          <section className="flex flex-col gap-3 rounded-2xl bg-field p-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px]/5.5 font-semibold">착용 기록 리마인더 받기</h2>
              <Toggle label="착용 기록 리마인더 받기" checked={reminderEnabled} onChange={handleReminderChange} />
            </div>
            <p className="text-[13px]/[1.45] text-ink-desc">기록이 끊기지 않게 정해진 시간에 알려드려요.</p>
          </section>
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
