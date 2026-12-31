import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ERROR, isApiError } from '../api/error'
import { useSignupStore } from '../stores/signupStore'

/** 가입을 이어갈 수 없는 에러면 로그인 화면으로 보내고 true를 돌려준다 */
export const useRestartSignup = () => {
  const navigate = useNavigate()

  return useCallback(
    (err: unknown) => {
      const isExpired = isApiError(err, ERROR.SIGNUP_TOKEN_MISSING, ERROR.SIGNUP_TOKEN_INVALID, ERROR.SIGNUP_EXPIRED)
      const isTaken = isApiError(
        err,
        ERROR.EMAIL_TAKEN,
        ERROR.ALREADY_SIGNED_UP,
        ERROR.EMAIL_TAKEN_BY_KAKAO,
        ERROR.EMAIL_TAKEN_BY_EMAIL,
      )
      if (!isExpired && !isTaken) return false

      const toast = isTaken ? (err as Error).message : '가입 정보가 만료됐어요. 처음부터 다시 진행해 주세요'
      useSignupStore.getState().clearSignup()
      navigate('/login', { replace: true, state: { toast } })
      return true
    },
    [navigate],
  )
}
