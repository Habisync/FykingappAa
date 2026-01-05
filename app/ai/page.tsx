"use client";

import { useState } from "react";
import { Zap, MessageSquare, Languages, Brain, Clock, ChevronRight, Sparkles } from "lucide-react";
import { Switch } from "../../components/ui/switch";

interface SettingItemProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  enabled: boolean;
  onToggle: () => void;
  hasChevron?: boolean;
}

function SettingItem({ icon, title, description, enabled, onToggle, hasChevron }: SettingItemProps) {
  return (
    <div className="flex items-center gap-4 p-4 hover:bg-secondary/50 rounded-lg transition-colors">
      <div className="bg-gold/10 p-3 rounded-xl">{icon}</div>
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-foreground mb-0.5">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {hasChevron ? (
        <ChevronRight className="w-5 h-5 text-muted-foreground" />
      ) : (
        <Switch checked={enabled} onCheckedChange={onToggle} className="data-[state=checked]:bg-gold" />
      )}
    </div>
  );
}

export const dynamic = 'force-dynamic'
export const runtime = 'edge'

export default function AIPage() {
  const [autoReply, setAutoReply] = useState(true);
  const [quickReplies, setQuickReplies] = useState(true);
  const [autoTranslate, setAutoTranslate] = useState(true);
  const [smartSuggestions, setSmartSuggestions] = useState(true);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="p-6 pb-4">
          <p className="text-xs text-gold font-bold tracking-wider uppercase mb-1">
            OMNIMIRROR
          </p>
          <h1 className="text-4xl font-black text-foreground mb-6">AI Settings</h1>

          {/* Core Features */}
          <div className="mb-8">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              CORE FEATURES
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<Zap className="w-5 h-5 text-gold" />}
                title="Auto-Reply"
                description="AI responds to messages when you're busy"
                enabled={autoReply}
                onToggle={() => setAutoReply(!autoReply)}
              />
              <SettingItem
                icon={<MessageSquare className="w-5 h-5 text-gold" />}
                title="Quick Replies"
                description="Get AI-suggested responses for any message"
                enabled={quickReplies}
                onToggle={() => setQuickReplies(!quickReplies)}
              />
              <SettingItem
                icon={<Languages className="w-5 h-5 text-gold" />}
                title="Auto-Translate"
                description="Automatically translate foreign messages"
                enabled={autoTranslate}
                onToggle={() => setAutoTranslate(!autoTranslate)}
              />
            </div>
          </div>

          {/* Smart Features */}
          <div className="mb-8">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              SMART FEATURES
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<Brain className="w-5 h-5 text-gold" />}
                title="Smart Suggestions"
                description="Context-aware reply recommendations"
                enabled={smartSuggestions}
                onToggle={() => setSmartSuggestions(!smartSuggestions)}
              />
              <SettingItem
                icon={<Clock className="w-5 h-5 text-gold" />}
                title="Scheduled Responses"
                description="Set custom reply times and schedules"
                enabled={false}
                onToggle={() => {}}
                hasChevron
              />
            </div>
          </div>

          {/* AI Info Banner */}
          <div className="bg-card border-2 border-gold/30 rounded-xl p-5 shadow-lg shadow-gold/10">
            <div className="flex items-start gap-3 mb-3">
              <Sparkles className="w-5 h-5 text-gold mt-0.5 flex-shrink-0" />
              <div>
                <h3 className="font-bold text-gold mb-1">Horus Zenith AI</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Our advanced AI learns your communication style to provide personalized
                  replies, translations, and suggestions. All processing is secure and private.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
