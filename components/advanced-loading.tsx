"use client"

import { useEffect, useState } from 'react'
import { Loader2, Zap, Heart, MessageCircle, Users, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils/advanced-utils'

interface AdvancedLoadingProps {
  variant?: 'spinner' | 'pulse' | 'skeleton' | 'progress' | 'ai' | 'social'
  size?: 'sm' | 'md' | 'lg' | 'xl'
  color?: 'primary' | 'secondary' | 'gold' | 'white'
  text?: string
  showProgress?: boolean
  progress?: number
  className?: string
}

export function AdvancedLoading({
  variant = 'spinner',
  size = 'md',
  color = 'primary',
  text,
  showProgress = false,
  progress,
  className
}: AdvancedLoadingProps) {
  const [animatedProgress, setAnimatedProgress] = useState(0)

  useEffect(() => {
    if (showProgress && progress !== undefined) {
      const timer = setTimeout(() => {
        setAnimatedProgress(progress)
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [progress, showProgress])

  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
    xl: 'w-12 h-12'
  }

  const colorClasses = {
    primary: 'text-primary',
    secondary: 'text-muted-foreground',
    gold: 'text-gold',
    white: 'text-white'
  }

  if (variant === 'spinner') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <Loader2 className={cn('animate-spin', sizeClasses[size], colorClasses[color])} />
        {text && (
          <span className={cn('ml-2 text-sm', colorClasses[color])}>
            {text}
          </span>
        )}
      </div>
    )
  }

  if (variant === 'pulse') {
    return (
      <div className={cn('flex items-center justify-center', className)}>
        <div className={cn(
          'rounded-full animate-pulse',
          sizeClasses[size],
          color === 'gold' ? 'bg-gold/20' :
          color === 'white' ? 'bg-white/20' :
          'bg-primary/20'
        )} />
        {text && (
          <span className={cn('ml-2 text-sm animate-pulse', colorClasses[color])}>
            {text}
          </span>
        )}
      </div>
    )
  }

  if (variant === 'skeleton') {
    return (
      <div className={cn('space-y-3', className)}>
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-secondary rounded-full animate-pulse" />
          <div className="space-y-2 flex-1">
            <div className="h-4 bg-secondary rounded animate-pulse w-3/4" />
            <div className="h-3 bg-secondary rounded animate-pulse w-1/2" />
          </div>
        </div>
        {text && (
          <div className="text-center text-sm text-muted-foreground mt-4">
            {text}
          </div>
        )}
      </div>
    )
  }

  if (variant === 'progress') {
    return (
      <div className={cn('space-y-2', className)}>
        {text && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{text}</span>
            {showProgress && (
              <span className="text-foreground font-medium">
                {animatedProgress}%
              </span>
            )}
          </div>
        )}
        <div className="w-full bg-secondary rounded-full h-2 overflow-hidden">
          <div
            className={cn(
              'h-full rounded-full transition-all duration-300 ease-out',
              color === 'gold' ? 'bg-gold' :
              color === 'white' ? 'bg-white' :
              'bg-primary'
            )}
            style={{ width: `${animatedProgress}%` }}
          />
        </div>
      </div>
    )
  }

  if (variant === 'ai') {
    return (
      <div className={cn('flex items-center justify-center space-x-3', className)}>
        <div className="relative">
          <Sparkles className={cn('animate-pulse', sizeClasses[size], colorClasses[color])} />
          <div className="absolute inset-0 animate-ping">
            <Sparkles className={cn('opacity-30', sizeClasses[size], colorClasses[color])} />
          </div>
        </div>
        <div className="space-y-1">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-gold rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          {text && (
            <span className="text-sm text-muted-foreground block text-center">
              {text}
            </span>
          )}
        </div>
      </div>
    )
  }

  if (variant === 'social') {
    const icons = [Heart, MessageCircle, Users, Zap]
    const [currentIcon, setCurrentIcon] = useState(0)

    useEffect(() => {
      const interval = setInterval(() => {
        setCurrentIcon(prev => (prev + 1) % icons.length)
      }, 1000)
      return () => clearInterval(interval)
    }, [])

    const IconComponent = icons[currentIcon]

    return (
      <div className={cn('flex flex-col items-center justify-center space-y-3', className)}>
        <div className="relative">
          <IconComponent className={cn(
            'transition-all duration-300',
            sizeClasses[size],
            colorClasses[color]
          )} />
          <div className="absolute inset-0 animate-pulse opacity-50">
            <IconComponent className={cn(sizeClasses[size], colorClasses[color])} />
          </div>
        </div>
        {text && (
          <span className="text-sm text-muted-foreground text-center">
            {text}
          </span>
        )}
      </div>
    )
  }

  return null
}

// Skeleton components for different content types
export function ProfileSkeleton() {
  return (
    <div className="bg-card rounded-2xl border-2 border-border overflow-hidden">
      <div className="aspect-[3/4] bg-secondary animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-5 bg-secondary rounded animate-pulse w-24" />
          <div className="h-4 bg-secondary rounded animate-pulse w-12" />
        </div>
        <div className="h-4 bg-secondary rounded animate-pulse w-32" />
        <div className="flex flex-wrap gap-1">
          <div className="h-6 bg-secondary rounded-full animate-pulse w-16" />
          <div className="h-6 bg-secondary rounded-full animate-pulse w-20" />
          <div className="h-6 bg-secondary rounded-full animate-pulse w-14" />
        </div>
        <div className="flex gap-2">
          <div className="h-8 bg-secondary rounded animate-pulse flex-1" />
          <div className="h-8 bg-secondary rounded animate-pulse flex-1" />
        </div>
      </div>
    </div>
  )
}

export function MessageSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="flex space-x-3">
          <div className="w-10 h-10 bg-secondary rounded-full animate-pulse flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="flex items-center space-x-2">
              <div className="h-4 bg-secondary rounded animate-pulse w-20" />
              <div className="h-3 bg-secondary rounded animate-pulse w-16" />
            </div>
            <div className="space-y-1">
              <div className="h-4 bg-secondary rounded animate-pulse w-full" />
              <div className="h-4 bg-secondary rounded animate-pulse w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="bg-card rounded-xl border-2 border-border p-4 space-y-3">
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 bg-secondary rounded-full animate-pulse" />
        <div className="space-y-2 flex-1">
          <div className="h-4 bg-secondary rounded animate-pulse w-24" />
          <div className="h-3 bg-secondary rounded animate-pulse w-32" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="h-4 bg-secondary rounded animate-pulse w-full" />
        <div className="h-4 bg-secondary rounded animate-pulse w-5/6" />
        <div className="h-4 bg-secondary rounded animate-pulse w-4/6" />
      </div>
    </div>
  )
}
