export interface LoginRequest {
  email: string
  password: string
}

/** 이메일이나 비밀번호가 틀렸을 때. failCount는 연속으로 틀린 횟수 */
export class LoginFailedError extends Error {
  failCount: number

  constructor(failCount: number) {
    super('이메일 또는 비밀번호 불일치')
    this.failCount = failCount
  }
}

/** 5번 연속 틀려서 로그인이 잠겼을 때. 남은 시간은 서버가 알려준다 */
export class LoginLockedError extends Error {
  retryAfterSeconds: number

  constructor(retryAfterSeconds: number) {
    super('로그인 시도 횟수 초과')
    this.retryAfterSeconds = retryAfterSeconds
  }
}

/** 이용이 제한된 계정일 때 */
export class SuspendedAccountError extends Error {
  reason: string
  /** 제한이 끝나는 날. 예: 2026.11.30 */
  until: string

  constructor(reason: string, until: string) {
    super('이용이 제한된 계정')
    this.reason = reason
    this.until = until
  }
}

// TODO: API 명세가 나오면 실제 요청으로 바꾼다. 아래는 화면 확인용 가짜 로그인이다.
const MOCK_ACCOUNT = { email: 'test@agingroom.com', password: 'test1234!' }
const MOCK_MAX_FAIL_COUNT = 5
const MOCK_LOCK_MS = 10 * 60 * 1000
const mockFails = new Map<string, { count: number; lockedUntil: number }>()

export const login = async ({ email, password }: LoginRequest): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))

  // 팝업 확인용 이메일
  if (email === 'suspended@agingroom.com') throw new SuspendedAccountError('부적절한 게시물', '2027.01.31')
  if (email === 'network@agingroom.com') throw new TypeError('네트워크 오류')

  const previous = mockFails.get(email)
  if (previous && previous.lockedUntil > Date.now()) {
    throw new LoginLockedError(Math.ceil((previous.lockedUntil - Date.now()) / 1000))
  }
  if (email !== MOCK_ACCOUNT.email || password !== MOCK_ACCOUNT.password) {
    const count = previous && previous.lockedUntil === 0 ? previous.count + 1 : 1
    const isLocked = count >= MOCK_MAX_FAIL_COUNT
    mockFails.set(email, { count, lockedUntil: isLocked ? Date.now() + MOCK_LOCK_MS : 0 })
    throw isLocked ? new LoginLockedError(MOCK_LOCK_MS / 1000) : new LoginFailedError(count)
  }
  mockFails.delete(email)
}

export interface SignupRequest {
  email: string
  password: string
}

/** 이미 가입된 이메일일 때 */
export class EmailTakenError extends Error {
  constructor() {
    super('이미 가입된 이메일')
  }
}

// TODO: API 명세가 나오면 실제 요청으로 바꾼다. 성공하면 인증 메일이 발송된 상태다.
export const requestSignup = async ({ email }: SignupRequest): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (email === 'network@agingroom.com') throw new TypeError('네트워크 오류')
  if (email === MOCK_ACCOUNT.email) throw new EmailTakenError()
}

// TODO: API 명세가 나오면 실제 요청으로 바꾼다. 가입 여부와 상관없이 성공으로 응답해야 한다.
export const requestPasswordReset = async (email: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (email === 'network@agingroom.com') throw new TypeError('네트워크 오류')
}

// TODO: API 명세가 나오면 실제 요청으로 바꾼다.
export const resendVerification = async (email: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!email) throw new Error('이메일이 없음')
}

// TODO: 만료된 링크의 토큰으로 다시 보낼 수 있는지 BE와 확인한다. 다시 보낸 이메일 주소를 돌려준다고 가정했다.
export const resendByExpiredLink = async (token: string): Promise<{ email: string }> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!token) throw new Error('토큰이 없음')
  return { email: 'example@email.com' }
}

// TODO: 인증을 마쳤는지 확인하는 API로 바꾼다. 지금은 항상 인증된 것으로 본다.
export const checkVerified = async (email: string): Promise<boolean> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  return email !== ''
}

// TODO: 닉네임 중복 확인 API로 바꾼다. 지금은 '에이징룸'만 사용 중인 것으로 본다.
export const checkNicknameAvailable = async (nickname: string): Promise<boolean> => {
  await new Promise((resolve) => setTimeout(resolve, 400))
  return nickname !== '에이징룸'
}

export interface CompleteSignupRequest {
  marketingAgreed: boolean
  nickname: string
  photo: File | null
  reminderEnabled: boolean
  categories: string[]
}

// TODO: 회원 정보 저장 API로 바꾼다. 사진은 업로드 API로 먼저 올려야 할 수 있다.
export const completeSignup = async (request: CompleteSignupRequest): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (!request.nickname) throw new Error('닉네임이 없음')
}

/** 비밀번호 재설정 링크가 만료됐거나 이미 사용됐을 때 */
export class ResetLinkExpiredError extends Error {
  constructor() {
    super('재설정 링크 만료')
  }
}

// TODO: API 명세가 나오면 실제 요청으로 바꾼다. 성공하면 로그인 제한도 서버에서 풀린다.
export const changePassword = async (token: string, newPassword: string): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))
  if (token === 'network') throw new TypeError('네트워크 오류')
  if (!token || token === 'expired' || !newPassword) throw new ResetLinkExpiredError()
}
