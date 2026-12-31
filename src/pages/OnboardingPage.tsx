import { useRef, useState, type TouchEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/common'
import { markOnboardingDone } from '../utils/onboarding'

const SLIDES = [
  { title: '입을 때마다 기록하세요', lines: ['착용 시간과 사진만 남기면', '내 옷의 에이징이 차곡차곡 쌓여요.'] },
  { title: '변화를 한눈에 비교하세요', lines: ['같은 구도로 찍은 사진을', '슬라이더로 넘기며 비교해요.'] },
  { title: '나만의 에이징을 공유하세요', lines: ['공유카드로 SNS에 올려요.'] },
]
const SWIPE_DISTANCE = 50

/** 1-2 ~ 1-4 온보딩. 처음 들어왔을 때 한 번만 보여준다 */
const OnboardingPage = () => {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const touchStartX = useRef(0)

  const isLast = index === SLIDES.length - 1
  const { title, lines } = SLIDES[index]

  const finish = () => {
    markOnboardingDone()
    navigate('/login', { replace: true })
  }

  const handleTouchEnd = (e: TouchEvent) => {
    const moved = e.changedTouches[0].clientX - touchStartX.current
    if (moved < -SWIPE_DISTANCE && !isLast) setIndex(index + 1)
    if (moved > SWIPE_DISTANCE && index > 0) setIndex(index - 1)
  }

  return (
    <main
      className="relative flex flex-1 flex-col justify-end bg-[#1a1c20] bg-[url(/images/onboarding-bg.jpg)] bg-cover bg-center px-5 pb-8.5 text-center text-white"
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
      }}
      onTouchEnd={handleTouchEnd}
    >
      {!isLast && (
        <button type="button" onClick={finish} className="absolute top-4.5 right-5 text-sm/5 font-bold underline after:absolute after:-inset-3">
          건너뛰기
        </button>
      )}
      <div aria-live="polite">
        <h1 className="text-2xl/[1.45] font-bold">{title}</h1>
        <p className="mt-6 h-11.5 text-[15px]/[1.5]">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </p>
      </div>
      <div role="img" aria-label={`${SLIDES.length}장 중 ${index + 1}번째`} className="mt-19.75 flex justify-center gap-1.5">
        {SLIDES.map((slide, i) => (
          <span key={slide.title} className={`h-1.5 rounded-full ${i === index ? 'w-4.5 bg-[#eef5fd]' : 'w-1.5 bg-disabled'}`} />
        ))}
      </div>
      <Button variant="glass" className="mt-13.75" onClick={isLast ? finish : () => setIndex(index + 1)}>
        {isLast ? '시작하기' : '다음'}
      </Button>
    </main>
  )
}

export default OnboardingPage
