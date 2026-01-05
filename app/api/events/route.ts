import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const latitude = parseFloat(searchParams.get('lat') || '0')
    const longitude = parseFloat(searchParams.get('lng') || '0')
    const radius = parseFloat(searchParams.get('radius') || '10')
    const category = searchParams.get('category')
    const limit = parseInt(searchParams.get('limit') || '20')

    let query = supabase
      .from('events')
      .select(`
        *,
        organizer:users(id, name, username, avatar),
        event_attendees(count),
        event_attendees!inner(
          user_id,
          status
        )
      `)
      .eq('is_public', true)
      .gte('start_time', new Date().toISOString())
      .order('start_time', { ascending: true })
      .limit(limit)

    // Filter by category if specified
    if (category && category !== 'all') {
      query = query.eq('category', category.toUpperCase())
    }

    // Filter by location if coordinates provided
    if (latitude && longitude) {
      const { data: nearbyEvents } = await supabase
        .rpc('get_nearby_events', {
          lat: latitude,
          lng: longitude,
          radius: radius
        })
      
      if (nearbyEvents) {
        return NextResponse.json({ 
          events: nearbyEvents,
          total: nearbyEvents.length
        })
      }
    }

    const { data: events, error } = await query

    if (error) {
      console.error('Events query error:', error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // Format events data
    const formattedEvents = events?.map((event: any) => {
      const attendeeCount = event.event_attendees?.length || 0
      const isUserGoing = event.event_attendees?.some((attendee: any) => 
        attendee.user_id === user.id && attendee.status === 'GOING'
      )

      return {
        id: event.id,
        title: event.title,
        category: event.category.toLowerCase(),
        time: formatEventTime(event.start_time, event.end_time),
        date: formatDate(event.start_time),
        location: event.location,
        attendees: attendeeCount,
        isGoing: isUserGoing,
        organizer: {
          id: event.organizer.id,
          name: event.organizer.name,
          username: event.organizer.username,
          avatar: event.organizer.avatar
        },
        description: event.description,
        price: event.price,
        imageUrl: event.image_url,
        tags: event.tags,
        maxAttendees: event.max_attendees
      }
    })

    return NextResponse.json({ 
      events: formattedEvents || [],
      total: formattedEvents?.length || 0
    })
  } catch (error) {
    console.error('Events API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const eventData = await request.json()
    
    const { data: event, error } = await supabase
      .from('events')
      .insert({
        ...eventData,
        organizer_id: user.id,
        start_time: new Date(eventData.startTime).toISOString(),
        end_time: new Date(eventData.endTime).toISOString()
      })
      .select(`
        *,
        organizer:users(id, name, username, avatar)
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ event })
  } catch (error) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }
}

function formatEventTime(startTime: string, endTime: string): string {
  const start = new Date(startTime)
  const end = new Date(endTime)
  
  const startTimeStr = start.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  })
  
  const endTimeStr = end.toLocaleTimeString('en-US', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  })
  
  return `${startTimeStr} - ${endTimeStr}`
}

function formatDate(startTime: string): string {
  const date = new Date(startTime)
  
  const today = new Date()
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)
  
  if (date.toDateString() === today.toDateString()) {
    return 'Today'
  } else if (date.toDateString() === tomorrow.toDateString()) {
    return 'Tomorrow'
  } else {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
    })
  }
}
