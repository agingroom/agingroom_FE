import { useOutletContext } from 'react-router-dom'

/** 가입을 마치기 전까지 들고 있는 정보. 서버에 저장하지 않으므로 새로고침하면 사라진다 (정책 AUTH-07) */
export interface SignupDraft {
  termsAgreed: boolean
  marketingAgreed: boolean
  photo: { file: File; url: string } | null
  nickname: string
  reminderEnabled: boolean
  categories: string[]
}

export interface SignupContext {
  draft: SignupDraft
  updateDraft: (changes: Partial<SignupDraft>) => void
}

export const useSignupDraft = () => useOutletContext<SignupContext>()
