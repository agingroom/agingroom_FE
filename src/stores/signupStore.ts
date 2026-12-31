import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

interface SignupState {
  /** 가입을 마칠 때까지 쓰는 임시 토큰 */
  signupToken: string | null
  email: string
  /** 인증 메일을 다시 보낼 수 있는 시각(ms) */
  resendAt: number
  startSignup: (signup: { signupToken: string; email?: string; resendAvailableIn?: number }) => void
  setResendWait: (seconds: number) => void
  clearSignup: () => void
}

const EMPTY = { signupToken: null, email: '', resendAt: 0 }

/** 메일을 확인하고 돌아와도 이어지게 탭이 열려 있는 동안만 저장한다 */
export const useSignupStore = create<SignupState>()(
  persist(
    (set) => ({
      ...EMPTY,
      startSignup: ({ signupToken, email = '', resendAvailableIn = 0 }) =>
        set({ signupToken, email, resendAt: Date.now() + resendAvailableIn * 1000 }),
      setResendWait: (seconds) => set({ resendAt: Date.now() + seconds * 1000 }),
      clearSignup: () => set(EMPTY),
    }),
    { name: 'agingroom:signup', storage: createJSONStorage(() => sessionStorage) },
  ),
)
