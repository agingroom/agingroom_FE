import { Outlet } from 'react-router-dom'

/** 모든 화면을 모바일 폭(412px)으로 가운데 정렬한다 */
const MobileLayout = () => (
  <div className="mx-auto flex min-h-dvh max-w-103 flex-col">
    <Outlet />
  </div>
)

export default MobileLayout
