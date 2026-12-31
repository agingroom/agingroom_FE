import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import type { LoginResult } from '../api/auth'
import { useAuthStore } from '../stores/authStore'
import { useSignupStore } from '../stores/signupStore'

/** 로그인 응답의 nextStep에 맞는 화면으로 보낸다. 가입하다 만 사람은 멈춘 단계로 간다 (정책 AUTH-07) */
export const useLoginResult = () => {
  const navigate = useNavigate()

  return useCallback(
    ({ accessToken, signupToken, nextStep }: LoginResult, email?: string) => {
      if (accessToken) {
        useAuthStore.getState().setSession(accessToken)
        navigate('/home', { replace: true })
      } else if (signupToken) {
        useSignupStore.getState().startSignup({ signupToken, email })
        navigate(nextStep === 'EMAIL_VERIFICATION' ? '/signup/verify' : '/signup/terms', { replace: true })
      }
    },
    [navigate],
  )
}
