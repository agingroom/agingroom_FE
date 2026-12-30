import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { isNotificationSupported } from '../../../utils/notification'
import type { SignupContext, SignupDraft } from './signupDraft'

const getInitialDraft = (): SignupDraft => ({
  termsAgreed: false,
  marketingAgreed: false,
  photo: null,
  nickname: '',
  reminderEnabled: isNotificationSupported() && Notification.permission !== 'denied',
  categories: [],
})

/** 약관 동의 → 프로필 설정 → 관심 카테고리가 같은 정보를 이어서 쓰게 한다 */
const SignupLayout = () => {
  const [draft, setDraft] = useState(getInitialDraft)
  const updateDraft = useCallback(
    (changes: Partial<SignupDraft>) => setDraft((prev) => ({ ...prev, ...changes })),
    [],
  )
  const context: SignupContext = { draft, updateDraft }

  return <Outlet context={context} />
}

export default SignupLayout
