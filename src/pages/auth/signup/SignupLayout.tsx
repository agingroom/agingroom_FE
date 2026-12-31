import { useCallback, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { useSignupStore } from '../../../stores/signupStore'
import type { SignupContext, SignupDraft } from './signupDraft'

const INITIAL_DRAFT: SignupDraft = {
  termsAgreed: false,
  marketingAgreed: false,
  photo: null,
  nickname: '',
  categories: [],
}

/** 약관 동의 → 프로필 설정 → 관심 카테고리가 같은 정보를 이어서 쓰게 한다 */
const SignupLayout = () => {
  // 가입을 마치고 토큰을 지우는 순간에 화면이 튀지 않게 처음 값을 계속 쓴다
  const [signupToken] = useState(() => useSignupStore.getState().signupToken)
  const [draft, setDraft] = useState(INITIAL_DRAFT)
  const updateDraft = useCallback(
    (changes: Partial<SignupDraft>) => setDraft((prev) => ({ ...prev, ...changes })),
    [],
  )

  if (!signupToken) return <Navigate to="/login" replace />

  const context: SignupContext = { signupToken, draft, updateDraft }

  return <Outlet context={context} />
}

export default SignupLayout
