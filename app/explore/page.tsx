"use client";

export const dynamic = 'force-dynamic'

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  LayoutGrid,
  RefreshCw,
  Navigation,
  Settings,
  Filter,
  Users,
  Sparkles
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Card, CardContent } from "../../components/ui/card";
import { Badge } from "../../components/ui/badge";
import { Slider } from "../../components/ui/slider";
import { LoadingScreen } from "../../components/loading-screen";
import { useAuth } from "../../lib/auth-context";
import { useUserDiscovery } from "../../lib/hooks/use-user-discovery";
import { useToast } from "../../components/ui/use-toast";
import { AdvancedProfileCard } from "../../components/advanced-profile-card";

interface User {
  id: string;
  name: string;
  username: string;
  avatar: string | null;
  bio?: string;
  location?: string;
  interests: string[];
  is_online: boolean;
  last_seen: string;
  distance?: number;
  compatibility_score?: number;
  age?: number;
  gender?: string;
  seeking_gender?: string;
}

export default function ExplorePage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const [viewMode, setViewMode] = useState<"card" | "map">("card");
  const [showFilters, setShowFilters] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [maxDistance, setMaxDistance] = useState([50]);
  const [minAge, setMinAge] = useState([18]);
  const [maxAge, setMaxAge] = useState([100]);
  const [onlineOnly, setOnlineOnly] = useState(false);

  // Use enterprise user discovery hook
  const {
    users,
    loading,
    error,
    refresh,
    loadMore,
    hasMore,
    filters,
    updateFilters,
    likeUser,
    passUser,
    reportUser
  } = useUserDiscovery({
    maxDistance: maxDistance[0],
    minAge: minAge[0],
    maxAge: maxAge[0],
    autoRefresh: true,
    refreshInterval: 30000
  });

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/auth");
    }
  }, [user, authLoading, router]);

  // Show loading screen
  if (authLoading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return null;
  }

  const handleLike = async (userId: string) => {
    const success = await likeUser(userId);
    if (success) {
      toast({
        title: "Liked!",
        description: "User added to your matches",
      });
    }
  };

  const handlePass = async (userId: string) => {
    const success = await passUser(userId);
    if (success) {
      toast({
        title: "Passed",
        description: "User removed from discovery",
      });
    }
  };

  const handleMessage = async (userId: string) => {
    router.push(`/messages/${userId}`);
  };

  const handleViewProfile = async (userId: string) => {
    router.push(`/profile/${userId}`);
  };

  const handleReport = async (userId: string) => {
    const reason = "Inappropriate content";
    const success = await reportUser(userId, reason);
    if (success) {
      toast({
        title: "Reported",
        description: "User has been reported for review",
      });
    }
  };

  const applyFilters = useCallback(() => {
    updateFilters({
      maxDistance: maxDistance[0],
      minAge: minAge[0],
      maxAge: maxAge[0]
    });
    setShowFilters(false);
  }, [maxDistance, minAge, maxAge, updateFilters]);

  const resetFilters = () => {
    setMaxDistance([50]);
    setMinAge([18]);
    setMaxAge([100]);
    setOnlineOnly(false);
    updateFilters({
      maxDistance: 50,
      minAge: 18,
      maxAge: 100
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-destructive">{error}</p>
          <Button onClick={refresh}>Try Again</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold">Discover</h1>
              <Badge variant="secondary" className="bg-gold/10 text-gold">
                {users.length} users
              </Badge>
            </div>
            
            <div className="flex items-center space-x-2">
              <Button
                variant={viewMode === "card" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("card")}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              
              <Button
                variant={viewMode === "map" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("map")}
              >
                <MapPin className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="w-4 h-4" />
              </Button>
              
              <Button
                variant="outline"
                size="sm"
                onClick={refresh}
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-secondary/50 rounded-lg space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Distance: {maxDistance[0]} miles</label>
                  <Slider
                    value={maxDistance}
                    onValueChange={setMaxDistance}
                    max={100}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Min Age: {minAge[0]}</label>
                  <Slider
                    value={minAge}
                    onValueChange={setMinAge}
                    max={100}
                    min={18}
                    step={1}
                    className="w-full"
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Max Age: {maxAge[0]}</label>
                  <Slider
                    value={maxAge}
                    onValueChange={setMaxAge}
                    max={100}
                    min={18}
                    step={1}
                    className="w-full"
                  />
                </div>
                
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="online-only"
                    checked={onlineOnly}
                    onChange={(e) => setOnlineOnly(e.target.checked)}
                    className="rounded"
                  />
                  <label htmlFor="online-only" className="text-sm font-medium">
                    Online only
                  </label>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <Button onClick={applyFilters} size="sm">
                  Apply Filters
                </Button>
                <Button onClick={resetFilters} variant="outline" size="sm">
                  Reset
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 py-6">
        {loading && users.length === 0 ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <LoadingScreen />
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-12">
            <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No users found</h3>
            <p className="text-muted-foreground mb-4">
              Try adjusting your filters or expanding your search area
            </p>
            <Button onClick={resetFilters}>Reset Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {users.map((user) => (
              <AdvancedProfileCard
                key={user.id}
                user={user}
                variant="compact"
                showActions={true}
                onLike={handleLike}
                onPass={handlePass}
                onMessage={handleMessage}
                onViewProfile={handleViewProfile}
              />
            ))}
          </div>
        )}
        
        {/* Load More */}
        {hasMore && !loading && (
          <div className="text-center mt-8">
            <Button onClick={loadMore} variant="outline">
              Load More Users
            </Button>
          </div>
        )}
        
        {loading && users.length > 0 && (
          <div className="text-center mt-8">
            <RefreshCw className="w-6 h-6 animate-spin mx-auto text-muted-foreground" />
            <p className="text-muted-foreground mt-2">Loading more users...</p>
          </div>
        )}
      </div>
    </div>
  );
}
