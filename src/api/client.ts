import axios, { type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { useAuthStore } from '../stores/authStore'
import { ApiError } from './error'

interface ApiResponse<T> {
  isSuccess: boolean
  code: string
  message: string
  data: T
}

interface RequestConfig extends AxiosRequestConfig {
  /** 비워 두면 로그인 토큰을 붙인다. 가입용 토큰은 직접 넘기고, 인증이 필요 없으면 null을 넘긴다 */
  token?: string | null
}

const API_URL = import.meta.env.VITE_API_URL ?? ''

const client = axios.create({
  baseURL: `${API_URL}/api/v1`,
  // 10초 동안 응답이 없으면 오류로 본다 (정책 ERR-02)
  timeout: 10_000,
  withCredentials: true,
})

/** S3 전용. 우리 서버가 아니라서 로그인 토큰과 쿠키를 보내지 않는다 */
const storage = axios.create({ timeout: 60_000 }) // 느린 네트워크에서도 10MB 사진을 올릴 수 있게 한다

if (import.meta.env.DEV && !API_URL) {
  const adapter = async (config: InternalAxiosRequestConfig) => (await import('./mock')).mockAdapter(config)
  client.defaults.adapter = adapter
  storage.defaults.adapter = adapter
}

const isApiResponse = (body: unknown): body is ApiResponse<unknown> =>
  typeof body === 'object' && body !== null && 'isSuccess' in body && 'code' in body

const send = async <T>(config: AxiosRequestConfig, token: string | null): Promise<T> => {
  try {
    const { data: body, status } = await client.request<ApiResponse<T>>({
      ...config,
      headers: { ...config.headers, ...(token && { Authorization: `Bearer ${token}` }) },
    })
    if (!body.isSuccess) throw new ApiError(status, body.code, body.message, body.data)
    return body.data
  } catch (err) {
    if (axios.isAxiosError(err) && err.response && isApiResponse(err.response.data)) {
      const { code, message, data } = err.response.data
      throw new ApiError(err.response.status, code, message, data)
    }
    throw err
  }
}

/** Refresh Token은 한 번 쓰면 바뀐다. 여러 탭이 동시에 재발급하면 로그인이 풀리므로 차례로 요청한다 */
const runInTurn = <T>(task: () => Promise<T>): Promise<T> =>
  navigator.locks ? navigator.locks.request('agingroom:reissue', task) : task()

let reissuing: Promise<string> | null = null

/** 쿠키의 Refresh Token으로 새 Access Token을 받는다. 동시에 여러 번 불러도 한 번만 요청한다 */
export const reissue = (): Promise<string> => {
  reissuing ??= runInTurn(async () => {
    try {
      const { accessToken } = await send<{ accessToken: string }>({ method: 'post', url: '/auth/reissue' }, null)
      useAuthStore.getState().setSession(accessToken)
      return accessToken
    } catch (err) {
      // 네트워크 문제일 때는 로그인을 풀지 않는다
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        useAuthStore.getState().expireSession()
      }
      throw err
    }
  }).finally(() => {
    reissuing = null
  })
  return reissuing
}

/**
 * 모든 API 요청은 이 함수로 보낸다. 성공하면 응답의 data만 돌려주고, 실패하면 ApiError를 던진다.
 * 로그인 토큰이 만료됐으면 재발급한 뒤 한 번 더 보낸다.
 */
export const request = async <T>({ token, ...config }: RequestConfig): Promise<T> => {
  if (token !== undefined) return send<T>(config, token)

  const accessToken = useAuthStore.getState().accessToken
  try {
    return await send<T>(config, accessToken)
  } catch (err) {
    if (!(err instanceof ApiError && err.status === 401)) throw err
    // 기다리는 동안 다른 요청이 이미 재발급했으면 그 토큰을 쓴다
    const latest = useAuthStore.getState().accessToken
    return send<T>(config, latest && latest !== accessToken ? latest : await reissue())
  }
}

/** 서버가 발급한 Presigned URL로 S3에 파일을 올린다. contentType은 URL을 발급받을 때와 같아야 한다 */
export const uploadToStorage = async (uploadUrl: string, file: File, contentType: string): Promise<void> => {
  await storage.put(uploadUrl, file, { headers: { 'Content-Type': contentType } })
}
