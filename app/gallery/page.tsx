"use client";

import React from "react";
import GalleryGrid from "@/features/gallery/GalleryGrid";

export default function GalleryPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight">Media Gallery</h1>
        <p className="text-sm text-muted-foreground">
          Visual stories and event albums documenting our community learning and activities.
        </p>
      </div>
      <GalleryGrid />
    </div>
  );
}
