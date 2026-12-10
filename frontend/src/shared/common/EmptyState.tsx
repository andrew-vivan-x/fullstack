// frontend/src/shared/components/EmptyState.tsx
import { Button } from '@/dashboard/shared/Button'

function EmptyIllustration() {
  return (
    <img
      src="/svg/empty-leaf.svg"
      alt=""
      aria-hidden="true"
      width={180}
      height={180}
      className="mx-auto"
    />
  )
}

interface EmptyStateProps {
  message: string
  subtitle?: string
  ctaLabel?: string
  onCtaClick?: () => void
  ctaIcon?: React.ReactNode
}

export function EmptyState({
  message,
  subtitle,
  ctaLabel,
  onCtaClick,
  ctaIcon,
}: EmptyStateProps) {
  return (
    <div className="text-center py-16 px-4 max-w-sm mx-auto">
      <EmptyIllustration />

      <h3 className="text-base font-semibold text-gray-700 tracking-tight">
        {message}
      </h3>

      {subtitle && (
        <p className={`text-xs text-gray-400 mt-2 max-w-xs mx-auto leading-relaxed ${ctaLabel ? 'mb-6' : ''}`}>
          {subtitle}
        </p>
      )}

      {ctaLabel && onCtaClick && (
        <Button
          variant="primary"
          onClick={onCtaClick}
          iconLeft={ctaIcon}
        >
          {ctaLabel}
        </Button>
      )}
    </div>
  )
}