"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Timeline from "@/features/members/Timeline";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, Calendar, MapPin, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { getDefaultSections, getSectionById, getCustomSections } from "@/features/cms/defaults";
import type { CmsSection } from "@/features/cms/defaults";
import { CmsContentBlock } from "@/features/cms/CmsContentBlock";

export default function HomePage() {
  const [upcomingEvent, setUpcomingEvent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<CmsSection[]>(getDefaultSections("home"));

  useEffect(() => {
    const fetchSpotlight = async () => {
      try {
        const res = await fetch("/api/v1/events?status=published");
        if (res.ok) {
          const data = await res.json();
          if (data.events && data.events.length > 0) {
            setUpcomingEvent(data.events[0]);
          }
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchSpotlight();
  }, []);

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await fetch("/api/v1/cms/pages/home");
        if (res.ok) {
          const data = await res.json();
          if (data.page?.sections?.length) {
            setSections(data.page.sections);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };
    fetchContent();
  }, []);

  const hero = getSectionById(sections, "hero") ?? getDefaultSections("home")[0];
  const spotlight = getSectionById(sections, "spotlight") ?? getDefaultSections("home")[1];
  const customSections = getCustomSections(sections);

  return (
    <div className="w-full text-foreground bg-background">
      <section className="relative py-24 flex flex-col items-center justify-center text-center overflow-hidden border-b border-border/40 px-4">
        {hero.imageUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center opacity-20"
            style={{ backgroundImage: `url(${hero.imageUrl})` }}
          />
        )}
        <div className="relative max-w-3xl space-y-6">
          <div className="inline-flex items-center space-x-2 bg-muted/65 border border-border/80 rounded-full px-3 py-1 text-[10px] font-bold tracking-wider uppercase">
            <Sparkles className="h-3 w-3 text-muted-foreground" />
            <span>BIT Student Association</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">
            {hero.title}
          </h1>

          <p className="text-sm sm:text-md text-muted-foreground max-w-xl mx-auto leading-relaxed">
            {hero.description}
          </p>

          {hero.imageUrl && (
            <img
              src={hero.imageUrl}
              alt={hero.title}
              className="mx-auto max-h-48 rounded-lg border border-border object-cover"
            />
          )}

          <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-4">
            <Link href="/events">
              <Button className="w-full sm:w-auto flex items-center">
                Explore Events
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link href="/about">
              <Button variant="outline" className="w-full sm:w-auto">
                Read Our Story
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-b border-border/40">
        <div className="text-center mb-8">
          <span className="text-[10px] font-bold tracking-wider uppercase text-muted-foreground block">
            {spotlight.description}
          </span>
          <h2 className="text-2xl font-bold tracking-tight mt-1">{spotlight.title}</h2>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-10">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : upcomingEvent ? (
          <Card className="max-w-2xl mx-auto border-border shadow-xs hover:border-foreground/30 transition-all cursor-pointer">
            <Link href="/events">
              <CardHeader className="p-6">
                <div className="flex items-center justify-between gap-4 mb-2">
                  <span className="text-[9px] uppercase tracking-wider font-semibold border rounded-full px-2 py-0.5 border-blue-500/25 bg-blue-500/10 text-blue-500">
                    {upcomingEvent.type}
                  </span>
                  <span className="text-[10px] text-muted-foreground font-semibold">Spotlight Event</span>
                </div>
                <CardTitle className="text-xl font-bold">{upcomingEvent.title}</CardTitle>
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground pt-4 border-t border-border/40 mt-4">
                  <span className="flex items-center">
                    <Calendar className="mr-1.5 h-4 w-4 shrink-0" />
                    {new Date(upcomingEvent.datetime.start).toLocaleString()}
                  </span>
                  <span className="flex items-center">
                    <MapPin className="mr-1.5 h-4 w-4 shrink-0" />
                    {upcomingEvent.location.name}
                  </span>
                </div>
              </CardHeader>
            </Link>
          </Card>
        ) : (
          <div className="text-center py-8 text-xs text-muted-foreground border border-dashed border-border rounded-lg max-w-md mx-auto">
            No active spotlight events right now. Check back soon or view our Events page!
          </div>
        )}
      </section>

      {customSections.map((section) => (
        <CmsContentBlock key={section.sectionId} section={section} />
      ))}

      <Timeline />
    </div>
  );
}
