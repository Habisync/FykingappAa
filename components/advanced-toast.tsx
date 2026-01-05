"use client"

import { useEffect, useState } from 'react'
import { X, CheckCircle, AlertCircle, Info, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils/advanced-utils'

interface ToastProps {
  id: string
  title: string
  description?: string
  type: 'success' | 'error' | 'warning' | 'info' | 'loading'
  duration?: number
  action?: {
    label: string
    onClick: () => void
  }
  onDismiss: (id: string) => void
}

export function Toast({ id, title, description, type, duration = 5000, action, onDismiss }: ToastProps) {
  const [progress, setProgress] = useState(100)

  useEffect(() => {
    if (duration <= 0) return

    const interval = setInterval(() => {
      setProgress(prev => {
        const newProgress = prev - (100 / (duration / 100))
        return Math.max(0, newProgress)
      })
    }, 100)

    return () => clearInterval(interval)
  }, [duration])

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertCircle,
    info: Info,
    loading: Loader2
  }

  const colors = {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500',
    loading: 'bg-blue-500'
  }

  const Icon = icons[type]

  return (
    <div className={cn(
      "relative max-w-sm w-full bg-card border border-border rounded-lg shadow-lg p-4",
      "animate-in slide-in-from-right-2 fade-in-0 duration-300",
      "hover:shadow-xl transition-all"
    )}>
      {/* Progress bar */}
      {duration > 0 && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-border rounded-t-lg overflow-hidden">
          <div
            className={cn("h-full transition-all ease-linear", colors[type])}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="flex items-start gap-3">
        <div className={cn(
          "flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center",
          colors[type],
          type === 'loading' && 'animate-spin'
        )}>
          <Icon className="w-4 h-4 text-white" />
        </div>

        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-foreground">{title}</h4>
          {description && (
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          )}

          {action && (
            <button
              onClick={action.onClick}
              className="text-sm text-primary hover:text-primary/80 underline mt-2"
            >
              {action.label}
            </button>
          )}
        </div>

        <button
          onClick={() => onDismiss(id)}
          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:bg-secondary transition-colors"
        >
          <X className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  )
}

interface ToastContainerProps {
  toasts: ToastProps[]
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'
}

export function ToastContainer({ toasts, position = 'top-right' }: ToastContainerProps) {
  const positionClasses = {
    'top-left': 'top-4 left-4',
    'top-right': 'top-4 right-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'top-center': 'top-4 left-1/2 -translate-x-1/2',
    'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2'
  }

  return (
    <div className={cn(
      "fixed z-50 pointer-events-none",
      positionClasses[position]
    )}>
      <div className="flex flex-col gap-3 max-w-sm w-full">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <Toast {...toast} />
          </div>
        ))}
      </div>
    </div>
  )
}

// Hook to use the toast system
export function useToastSystem() {
  const [toasts, setToasts] = useState<ToastProps[]>([])

  const addToast = (toast: Omit<ToastProps, 'id' | 'onDismiss'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    const newToast: ToastProps = {
      ...toast,
      id,
      onDismiss: (toastId) => {
        setToasts(prev => prev.filter(t => t.id !== toastId))
      }
    }

    setToasts(prev => [...prev, newToast])

    // Auto-dismiss if duration is set
    if (toast.duration !== undefined && toast.duration > 0) {
      setTimeout(() => {
        setToasts(prev => prev.filter(t => t.id !== id))
      }, toast.duration)
    }

    return id
  }

  const dismissToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }

  const clearAll = () => {
    setToasts([])
  }

  // Convenience methods
  const success = (title: string, description?: string, options?: Partial<ToastProps>) =>
    addToast({ ...options, title, description, type: 'success' })

  const error = (title: string, description?: string, options?: Partial<ToastProps>) =>
    addToast({ ...options, title, description, type: 'error' })

  const warning = (title: string, description?: string, options?: Partial<ToastProps>) =>
    addToast({ ...options, title, description, type: 'warning' })

  const info = (title: string, description?: string, options?: Partial<ToastProps>) =>
    addToast({ ...options, title, description, type: 'info' })

  const loading = (title: string, description?: string, options?: Partial<ToastProps>) =>
    addToast({ ...options, title, description, type: 'loading' })

  return {
    toasts,
    addToast,
    dismissToast,
    clearAll,
    success,
    error,
    warning,
    info,
    loading
  }
}
