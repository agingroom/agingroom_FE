import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'

/**
 * 서버가 나오기 전까지 API 명세대로 대답하는 가짜 서버. VITE_API_URL이 비어 있는 개발 서버에서만 쓴다.
 *
 * - 로그인: test@agingroom.com / test1234!
 * - 이메일별 상황: suspended@(이용 정지), network@(네트워크 오류), pending@(메일 인증 전), joining@(가입 중), kakao@(카카오로 가입)
 * - 닉네임 '에이징룸'은 사용 중이다
 */
const ACCOUNT = { email: 'test@agingroom.com', password: 'test1234!' }
const MAX_FAIL_COUNT = 5
const LOCK_MS = 10 * 60 * 1000
const RESEND_MS = 60 * 1000
const COOKIE_KEY = 'agingroom:mockCookie'

const fails = new Map<string, { count: number; lockedUntil: number }>()
let lastSentAt = 0

class MockError extends Error {
  status: number
  code: string
  data: unknown

  constructor(status: number, code: string, message: string, data: unknown = null) {
    super(message)
    this.status = status
    this.code = code
    this.data = data
  }
}

const createMember = () => {
  localStorage.setItem(COOKIE_KEY, '1')
  return { accessToken: `access-${Date.now()}`, tokenType: 'Bearer', expiresIn: 3600, signupToken: null, nextStep: 'HOME' }
}
const createPending = (signupToken: string, nextStep: string) => ({
  accessToken: null,
  tokenType: null,
  expiresIn: null,
  signupToken,
  nextStep,
})

const checkResendTime = () => {
  const wait = Math.ceil((lastSentAt + RESEND_MS - Date.now()) / 1000)
  if (wait > 0) {
    throw new MockError(429, 'AUTH_429_02', '잠시 후 인증 메일을 다시 요청해 주세요.', { resendAvailableIn: wait })
  }
  lastSentAt = Date.now()
}

const login = ({ email, password }: Record<string, string>) => {
  if (email === 'suspended@agingroom.com') {
    throw new MockError(403, 'AUTH_403_01', '이용이 제한된 계정입니다.', {
      suspensionReason: '부적절한 게시물',
      suspendedUntil: '2027-01-31T00:00:00+09:00',
    })
  }
  if (email === 'pending@agingroom.com') return createPending('signup-token', 'EMAIL_VERIFICATION')
  if (email === 'joining@agingroom.com') return createPending('signup-token', 'TERMS_AGREEMENT')

  const previous = fails.get(email)
  const lockedMs = (previous?.lockedUntil ?? 0) - Date.now()
  if (lockedMs > 0) {
    throw new MockError(429, 'AUTH_429_01', '로그인 시도 횟수를 초과하였습니다.', {
      failedCount: MAX_FAIL_COUNT,
      remainingAttempts: 0,
      retryAfter: Math.ceil(lockedMs / 1000),
    })
  }
  if (email === ACCOUNT.email && password === ACCOUNT.password) {
    fails.delete(email)
    return createMember()
  }

  const count = previous && previous.lockedUntil === 0 ? previous.count + 1 : 1
  const isLocked = count >= MAX_FAIL_COUNT
  fails.set(email, { count, lockedUntil: isLocked ? Date.now() + LOCK_MS : 0 })
  const data = { failedCount: count, remainingAttempts: MAX_FAIL_COUNT - count }
  if (isLocked) {
    throw new MockError(429, 'AUTH_429_01', '로그인 시도 횟수를 초과하였습니다.', { ...data, retryAfter: LOCK_MS / 1000 })
  }
  throw new MockError(401, 'AUTH_401_05', '이메일 또는 비밀번호가 일치하지 않아요.', data)
}

const checkResetToken = (token?: string) => {
  if (!token) throw new MockError(400, 'AUTH_400_07', '토큰 값이 필요합니다.')
  if (token === 'expired') throw new MockError(401, 'AUTH_401_08', '비밀번호 재설정 토큰이 만료되었습니다.')
}

const reply = (route: string, body: Record<string, string>, params: Record<string, string>, token: string) => {
  switch (route) {
    case 'post /auth/email/login':
      return login(body)
    case 'post /auth/kakao/login':
      if (body.code === 'email-user') {
        throw new MockError(409, 'AUTH_409_06', '이메일로 가입한 계정이에요. 이메일로 로그인해 주세요')
      }
      return createPending('signup-token', 'TERMS_AGREEMENT')
    case 'post /auth/email/signup':
      if (body.email === ACCOUNT.email) throw new MockError(409, 'AUTH_409_01', '이미 가입된 이메일이에요.')
      if (body.email === 'kakao@agingroom.com') {
        throw new MockError(409, 'AUTH_409_05', '카카오로 가입한 이메일이에요. 카카오로 로그인해 주세요')
      }
      checkResendTime()
      return { signupToken: 'signup-token', nextStep: 'EMAIL_VERIFICATION', resendAvailableIn: RESEND_MS / 1000 }
    case 'get /auth/email/status':
      return {
        verified: true,
        verifiedAt: new Date().toISOString(),
        nextStep: token === 'status-token' ? 'LOGIN' : 'TERMS_AGREEMENT',
      }
    case 'post /auth/email/resend':
      if (body.resendToken === 'invalid') {
        throw new MockError(401, 'AUTH_401_04', '유효하지 않거나 만료된 재발송 토큰입니다.')
      }
      checkResendTime()
      return {
        signupToken: body.resendToken ? 'status-token' : token,
        email: 'example@email.com',
        resendAvailableIn: RESEND_MS / 1000,
      }
    case 'post /auth/signup/complete':
      return { userId: 1, ...createMember() }
    case 'post /auth/password/reset-request':
      return null
    case 'get /auth/password/reset/verify':
      checkResetToken(params.token)
      return { isValid: true, expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString() }
    case 'post /auth/password/reset':
      checkResetToken(body.token)
      fails.clear()
      localStorage.removeItem(COOKIE_KEY)
      return null
    case 'post /auth/reissue':
      if (!localStorage.getItem(COOKIE_KEY)) throw new MockError(401, 'AUTH_401_12', 'Refresh Token이 만료되었습니다.')
      return createMember()
    case 'post /auth/logout':
      localStorage.removeItem(COOKIE_KEY)
      return null
    case 'get /users/nickname/check':
      return { isAvailable: params.nickname !== '에이징룸' }
    case 'post /users/profile-image/presigned-url':
      return {
        uploadUrl: 'https://mock-storage/profile',
        profileImageKey: `temp/profile/signup-id/${body.fileName}`,
        expiresIn: 300,
        uploadMethod: 'PUT',
        contentType: body.contentType,
      }
    case 'put https://mock-storage/profile':
      return null
    default:
      throw new MockError(404, 'COMMON_404', `가짜 서버에 없는 API입니다: ${route}`)
  }
}

export const mockAdapter = async (config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 400))

  const body = typeof config.data === 'string' ? JSON.parse(config.data) : {}
  if (body.email === 'network@agingroom.com') throw new AxiosError('Network Error', AxiosError.ERR_NETWORK, config)

  const respond = (status: number, data: unknown): AxiosResponse => ({
    data,
    status,
    statusText: '',
    headers: {},
    config,
  })
  const token = String(config.headers.Authorization ?? '').replace('Bearer ', '')
  try {
    const data = reply(`${config.method} ${config.url}`, body, config.params ?? {}, token)
    return respond(200, { isSuccess: true, code: 'COMMON_200', message: '', data })
  } catch (err) {
    if (!(err instanceof MockError)) throw err
    const { status, code, message, data } = err
    const response = respond(status, { isSuccess: false, code, message, data })
    throw new AxiosError(message, AxiosError.ERR_BAD_REQUEST, config, null, response)
  }
}
