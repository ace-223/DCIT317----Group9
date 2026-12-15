import { useId, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  hint?: string
  error?: string
}

export function Input({
  label,
  hint,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`

  const describedBy = [
    hint ? hintId : undefined,
    error ? errorId : undefined,
  ]
    .filter(Boolean)
    .join(' ') || undefined

  return (
    <div className="flex w-full flex-col gap-1.5">
      <label htmlFor={inputId} className="text-sm font-medium text-ink">
        {label}
        {props.required && <span className="ml-1 text-crit-fg">*</span>}
      </label>

      <input
        id={inputId}
        aria-invalid={Boolean(error) || undefined}
        aria-describedby={describedBy}
        className={[
          'w-full rounded-lg border bg-surface px-3 py-2 text-sm text-ink',
          'placeholder:text-muted',
          'focus:border-terracotta focus:outline-none focus:ring-2 focus:ring-terracotta/20',
          'disabled:cursor-not-allowed disabled:bg-canvas disabled:opacity-60',
          error ? 'border-crit-fg' : 'border-line',
          className,
        ].join(' ')}
        {...props}
      />

      {hint && (
        <p id={hintId} className="text-xs text-muted">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs text-crit-fg">
          {error}
        </p>
      )}
    </div>
  )
}
