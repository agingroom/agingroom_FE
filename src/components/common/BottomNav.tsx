import { NavLink } from 'react-router-dom'

// 커뮤니티 탭은 MVP 제외라 뺐다. 2단계에서 이 배열에 추가한다.
const TABS = [
  { to: '/home', label: '홈', path: 'M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z' },
  { to: '/closet', label: '옷장', path: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z' },
  { to: '/my', label: '마이', path: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0' },
]

const BottomNav = () => (
  <nav className="flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)]">
    {TABS.map(({ to, label, path }) => (
      <NavLink
        key={to}
        to={to}
        className={({ isActive }) =>
          `flex h-16 flex-1 flex-col items-center justify-center gap-1 text-xs ${
            isActive ? 'font-bold text-point' : 'text-ink-sub'
          }`
        }
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={path} />
        </svg>
        {label}
      </NavLink>
    ))}
  </nav>
)

export default BottomNav
