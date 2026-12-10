// frontend/src/dashboard/shared/common/LoadingState.tsx

interface LoadingStateProps {
  message?: string
}

export function LoadingState({ message = 'Loading…' }: LoadingStateProps) {
  return (
    <div className="text-center py-16 px-4 max-w-sm mx-auto">
      {/* Spinner */}
      <div className="flex items-center justify-center mb-6">
        <span
          className="block w-10 h-10 rounded-full border-[3px] border-gray-200 border-t-green-600 animate-spin"
          aria-hidden="true"
        />
      </div>

      <p className="text-sm font-medium text-gray-500">{message}</p>
    </div>
  )
}