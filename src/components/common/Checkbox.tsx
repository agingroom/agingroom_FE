import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string
}

const Checkbox = ({ label, className = '', ...rest }: CheckboxProps) => (
  <label className={`flex min-h-11 cursor-pointer items-center gap-3 text-sm ${className}`}>
    <input type="checkbox" className="size-5 shrink-0 appearance-none rounded-full border border-ink-sub bg-[length:14px] bg-center bg-no-repeat checked:border-point checked:bg-point checked:bg-[url('/icons/check.svg')]" {...rest} />
    {label}
  </label>
)

export default Checkbox
