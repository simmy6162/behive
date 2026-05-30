"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Calendar, User as UserIcon, Bell, Compass, Eye, EyeOff, Loader2, LogOut, CheckCircle2, QrCode } from "lucide-react";

export default function DashboardPage() {
  const router = useRouter();
  
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("journey");

  // Sub-states
  const [myJourney, setMyJourney] = useState<any[]>([]);
  const [myEvents, setMyEvents] = useState<any[]>([]);
  const [myNotifications, setMyNotifications] = useState<any[]>([]);
  
  // Profile update fields
  const [bio, setBio] = useState("");
  const [avatar, setAvatar] = useState("");
  const [linkedIn, setLinkedIn] = useState("");
  const [privacyToggle, setPrivacyToggle] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);

  // Selected QR view
  const [activeQrHash, setActiveQrHash] = useState<string | null>(null);

  // Fetch session data
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          setSession(data.user);
          // Sync profile fields
          const profileRes = await fetch("/api/v1/members/directory");
          if (profileRes.ok) {
            const profData = await profileRes.json();
            const currentMember = profData.members.find((m: any) => m.id === data.user.userId);
            if (currentMember) {
              setBio(currentMember.bio || "");
              setAvatar(currentMember.avatar || "");
              setLinkedIn(currentMember.linkedIn || "");
              setPrivacyToggle(currentMember.privacyToggle || false);
            }
          }
        } else {
          router.push("/portal/login");
        }
      } catch (err) {
        router.push("/portal/login");
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [router]);

  // Fetch dynamic content based on activeTab
  useEffect(() => {
    if (!session) return;

    const fetchData = async () => {
      if (activeTab === "journey") {
        try {
          const res = await fetch(`/api/v1/members/journey/${session.userId}`);
          if (res.ok) {
            const data = await res.json();
            setMyJourney(data.milestones || []);
          }
        } catch (e) {
          console.error(e);
        }
      } else if (activeTab === "events") {
        try {
          const res = await fetch("/api/v1/events/my-registrations");
          if (res.ok) {
            const data = await res.json();
            setMyEvents(data.registrations || []);
          }
        } catch (e) {
          console.error(e);
        }
      } else if (activeTab === "notifications") {
        try {
          const res = await fetch("/api/v1/notify/in-app");
          if (res.ok) {
            const data = await res.json();
            setMyNotifications(data.notifications || []);
          }
        } catch (e) {
          console.error(e);
        }
      }
    };
    fetchData();
  }, [session, activeTab]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileSuccess(false);

    try {
      const res = await fetch("/api/v1/members/profile/update", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bio, avatar, linkedIn, privacyToggle }),
      });

      if (res.ok) {
        setProfileSuccess(true);
        setTimeout(() => setProfileSuccess(false), 2000);
      } else {
        const data = await res.json();
        alert(data.error || "Profile update failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  const handleCancelReg = async (evtId: string) => {
    if (!confirm("Are you sure you want to cancel your event spot?")) return;
    try {
      const res = await fetch("/api/v1/events/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventSlugId: evtId }),
      });
      if (res.ok) {
        setMyEvents(prev => prev.filter(e => e.eventSlugId !== evtId));
        alert("Registration cancelled successfully.");
      }
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-foreground">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-border/80 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Student Portal</h1>
          <p className="text-sm text-muted-foreground">
            Welcome back, <strong className="text-foreground">{session?.name}</strong> (Role: <span className="capitalize">{session?.role}</span>)
          </p>
        </div>
        <div className="flex space-x-2">
          {["admin", "committee"].includes(session?.role) && (
            <Button variant="outline" size="sm" onClick={() => router.push("/portal/scanner")}>
              Check-In Scanner
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handleLogout}>
            <LogOut className="h-4 w-4 mr-2" />
            Log Out
          </Button>
        </div>
      </div>

      <Tabs defaultValue="journey" onValueChange={setActiveTab}>
        <div className="flex overflow-x-auto pb-2 border-b border-border/40 mb-6">
          <TabsList className="bg-muted p-1">
            <TabsTrigger value="journey" className="flex items-center"><Compass className="h-4 w-4 mr-1.5" /> My Journey</TabsTrigger>
            <TabsTrigger value="events" className="flex items-center"><Calendar className="h-4 w-4 mr-1.5" /> Registered Events</TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center"><Bell className="h-4 w-4 mr-1.5" /> Notifications</TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center"><UserIcon className="h-4 w-4 mr-1.5" /> Profile Settings</TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: My Journey */}
        <TabsContent value="journey" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-bold">My Personal Pathway</CardTitle>
              <CardDescription>Tracing your learning history, checks-in, and committee milestones</CardDescription>
            </CardHeader>
            <CardContent>
              {myJourney.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No milestones recorded. Register for events to build your path!</p>
              ) : (
                <div className="relative border-l border-border pl-6 ml-3 space-y-6">
                  {myJourney.map((milestone) => (
                    <div key={milestone.id} className="relative">
                      {/* Timeline point */}
                      <div className="absolute -left-[29px] top-1.5 h-3.5 w-3.5 rounded-full border-2 border-background bg-foreground" />
                      <div className="space-y-1">
                        <span className="text-sm font-bold block">{milestone.title}</span>
                        <p className="text-xs text-muted-foreground max-w-lg">{milestone.description}</p>
                        <span className="text-[10px] text-muted-foreground block font-mono">
                          {new Date(milestone.date).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Registered Events */}
        <TabsContent value="events" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg font-bold">My Registrations</CardTitle>
                <CardDescription>Scan check-ins or cancel reservations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {myEvents.length === 0 ? (
                  <p className="text-xs text-muted-foreground italic">No active registrations.</p>
                ) : (
                  myEvents.map((reg) => (
                    <div key={reg._id} className="border border-border/80 p-4 rounded-lg flex items-center justify-between gap-4 bg-muted/5">
                      <div className="space-y-1.5">
                        <span className="text-[9px] uppercase tracking-wider font-bold text-muted-foreground">{reg.eventId?.type}</span>
                        <h4 className="text-xs font-bold leading-tight">{reg.eventId?.title}</h4>
                        <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full inline-block ${
                          reg.status === "registered" ? "bg-emerald-500/10 text-emerald-500" : reg.status === "waitlisted" ? "bg-amber-500/10 text-amber-500" : "bg-blue-500/10 text-blue-500"
                        }`}>
                          {reg.status}
                        </span>
                      </div>
                      <div className="flex space-x-2 shrink-0">
                        {reg.status !== "attended" && (
                          <Button variant="outline" size="sm" onClick={() => setActiveQrHash(reg.qrHash)}>
                            <QrCode className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="destructive" size="sm" onClick={() => handleCancelReg(reg.eventSlugId)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* QR View Box */}
            <Card className="border-border flex flex-col items-center justify-center py-6 text-center">
              <CardHeader className="w-full">
                <CardTitle className="text-md font-bold">Your Check-In Pass</CardTitle>
                <CardDescription>Scan this at the reception desk for instant check-in</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-4">
                {activeQrHash ? (
                  <div className="p-4 bg-white border border-border rounded-md shadow-xs flex flex-col items-center">
                    {/* Simulated QR Code Canvas using CSS/Borders */}
                    <div className="h-40 w-40 border-8 border-black p-2 flex flex-wrap justify-between items-center bg-white relative">
                      <div className="h-8 w-8 bg-black" />
                      <div className="h-8 w-8 bg-black" />
                      <div className="h-8 w-8 bg-black" />
                      <div className="h-4 w-4 bg-black absolute top-12 left-12" />
                      <div className="h-4 w-4 bg-black absolute bottom-12 right-12" />
                      <div className="text-[8px] font-mono font-bold text-black uppercase tracking-wider self-end w-full text-center">
                        {activeQrHash.substring(0, 12)}...
                      </div>
                    </div>
                    <span className="text-[10px] text-muted-foreground pt-3 font-mono break-all max-w-[200px]">
                      Token ID: {activeQrHash}
                    </span>
                  </div>
                ) : (
                  <div className="py-8 text-muted-foreground flex flex-col items-center">
                    <QrCode className="h-12 w-12 stroke-[1.5] mb-2" />
                    <span className="text-xs">Click the QR icon on any event to view check-in code.</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Tab 3: Notifications */}
        <TabsContent value="notifications" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Announcements & Messages</CardTitle>
              <CardDescription>Personal reminders and global organization broadcasts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {myNotifications.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No notifications found.</p>
              ) : (
                myNotifications.map((notif) => (
                  <div key={notif._id} className="border border-border/80 p-4 rounded-lg bg-muted/5 flex items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[8px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${
                          notif.priority === "urgent" ? "bg-red-500/10 text-red-500" : notif.priority === "important" ? "bg-amber-500/10 text-amber-500" : "bg-blue-500/10 text-blue-500"
                        }`}>
                          {notif.priority}
                        </span>
                        <span className="text-[9px] uppercase text-muted-foreground font-semibold">Tier: {notif.tier}</span>
                      </div>
                      <h4 className="text-xs font-bold leading-tight">{notif.content.subject}</h4>
                      <p className="text-xs text-muted-foreground leading-normal">{notif.content.body}</p>
                      <span className="text-[10px] text-muted-foreground font-mono block pt-1">
                        {new Date(notif.delivery.sent_at).toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Profile Settings */}
        <TabsContent value="profile" className="space-y-4">
          <Card className="border-border max-w-xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Profile Details</CardTitle>
              <CardDescription>Adjust your bio, LinkedIn connection, and privacy triggers</CardDescription>
            </CardHeader>
            <form onSubmit={handleProfileUpdate}>
              <CardContent className="space-y-4">
                {profileSuccess && (
                  <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-md">
                    Profile updated successfully!
                  </div>
                )}
                
                <div className="space-y-1.5">
                  <Label htmlFor="bio">Biography</Label>
                  <textarea
                    id="bio"
                    rows={3}
                    placeholder="Tell other students about yourself..."
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="avatar">Profile Photo URL</Label>
                  <Input
                    id="avatar"
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={avatar}
                    onChange={(e) => setAvatar(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="linkedIn">LinkedIn Profile Link</Label>
                  <Input
                    id="linkedIn"
                    type="url"
                    placeholder="https://linkedin.com/in/username"
                    value={linkedIn}
                    onChange={(e) => setLinkedIn(e.target.value)}
                  />
                </div>

                {/* Privacy toggle check */}
                <div className="flex items-center space-x-2 bg-muted/20 border border-border/60 p-4 rounded-md">
                  <input
                    type="checkbox"
                    id="privacy"
                    checked={privacyToggle}
                    onChange={(e) => setPrivacyToggle(e.target.checked)}
                    className="rounded border-border focus:ring-ring text-foreground bg-background cursor-pointer h-4 w-4"
                  />
                  <div className="space-y-0.5 select-none cursor-pointer">
                    <label htmlFor="privacy" className="text-xs font-bold flex items-center">
                      {privacyToggle ? <EyeOff className="h-3.5 w-3.5 mr-1" /> : <Eye className="h-3.5 w-3.5 mr-1" />}
                      Hide Profile Details in Public Directory
                    </label>
                    <p className="text-[10px] text-muted-foreground">
                      If checked, your name and photo will be masked as "Active Member" in public directories and the Member Journey node path.
                    </p>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-4">
                <Button type="submit" disabled={profileLoading} className="w-full sm:w-auto">
                  {profileLoading ? <Loader2 className="h-4 w-4 animate-spin mr-1.5" /> : null}
                  Save Changes
                </Button>
              </CardFooter>
            </form>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
