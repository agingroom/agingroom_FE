/** 서버가 에러 코드와 함께 돌려준 실패. 응답을 아예 받지 못한 경우는 AxiosError 그대로 던진다 */
export class ApiError extends Error {
  status: number
  code: string
  data: unknown

  constructor(status: number, code: string, message: string, data: unknown) {
    super(message)
    this.status = status
    this.code = code
    this.data = data
  }
}

export const isApiError = (err: unknown, ...codes: string[]): err is ApiError =>
  err instanceof ApiError && (codes.length === 0 || codes.includes(err.code))

/** API 명세의 에러 코드. 화면에서 따로 처리하는 것만 적는다 */
export const ERROR = {
  KAKAO_EMAIL_REQUIRED: 'AUTH_400_08',
  RESET_TOKEN_MISSING: 'AUTH_400_07',
  SIGNUP_TOKEN_MISSING: 'AUTH_401_01',
  SIGNUP_TOKEN_INVALID: 'AUTH_401_02',
  SIGNUP_EXPIRED: 'AUTH_401_03',
  RESEND_TOKEN_INVALID: 'AUTH_401_04',
  LOGIN_FAILED: 'AUTH_401_05',
  KAKAO_CODE_INVALID: 'AUTH_401_06',
  RESET_TOKEN_INVALID: 'AUTH_401_07',
  RESET_TOKEN_EXPIRED: 'AUTH_401_08',
  RESET_TOKEN_USED: 'AUTH_401_09',
  SUSPENDED: 'AUTH_403_01',
  EMAIL_NOT_VERIFIED: 'AUTH_403_02',
  EMAIL_TAKEN: 'AUTH_409_01',
  ALREADY_VERIFIED: 'AUTH_409_02',
  ALREADY_SIGNED_UP: 'AUTH_409_03',
  TERMS_OUTDATED: 'AUTH_409_04',
  EMAIL_TAKEN_BY_KAKAO: 'AUTH_409_05',
  EMAIL_TAKEN_BY_EMAIL: 'AUTH_409_06',
  LOGIN_LOCKED: 'AUTH_429_01',
  RESEND_TOO_SOON: 'AUTH_429_02',
  RESET_TOO_MANY: 'AUTH_429_03',
  IMAGE_INVALID: 'USER_400_03',
  NICKNAME_TAKEN: 'USER_409_01',
  IMAGE_TOO_LARGE: 'USER_413_01',
  IMAGE_TYPE: 'USER_415_01',
} as const
