"use client";

import { useEffect, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { LoadingScreen } from "@/components/loading-screen";
import { useAdvancedToast } from "@/lib/hooks/use-toast-advanced";

export default function Page() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const { error } = useAdvancedToast();
  const [isNavigating, setIsNavigating] = useState(false);

  const handleNavigation = useCallback(async () => {
    if (!loading && !isNavigating) {
      setIsNavigating(true);
      try {
        if (user) {
          // Check if user has completed onboarding
          const hasCompletedOnboarding = user.user_metadata?.onboarding_completed;
          if (!hasCompletedOnboarding) {
            router.replace("/onboarding");
          } else {
            router.replace("/explore");
          }
        } else {
          router.replace("/login");
        }
      } catch (navError) {
        console.error("Navigation error:", navError);
        error(
          "Navigation Error",
          "Failed to redirect. Please refresh the page."
        );
        // Fallback navigation
        router.replace("/login");
      }
    }
  }, [user, loading, router, error, isNavigating]);

  useEffect(() => {
    // Add a small delay to ensure auth state is settled
    const timer = setTimeout(() => {
      handleNavigation();
    }, 100);

    return () => clearTimeout(timer);
  }, [handleNavigation]);

  return (
    <LoadingScreen
      message="Initializing OmniMirror..."
      size="lg"
    />
  );
}
