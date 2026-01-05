"use client";

import { Event } from "../lib/types";
import { Clock, MapPin, Users, Check } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { Button } from "./ui/button";

const categoryEmoji = {
  gym: "💪",
  cinema: "🎬",
  meetup: "☕",
  drinks: "🍷",
  food: "🍕",
};

interface EventCardProps {
  event: Event;
  onRSVP?: (eventId: string) => void;
}

export function EventCard({ event, onRSVP }: EventCardProps) {
  return (
    <div className="bg-card rounded-xl border-2 border-border p-4 hover:border-gold/30 transition-all">
      <div className="flex items-start gap-3 mb-3">
        <div className="text-3xl">{categoryEmoji[event.category]}</div>
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-foreground mb-0.5">{event.title}</h3>
          <p className="text-xs text-muted-foreground">
            by {event.organizer.full_name || event.organizer.username}
          </p>
        </div>
        {event.date && (
          <span className="text-xs font-bold text-gold bg-gold/10 px-2 py-1 rounded">
            {event.date}
          </span>
        )}
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Clock className="w-4 h-4" />
          <span>{event.time}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <MapPin className="w-4 h-4" />
          <span>{event.location}</span>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span>{event.attendees} going</span>
        </div>
      </div>

      {event.isGoing ? (
        <Button
          variant="outline"
          className="w-full bg-green/10 border-green/30 text-green hover:bg-green/20 font-bold"
          disabled
        >
          <Check className="w-4 h-4 mr-2" />
          You're going!
        </Button>
      ) : (
        <Button
          variant="outline"
          className="w-full border-gold/30 text-gold hover:bg-gold/10 font-bold"
          onClick={() => onRSVP?.(event.id)}
        >
          RSVP
        </Button>
      )}
    </div>
  );
}
