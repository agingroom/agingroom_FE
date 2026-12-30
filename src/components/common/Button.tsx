import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'outline'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** 요청 중일 때 true. 스피너를 보여주고 중복 클릭을 막는다 */
  loading?: boolean
}

const VARIANT: Record<Variant, string> = {
  primary: 'bg-point text-white active:bg-point-pressed',
  secondary: 'bg-primary text-ink active:bg-line',
  outline: 'border border-point bg-white text-point active:bg-primary',
}

const Button = ({
  variant = 'primary',
  type = 'button',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...rest
}: ButtonProps) => (
  <button
    type={type}
    disabled={disabled || loading}
    aria-busy={loading}
    className={`flex h-13 w-full items-center justify-center gap-2 rounded-button px-4 text-base font-bold transition-colors ${
      disabled ? 'bg-disabled text-white' : VARIANT[variant]
    } ${className}`}
    {...rest}
  >
    {loading && (
      <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
    )}
    {children}
  </button>
)

export default Button
