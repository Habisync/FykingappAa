"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AIBanner } from "../../components/ai-banner";
import { ConversationCard } from "../../components/conversation-card";
import { LoadingScreen } from "../../components/loading-screen";
import { createBrowserClient } from '@supabase/ssr';
import { Database } from '../../types/database';
import { subscribeToConversationMessages } from '../../lib/supabase';
import { Sparkles, MessageCircle } from "lucide-react";
import { Button } from "../../components/ui/button";
import { useToast } from "../../components/ui/use-toast";

interface Conversation {
  id: string;
  participant_1_id: string;
  participant_2_id: string;
  last_message_id?: string;
  last_message_preview?: string;
  last_activity: string;
  type: 'direct' | 'group';
  room_id?: string;
  created_at: string;
  updated_at: string;
  // Legacy fields for compatibility
  user?: {
    id: string;
    name: string;
    username: string;
    avatar: string | null;
    is_online: boolean;
    last_seen: string;
  };
  lastMessage?: string;
  timestamp?: string;
  unreadCount?: number;
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const router = useRouter();
  const { toast } = useToast();

  const supabase = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Check authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const { data: { user }, error } = await supabase.auth.getUser();
        if (error) throw error;
        setUser(user);
      } catch (error) {
        console.error('Auth check failed:', error);
      } finally {
        setAuthLoading(false);
      }
    };

    checkAuth();
  }, [supabase.auth]);

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  // Fetch conversations
  useEffect(() => {
    if (!user) return;

    const fetchConversations = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('conversations')
          .select(`
            id,
            updated_at,
            messages!inner(
              content,
              created_at,
              sender_id,
              receiver_id,
              read_at
            ),
            participants!conversation_participants(
              user_id,
              users!inner(
                id,
                name,
                username,
                avatar,
                is_online,
                last_seen
              )
            )
          `)
          .contains('participants', [user.id])
          .order('updated_at', { ascending: false })
          .limit(50);

        if (error) throw error;

        // Transform data to match expected format
        const transformedConversations: Conversation[] = (data || []).map((conv: any) => {
          const otherParticipant = conv.participants
            .find((p: any) => p.users.id !== user.id)?.users;

          if (!otherParticipant) return null;

          const lastMessage = conv.messages?.[0];
          const unreadCount = conv.messages?.filter((m: any) =>
            m.receiver_id === user.id && !m.read_at
          ).length || 0;

          return {
            id: conv.id,
            user: {
              id: otherParticipant.id,
              name: otherParticipant.name,
              username: otherParticipant.username,
              avatar: otherParticipant.avatar,
              is_online: otherParticipant.is_online,
              last_seen: otherParticipant.last_seen,
            },
            lastMessage: lastMessage?.content || "No messages yet",
            timestamp: lastMessage?.created_at || conv.updated_at,
            unreadCount,
          };
        }).filter(Boolean) as Conversation[];

        setConversations(transformedConversations);
      } catch (err) {
        console.error('Error fetching conversations:', err);
        setError('Failed to load conversations');
        toast({
          title: "Error",
          description: "Failed to load conversations. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();

    // Subscribe to real-time updates using broadcast (following Supabase realtime guide)
    // Since we can't subscribe to all conversations efficiently, we'll refresh on any message activity
    // In a production app, you'd subscribe to each conversation individually
    const subscription = supabase
      .channel('messages:all', {
        config: {
          broadcast: { self: true },
          private: true // Required for RLS authorization
        }
      })
      .on('broadcast', { event: 'message_created' }, (payload) => {
        // Refresh conversations when new messages arrive in any conversation
        fetchConversations();
      })
      .on('broadcast', { event: 'message_updated' }, (payload) => {
        fetchConversations();
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('✅ Subscribed to message broadcasts');
        } else if (status === 'CHANNEL_ERROR') {
          console.error('❌ Failed to subscribe to message broadcasts');
        }
      });

    return () => {
      if (subscription) {
        supabase.removeChannel(subscription);
      }
    };
  }, [user, supabase, toast]);

  // Show loading screen while auth is loading
  if (authLoading) {
    return <LoadingScreen message="Authenticating..." />;
  }

  // Redirect if not authenticated
  if (!user) {
    return null;
  }

  if (loading) {
    return <LoadingScreen message="Loading conversations..." />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto" />
          <h2 className="text-xl font-semibold">Unable to load messages</h2>
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <div>
            <p className="text-xs text-gold font-bold tracking-wider uppercase mb-1">
              OMNIMIRROR
            </p>
            <h1 className="text-4xl font-black text-foreground">Messages</h1>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="bg-gold/10 border-gold/30 text-gold hover:bg-gold/20 font-semibold"
          >
            <Sparkles className="w-4 h-4 mr-1.5" />
            AI Active
          </Button>
        </div>

        {/* Content */}
        <div className="px-6">
          <AIBanner />

          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-4">
              <MessageCircle className="w-16 h-16 text-muted-foreground" />
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
                <p className="text-muted-foreground text-sm">
                  Start exploring to find people to connect with!
                </p>
              </div>
              <Button
                onClick={() => router.push("/explore")}
                className="bg-gold hover:bg-gold/90 text-black font-semibold"
              >
                Start Exploring
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {conversations.map((conversation) => (
                <ConversationCard key={conversation.id} conversation={conversation} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
