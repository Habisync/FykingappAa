"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useAdvancedToast } from "@/lib/hooks/use-toast-advanced";
import { cn } from "@/lib/utils";
import {
  User,
  MapPin,
  Heart,
  Camera,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";

const INTERESTS = [
  "Technology", "Music", "Sports", "Travel", "Photography",
  "Art", "Gaming", "Fitness", "Cooking", "Reading",
  "Movies", "Fashion", "Nature", "Business", "Science",
  "Dance", "Yoga", "Coffee", "Wine", "Pets",
];

interface OnboardingData {
  name: string;
  username: string;
  bio: string;
  location: string;
  interests: string[];
  avatar: string | null;
}

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    username: "",
    bio: "",
    location: "",
    interests: [],
    avatar: null,
  });

  const router = useRouter();
  const { user, updateProfile } = useAuth();
  const { success, error } = useAdvancedToast();

  const totalSteps = 4;
  const progress = (step / totalSteps) * 100;

  const updateData = (field: keyof OnboardingData, value: unknown) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleInterest = (interest: string) => {
    setData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest].slice(0, 10),
    }));
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return data.name.length >= 2 && data.username.length >= 3;
      case 2:
        return data.bio.length >= 10;
      case 3:
        return data.interests.length >= 3;
      case 4:
        return true;
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = async () => {
    setLoading(true);

    try {
      const { error: updateError } = await updateProfile({
        name: data.name,
        username: data.username,
        bio: data.bio,
        location: data.location,
        interests: data.interests,
        avatar: data.avatar,
        onboarding_completed: true,
      });

      if (updateError) {
        error("Error", updateError.message);
        return;
      }

      success("Welcome!", "Your profile is ready. Start discovering!");
      router.push("/explore");
    } catch (err) {
      error("Error", "Failed to complete onboarding");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <CardTitle>Complete Your Profile</CardTitle>
          <CardDescription>
            Step {step} of {totalSteps}
          </CardDescription>
          <Progress value={progress} className="mt-4" />
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Step 1: Basic Info */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-medium">
                <User className="h-5 w-5 text-primary" />
                Basic Information
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Display Name</Label>
                <Input
                  id="name"
                  value={data.name}
                  onChange={(e) => updateData("name", e.target.value)}
                  placeholder="Enter your name"
                  maxLength={50}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={data.username}
                  onChange={(e) =>
                    updateData("username", e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
                  }
                  placeholder="Choose a unique username"
                  maxLength={30}
                />
                <p className="text-xs text-muted-foreground">
                  Only lowercase letters, numbers, and underscores
                </p>
              </div>
            </div>
          )}

          {/* Step 2: Bio & Location */}
          {step === 2 && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-medium">
                <MapPin className="h-5 w-5 text-primary" />
                About You
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={data.bio}
                  onChange={(e) => updateData("bio", e.target.value)}
                  placeholder="Tell others about yourself..."
                  rows={4}
                  maxLength={300}
                />
                <p className="text-xs text-muted-foreground text-right">
                  {data.bio.length}/300
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location (Optional)</Label>
                <Input
                  id="location"
                  value={data.location}
                  onChange={(e) => updateData("location", e.target.value)}
                  placeholder="City, State"
                  maxLength={50}
                />
              </div>
            </div>
          )}

          {/* Step 3: Interests */}
          {step === 3 && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-medium">
                <Heart className="h-5 w-5 text-primary" />
                Your Interests
              </div>
              <p className="text-sm text-muted-foreground">
                Select at least 3 interests (max 10)
              </p>

              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((interest) => (
                  <Badge
                    key={interest}
                    variant={data.interests.includes(interest) ? "default" : "outline"}
                    className={cn(
                      "cursor-pointer transition-all",
                      data.interests.includes(interest)
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-secondary"
                    )}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>

              <p className="text-sm text-muted-foreground">
                Selected: {data.interests.length}/10
              </p>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div className="space-y-4 animate-fade-in">
              <div className="flex items-center gap-2 text-lg font-medium">
                <CheckCircle className="h-5 w-5 text-primary" />
                Review Your Profile
              </div>

              <div className="space-y-3 p-4 bg-secondary/30 rounded-lg">
                <div>
                  <span className="text-sm text-muted-foreground">Name</span>
                  <p className="font-medium">{data.name}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Username</span>
                  <p className="font-medium">@{data.username}</p>
                </div>
                <div>
                  <span className="text-sm text-muted-foreground">Bio</span>
                  <p className="font-medium">{data.bio}</p>
                </div>
                {data.location && (
                  <div>
                    <span className="text-sm text-muted-foreground">Location</span>
                    <p className="font-medium">{data.location}</p>
                  </div>
                )}
                <div>
                  <span className="text-sm text-muted-foreground">Interests</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {data.interests.map((interest) => (
                      <Badge key={interest} variant="secondary" className="text-xs">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between pt-4">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={step === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>

            {step < totalSteps ? (
              <Button onClick={handleNext} disabled={!canProceed()}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleComplete} disabled={loading}>
                {loading ? "Setting up..." : "Complete"}
                <Sparkles className="h-4 w-4 ml-2" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
