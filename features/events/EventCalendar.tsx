"use client";

import React, { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Calendar as CalendarIcon, MapPin, Users, Download, Info, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

interface EventItem {
  _id: string;
  id: string;
  title: string;
  type: "hackathon" | "workshop" | "social" | "collaboration";
  status: "draft" | "published" | "completed" | "cancelled";
  datetime: { start: string; end: string };
  location: { name: string; coordinates?: string };
  capacity: number;
  registration: {
    opens: string;
    closes: string;
    waitlist_enabled: boolean;
    custom_fields: {
      field_id: string;
      label: string;
      type: "text" | "select" | "checkbox" | "file";
      options?: string[];
      required: boolean;
    }[];
  };
  resources: { type: string; name: string; url: string }[];
  tags: string[];
}

export default function EventCalendar() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("all");
  const [myEventsOnly, setMyEventsOnly] = useState(false);
  
  // Session details
  const [session, setSession] = useState<any>(null);
  const [userRegistrations, setUserRegistrations] = useState<Record<string, string>>({}); // Maps eventId to status

  // Modals state
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [formAnswers, setFormAnswers] = useState<Record<string, any>>({});
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState("");
  const [regSuccess, setRegSuccess] = useState(false);
  const [myRegDetails, setMyRegDetails] = useState<any>(null);

  // Fetch session & registrations
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          setSession(data.user);
          // Fetch my registrations
          const regRes = await fetch("/api/v1/events/my-registrations");
          if (regRes.ok) {
            const regData = await regRes.json();
            const regMap: Record<string, string> = {};
            regData.registrations.forEach((r: any) => {
              regMap[r.eventSlugId] = r.status;
            });
            setUserRegistrations(regMap);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchSession();
  }, [regSuccess]);

  // Fetch events
  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const typeParam = typeFilter !== "all" ? `?type=${typeFilter}` : "";
        const res = await fetch(`/api/v1/events${typeParam}`);
        if (res.ok) {
          const data = await res.json();
          setEvents(data.events || []);
        }
      } catch (err) {
        console.error("Failed to fetch events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, [typeFilter]);

  // Filter events based on selections
  const filteredEvents = events.filter((evt) => {
    if (myEventsOnly) {
      return !!userRegistrations[evt.id];
    }
    return true;
  });

  const getEventBadgeColor = (type: string) => {
    switch (type) {
      case "hackathon":
        return "bg-blue-500/10 text-blue-500 border-blue-500/25";
      case "workshop":
        return "bg-emerald-500/10 text-emerald-500 border-emerald-500/25";
      case "collaboration":
        return "bg-amber-500/10 text-amber-500 border-amber-500/25";
      default:
        return "bg-zinc-500/10 text-zinc-500 border-zinc-500/25";
    }
  };

  const handleOpenDetails = (evt: EventItem) => {
    setSelectedEvent(evt);
    setDetailsOpen(true);
    setRegSuccess(false);
    setRegError("");
  };

  const handleExportICS = (evt: EventItem) => {
    const startStr = new Date(evt.datetime.start).toISOString().replace(/-|:|\.\d\d\d/g, "");
    const endStr = new Date(evt.datetime.end).toISOString().replace(/-|:|\.\d\d\d/g, "");
    
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "BEGIN:VEVENT",
      `CLASS:PUBLIC`,
      `DESCRIPTION:Join us for ${evt.title} (${evt.type}). Location: ${evt.location.name}.`,
      `DTSTART:${startStr}`,
      `DTEND:${endStr}`,
      `LOCATION:${evt.location.name}`,
      `SUMMARY:${evt.title}`,
      "END:VEVENT",
      "END:VCALENDAR"
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${evt.title.replace(/\s+/g, "_")}.ics`;
    link.click();
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent) return;

    setRegLoading(true);
    setRegError("");

    try {
      const res = await fetch("/api/v1/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventSlugId: selectedEvent.id,
          answers: formAnswers,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to register");
      }

      setMyRegDetails(data.registration);
      setRegSuccess(true);
      
      // Update registration cache
      setUserRegistrations(prev => ({
        ...prev,
        [selectedEvent.id]: data.registration.status
      }));
    } catch (err: any) {
      setRegError(err.message || "An error occurred during registration.");
    } finally {
      setRegLoading(false);
    }
  };

  const handleCancelRegistration = async (evtId: string) => {
    if (!confirm("Are you sure you want to cancel your registration?")) return;
    
    try {
      const res = await fetch("/api/v1/events/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eventSlugId: evtId }),
      });
      
      if (res.ok) {
        // Clear cached registration
        setUserRegistrations(prev => {
          const updated = { ...prev };
          delete updated[evtId];
          return updated;
        });
        setDetailsOpen(false);
        alert("Registration cancelled successfully.");
      } else {
        const data = await res.json();
        alert(data.error || "Failed to cancel registration.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="w-full space-y-6">
      {/* Filters Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-border/80">
        <div className="flex items-center space-x-2">
          {(["all", "hackathon", "workshop", "social", "collaboration"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all cursor-pointer capitalize font-medium ${
                typeFilter === t
                  ? "bg-foreground text-background border-foreground"
                  : "bg-background text-muted-foreground border-border hover:border-foreground/30"
              }`}
            >
              {t}s
            </button>
          ))}
        </div>

        {session && (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="myEvents"
              checked={myEventsOnly}
              onChange={(e) => setMyEventsOnly(e.target.checked)}
              className="rounded border-border focus:ring-ring text-foreground bg-background cursor-pointer h-4 w-4"
            />
            <label htmlFor="myEvents" className="text-xs font-semibold text-muted-foreground select-none cursor-pointer">
              Show Registered Only
            </label>
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-border rounded-lg bg-muted/10">
          <CalendarIcon className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-md font-bold">No Events Found</h3>
          <p className="text-xs text-muted-foreground mt-1">
            There are no events matching the selected criteria.
          </p>
        </div>
      ) : (
        <Tabs defaultValue="agenda">
          <div className="flex justify-between items-center mb-4">
            <TabsList>
              <TabsTrigger value="month">Month</TabsTrigger>
              <TabsTrigger value="week">Week</TabsTrigger>
              <TabsTrigger value="agenda">Agenda</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="month" className="border border-border rounded-lg p-6 bg-muted/5">
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold border-b border-border pb-2 mb-2">
              <div>Sun</div><div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div>
            </div>
            {/* Simple calendar layout mock */}
            <div className="grid grid-cols-7 gap-2 h-72">
              {Array.from({ length: 35 }).map((_, i) => {
                const day = i - 3; // Shift to simulate starting on Wednesday
                const hasEvent = day === 15 || day === 22; // Mock event days
                const eventMatched = hasEvent && filteredEvents[0];
                return (
                  <div
                    key={i}
                    className={`border border-border/40 rounded-sm p-1 text-[10px] flex flex-col justify-between ${
                      day > 0 && day <= 30 ? "bg-background" : "bg-muted/40 text-muted-foreground/45"
                    }`}
                  >
                    <span>{day > 0 && day <= 30 ? day : ""}</span>
                    {day > 0 && day <= 30 && eventMatched && (
                      <div
                        onClick={() => handleOpenDetails(eventMatched)}
                        className={`p-1 rounded-xs truncate text-[8px] font-bold text-center border cursor-pointer hover:opacity-80 ${getEventBadgeColor(eventMatched.type)}`}
                      >
                        {eventMatched.title}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="week" className="border border-border rounded-lg p-6 bg-muted/5">
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold border-b border-border pb-2 mb-2">
              <div>Mon 15</div><div>Tue 16</div><div>Wed 17</div><div>Thu 18</div><div>Fri 19</div><div>Sat 20</div><div>Sun 21</div>
            </div>
            <div className="grid grid-cols-7 gap-2 h-48">
              {Array.from({ length: 7 }).map((_, i) => (
                <div key={i} className="border border-border/40 bg-background rounded-sm p-2 text-center text-[10px]">
                  {i === 2 && filteredEvents[0] && (
                    <div
                      onClick={() => handleOpenDetails(filteredEvents[0])}
                      className={`p-2 rounded-xs border cursor-pointer hover:opacity-80 font-bold ${getEventBadgeColor(filteredEvents[0].type)}`}
                    >
                      {filteredEvents[0].title}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="agenda" className="space-y-4">
            {filteredEvents.map((evt) => {
              const regStatus = userRegistrations[evt.id];
              return (
                <Card
                  key={evt.id}
                  className="hover:border-foreground/30 transition-all border-border shadow-xs cursor-pointer"
                  onClick={() => handleOpenDetails(evt)}
                >
                  <div className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className={`text-[9px] uppercase tracking-wider font-semibold border rounded-full px-2 py-0.5 ${getEventBadgeColor(evt.type)}`}>
                          {evt.type}
                        </span>
                        {regStatus && (
                          <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full flex items-center ${
                            regStatus === "registered" ? "bg-emerald-500/10 text-emerald-500" : "bg-amber-500/10 text-amber-500"
                          }`}>
                            {regStatus === "waitlisted" ? <AlertTriangle className="h-2.5 w-2.5 mr-1" /> : <CheckCircle2 className="h-2.5 w-2.5 mr-1" />}
                            {regStatus}
                          </span>
                        )}
                      </div>
                      <CardTitle className="text-md font-bold leading-tight">{evt.title}</CardTitle>
                      <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-1">
                        <span className="flex items-center">
                          <CalendarIcon className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                          {new Date(evt.datetime.start).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                        </span>
                        <span className="flex items-center">
                          <MapPin className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                          {evt.location.name}
                        </span>
                        <span className="flex items-center">
                          <Users className="mr-1.5 h-3.5 w-3.5 shrink-0" />
                          Limit: {evt.capacity}
                        </span>
                      </div>
                    </div>
                    <div className="flex space-x-2 self-start md:self-center shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenDetails(evt);
                        }}
                      >
                        <Info className="h-4 w-4 mr-1.5" />
                        Details
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </TabsContent>
        </Tabs>
      )}

      {/* Lightbox Details Modal */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        {selectedEvent && (
          <DialogContent onClose={() => setDetailsOpen(false)}>
            <DialogHeader>
              <div className="flex items-center space-x-2 mb-1.5">
                <span className={`text-[9px] uppercase tracking-wider font-semibold border rounded-full px-2 py-0.5 ${getEventBadgeColor(selectedEvent.type)}`}>
                  {selectedEvent.type}
                </span>
                {userRegistrations[selectedEvent.id] && (
                  <span className={`text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500`}>
                    Registered
                  </span>
                )}
              </div>
              <DialogTitle className="text-xl font-bold">{selectedEvent.title}</DialogTitle>
              <DialogDescription>
                Event Schedule, Registration, and Resources
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 text-sm py-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs bg-muted/20 border border-border/60 p-4 rounded-md">
                <div className="space-y-2">
                  <span className="font-semibold text-muted-foreground block uppercase text-[9px] tracking-wider">Start Time</span>
                  <span>{new Date(selectedEvent.datetime.start).toLocaleString()}</span>
                </div>
                <div className="space-y-2">
                  <span className="font-semibold text-muted-foreground block uppercase text-[9px] tracking-wider">End Time</span>
                  <span>{new Date(selectedEvent.datetime.end).toLocaleString()}</span>
                </div>
                <div className="space-y-2">
                  <span className="font-semibold text-muted-foreground block uppercase text-[9px] tracking-wider">Location</span>
                  <span>{selectedEvent.location.name}</span>
                </div>
                <div className="space-y-2">
                  <span className="font-semibold text-muted-foreground block uppercase text-[9px] tracking-wider">Capacity Limits</span>
                  <span>Max {selectedEvent.capacity} participants</span>
                </div>
              </div>

              {/* Resource Download list */}
              {selectedEvent.resources && selectedEvent.resources.length > 0 && (
                <div className="space-y-2">
                  <span className="font-bold text-[10px] uppercase tracking-wider text-muted-foreground block">Downloads & Links</span>
                  <ul className="space-y-1.5">
                    {selectedEvent.resources.map((res, i) => (
                      <li key={i} className="flex items-center text-xs">
                        <a
                          href={res.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center text-foreground hover:underline"
                        >
                          <Download className="mr-2 h-3.5 w-3.5" />
                          <span>{res.name} ({res.type})</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => handleExportICS(selectedEvent)} className="w-full sm:w-auto">
                <Download className="h-4 w-4 mr-1.5" />
                Add to Calendar (.ics)
              </Button>
              {userRegistrations[selectedEvent.id] ? (
                <Button
                  variant="destructive"
                  onClick={() => handleCancelRegistration(selectedEvent.id)}
                  className="w-full sm:w-auto"
                >
                  Cancel Registration
                </Button>
              ) : (
                <Button
                  variant="default"
                  onClick={() => {
                    setDetailsOpen(false);
                    setFormAnswers({});
                    setRegisterOpen(true);
                  }}
                  className="w-full sm:w-auto"
                >
                  Register Now
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>

      {/* 5-Step Dynamic Registration Form Builder Modal */}
      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        {selectedEvent && (
          <DialogContent onClose={() => setRegisterOpen(false)}>
            <DialogHeader>
              <DialogTitle className="text-lg font-bold">Register: {selectedEvent.title}</DialogTitle>
              <DialogDescription>
                Provide the details required by the organizers.
              </DialogDescription>
            </DialogHeader>

            {regSuccess ? (
              <div className="py-6 text-center space-y-4">
                <div className="h-12 w-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-md">Registration Confirmed!</h3>
                <p className="text-xs text-muted-foreground max-w-xs mx-auto">
                  Your status: <span className="font-bold uppercase text-foreground">{myRegDetails?.status}</span>. A confirmation email has been logged, and your check-in QR code is ready in your portal.
                </p>
                <DialogFooter className="pt-4 justify-center sm:justify-center">
                  <Button variant="default" onClick={() => setRegisterOpen(false)}>
                    Close Window
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-4">
                {regError && (
                  <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-600 rounded-md">
                    {regError}
                  </div>
                )}

                {/* Guest Email Field (if not logged in) */}
                {!session && (
                  <div className="space-y-1.5">
                    <Label htmlFor="guestEmail" className="text-xs font-semibold">Your Email Address <span className="text-red-500">*</span></Label>
                    <Input
                      id="guestEmail"
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={formAnswers["email"] || ""}
                      onChange={(e) => setFormAnswers(prev => ({ ...prev, email: e.target.value }))}
                    />
                  </div>
                )}

                {/* Dynamic Inputs Rendered from Schema JSONB */}
                {selectedEvent.registration.custom_fields.map((field) => (
                  <div key={field.field_id} className="space-y-1.5">
                    <Label htmlFor={field.field_id} className="text-xs font-semibold">
                      {field.label} {field.required && <span className="text-red-500">*</span>}
                    </Label>
                    
                    {field.type === "text" && (
                      <Input
                        id={field.field_id}
                        type="text"
                        required={field.required}
                        value={formAnswers[field.field_id] || ""}
                        onChange={(e) => setFormAnswers(prev => ({ ...prev, [field.field_id]: e.target.value }))}
                      />
                    )}

                    {field.type === "select" && field.options && (
                      <Select
                        id={field.field_id}
                        required={field.required}
                        value={formAnswers[field.field_id] || ""}
                        onChange={(e) => setFormAnswers(prev => ({ ...prev, [field.field_id]: e.target.value }))}
                      >
                        <option value="">Select option</option>
                        {field.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </Select>
                    )}

                    {field.type === "checkbox" && (
                      <div className="flex items-center space-x-2 py-1">
                        <input
                          id={field.field_id}
                          type="checkbox"
                          required={field.required}
                          checked={!!formAnswers[field.field_id]}
                          onChange={(e) => setFormAnswers(prev => ({ ...prev, [field.field_id]: e.target.checked }))}
                          className="rounded border-border focus:ring-ring text-foreground bg-background cursor-pointer h-4 w-4"
                        />
                        <label htmlFor={field.field_id} className="text-xs text-muted-foreground select-none cursor-pointer">
                          I agree to requirements
                        </label>
                      </div>
                    )}
                  </div>
                ))}

                <DialogFooter className="pt-4 border-t border-border/40">
                  <Button variant="outline" type="button" onClick={() => setRegisterOpen(false)} disabled={regLoading}>
                    Cancel
                  </Button>
                  <Button variant="default" type="submit" disabled={regLoading}>
                    {regLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Registration"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
}
