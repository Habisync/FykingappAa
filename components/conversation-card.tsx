"use client";

import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Conversation } from "../lib/types";
import { cn } from "../lib/utils";

interface ConversationCardProps {
  conversation: Conversation;
}

export function ConversationCard({ conversation }: ConversationCardProps) {
  const { user, lastMessage, timestamp, unreadCount } = conversation as any;

  return (
    <Link href={`/messages/${conversation.id}`}>
      <div className="flex items-center gap-4 p-4 hover:bg-secondary/50 rounded-lg transition-colors">
        <div className="relative">
            <Avatar className="w-14 h-14 border-2 border-border">
              <AvatarImage src={user.avatar_url || undefined} alt={user.full_name || user.username} />
              <AvatarFallback>{(user.full_name || user.username).charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
          {user.metadata?.isOnline && (
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green border-2 border-background rounded-full" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-foreground truncate">{user.full_name || user.username}</h3>
            <span className="text-xs text-muted-foreground whitespace-nowrap ml-2">
              {timestamp}
            </span>
          </div>
          <p className="text-sm text-muted-foreground truncate">{lastMessage}</p>
        </div>

        {unreadCount > 0 && (
          <div className="flex-shrink-0 bg-gold text-background w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold">
            {unreadCount}
          </div>
        )}
      </div>
    </Link>
  );
}
