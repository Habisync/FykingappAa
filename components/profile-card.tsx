"use client";

import { User } from "../lib/types";
import { MapPin, Dumbbell, Plane } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";

interface ProfileCardProps {
  user: User;
}

export function ProfileCard({ user }: ProfileCardProps) {
  return (
    <Link href={`/profile/${user.id}`}>
      <div className="bg-card rounded-2xl overflow-hidden border-2 border-border shadow-lg hover:border-gold/30 transition-all">
        <div className="relative aspect-[3/4]">
            <img
              src={user.avatar_url || undefined}
              alt={user.full_name || user.username}
              className="w-full h-full object-cover"
            />
          {user.metadata?.isOnline && (
            <div className="absolute top-4 right-4 bg-green text-background px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
              <div className="w-2 h-2 bg-background rounded-full" />
              Online
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-6 pt-12">
            <div className="flex items-end justify-between">
              <div>
                <h3 className="text-xl font-bold text-white mb-1">{user.full_name || user.username}</h3>
                <p className="text-sm text-white/80 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  {user.preferences?.location || 'Unknown'}
                </p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="bg-gold text-background hover:bg-gold/90">
                  Connect
                </Button>
                <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                  Message
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
