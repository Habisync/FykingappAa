import { NextRequest, NextResponse } from 'next/server'

// Enterprise PWA manifest generation
export async function GET() {
  const manifest = {
    name: 'OmniMirror - AI-Powered Social Discovery',
    short_name: 'OmniMirror',
    description: 'Location-based social discovery and messaging platform with AI-powered matching',
    start_url: '/',
    display: 'standalone',
    background_color: '#0f172a',
    theme_color: '#8b5cf6',
    orientation: 'portrait',
    scope: '/',
    lang: 'en',
    categories: ['social', 'dating', 'lifestyle'],
    icons: [
      {
        src: '/icons/icon-72x72.png',
        sizes: '72x72',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-128x128.png',
        sizes: '128x128',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-144x144.png',
        sizes: '144x144',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-152x152.png',
        sizes: '152x152',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-384x384.png',
        sizes: '384x384',
        type: 'image/png',
        purpose: 'maskable any'
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable any'
      }
    ],
    screenshots: [
      {
        src: '/screenshots/desktop-1.png',
        sizes: '1280x720',
        type: 'image/png',
        form_factor: 'wide',
        label: 'Main dashboard on desktop'
      },
      {
        src: '/screenshots/mobile-1.png',
        sizes: '390x844',
        type: 'image/png',
        form_factor: 'narrow',
        label: 'Messages on mobile'
      }
    ],
    shortcuts: [
      {
        name: 'Messages',
        short_name: 'Chat',
        description: 'Open your conversations',
        url: '/messages',
        icons: [{ src: '/icons/messages.png', sizes: '96x96' }]
      },
      {
        name: 'Explore',
        short_name: 'Discover',
        description: 'Discover new people',
        url: '/explore',
        icons: [{ src: '/icons/explore.png', sizes: '96x96' }]
      },
      {
        name: 'Events',
        short_name: 'Meetups',
        description: 'Find local events',
        url: '/events',
        icons: [{ src: '/icons/events.png', sizes: '96x96' }]
      }
    ],
    related_applications: [],
    prefer_related_applications: false,
    edge_side_panel: {
      preferred_width: 400
    },
    launch_handler: {
      client_mode: ['navigate-existing', 'auto']
    },
    protocol_handlers: [
      {
        protocol: 'web+omnimirror',
        url: '/handle-protocol?url=%s'
      }
    ],
    file_handlers: [
      {
        action: '/upload',
        accept: {
          'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp'],
          'video/*': ['.mp4', '.webm', '.mov']
        }
      }
    ],
    share_target: {
      action: '/share',
      method: 'POST',
      enctype: 'multipart/form-data',
      params: {
        title: 'title',
        text: 'text',
        url: 'url',
        files: [
          {
            name: 'images',
            accept: ['image/*']
          },
          {
            name: 'videos',
            accept: ['video/*']
          }
        ]
      }
    }
  }

  return NextResponse.json(manifest, {
    headers: {
      'Cache-Control': 'public, max-age=86400, immutable',
      'Content-Type': 'application/manifest+json'
    }
  })
}
