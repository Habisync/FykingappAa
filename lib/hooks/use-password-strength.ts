"use client";

import { useMemo } from "react";

export interface PasswordStrength {
  score: number; // 0-4
  level: "weak" | "fair" | "good" | "strong" | "excellent";
  feedback: string[];
  percentage: number;
  color: string;
}

export function usePasswordStrength(password: string): PasswordStrength {
  return useMemo(() => {
    if (!password) {
      return {
        score: 0,
        level: "weak",
        feedback: ["Enter a password"],
        percentage: 0,
        color: "bg-gray-500",
      };
    }

    const feedback: string[] = [];
    let score = 0;

    // Length checks
    if (password.length >= 8) score += 1;
    else feedback.push("Use at least 8 characters");

    if (password.length >= 12) score += 1;
    else if (password.length >= 8) feedback.push("Consider using 12+ characters");

    // Uppercase check
    if (/[A-Z]/.test(password)) score += 0.5;
    else feedback.push("Add uppercase letters");

    // Lowercase check
    if (/[a-z]/.test(password)) score += 0.5;
    else feedback.push("Add lowercase letters");

    // Number check
    if (/\d/.test(password)) score += 0.5;
    else feedback.push("Add numbers");

    // Special character check
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 0.5;
    else feedback.push("Add special characters (!@#$%...)");

    // Diversity check
    const uniqueChars = new Set(password.toLowerCase()).size;
    if (uniqueChars >= 8) score += 0.5;

    // Common patterns check
    const commonPatterns = [
      /^123/, /^abc/i, /^qwerty/i, /^password/i,
      /^admin/i, /^user/i, /^login/i, /1234$/
    ];
    if (commonPatterns.some((pattern) => pattern.test(password))) {
      score = Math.max(0, score - 1);
      feedback.push("Avoid common patterns");
    }

    // Sequential characters check
    if (/(.)\1{2,}/.test(password)) {
      score = Math.max(0, score - 0.5);
      feedback.push("Avoid repeated characters");
    }

    // Calculate final score (0-4 scale)
    const finalScore = Math.min(4, Math.max(0, Math.round(score)));

    const levels: Record<number, { level: PasswordStrength["level"]; color: string }> = {
      0: { level: "weak", color: "bg-red-500" },
      1: { level: "fair", color: "bg-orange-500" },
      2: { level: "good", color: "bg-yellow-500" },
      3: { level: "strong", color: "bg-lime-500" },
      4: { level: "excellent", color: "bg-green-500" },
    };

    const { level, color } = levels[finalScore];

    return {
      score: finalScore,
      level,
      feedback: feedback.length > 0 ? feedback : ["Strong password!"],
      percentage: (finalScore / 4) * 100,
      color,
    };
  }, [password]);
}
