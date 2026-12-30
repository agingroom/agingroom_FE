import type { InputHTMLAttributes } from 'react'

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label: string
  /** lg는 '전체 동의'처럼 강조할 때 쓴다 */
  size?: 'md' | 'lg'
}

const SIZE = {
  md: 'py-2.5 text-sm/5.5',
  lg: 'py-4 text-base/5.5 font-bold',
}

const Checkbox = ({ label, size = 'md', className = '', ...rest }: CheckboxProps) => (
  <label className={`flex cursor-pointer items-center gap-2.5 ${SIZE[size]} ${className}`}>
    <input
      type="checkbox"
      className="m-0.5 size-4.5 shrink-0 cursor-pointer appearance-none rounded-full border border-ink-sub bg-[length:14px] bg-center bg-no-repeat checked:border-point checked:bg-point checked:bg-[url('/icons/check.svg')]"
      {...rest}
    />
    {label}
  </label>
)

export default Checkbox
