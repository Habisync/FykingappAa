"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  User,
  Bell,
  Moon,
  Sun,
  Globe,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  Edit,
  Lock,
  Eye,
  EyeOff,
  Trash2,
  Download,
  Smartphone,
  Palette,
  Volume2,
} from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth-context";
import { useAdvancedToast } from "@/lib/hooks/use-toast-advanced";
import { LoadingScreen } from "@/components/loading-screen";
import { cn, getInitials } from "@/lib/utils";
import Link from "next/link";

interface SettingItemProps {
  icon: React.ReactNode;
  label: string;
  description?: string;
  href?: string;
  onClick?: () => void;
  rightElement?: React.ReactNode;
  destructive?: boolean;
}

function SettingItem({
  icon,
  label,
  description,
  href,
  onClick,
  rightElement,
  destructive,
}: SettingItemProps) {
  const content = (
    <div
      className={cn(
        "flex items-center gap-4 p-4 rounded-lg transition-all cursor-pointer",
        destructive
          ? "hover:bg-destructive/10"
          : "hover:bg-secondary/50 active:scale-[0.99]"
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          "p-2.5 rounded-lg",
          destructive ? "bg-destructive/10" : "bg-primary/10"
        )}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <span
          className={cn(
            "font-semibold block",
            destructive ? "text-destructive" : "text-foreground"
          )}
        >
          {label}
        </span>
        {description && (
          <span className="text-sm text-muted-foreground">{description}</span>
        )}
      </div>
      {rightElement || (
        <ChevronRight
          className={cn(
            "w-5 h-5",
            destructive ? "text-destructive" : "text-muted-foreground"
          )}
        />
      )}
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(true);
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showOnlineStatus, setShowOnlineStatus] = useState(true);
  const [showSignOutDialog, setShowSignOutDialog] = useState(false);

  const { user, loading, signOut } = useAuth();
  const router = useRouter();
  const { success, error } = useAdvancedToast();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  const handleSignOut = async () => {
    try {
      await signOut();
      success("Signed out", "See you soon!");
      router.push("/login");
    } catch (err) {
      error("Error", "Failed to sign out");
    }
  };

  const handleExportData = async () => {
    success("Export started", "Your data export will be ready shortly");
  };

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return null;
  }

  const userData = {
    name: user.user_metadata?.name || user.email?.split("@")[0] || "User",
    username: user.user_metadata?.username || user.email?.split("@")[0],
    email: user.email || "",
    avatar: user.user_metadata?.avatar_url || null,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="p-6 pb-4">
          <p className="text-xs text-primary font-bold tracking-wider uppercase mb-1">
            OMNIMIRROR
          </p>
          <h1 className="text-4xl font-black text-foreground mb-6">Settings</h1>

          {/* Profile Card */}
          <Link href="/settings/profile">
            <div className="bg-card rounded-xl border-2 border-border p-4 mb-6 card-hover">
              <div className="flex items-center gap-4">
                <Avatar className="w-16 h-16 border-2 border-border">
                  <AvatarImage src={userData.avatar || ""} alt={userData.name} />
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {getInitials(userData.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-foreground mb-0.5 truncate">
                    {userData.name}
                  </h2>
                  <p className="text-sm text-muted-foreground truncate">
                    @{userData.username}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {userData.email}
                  </p>
                </div>
                <Button
                  size="sm"
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                >
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Link>

          {/* Appearance */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              APPEARANCE
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={
                  darkMode ? (
                    <Moon className="w-5 h-5 text-primary" />
                  ) : (
                    <Sun className="w-5 h-5 text-primary" />
                  )
                }
                label="Dark Mode"
                description={darkMode ? "Currently dark" : "Currently light"}
                rightElement={
                  <Switch
                    checked={darkMode}
                    onCheckedChange={setDarkMode}
                    aria-label="Toggle dark mode"
                  />
                }
              />
              <SettingItem
                icon={<Palette className="w-5 h-5 text-primary" />}
                label="Theme"
                description="Customize colors"
                href="/settings/theme"
              />
            </div>
          </div>

          {/* Notifications */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              NOTIFICATIONS
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<Bell className="w-5 h-5 text-primary" />}
                label="Push Notifications"
                description={notifications ? "Enabled" : "Disabled"}
                rightElement={
                  <Switch
                    checked={notifications}
                    onCheckedChange={setNotifications}
                    aria-label="Toggle notifications"
                  />
                }
              />
              <SettingItem
                icon={<Volume2 className="w-5 h-5 text-primary" />}
                label="Sound Effects"
                description={soundEnabled ? "Enabled" : "Disabled"}
                rightElement={
                  <Switch
                    checked={soundEnabled}
                    onCheckedChange={setSoundEnabled}
                    aria-label="Toggle sound"
                  />
                }
              />
            </div>
          </div>

          {/* Account */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              ACCOUNT
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<User className="w-5 h-5 text-primary" />}
                label="Account Settings"
                description="Email, password"
                href="/settings/account"
              />
              <SettingItem
                icon={<Lock className="w-5 h-5 text-primary" />}
                label="Change Password"
                href="/auth/reset-password"
              />
              <SettingItem
                icon={<Smartphone className="w-5 h-5 text-primary" />}
                label="Devices"
                description="Manage logged in devices"
                href="/settings/devices"
              />
            </div>
          </div>

          {/* Privacy & Security */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              PRIVACY & SECURITY
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<Shield className="w-5 h-5 text-primary" />}
                label="Privacy Settings"
                description="Control who sees your data"
                href="/settings/privacy"
              />
              <SettingItem
                icon={
                  showOnlineStatus ? (
                    <Eye className="w-5 h-5 text-primary" />
                  ) : (
                    <EyeOff className="w-5 h-5 text-primary" />
                  )
                }
                label="Online Status"
                description={showOnlineStatus ? "Visible" : "Hidden"}
                rightElement={
                  <Switch
                    checked={showOnlineStatus}
                    onCheckedChange={setShowOnlineStatus}
                    aria-label="Toggle online status"
                  />
                }
              />
              <SettingItem
                icon={<Download className="w-5 h-5 text-primary" />}
                label="Export My Data"
                description="Download a copy of your data"
                onClick={handleExportData}
              />
            </div>
          </div>

          {/* Support */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              SUPPORT
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<HelpCircle className="w-5 h-5 text-primary" />}
                label="Help Center"
                description="FAQs and guides"
                href="/help"
              />
              <SettingItem
                icon={<Globe className="w-5 h-5 text-primary" />}
                label="Language"
                description="English (US)"
                href="/settings/language"
              />
            </div>
          </div>

          {/* Danger Zone */}
          <div className="mb-6">
            <h2 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3 px-2">
              DANGER ZONE
            </h2>
            <div className="space-y-1">
              <SettingItem
                icon={<LogOut className="w-5 h-5 text-destructive" />}
                label="Sign Out"
                onClick={() => setShowSignOutDialog(true)}
                destructive
              />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <div>
                    <SettingItem
                      icon={<Trash2 className="w-5 h-5 text-destructive" />}
                      label="Delete Account"
                      description="This action cannot be undone"
                      destructive
                    />
                  </div>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Account</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. All your data, messages,
                      and connections will be permanently deleted.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction className="bg-destructive hover:bg-destructive/90">
                      Delete Account
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>

          {/* App Info */}
          <div className="text-center text-xs text-muted-foreground py-4">
            <p>OmniMirror v1.0.0</p>
            <p className="mt-1">© 2025 OmniMirror Inc.</p>
          </div>
        </div>
      </div>

      {/* Sign Out Confirmation Dialog */}
      <Dialog open={showSignOutDialog} onOpenChange={setShowSignOutDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign Out</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out of your account?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2">
            <Button variant="outline" onClick={() => setShowSignOutDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleSignOut}>
              Sign Out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
