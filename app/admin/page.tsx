"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { DateTimeField } from "@/components/ui/datetime-field";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Shield, Users, Mail, History, BookOpen, Calendar, Plus, Trash, Check, Loader2, Sparkles, AlertCircle, FileText } from "lucide-react";
import Link from "next/link";

export default function AdminPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("users");

  // Core administrative states
  const [users, setUsers] = useState<any[]>([]);
  const [inbox, setInbox] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [yearbookResult, setYearbookResult] = useState<any>(null);

  // Users loading states
  const [usersLoading, setUsersLoading] = useState(false);
  const [roleChangeLoading, setRoleChangeLoading] = useState<string | null>(null);

  // New Event Builder Form state
  const [eventForm, setEventForm] = useState({
    id: "",
    title: "",
    type: "workshop",
    status: "published",
    start: "",
    end: "",
    locationName: "",
    locationCoords: "",
    capacity: "50",
    opens: "",
    closes: "",
    waitlistEnabled: true,
    tags: "",
  });
  // Custom Dynamic field fields (EVT-05)
  const [customFields, setCustomFields] = useState<any[]>([]);
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldType, setNewFieldType] = useState<"text" | "select" | "checkbox">("text");
  const [newFieldOptions, setNewFieldOptions] = useState("");
  const [newFieldRequired, setNewFieldRequired] = useState(false);

  const [eventCreateLoading, setEventCreateLoading] = useState(false);
  const [eventSuccessMsg, setEventSuccessMsg] = useState("");

  // Yearbook compiler state
  const [yearbookDates, setYearbookDates] = useState({
    start: "2026-01-01",
    end: "2026-12-31"
  });
  const [yearbookLoading, setYearbookLoading] = useState(false);

  // Authenticate Admin Session
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated && data.user.role === "admin") {
          setSession(data.user);
        } else {
          router.push("/portal/dashboard");
        }
      } catch (e) {
        router.push("/portal/dashboard");
      } finally {
        setLoading(false);
      }
    };
    checkAdmin();
  }, [router]);

  // Load Administrative Data based on tab selection
  useEffect(() => {
    if (!session) return;

    const fetchAdminData = async () => {
      if (activeTab === "users") {
        setUsersLoading(true);
        try {
          const res = await fetch("/api/v1/admin/users");
          if (res.ok) {
            const data = await res.json();
            setUsers(data.users || []);
          }
        } catch (e) {
          console.error(e);
        } finally {
          setUsersLoading(false);
        }
      } else if (activeTab === "inbox") {
        try {
          const res = await fetch("/api/v1/admin/contact-entries");
          if (res.ok) {
            const data = await res.json();
            setInbox(data.entries || []);
          }
        } catch (e) {
          console.error(e);
        }
      } else if (activeTab === "logs") {
        try {
          const res = await fetch("/api/v1/admin/audit-logs");
          if (res.ok) {
            const data = await res.json();
            setAuditLogs(data.logs || []);
          }
        } catch (e) {
          console.error(e);
        }
      }
    };

    fetchAdminData();
  }, [session, activeTab]);

  // Handle user role adjustments (RBAC)
  const handleUpdateRole = async (targetUserId: string, newRole: string) => {
    setRoleChangeLoading(targetUserId);
    try {
      const res = await fetch("/api/v1/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ targetUserId, newRole }),
      });
      const data = await res.json();
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === targetUserId ? { ...u, role: newRole } : u))
        );
        alert(data.message);
      } else {
        alert(data.error || "Failed to update role");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setRoleChangeLoading(null);
    }
  };

  // Dynamic Custom Field Form Builder Actions (EVT-05)
  const handleAddCustomField = () => {
    if (!newFieldLabel.trim()) return;

    const newField = {
      field_id: `custom_${Date.now()}`,
      label: newFieldLabel,
      type: newFieldType,
      options: newFieldOptions ? newFieldOptions.split(",").map(o => o.trim()) : undefined,
      required: newFieldRequired,
    };

    setCustomFields(prev => [...prev, newField]);
    setNewFieldLabel("");
    setNewFieldOptions("");
    setNewFieldRequired(false);
  };

  const handleRemoveCustomField = (id: string) => {
    setCustomFields(prev => prev.filter(f => f.field_id !== id));
  };

  // Event Creation Submit
  const handleCreateEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEventCreateLoading(true);
    setEventSuccessMsg("");

    try {
      const res = await fetch("/api/v1/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...eventForm,
          customFields,
          tags: eventForm.tags ? eventForm.tags.split(",").map(t => t.trim()) : [],
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setEventSuccessMsg("Event created successfully! Draft Preview token generated.");
        setEventForm({
          id: "",
          title: "",
          type: "workshop",
          status: "published",
          start: "",
          end: "",
          locationName: "",
          locationCoords: "",
          capacity: "50",
          opens: "",
          closes: "",
          waitlistEnabled: true,
          tags: "",
        });
        setCustomFields([]);
      } else {
        alert(data.error || "Event creation failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setEventCreateLoading(false);
    }
  };

  // Trigger Yearbook compile (STR-04)
  const handleTriggerYearbook = async () => {
    setYearbookLoading(true);
    setYearbookResult(null);

    try {
      const res = await fetch("/api/v1/admin/yearbook/trigger", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate: yearbookDates.start,
          endDate: yearbookDates.end,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setYearbookResult(data.yearbook);
      } else {
        const data = await res.json();
        alert(data.error || "Failed to trigger yearbook compilation");
      }
    } catch (e) {
      console.error(e);
    } finally {
      setYearbookLoading(false);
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
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-6 border-b border-border/80 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center">
            <Shield className="mr-3 h-8 w-8 text-muted-foreground" />
            Admin Control Center
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            System administration, RBAC overrides, dynamic form builder modules, yearbooks, and security audit log monitoring.
          </p>
        </div>
        <Link href="/admin/cms">
          <Button variant="outline" className="flex items-center shrink-0">
            <FileText className="mr-2 h-4 w-4" />
            Content CMS
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="users" onValueChange={setActiveTab}>
        <div className="flex overflow-x-auto pb-2 border-b border-border/40 mb-6">
          <TabsList className="bg-muted p-1">
            <TabsTrigger value="users" className="flex items-center"><Users className="h-4 w-4 mr-1.5" /> User Directory</TabsTrigger>
            <TabsTrigger value="events" className="flex items-center"><Plus className="h-4 w-4 mr-1.5" /> Create Event</TabsTrigger>
            <TabsTrigger value="inbox" className="flex items-center"><Mail className="h-4 w-4 mr-1.5" /> Contact Inbox</TabsTrigger>
            <TabsTrigger value="logs" className="flex items-center"><History className="h-4 w-4 mr-1.5" /> Security Logs</TabsTrigger>
            <TabsTrigger value="yearbook" className="flex items-center"><BookOpen className="h-4 w-4 mr-1.5" /> Yearbook Trigger</TabsTrigger>
          </TabsList>
        </div>

        {/* Tab 1: User Management */}
        <TabsContent value="users" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Role-Based Access Control</CardTitle>
              <CardDescription>Promote or demote user permissions in the system</CardDescription>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-border/60 text-muted-foreground font-semibold">
                        <th className="pb-3">Name</th>
                        <th className="pb-3">Email</th>
                        <th className="pb-3">Registered At</th>
                        <th className="pb-3">Current Role</th>
                        <th className="pb-3 text-right">Modify Permission</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-muted/5">
                          <td className="py-3 font-bold">{u.name}</td>
                          <td className="py-3 text-muted-foreground">{u.email}</td>
                          <td className="py-3 text-muted-foreground font-mono">{new Date(u.createdAt).toLocaleDateString()}</td>
                          <td className="py-3 font-mono capitalize">{u.role}</td>
                          <td className="py-3 text-right">
                            <Select
                              value={u.role}
                              onChange={(e) => handleUpdateRole(u.id, e.target.value)}
                              disabled={roleChangeLoading === u.id || u.id === session.userId}
                              className="w-32 inline-block h-8 py-0"
                            >
                              <option value="member">Member</option>
                              <option value="committee">Committee</option>
                              <option value="admin">Admin</option>
                            </Select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 2: Create Event with Dynamic Builder (EVT-05) */}
        <TabsContent value="events" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Base Event Form Fields */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-lg font-bold">Event Parameters</CardTitle>
                  <CardDescription>Setup core schedule timelines and capacity limits</CardDescription>
                </CardHeader>
                <form onSubmit={handleCreateEventSubmit}>
                  <CardContent className="space-y-4">
                    {eventSuccessMsg && (
                      <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-md">
                        {eventSuccessMsg}
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="evtId">Event ID Slug <span className="text-red-500">*</span></Label>
                        <Input
                          id="evtId"
                          placeholder="evt_2026_hackathon"
                          required
                          value={eventForm.id}
                          onChange={(e) => setEventForm(prev => ({ ...prev, id: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="title">Event Title <span className="text-red-500">*</span></Label>
                        <Input
                          id="title"
                          placeholder="BEE-IT Annual Hackathon 2026"
                          required
                          value={eventForm.title}
                          onChange={(e) => setEventForm(prev => ({ ...prev, title: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="type">Event Type</Label>
                        <Select
                          id="type"
                          value={eventForm.type}
                          onChange={(e) => setEventForm(prev => ({ ...prev, type: e.target.value }))}
                        >
                          <option value="hackathon">Hackathon</option>
                          <option value="workshop">Workshop</option>
                          <option value="social">Social</option>
                          <option value="collaboration">Collaboration</option>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="status">Publish Status</Label>
                        <Select
                          id="status"
                          value={eventForm.status}
                          onChange={(e) => setEventForm(prev => ({ ...prev, status: e.target.value }))}
                        >
                          <option value="draft">Draft (Review mode)</option>
                          <option value="published">Published (Live)</option>
                          <option value="completed">Completed</option>
                        </Select>
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="capacity">Capacity Limit</Label>
                        <Input
                          id="capacity"
                          type="number"
                          required
                          value={eventForm.capacity}
                          onChange={(e) => setEventForm(prev => ({ ...prev, capacity: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="start">Start Date & Time</Label>
                        <DateTimeField
                          id="start"
                          required
                          value={eventForm.start}
                          onChange={(start) => setEventForm(prev => ({ ...prev, start }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="end">End Date & Time</Label>
                        <DateTimeField
                          id="end"
                          required
                          value={eventForm.end}
                          min={eventForm.start || undefined}
                          onChange={(end) => setEventForm(prev => ({ ...prev, end }))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="locName">Location Name</Label>
                        <Input
                          id="locName"
                          placeholder="Gandaki University Block A Hall"
                          required
                          value={eventForm.locationName}
                          onChange={(e) => setEventForm(prev => ({ ...prev, locationName: e.target.value }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="locCoords">Coordinates (Mapbox embed)</Label>
                        <Input
                          id="locCoords"
                          placeholder="28.1884, 84.0765"
                          value={eventForm.locationCoords}
                          onChange={(e) => setEventForm(prev => ({ ...prev, locationCoords: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label htmlFor="regOpens">Registration Opens</Label>
                        <DateTimeField
                          id="regOpens"
                          value={eventForm.opens}
                          onChange={(opens) => setEventForm(prev => ({ ...prev, opens }))}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="regCloses">Registration Closes</Label>
                        <DateTimeField
                          id="regCloses"
                          value={eventForm.closes}
                          min={eventForm.opens || undefined}
                          max={eventForm.start || undefined}
                          onChange={(closes) => setEventForm(prev => ({ ...prev, closes }))}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="tags">Tags (comma-separated)</Label>
                      <Input
                        id="tags"
                        placeholder="design_sprint, bit_cohort_1, web_development"
                        value={eventForm.tags}
                        onChange={(e) => setEventForm(prev => ({ ...prev, tags: e.target.value }))}
                      />
                    </div>
                  </CardContent>
                  <CardFooter className="pt-4">
                    <Button type="submit" className="w-full" disabled={eventCreateLoading}>
                      {eventCreateLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                      Create and Publish Event
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </div>

            {/* Dynamic Registration Form Builder (EVT-05) */}
            <div className="space-y-4">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle className="text-md font-bold">Registration Form Builder</CardTitle>
                  <CardDescription>Customize questions for attendees (EVT-05)</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <Label htmlFor="fieldName" className="text-xs font-semibold">Question Label</Label>
                      <Input
                        id="fieldName"
                        placeholder="GitHub Repository URL"
                        value={newFieldLabel}
                        onChange={(e) => setNewFieldLabel(e.target.value)}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="fieldType" className="text-xs font-semibold">Input Type</Label>
                      <Select
                        id="fieldType"
                        value={newFieldType}
                        onChange={(e) => setNewFieldType(e.target.value as any)}
                      >
                        <option value="text">Text Box</option>
                        <option value="select">Dropdown Options</option>
                        <option value="checkbox">Agree Checkbox</option>
                      </Select>
                    </div>

                    {newFieldType === "select" && (
                      <div className="space-y-1">
                        <Label htmlFor="fieldOpts" className="text-xs font-semibold">Dropdown Options (comma-separated)</Label>
                        <Input
                          id="fieldOpts"
                          placeholder="First Year, Second Year, Third Year"
                          value={newFieldOptions}
                          onChange={(e) => setNewFieldOptions(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="flex items-center space-x-2 py-1">
                      <input
                        type="checkbox"
                        id="fieldReq"
                        checked={newFieldRequired}
                        onChange={(e) => setNewFieldRequired(e.target.checked)}
                        className="rounded border-border focus:ring-ring text-foreground bg-background cursor-pointer h-4 w-4"
                      />
                      <label htmlFor="fieldReq" className="text-xs font-semibold text-muted-foreground select-none cursor-pointer">
                        Is Required Question
                      </label>
                    </div>

                    <Button variant="outline" size="sm" className="w-full flex items-center" onClick={handleAddCustomField}>
                      <Plus className="h-4 w-4 mr-1.5" /> Add Question Field
                    </Button>
                  </div>

                  {/* List of custom fields */}
                  <div className="space-y-2 border-t border-border pt-4 mt-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                      Generated Form Schema Fields
                    </span>
                    {customFields.length === 0 ? (
                      <p className="text-xs text-muted-foreground italic">No custom fields defined (only basic name/email collected).</p>
                    ) : (
                      <ul className="space-y-2">
                        {customFields.map((f) => (
                          <li key={f.field_id} className="text-xs bg-muted/30 p-2.5 rounded border border-border/80 flex items-center justify-between">
                            <div className="space-y-0.5">
                              <span className="font-bold flex items-center">
                                {f.label} {f.required && <span className="text-red-500 ml-1 font-bold">*</span>}
                              </span>
                              <span className="text-[9px] text-muted-foreground uppercase font-mono">{f.type}</span>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 text-muted-foreground hover:text-red-500"
                              onClick={() => handleRemoveCustomField(f.field_id)}
                            >
                              <Trash className="h-3.5 w-3.5" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        {/* Tab 3: Contact Inbox */}
        <TabsContent value="inbox" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Contact Submissions Inbox</CardTitle>
              <CardDescription>Review membership, events, and general office messages</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {inbox.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">Inbox is empty.</p>
              ) : (
                inbox.map((entry) => (
                  <Card key={entry._id} className="border-border/60 bg-muted/5">
                    <CardHeader className="py-3.5 flex flex-row items-center justify-between border-b border-border/40">
                      <div>
                        <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full ${
                          entry.category === "membership" ? "bg-blue-500/10 text-blue-500" : entry.category === "event" ? "bg-emerald-500/10 text-emerald-500" : "bg-zinc-500/10 text-zinc-500"
                        }`}>
                          {entry.category}
                        </span>
                        <span className="text-[10px] text-muted-foreground font-mono ml-4">
                          Submitted: {new Date(entry.submittedAt).toLocaleString()}
                        </span>
                      </div>
                      <span className="text-[9px] text-muted-foreground font-mono">IP: {entry.data?.ipAddress || "127.0.0.1"}</span>
                    </CardHeader>
                    <CardContent className="p-4 text-xs space-y-3">
                      {/* Render fields based on category keys */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-background border border-border/40 p-3 rounded">
                        {Object.entries(entry.data || {}).map(([k, v]) => {
                          if (k === "ipAddress") return null;
                          return (
                            <div key={k} className="space-y-0.5">
                              <span className="font-bold text-[9px] uppercase tracking-wider text-muted-foreground">{k}</span>
                              <p className="text-foreground leading-normal whitespace-pre-line">{String(v)}</p>
                            </div>
                          );
                        })}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 4: Audit Logs */}
        <TabsContent value="logs" className="space-y-4">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Security Audit Logs</CardTitle>
              <CardDescription>Verify system changes and permission operations (S-03)</CardDescription>
            </CardHeader>
            <CardContent>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">No security logs recorded.</p>
              ) : (
                <div className="space-y-3.5">
                  {auditLogs.map((log) => (
                    <div key={log._id} className="border border-border/40 rounded-md p-3.5 bg-muted/5 text-[11px] leading-relaxed flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div className="space-y-1">
                        <strong className="text-foreground">{log.action}</strong>
                        <div className="flex items-center space-x-4 text-[10px] text-muted-foreground">
                          <span>Actor: <strong>{log.email || "System"}</strong></span>
                          <span>IP: {log.ipAddress}</span>
                          <span>Agent: {log.userAgent.substring(0, 40)}...</span>
                        </div>
                      </div>
                      <span className="text-[10px] text-muted-foreground font-mono shrink-0 self-start md:self-center">
                        {new Date(log.timestamp).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tab 5: Yearbook Generator Trigger */}
        <TabsContent value="yearbook" className="space-y-4">
          <Card className="border-border max-w-xl">
            <CardHeader>
              <CardTitle className="text-lg font-bold">Tenure Yearbook Generator</CardTitle>
              <CardDescription>Trigger auto-compilation of completed events and team roles (STR-04)</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="yearStart">Start Range</Label>
                  <Input
                    id="yearStart"
                    type="date"
                    value={yearbookDates.start}
                    onChange={(e) => setYearbookDates(prev => ({ ...prev, start: e.target.value }))}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="yearEnd">End Range</Label>
                  <Input
                    id="yearEnd"
                    type="date"
                    value={yearbookDates.end}
                    onChange={(e) => setYearbookDates(prev => ({ ...prev, end: e.target.value }))}
                  />
                </div>
              </div>

              <Button onClick={handleTriggerYearbook} disabled={yearbookLoading} className="w-full flex items-center justify-center">
                {yearbookLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BookOpen className="mr-2 h-4 w-4" />}
                Trigger Compilation
              </Button>

              {/* Compilation results */}
              {yearbookResult && (
                <div className="border border-border/80 p-5 rounded-lg bg-muted/10 space-y-4 mt-6 text-xs animate-in fade-in duration-200">
                  <div className="flex items-center space-x-2 border-b border-border pb-3 mb-2">
                    <Sparkles className="h-5 w-5 text-muted-foreground" />
                    <span className="font-bold text-sm">Compiled Yearbook (Tenure: {yearbookResult.tenure})</span>
                  </div>
                  <div className="space-y-2">
                    <span className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground block">Executive Summary</span>
                    <p className="text-muted-foreground leading-normal">{yearbookResult.executiveSummary}</p>
                  </div>
                  <div className="space-y-2">
                    <span className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground block">Event Highlights ({yearbookResult.statistics.totalEventsCompleted})</span>
                    {yearbookResult.highlights.length === 0 ? (
                      <p className="text-muted-foreground italic">No completed events compiled in this range.</p>
                    ) : (
                      <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                        {yearbookResult.highlights.map((h: any) => (
                          <li key={h.eventId}>
                            {h.title} ({h.type}) - {new Date(h.date).toLocaleDateString()}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="space-y-2">
                    <span className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground block">Executive Committee ({yearbookResult.statistics.totalCommitteeMembers})</span>
                    <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                      {yearbookResult.committee.map((c: any, i: number) => (
                        <li key={i}>
                          {c.name} - <span className="capitalize">{c.role}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
