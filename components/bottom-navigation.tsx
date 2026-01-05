"use client";

import { MessageCircle, Compass, Calendar, Sparkles, Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "../lib/utils";
import { Suspense } from "react";

const navItems = [
  { icon: MessageCircle, label: "Messages", href: "/messages" },
  { icon: Compass, label: "Explore", href: "/explore" },
  { icon: Calendar, label: "Events", href: "/events" },
  { icon: Sparkles, label: "AI", href: "/ai" },
  { icon: Settings, label: "Settings", href: "/settings" },
];

function BottomNavigationContent() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border">
      <div className="flex items-center justify-around h-20 max-w-lg mx-auto px-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);
          const Icon = item.icon;
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 px-4 py-2 rounded-lg transition-colors",
                isActive ? "text-gold" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className={cn("w-6 h-6", isActive && "fill-gold")} />
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export function BottomNavigation() {
  return (
    <Suspense fallback={<nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border h-20" />}>
      <BottomNavigationContent />
    </Suspense>
  );
}
