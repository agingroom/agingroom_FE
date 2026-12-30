interface ToggleProps {
  checked: boolean
  onChange: (checked: boolean) => void
  /** 화면에는 안 보이고 스크린리더가 읽는 이름 */
  label: string
}

const Toggle = ({ checked, onChange, label }: ToggleProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`h-7 w-11.5 shrink-0 rounded-full p-0.5 transition-colors ${checked ? 'bg-point' : 'bg-disabled'}`}
  >
    <span className={`block size-6 rounded-full bg-white transition-transform ${checked ? 'translate-x-4.5' : ''}`} />
  </button>
)

export default Toggle
