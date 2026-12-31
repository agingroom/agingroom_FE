import { useCallback, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

/** 다른 화면이 navigate(주소, { state: { toast: '문구' } })로 넘긴 안내를 보여준다 */
export const useLocationToast = () => {
  const navigate = useNavigate()
  const { state } = useLocation()
  const passed: string | undefined = state?.toast
  const [toast, setToast] = useState<string | null>(passed ?? null)

  const closeToast = useCallback(() => {
    setToast(null)
    // 새로고침했을 때 같은 안내가 다시 뜨지 않게 지운다
    if (passed) navigate('.', { replace: true, state: null })
  }, [navigate, passed])

  return { toast, setToast, closeToast }
}
