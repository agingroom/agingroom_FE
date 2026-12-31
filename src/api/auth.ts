import { useAuthStore } from '../stores/authStore'
import { reissue, request } from './client'

export type NextStep = 'HOME' | 'EMAIL_VERIFICATION' | 'TERMS_AGREEMENT' | 'LOGIN'

/** 가입을 마치지 않았으면 accessToken 대신 signupToken이 온다 */
export interface LoginResult {
  accessToken: string | null
  signupToken: string | null
  nextStep: NextStep
}

/** AUTH_401_05, AUTH_429_01의 data */
export interface LoginFailure {
  failedCount: number
  remainingAttempts: number
  /** 다시 로그인할 수 있을 때까지 남은 시간(초). 잠겼을 때만 온다 */
  retryAfter?: number
}

/** AUTH_403_01의 data */
export interface Suspension {
  suspensionReason: string
  /** 무기한이면 null */
  suspendedUntil: string | null
}

/** AUTH_429_02의 data */
export interface ResendWait {
  resendAvailableIn: number
}

/** AUTH-API-05 */
export const login = (body: { email: string; password: string }) =>
  request<LoginResult>({ method: 'post', url: '/auth/email/login', data: body, token: null })

/** AUTH-API-06 */
export const loginWithKakao = (code: string) =>
  request<LoginResult>({ method: 'post', url: '/auth/kakao/login', data: { code }, token: null })

/** AUTH-API-01. 성공하면 인증 메일이 발송된 상태다 */
export const requestSignup = (body: { email: string; password: string; passwordConfirm: string }) =>
  request<{ signupToken: string; resendAvailableIn: number }>({
    method: 'post',
    url: '/auth/email/signup',
    data: body,
    token: null,
  })

/** AUTH-API-03. 만료된 링크에서 다시 보낸 경우에는 nextStep이 LOGIN으로 온다 */
export const getVerification = (signupToken: string) =>
  request<{ verified: boolean; nextStep: NextStep }>({ url: '/auth/email/status', token: signupToken })

interface ResendResult {
  signupToken: string
  email: string
  resendAvailableIn: number
}

/** AUTH-API-04. 인증 메일 확인 화면에서 다시 보낸다 */
export const resendVerification = (signupToken: string) =>
  request<ResendResult>({ method: 'post', url: '/auth/email/resend', data: {}, token: signupToken })

/** AUTH-API-04. 만료된 링크 화면에서 다시 보낸다 */
export const resendByExpiredLink = (resendToken: string) =>
  request<ResendResult>({ method: 'post', url: '/auth/email/resend', data: { resendToken }, token: null })

export type Interest = 'DENIM' | 'LEATHER_JACKET' | 'BOOTS' | 'WORKWEAR' | 'MILITARY' | 'BAG_ACCESSORIES'

interface CompleteSignupRequest {
  nickname: string
  profileImageKey: string | null
  interests: Interest[]
  agreementVersion: string
  agreements: { termsOfService: boolean; privacyPolicy: boolean; ageConfirmation: boolean; marketing: boolean }
}

/** AUTH-API-07. 성공하면 바로 로그인된다 */
export const completeSignup = (signupToken: string, body: CompleteSignupRequest) =>
  request<{ accessToken: string }>({ method: 'post', url: '/auth/signup/complete', data: body, token: signupToken })

/** AUTH-API-08. 가입 여부와 상관없이 성공한다 */
export const requestPasswordReset = (email: string) =>
  request<null>({ method: 'post', url: '/auth/password/reset-request', data: { email }, token: null })

/** AUTH-API-09. 쓸 수 없는 링크면 에러가 난다 */
export const verifyResetToken = (token: string) =>
  request<{ isValid: boolean }>({ url: '/auth/password/reset/verify', params: { token }, token: null })

/** AUTH-API-10. 성공하면 로그인 제한도 풀린다 */
export const changePassword = (body: { token: string; password: string; passwordConfirm: string }) =>
  request<null>({ method: 'post', url: '/auth/password/reset', data: body, token: null })

/** AUTH-API-11. 접속했을 때 한 번 불러 자동 로그인한다 */
export const restoreSession = async () => {
  if (useAuthStore.getState().status === 'guest') return
  try {
    await reissue()
  } catch {
    // 토큰이 만료된 경우는 reissue가 이미 처리했다
    if (useAuthStore.getState().status === 'checking') useAuthStore.getState().setStatus('error')
  }
}

/** AUTH-API-12. 로그인이 필요한 화면에 있었다면 로그인 화면으로 이동한다 */
export const logout = async () => {
  await request<null>({ method: 'post', url: '/auth/logout', token: null })
  useAuthStore.getState().clearSession()
}
