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

// TODO: API 명세가 나오면 실제 요청으로 바꾼다. 아래는 화면 확인용 가짜 로그인이다.
const MOCK_ACCOUNT = { email: 'test@agingroom.com', password: 'test1234!' }
let mockFailCount = 0

export const login = async ({ email, password }: LoginRequest): Promise<void> => {
  await new Promise((resolve) => setTimeout(resolve, 600))

  if (email !== MOCK_ACCOUNT.email || password !== MOCK_ACCOUNT.password) {
    mockFailCount = Math.min(mockFailCount + 1, 5)
    throw new LoginFailedError(mockFailCount)
  }
  mockFailCount = 0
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
  if (email === MOCK_ACCOUNT.email) throw new EmailTakenError()
}
