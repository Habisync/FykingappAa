"use client";

import { ChevronLeft, MapPin, MessageCircle } from "lucide-react";
import Link from "next/link";
import { Button } from "../../../components/ui/button";
import { mockUsers } from "../../../lib/mock-data";

export default function ProfilePage({ params }: { params: { id: string } }) {
  const user = mockUsers.find((u) => u.id === params.id) || mockUsers[0] as any;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="relative">
          <div className="aspect-[3/4] relative">
            <img
              src={user.avatar_url || undefined}
              alt={user.full_name || user.username}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-0 left-0 right-0 p-4">
              <Link href="/explore">
                <Button
                  variant="ghost"
                  size="icon"
                  className="bg-black/40 backdrop-blur-sm text-white hover:bg-black/60"
                >
                  <ChevronLeft className="w-6 h-6" />
                </Button>
              </Link>
            </div>
            {user.metadata?.isOnline && (
              <div className="absolute bottom-2 right-2 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
            )}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-6 pt-12">
              <h1 className="text-3xl font-black text-white mb-2">{user.name}</h1>
              <div className="flex items-center gap-1.5 text-gold mb-3">
                <MapPin className="w-4 h-4 fill-gold" />
                <h1 className="text-2xl font-bold">{user.full_name || user.username}</h1>
                <span className="text-sm text-white/80">{user.location}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Bio */}
          {user.bio && (
            <div className="mb-6">
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2">
                About
              </h2>
              <p className="text-foreground">{user.bio}</p>
            </div>
          )}

          {/* Interests */}
          {user.interests && user.interests.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                Interests
              </h2>
              <div className="flex flex-wrap gap-2">
                {user.interests.map((interest: string) => (
                  <span
                    key={interest}
                    className="bg-gold/20 text-gold px-4 py-2 rounded-full text-sm font-bold border-2 border-gold/30"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Button */}
          <Link href="/messages/1">
            <Button className="w-full bg-gold text-background hover:bg-gold/90 font-bold h-12 text-base">
              <MessageCircle className="w-5 h-5 mr-2" />
              Send Message
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
