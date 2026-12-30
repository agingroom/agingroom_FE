import { useEffect } from 'react'

interface ToastProps {
  /** null이면 숨긴다 */
  message: string | null
  onClose: () => void
  duration?: number
}

const Toast = ({ message, onClose, duration = 2500 }: ToastProps) => {
  useEffect(() => {
    if (!message) return
    const timer = setTimeout(onClose, duration)
    return () => clearTimeout(timer)
  }, [message, onClose, duration])

  return (
    <div role="status" className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-5">
      {message && <p className="rounded-full bg-ink px-5 py-3 text-sm text-white">{message}</p>}
    </div>
  )
}

export default Toast
