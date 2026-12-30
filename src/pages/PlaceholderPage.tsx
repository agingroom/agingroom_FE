import { Header } from '../components/common'

/** 아직 만들지 않은 화면 자리. 화면을 만들면 App.tsx에서 바꿔 끼운다. */
const PlaceholderPage = ({ title }: { title: string }) => (
  <>
    <Header title={title} />
    <main className="flex flex-1 items-center justify-center text-sm text-ink-sub">준비 중인 화면이에요</main>
  </>
)

export default PlaceholderPage
