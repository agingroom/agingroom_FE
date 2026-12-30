import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
}

const Checkbox = ({ label, className = '', ...rest }: CheckboxProps) => (
  <label className={`flex min-h-11 cursor-pointer items-center gap-3 text-sm ${className}`}>
    <input type="checkbox" className="size-5 accent-point" {...rest} />
    {label}
  </label>
)

export default Checkbox
