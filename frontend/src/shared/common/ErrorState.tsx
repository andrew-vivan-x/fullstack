// frontend/src/shared/components/ErrorState.tsx
'use client'

import React from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/dashboard/shared/Button'

interface ErrorStateProps {
  message?: string
  reset?: () => void
  compact?: boolean
}

export function ErrorState({
  message = 'Something went wrong.',
  reset,
  compact = false,
}: ErrorStateProps) {
  const router = useRouter()

  const handleReset = () => {
    if (reset) {
      reset()
    } else {
      router.refresh()
    }
  }

  if (compact) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-12 text-center">
        <p className="text-sm text-gray-500 font-medium">{message}</p>
        <Button variant="secondary" onClick={handleReset}>Try again</Button>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center px-4 py-20">
      <div className="flex flex-col items-center gap-6 max-w-md text-center">
        <Image
          src="/svg/error.svg"
          alt="Error"
          width={752}
          height={432}
          priority
          className="w-full max-w-[350px] h-auto"
        />
        <div className="space-y-2">
          <h2 className="text-lg font-semibold text-gray-900">Oops!</h2>
          <p className="text-gray-500 font-medium">{message}</p>
        </div>
        <Button onClick={handleReset}>Try again</Button>
      </div>
    </div>
  )
}