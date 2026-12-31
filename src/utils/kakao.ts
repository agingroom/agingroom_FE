const REST_API_KEY = import.meta.env.VITE_KAKAO_REST_API_KEY ?? ''
const STATE_KEY = 'agingroom:kakaoState'
export const KAKAO_CALLBACK_PATH = '/login/kakao/callback'

/** 카카오 로그인 화면으로 이동한다. 키가 없어서 이동할 수 없으면 false를 돌려준다 */
export const startKakaoLogin = () => {
  // 다른 사이트가 끼어들지 못하게, 돌아왔을 때 같은 값인지 확인한다
  const state = crypto.getRandomValues(new Uint32Array(4)).join('-')
  sessionStorage.setItem(STATE_KEY, state)

  if (!REST_API_KEY) {
    if (!import.meta.env.DEV) return false
    window.location.assign(`${KAKAO_CALLBACK_PATH}?${new URLSearchParams({ code: 'mock', state })}`)
    return true
  }

  const params = new URLSearchParams({
    client_id: REST_API_KEY,
    redirect_uri: window.location.origin + KAKAO_CALLBACK_PATH,
    response_type: 'code',
    state,
  })
  window.location.assign(`https://kauth.kakao.com/oauth/authorize?${params}`)
  return true
}

export const isKakaoStateValid = (state: string | null) =>
  state !== null && state === sessionStorage.getItem(STATE_KEY)
