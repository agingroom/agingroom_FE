const KEY = 'agingroom:onboarding-done'

// 시크릿 모드 등에서 저장소를 못 쓰면 온보딩을 다시 보여주는 정도로 넘어간다
export const isOnboardingDone = () => {
  try {
    return localStorage.getItem(KEY) === 'true'
  } catch {
    return false
  }
}

export const markOnboardingDone = () => {
  try {
    localStorage.setItem(KEY, 'true')
  } catch {
    // 저장하지 못해도 화면 이동에는 문제가 없다
  }
}
