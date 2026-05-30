"use client";

import React from "react";
import EventCalendar from "@/features/events/EventCalendar";

export default function EventsPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Events Calendar</h1>
        <p className="text-sm text-muted-foreground">
          Join our hackathons, workshops, and student collaborations. Track registrations, schedules, and resources.
        </p>
      </div>
      <EventCalendar />
    </div>
  );
}
