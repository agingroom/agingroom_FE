import { useNavigate } from 'react-router-dom'

interface HeaderProps {
  title: string
  /** 기본값은 이전 화면으로 이동 */
  onBack?: () => void
  showBack?: boolean
}

const Header = ({ title, onBack, showBack = true }: HeaderProps) => {
  const navigate = useNavigate()

  return (
    <header className="relative flex h-13 items-center justify-center bg-background">
      {showBack && (
        <button
          type="button"
          aria-label="뒤로 가기"
          onClick={onBack ?? (() => navigate(-1))}
          className="absolute left-2 flex size-11 items-center justify-center"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="m15 18-6-6 6-6" />
          </svg>
        </button>
      )}
      <h1 className="text-[17px]/5 font-bold">{title}</h1>
    </header>
  )
}

export default Header
