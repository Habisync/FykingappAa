"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "../../components/ui/button";
import { EventCard } from "../../components/event-card";
import { mockEvents } from "../../lib/mock-data";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";

const categories = [
  { id: "gym", label: "Gym", emoji: "💪" },
  { id: "cinema", label: "Cinema", emoji: "🎬" },
  { id: "meetup", label: "Meetup", emoji: "☕" },
  { id: "drinks", label: "Drinks", emoji: "🍷" },
  { id: "food", label: "Food", emoji: "🍕" },
];

export default function EventsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [showNewEvent, setShowNewEvent] = useState(false);

  const filteredEvents = selectedCategory
    ? mockEvents.filter((e) => e.category === selectedCategory)
    : mockEvents;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-xs text-gold font-bold tracking-wider uppercase mb-1">
                OMNIMIRROR
              </p>
              <h1 className="text-4xl font-black text-foreground">Events</h1>
            </div>
            <Dialog open={showNewEvent} onOpenChange={setShowNewEvent}>
              <DialogTrigger asChild>
                <Button
                  size="icon"
                  className="bg-gold text-background hover:bg-gold/90 rounded-full w-12 h-12"
                >
                  <Plus className="w-6 h-6" />
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-2 border-border">
                <DialogHeader>
                  <DialogTitle className="text-2xl font-black">New Event</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <h3 className="text-sm font-bold text-muted-foreground mb-3">
                    Quick Event Type
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    {categories.map((cat) => (
                      <Button
                        key={cat.id}
                        variant="outline"
                        className="h-20 flex-col gap-2 bg-secondary border-border hover:border-gold/30 hover:bg-secondary/80"
                        onClick={() => setShowNewEvent(false)}
                      >
                        <span className="text-3xl">{cat.emoji}</span>
                        <span className="font-bold">{cat.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Category Filters */}
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(null)}
              className={
                selectedCategory === null
                  ? "bg-gold text-background hover:bg-gold/90 font-bold"
                  : "bg-secondary border-border text-foreground hover:bg-secondary/80"
              }
            >
              All
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat.id}
                variant={selectedCategory === cat.id ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(cat.id)}
                className={
                  selectedCategory === cat.id
                    ? "bg-gold text-background hover:bg-gold/90 font-bold"
                    : "bg-secondary border-border text-foreground hover:bg-secondary/80"
                }
              >
                <span className="mr-1.5">{cat.emoji}</span>
                {cat.label}
              </Button>
            ))}
          </div>

          {/* Events List */}
          <div className="space-y-4">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
