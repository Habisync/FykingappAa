import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { rateLimit } from "@/lib/rate-limit";
import { cache, CacheKeys } from "@/lib/cache";
import { z } from "zod";

// Request validation schema
const exploreQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  page: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(50).default(20),
  maxDistance: z.coerce.number().min(1).max(500).default(50),
  minAge: z.coerce.number().int().min(18).max(100).default(18),
  maxAge: z.coerce.number().int().min(18).max(100).default(100),
  interests: z.string().optional(),
  onlineOnly: z.coerce.boolean().optional(),
});

export async function GET(request: NextRequest) {
  try {
    // Rate limiting
    const rateLimitResult = await rateLimit(request, {
      interval: 60000,
      uniqueTokenPerInterval: 60,
    });

    if (!rateLimitResult.success) {
      return NextResponse.json(
        { error: "Too many requests" },
        {
          status: 429,
          headers: {
            "X-RateLimit-Remaining": rateLimitResult.remaining.toString(),
            "X-RateLimit-Reset": rateLimitResult.reset.toString(),
          },
        }
      );
    }

    const supabase = await createClient();

    // Get current user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();
    
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Parse and validate query params
    const { searchParams } = new URL(request.url);
    const queryParams = Object.fromEntries(searchParams.entries());
    const parseResult = exploreQuerySchema.safeParse(queryParams);

    if (!parseResult.success) {
      return NextResponse.json(
        { error: "Invalid parameters", details: parseResult.error.flatten() },
        { status: 400 }
      );
    }

    const { lat, lng, page, limit, maxDistance, minAge, maxAge, interests, onlineOnly } =
      parseResult.data;

    // Cache key for this query
    const cacheKey = `explore:${user.id}:${page}:${limit}:${maxDistance}:${minAge}:${maxAge}`;
    const cached = cache.get<{ users: unknown[]; total: number }>(cacheKey);
    
    if (cached) {
      return NextResponse.json(cached, {
        headers: { "X-Cache": "HIT" },
      });
    }

    // Get user's preferences and blocked users
    const { data: currentUser } = await supabase
      .from("users")
      .select("ageRange, maxDistance, gender, seekingGender, interests, blocked_users(blocked_id)")
      .eq("id", user.id)
      .single();

    const blockedIds = currentUser?.blocked_users?.map((b: { blocked_id: string }) => b.blocked_id) || [];

    // Build the query
    let query = supabase
      .from("users")
      .select(
        `
        id,
        name,
        username,
        avatar,
        bio,
        location,
        interests,
        is_online,
        last_seen,
        age,
        gender,
        latitude,
        longitude
      `
      )
      .neq("id", user.id)
      .gte("age", minAge)
      .lte("age", maxAge)
      .range(page * limit, (page + 1) * limit - 1);

    // Apply filters
    if (blockedIds.length > 0) {
      query = query.not("id", "in", `(${blockedIds.join(",")})`);
    }

    if (onlineOnly) {
      query = query.eq("is_online", true);
    }

    if (interests) {
      const interestArray = interests.split(",").map((i) => i.trim());
      query = query.overlaps("interests", interestArray);
    }

    const { data: users, error, count } = await query;

    if (error) {
      console.error("Explore query error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Calculate distance and compatibility if coordinates provided
    const usersWithMetrics = (users || []).map((u: Record<string, unknown>) => {
      let distance: number | undefined;
      if (lat && lng && u.latitude && u.longitude) {
        distance = calculateDistance(lat, lng, u.latitude as number, u.longitude as number);
      }

      // Simple compatibility calculation based on shared interests
      const userInterests = (u.interests as string[]) || [];
      const myInterests = currentUser?.interests || [];
      const sharedInterests = userInterests.filter((i: string) =>
        myInterests.includes(i)
      ).length;
      const totalInterests = new Set([...userInterests, ...myInterests]).size;
      const compatibilityScore = totalInterests > 0 
        ? Math.round((sharedInterests / totalInterests) * 100) 
        : 50;

      return {
        id: u.id,
        name: u.name,
        username: u.username,
        avatar: u.avatar,
        bio: u.bio,
        location: u.location,
        interests: u.interests,
        is_online: u.is_online,
        last_seen: u.last_seen,
        age: u.age,
        gender: u.gender,
        distance,
        compatibility_score: compatibilityScore,
      };
    });

    // Filter by distance if coordinates provided
    let filteredUsers = usersWithMetrics;
    if (lat && lng) {
      filteredUsers = usersWithMetrics.filter(
        (u) => u.distance === undefined || u.distance <= maxDistance
      );
      // Sort by distance
      filteredUsers.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }

    const response = {
      users: filteredUsers,
      total: filteredUsers.length,
      page,
      limit,
      hasMore: users?.length === limit,
    };

    // Cache for 30 seconds
    cache.set(cacheKey, response, 30000);

    return NextResponse.json(response, {
      headers: { "X-Cache": "MISS" },
    });
  } catch (error) {
    console.error("Explore API error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3959; // Earth's radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}
