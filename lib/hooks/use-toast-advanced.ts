"use client";

import { useCallback } from "react";
import { toast as shadcnToast } from "@/components/ui/use-toast";

export interface ToastOptions {
  title?: string;
  description?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export function useAdvancedToast() {
  const success = useCallback((title: string, description?: string, options?: Partial<ToastOptions>) => {
    shadcnToast({
      title,
      description,
      duration: options?.duration ?? 3000,
      className: "bg-green-500/10 border-green-500/20 text-green-400",
    });
  }, []);

  const error = useCallback((title: string, description?: string, options?: Partial<ToastOptions>) => {
    shadcnToast({
      title,
      description,
      variant: "destructive",
      duration: options?.duration ?? 5000,
    });
  }, []);

  const warning = useCallback((title: string, description?: string, options?: Partial<ToastOptions>) => {
    shadcnToast({
      title,
      description,
      duration: options?.duration ?? 4000,
      className: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
    });
  }, []);

  const info = useCallback((title: string, description?: string, options?: Partial<ToastOptions>) => {
    shadcnToast({
      title,
      description,
      duration: options?.duration ?? 3000,
      className: "bg-blue-500/10 border-blue-500/20 text-blue-400",
    });
  }, []);

  const loading = useCallback((title: string, description?: string) => {
    return shadcnToast({
      title,
      description,
      duration: Infinity,
      className: "bg-muted border-muted-foreground/20",
    });
  }, []);

  const promise = useCallback(
    async <T,>(
      promiseFn: Promise<T>,
      options: {
        loading: string;
        success: string | ((data: T) => string);
        error: string | ((err: Error) => string);
      }
    ): Promise<T> => {
      const loadingToast = loading(options.loading);

      try {
        const result = await promiseFn;
        loadingToast.dismiss();
        success(
          typeof options.success === "function"
            ? options.success(result)
            : options.success
        );
        return result;
      } catch (err) {
        loadingToast.dismiss();
        error(
          typeof options.error === "function"
            ? options.error(err as Error)
            : options.error
        );
        throw err;
      }
    },
    [success, error, loading]
  );

  const dismiss = useCallback((toastId?: string) => {
    if (toastId) {
      // Individual toast dismissal would need toast ID tracking
    }
  }, []);

  const dismissAll = useCallback(() => {
    // Toast dismissal logic
  }, []);

  return {
    success,
    error,
    warning,
    info,
    loading,
    promise,
    dismiss,
    dismissAll,
    toast: shadcnToast,
  };
}
