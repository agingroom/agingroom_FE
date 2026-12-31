import { useEffect, useState } from 'react'

export interface Countdown {
  /** 시작 시각(ms) */
  startAt: number
  /** 끝나는 시각(ms) */
  endAt: number
}

/** 남은 초. 끝났거나 null이면 0. 실제 시각으로 계산해서 화면을 껐다 켜도 맞는다 */
export const useCountdown = (countdown: Countdown | null) => {
  const [now, setNow] = useState(0)
  const endAt = countdown?.endAt ?? null

  useEffect(() => {
    if (endAt === null) return
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= endAt) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [endAt])

  if (!countdown) return 0
  // now가 아직 갱신되기 전이면 시작 시각을 기준으로 센다
  return Math.max(0, Math.ceil((countdown.endAt - Math.max(now, countdown.startAt)) / 1000))
}
