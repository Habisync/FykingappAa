"use client";

import { Zap } from "lucide-react";

export function AIBanner() {
  return (
    <div className="bg-card border-2 border-gold/30 rounded-xl p-4 mb-6 shadow-lg shadow-gold/10">
      <div className="flex items-start gap-4">
        <div className="bg-gradient-to-br from-gold/20 to-gold/10 p-3 rounded-xl">
          <Zap className="w-6 h-6 text-gold fill-gold" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-bold mb-1 text-foreground">AI-Powered Messaging</h3>
          <p className="text-sm text-muted-foreground">
            Auto-reply, translate & smart replies ready
          </p>
        </div>
      </div>
    </div>
  );
}
