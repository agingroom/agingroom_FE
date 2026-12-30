import { useId, type InputHTMLAttributes, type ReactNode } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  /** 기본 13px, lg는 15px */
  labelSize?: 'md' | 'lg'
  hint?: ReactNode
  /** 값이 있으면 빨간 테두리와 함께 hint 대신 보여준다 */
  error?: ReactNode
}

const Input = ({ label, labelSize = 'md', hint, error, id, className = '', ...rest }: InputProps) => {
  const autoId = useId()
  const inputId = id ?? autoId
  const messageId = `${inputId}-message`
  const message = error || hint

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={inputId} className={labelSize === 'lg' ? 'text-[15px]/5.5 font-semibold' : 'text-[13px]/[1.45] font-bold'}>
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        className={`h-12.5 w-full rounded-field border-[1.5px] bg-field px-4 text-base outline-none placeholder:text-ink-sub ${
          error ? 'border-error' : 'border-transparent focus:border-point'
        } ${className}`}
        {...rest}
      />
      {message && (
        <p id={messageId} role={error ? 'alert' : undefined} className={`text-xs/3.5 ${error ? 'text-error' : 'text-ink-sub'}`}>
          {message}
        </p>
      )}
    </div>
  )
}

export default Input
