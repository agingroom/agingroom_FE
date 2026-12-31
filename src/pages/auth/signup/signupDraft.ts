import { useOutletContext } from 'react-router-dom'
import type { Interest } from '../../../api/auth'

/** 가입을 마치기 전까지 들고 있는 정보. 서버에 저장하지 않으므로 새로고침하면 사라진다 (정책 AUTH-07) */
export interface SignupDraft {
  termsAgreed: boolean
  marketingAgreed: boolean
  /** key는 서버에 올린 뒤에 생긴다 */
  photo: { file: File; url: string; key?: string } | null
  nickname: string
  categories: Interest[]
}

export interface SignupContext {
  signupToken: string
  draft: SignupDraft
  updateDraft: (changes: Partial<SignupDraft>) => void
}

export const useSignupDraft = () => useOutletContext<SignupContext>()
