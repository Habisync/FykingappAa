 import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { z } from 'zod'

const SendMessageSchema = z.object({
  content: z.string().min(1).max(1000),
  messageType: z.enum(['TEXT', 'IMAGE', 'VIDEO', 'AUDIO', 'LOCATION']).default('TEXT'),
  conversationId: z.string().optional(),
  receiverId: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      console.error('Authentication error:', authError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { content, messageType, conversationId, receiverId } = SendMessageSchema.parse(body)

    // Validate that we have either a conversation or receiver
    if (!conversationId && !receiverId) {
      return NextResponse.json({ 
        error: 'Either conversationId or receiverId is required' 
      }, { status: 400 })
    }

    let targetConversationId = conversationId

    // If no conversation ID, create or find existing conversation
    if (!conversationId && receiverId) {
      // Check if conversation already exists
      const { data: existingConv } = await supabase
        .from('conversations')
        .select('id')
        .contains('participants', [user.id, receiverId])
        .single()

      if (existingConv) {
        targetConversationId = existingConv.id
      } else {
        // Create new conversation
        const { data: newConv, error: convError } = await supabase
          .from('conversations')
          .insert({
            participants: [user.id, receiverId]
          })
          .select('id')
          .single()

        if (convError) {
          return NextResponse.json({ error: convError.message }, { status: 500 })
        }

        targetConversationId = newConv.id
      }
    }

    // Send the message
    const { data: message, error } = await supabase
      .from('messages')
      .insert({
        conversation_id: targetConversationId,
        sender_id: user.id,
        receiver_id: receiverId,
        content,
        message_type: messageType
      })
      .select(`
        *,
        sender:users(id, name, username, avatar),
        receiver:users(id, name, username, avatar)
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Update conversation metadata
    await supabase
      .from('conversations')
      .update({
        updated_at: new Date().toISOString(),
        last_message_at: new Date().toISOString(),
        message_count: supabase.rpc('increment', { 
          table_name: 'conversations', 
          id: targetConversationId, 
          column_name: 'message_count' 
        })
      })
      .eq('id', targetConversationId)

    // Generate AI features if enabled
    const aiFeatures = await generateAiFeatures(content, targetConversationId!, user.id)

    return NextResponse.json({ 
      message: { ...message, ...aiFeatures },
      conversationId: targetConversationId
    })
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

async function generateAiFeatures(content: string, conversationId: string, senderId: string) {
  const features: any = {}

  try {
    // AI Translation (if content contains non-English characters)
    if (/[^a-zA-Z0-9\s.,!?;:'"-]/.test(content)) {
      const translationResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/ai/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          target_language: 'en'
        })
      })

      if (translationResponse.ok) {
        const { translation } = await translationResponse.json()
        features.aiTranslation = translation
      }
    }

    // AI Reply Suggestion
    const replyResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL}/api/ai/generate-reply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: content,
        conversationId
      })
    })

    if (replyResponse.ok) {
      const { suggestion } = await replyResponse.json()
      features.aiReplySuggestion = suggestion
    }
  } catch (error) {
    console.error('AI features generation failed:', error)
  }

  return features
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const conversationId = searchParams.get('conversationId')
    const limit = parseInt(searchParams.get('limit') || '50')
    const offset = parseInt(searchParams.get('offset') || '0')

    if (!conversationId) {
      return NextResponse.json({ 
        error: 'conversationId is required' 
      }, { status: 400 })
    }

    // Verify user is part of this conversation
    const { data: conversation } = await supabase
      .from('conversations')
      .select('participants')
      .eq('id', conversationId)
      .single()

    if (!conversation || !conversation.participants.includes(user.id)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get messages
    const { data: messages, error } = await supabase
      .from('messages')
      .select(`
        *,
        sender:users(id, name, username, avatar),
        receiver:users(id, name, username, avatar)
      `)
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Mark messages as read
    await supabase
      .from('messages')
      .update({ read_at: new Date().toISOString() })
      .eq('conversation_id', conversationId)
      .eq('receiver_id', user.id)
      .is('read_at', null)

    return NextResponse.json({ 
      messages: messages.reverse() // Return in chronological order
    })
  } catch (error) {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
