"use client";

import { ChevronLeft, Phone, Video, MoreVertical, Send, Zap } from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarImage, AvatarFallback } from "../../../components/ui/avatar";
import { Button } from "../../../components/ui/button";
import { Input } from "../../../components/ui/input";
import { useState, useEffect } from "react";
import { createBrowserClient } from '@supabase/ssr';
import { Database } from '../../../types/database';
import { useAuth } from '../../../lib/auth-context';
import { useToast } from "../../../components/ui/use-toast";

interface Message {
  id: string;
  content: string;
  created_at: string;
  sender_id: string;
  receiver_id: string;
  message_type: string;
  sender: {
    id: string;
    name: string;
    username: string;
    avatar: string | null;
  };
}

interface OtherUser {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  is_online: boolean;
  last_seen: string;
}

export default function ChatPage({ params }: { params: { id: string } }) {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUser, setOtherUser] = useState<OtherUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const conversationId = params.id;

  const supabase = createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Fetch conversation data and messages
  useEffect(() => {
    if (!user || !conversationId) return;

    const fetchConversationData = async () => {
      try {
        setLoading(true);

        // Use the existing API endpoint to get messages
        const response = await fetch(`/api/messages?conversationId=${conversationId}`, {
          headers: {
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error('Failed to fetch conversation');
        }

        const { messages: messagesData } = await response.json();

        if (!messagesData || messagesData.length === 0) {
          throw new Error('No messages found');
        }

        // Find the other participant from the messages
        const otherParticipant = messagesData[0].sender.id === user.id
          ? messagesData[0].receiver
          : messagesData[0].sender;

        setOtherUser({
          id: otherParticipant.id,
          name: otherParticipant.name,
          username: otherParticipant.username,
          avatar: otherParticipant.avatar,
          is_online: otherParticipant.is_online || false,
          last_seen: otherParticipant.last_seen || new Date().toISOString()
        });

        setMessages(messagesData);

      } catch (error) {
        console.error('Error fetching conversation:', error);
        toast({
          title: "Error",
          description: "Failed to load conversation. Please try again.",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchConversationData();
  }, [user, conversationId, toast]);

  // Send message function
  const sendMessage = async () => {
    if (!message.trim() || !user || !conversationId || sending) return;

    try {
      setSending(true);

      // Use the API endpoint to send messages
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          content: message.trim(),
          messageType: 'TEXT',
          conversationId: conversationId,
          receiverId: otherUser?.id
        })
      });

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      // Clear input
      setMessage('');

      // Refresh messages by refetching from API
      const messagesResponse = await fetch(`/api/messages?conversationId=${conversationId}`);
      if (messagesResponse.ok) {
        const { messages: updatedMessages } = await messagesResponse.json();
        setMessages(updatedMessages || []);
      }

    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading conversation...</p>
        </div>
      </div>
    );
  }

  if (!otherUser) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Conversation not found</p>
          <Link href="/messages">
            <Button variant="outline">Back to Messages</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Link href="/messages">
            <Button variant="ghost" size="icon" className="text-gold">
              <ChevronLeft className="w-6 h-6" />
            </Button>
          </Link>

          <div className="relative">
            <Avatar className="w-10 h-10 border-2 border-border">
              <AvatarImage src={otherUser.avatar || undefined} alt={otherUser.name} />
              <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
            </Avatar>
            {otherUser.is_online && (
              <div className="absolute bottom-0 right-0 w-3 h-3 bg-green border-2 border-card rounded-full" />
            )}
          </div>

          <div className="flex-1">
            <h2 className="font-bold text-foreground">{otherUser.name}</h2>
            <p className="text-xs text-green">
              {otherUser.is_online ? 'Online' : `Last seen ${new Date(otherUser.last_seen).toLocaleDateString()}`}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <Phone className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <Video className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="text-muted-foreground">
              <MoreVertical className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-lg mx-auto w-full">
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.sender_id === user?.id;
              const timestamp = new Date(msg.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div key={msg.id} className="flex flex-col">
                  <div className={`max-w-[75%] ${isMine ? "self-end" : "self-start"}`}>
                    <div
                      className={`rounded-2xl px-4 py-3 ${
                        isMine
                          ? "bg-gold text-background"
                          : "bg-secondary text-foreground"
                      }`}
                    >
                      <p className="text-sm">{msg.content}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 px-2">
                      {timestamp}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Input */}
      <div className="bg-card border-t border-border px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="bg-gold/10 text-gold hover:bg-gold/20"
          >
            <Zap className="w-5 h-5 fill-gold" />
          </Button>

          <Input
            placeholder="Type a message..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            className="flex-1 bg-secondary border-0 text-foreground placeholder:text-muted-foreground"
            disabled={sending}
          />

          <Button
            variant="ghost"
            size="icon"
            className="text-gold"
            disabled={!message.trim() || sending}
            onClick={sendMessage}
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
