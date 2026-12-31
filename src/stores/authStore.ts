import { create } from 'zustand'

const SESSION_KEY = 'agingroom:hasSession'

/**
 * 로그인한 적이 있는지만 기억한다. 토큰은 저장하지 않는다.
 * 처음 온 사람까지 토큰 재발급을 요청하지 않으려고 쓴다.
 */
const readHasSession = () => {
  try {
    return localStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

const writeHasSession = (value: boolean) => {
  try {
    if (value) localStorage.setItem(SESSION_KEY, '1')
    else localStorage.removeItem(SESSION_KEY)
  } catch {
    // 저장할 수 없는 브라우저에서는 새로고침할 때 다시 로그인한다
  }
}

interface AuthState {
  /** checking: 자동 로그인 확인 중, error: 네트워크 문제로 확인하지 못함 */
  status: 'checking' | 'guest' | 'member' | 'error'
  /** 메모리에만 둔다. Refresh Token은 HttpOnly 쿠키라 코드에서 읽을 수 없다 */
  accessToken: string | null
  /** 로그인이 풀려서 나온 상태. 로그인 화면에서 안내를 띄운다 */
  expired: boolean
  setSession: (accessToken: string) => void
  clearSession: () => void
  expireSession: () => void
  setStatus: (status: AuthState['status']) => void
}

export const useAuthStore = create<AuthState>((set) => ({
  status: readHasSession() ? 'checking' : 'guest',
  accessToken: null,
  expired: false,
  setSession: (accessToken) => {
    writeHasSession(true)
    set({ status: 'member', accessToken, expired: false })
  },
  clearSession: () => {
    writeHasSession(false)
    set({ status: 'guest', accessToken: null, expired: false })
  },
  expireSession: () => {
    writeHasSession(false)
    set({ status: 'guest', accessToken: null, expired: true })
  },
  setStatus: (status) => set({ status }),
}))
