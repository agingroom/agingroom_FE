import type { ButtonHTMLAttributes } from 'react'

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
}

const Chip = ({ selected = false, disabled, className = '', ...rest }: ChipProps) => (
  <button
    type="button"
    aria-pressed={selected}
    disabled={disabled}
    className={`h-9 rounded-full px-4 text-sm disabled:opacity-40 ${
      selected ? 'bg-point font-bold text-white' : 'bg-primary text-ink'
    } ${className}`}
    {...rest}
  />
)

export default Chip
