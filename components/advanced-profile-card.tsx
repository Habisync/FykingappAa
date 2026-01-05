"use client"

import { useState, useRef } from 'react'
import { Heart, MessageCircle, MapPin, Calendar, Star, Shield, Crown, Zap } from 'lucide-react'
import { cn, formatRelativeTime, formatNumber } from '@/lib/utils/advanced-utils'
import { Avatar, AvatarImage, AvatarFallback } from './ui/avatar'
import { Badge } from './ui/badge'
import { Button } from './ui/button'

interface AdvancedProfileCardProps {
  user: {
    id: string
    name: string
    username: string
    avatar: string | null
    bio?: string
    location?: string
    distance?: number
    interests: string[]
    is_online: boolean
    last_seen: string
    age?: number
    gender?: string
    compatibility_score?: number
    subscription_tier?: string
    profile_views?: number
    is_verified?: boolean
  }
  variant?: 'default' | 'compact' | 'detailed'
  showActions?: boolean
  onLike?: (userId: string) => void
  onPass?: (userId: string) => void
  onMessage?: (userId: string) => void
  onViewProfile?: (userId: string) => void
  className?: string
}

export function AdvancedProfileCard({
  user,
  variant = 'default',
  showActions = true,
  onLike,
  onPass,
  onMessage,
  onViewProfile,
  className
}: AdvancedProfileCardProps) {
  const [imageLoaded, setImageLoaded] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)

  const handleLike = () => {
    setIsLiked(!isLiked)
    onLike?.(user.id)
  }

  const handlePass = () => {
    onPass?.(user.id)
  }

  const handleMessage = () => {
    onMessage?.(user.id)
  }

  const handleViewProfile = () => {
    onViewProfile?.(user.id)
  }

  // Subscription tier styling
  const tierStyles = {
    FREE: { icon: null, color: 'text-muted-foreground', bg: 'bg-secondary' },
    PREMIUM: { icon: Star, color: 'text-yellow-500', bg: 'bg-yellow-50 dark:bg-yellow-950' },
    VIP: { icon: Crown, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-950' }
  }

  const tierInfo = tierStyles[user.subscription_tier as keyof typeof tierStyles] || tierStyles.FREE
  const TierIcon = tierInfo.icon

  if (variant === 'compact') {
    return (
      <div className={cn(
        "relative bg-card rounded-xl border border-border overflow-hidden hover:border-gold/30 transition-all duration-300",
        "group cursor-pointer",
        className
      )} onClick={handleViewProfile}>
        <div className="aspect-[3/4] relative">
          <img
            ref={imageRef}
            src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
            alt={user.name}
            className={cn(
              "w-full h-full object-cover transition-all duration-300",
              imageLoaded ? "opacity-100" : "opacity-0",
              "group-hover:scale-105"
            )}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />

          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-secondary animate-pulse flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Online indicator */}
          {user.is_online && (
            <div className="absolute top-3 right-3 bg-green text-background px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <div className="w-2 h-2 bg-background rounded-full" />
              Online
            </div>
          )}

          {/* Compatibility score */}
          {user.compatibility_score && (
            <div className="absolute top-3 left-3 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <Heart className="w-3 h-3 text-red-500 fill-red-500" />
              {Math.round(user.compatibility_score * 100)}%
            </div>
          )}

          {/* Tier indicator */}
          {TierIcon && (
            <div className={cn(
              "absolute bottom-3 left-3 p-1.5 rounded-full",
              tierInfo.bg
            )}>
              <TierIcon className={cn("w-3 h-3", tierInfo.color)} />
            </div>
          )}
        </div>

        <div className="p-3">
          <div className="flex items-center justify-between mb-1">
            <h3 className="font-bold text-foreground truncate">{user.name}</h3>
            {user.age && (
              <span className="text-sm text-muted-foreground">{user.age}</span>
            )}
          </div>

          {user.distance && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-2">
              <MapPin className="w-3 h-3" />
              <span>{user.distance.toFixed(1)} miles away</span>
            </div>
          )}

          {/* Quick actions */}
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant="ghost"
              className={cn(
                "flex-1 h-8 text-xs",
                isLiked ? "bg-red-500 hover:bg-red-600 text-white" : "hover:bg-red-50 dark:hover:bg-red-950"
              )}
              onClick={(e) => { e.stopPropagation(); handleLike(); }}
            >
              <Heart className={cn("w-3 h-3 mr-1", isLiked && "fill-current")} />
              {isLiked ? 'Liked' : 'Like'}
            </Button>

            <Button
              size="sm"
              variant="ghost"
              className="flex-1 h-8 text-xs hover:bg-blue-50 dark:hover:bg-blue-950"
              onClick={(e) => { e.stopPropagation(); handleMessage(); }}
            >
              <MessageCircle className="w-3 h-3 mr-1" />
              Chat
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (variant === 'detailed') {
    return (
      <div className={cn(
        "bg-card rounded-2xl border-2 border-border shadow-lg hover:border-gold/30 transition-all duration-300 overflow-hidden",
        className
      )}>
        {/* Header image */}
        <div className="relative aspect-[4/3] md:aspect-[16/9]">
          <img
            ref={imageRef}
            src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
            alt={user.name}
            className={cn(
              "w-full h-full object-cover",
              imageLoaded ? "opacity-100" : "opacity-0"
            )}
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
          />

          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-secondary animate-pulse flex items-center justify-center">
              <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

          {/* Top indicators */}
          <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {user.is_online && (
                <Badge variant="secondary" className="bg-green text-white">
                  <div className="w-2 h-2 bg-white rounded-full mr-1" />
                  Online
                </Badge>
              )}

              {user.is_verified && (
                <Badge variant="secondary" className="bg-blue-500 text-white">
                  <Shield className="w-3 h-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>

            {user.compatibility_score && (
              <Badge variant="secondary" className="bg-card/80 backdrop-blur-sm">
                <Heart className="w-3 h-3 mr-1 text-red-500 fill-red-500" />
                {Math.round(user.compatibility_score * 100)}% match
              </Badge>
            )}
          </div>

          {/* Bottom info */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-end justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-2xl font-black text-white truncate">{user.name}</h3>
                  {user.age && (
                    <span className="text-lg text-white/90 font-semibold">{user.age}</span>
                  )}
                  {TierIcon && (
                    <TierIcon className={cn("w-5 h-5", tierInfo.color)} />
                  )}
                </div>

                <div className="flex items-center gap-3 text-white/90 text-sm">
                  {user.distance && (
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      <span>{user.distance.toFixed(1)} miles away</span>
                    </div>
                  )}

                  <div className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    <span>Active {formatRelativeTime(user.last_seen)}</span>
                  </div>

                  {user.profile_views && (
                    <div className="flex items-center gap-1">
                      <Zap className="w-4 h-4" />
                      <span>{formatNumber(user.profile_views)} views</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Quick actions */}
              <div className="flex items-center gap-2 ml-4">
                <Button
                  size="sm"
                  variant="secondary"
                  className={cn(
                    "h-10 w-10 rounded-full p-0",
                    isLiked ? "bg-red-500 hover:bg-red-600 text-white" : "bg-white/20 hover:bg-white/30 text-white"
                  )}
                  onClick={handleLike}
                >
                  <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
                </Button>

                <Button
                  size="sm"
                  variant="secondary"
                  className="h-10 w-10 rounded-full p-0 bg-white/20 hover:bg-white/30 text-white"
                  onClick={handleMessage}
                >
                  <MessageCircle className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Bio */}
          {user.bio && (
            <div className="mb-4">
              <p className="text-foreground leading-relaxed">{user.bio}</p>
            </div>
          )}

          {/* Interests */}
          {user.interests && user.interests.length > 0 && (
            <div className="mb-4">
              <h4 className="text-sm font-semibold text-foreground mb-2">Interests</h4>
              <div className="flex flex-wrap gap-2">
                {user.interests.map((interest) => (
                  <Badge key={interest} variant="secondary" className="bg-gold/10 text-gold">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
            <div className="flex items-center gap-4">
              {user.profile_views && (
                <span>{formatNumber(user.profile_views)} profile views</span>
              )}
              {user.location && (
                <span>{user.location}</span>
              )}
            </div>
          </div>

          {/* Actions */}
          {showActions && (
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 border-gold/30 text-gold hover:bg-gold/10"
                onClick={handlePass}
              >
                Pass
              </Button>

              <Button
                className="flex-1 bg-gold hover:bg-gold/90 text-background"
                onClick={handleLike}
              >
                <Heart className="w-4 h-4 mr-2 fill-current" />
                Like
              </Button>
            </div>
          )}
        </div>
      </div>
    )
  }

  // Default variant
  return (
    <div className={cn(
      "bg-card rounded-2xl border-2 border-border overflow-hidden shadow-lg hover:border-gold/30 transition-all duration-300",
      className
    )}>
      <div className="relative aspect-[3/4]">
        <img
          ref={imageRef}
          src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`}
          alt={user.name}
          className={cn(
            "w-full h-full object-cover transition-all duration-300 hover:scale-105",
            imageLoaded ? "opacity-100" : "opacity-0"
          )}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
        />

        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-secondary animate-pulse flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Online indicator */}
        {user.is_online && (
          <div className="absolute top-4 right-4 bg-green text-background px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5">
            <div className="w-2 h-2 bg-background rounded-full" />
            Online
          </div>
        )}

        {/* Compatibility score */}
        {user.compatibility_score && (
          <div className="absolute top-4 left-4 bg-card/80 backdrop-blur-sm px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
            <Heart className="w-3 h-3 text-red-500 fill-red-500" />
            {Math.round(user.compatibility_score * 100)}%
          </div>
        )}

        {/* Tier indicator */}
        {TierIcon && (
          <div className={cn(
            "absolute bottom-4 left-4 p-2 rounded-full",
            tierInfo.bg
          )}>
            <TierIcon className={cn("w-4 h-4", tierInfo.color)} />
          </div>
        )}

        {/* Quick actions overlay */}
        <div className="absolute bottom-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="sm"
            className={cn(
              "h-10 w-10 rounded-full p-0 shadow-lg",
              isLiked ? "bg-red-500 hover:bg-red-600 text-white" : "bg-white/90 hover:bg-white text-black"
            )}
            onClick={handleLike}
          >
            <Heart className={cn("w-5 h-5", isLiked && "fill-current")} />
          </Button>

          <Button
            size="sm"
            className="h-10 w-10 rounded-full p-0 bg-white/90 hover:bg-white text-black shadow-lg"
            onClick={handleMessage}
          >
            <MessageCircle className="w-5 h-5" />
          </Button>
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="font-bold text-foreground truncate">{user.name}</h3>
              {user.age && (
                <span className="text-sm text-muted-foreground">{user.age}</span>
              )}
              {user.is_verified && (
                <Shield className="w-4 h-4 text-blue-500" />
              )}
            </div>

            {user.distance && (
              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                <MapPin className="w-3 h-3" />
                <span>{user.distance.toFixed(1)} miles away</span>
              </div>
            )}
          </div>
        </div>

        {user.bio && (
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{user.bio}</p>
        )}

        {user.interests && user.interests.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {user.interests.slice(0, 3).map((interest) => (
              <Badge key={interest} variant="outline" className="text-xs bg-gold/5 border-gold/30 text-gold">
                {interest}
              </Badge>
            ))}
            {user.interests.length > 3 && (
              <Badge variant="outline" className="text-xs bg-secondary text-muted-foreground">
                +{user.interests.length - 3}
              </Badge>
            )}
          </div>
        )}

        {/* Actions */}
        {showActions && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1 border-muted-foreground/30 hover:border-muted-foreground/50"
              onClick={handlePass}
            >
              Pass
            </Button>

            <Button
              size="sm"
              className="flex-1 bg-gold hover:bg-gold/90 text-background"
              onClick={handleLike}
            >
              <Heart className="w-4 h-4 mr-1 fill-current" />
              Like
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
