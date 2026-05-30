"use client";

import React from "react";
import MemberJourney from "@/features/members/MemberJourney";

export default function TeamPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="space-y-2 mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Our Team</h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Meet the executive committee and general members driving innovation inside BEE-IT HIVE.
        </p>
      </div>
      <MemberJourney />
    </div>
  );
}
