import type { ButtonHTMLAttributes } from 'react'

type Variant = 'primary' | 'secondary' | 'outline' | 'kakao' | 'glass'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** 요청 중일 때 true. 스피너를 보여주고 중복 클릭을 막는다 */
  loading?: boolean
}

const VARIANT: Record<Variant, string> = {
  primary: 'bg-brown text-white active:bg-brown-pressed',
  secondary: 'bg-secondary text-ink active:bg-line',
  outline: 'border border-point bg-white text-point active:bg-primary',
  kakao: 'bg-kakao text-ink shadow-button',
  glass: 'bg-[#96989c]/36 text-white active:bg-[#96989c]/60',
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
      VARIANT[variant]
    } ${disabled ? 'opacity-50' : ''} ${className}`}
    {...rest}
  >
    {loading && (
      <span aria-hidden className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
    )}
    {children}
  </button>
)

export default Button
