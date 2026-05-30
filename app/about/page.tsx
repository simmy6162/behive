"use client";

import React, { useState, useEffect } from "react";
import { Shield, Sparkles, Heart } from "lucide-react";
import { getDefaultSections, getSectionById, getCustomSections } from "@/features/cms/defaults";
import type { CmsSection } from "@/features/cms/defaults";
import { CmsContentBlock } from "@/features/cms/CmsContentBlock";

const VALUE_ICONS = [Heart, Sparkles, Shield];

export default function AboutPage() {
  const [sections, setSections] = useState<CmsSection[]>(getDefaultSections("about"));

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const res = await fetch("/api/v1/cms/pages/about");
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

  const defaults = getDefaultSections("about");
  const header = getSectionById(sections, "header") ?? defaults[0];
  const purpose = getSectionById(sections, "purpose") ?? defaults[1];
  const values = ["value-1", "value-2", "value-3"].map((id, index) => {
    const section = getSectionById(sections, id) ?? defaults[index + 2];
    return { ...section, Icon: VALUE_ICONS[index] };
  });
  const customSections = getCustomSections(sections);

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-foreground">
      <div className="space-y-4 mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight">{header.title}</h1>
        <p className="text-md text-muted-foreground max-w-lg mx-auto">{header.description}</p>
        {header.imageUrl && (
          <img
            src={header.imageUrl}
            alt={header.title}
            className="mx-auto max-h-56 rounded-lg border border-border object-cover"
          />
        )}
      </div>

      <div className="space-y-8 text-sm leading-relaxed">
        <div className="border border-border/80 p-6 rounded-lg bg-muted/5 space-y-3">
          <h2 className="text-lg font-bold">{purpose.title}</h2>
          <p className="text-muted-foreground">{purpose.description}</p>
          {purpose.imageUrl && (
            <img
              src={purpose.imageUrl}
              alt={purpose.title}
              className="w-full max-h-64 rounded-lg border border-border object-cover"
            />
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {values.map(({ sectionId, title, description, imageUrl, Icon }) => (
            <div key={sectionId} className="border border-border p-5 rounded-lg space-y-2">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={title}
                  className="h-24 w-full rounded-md border border-border object-cover"
                />
              ) : (
                <Icon className="h-5 w-5 text-muted-foreground" />
              )}
              <h3 className="font-bold text-xs uppercase tracking-wider">{title}</h3>
              <p className="text-[11px] text-muted-foreground leading-normal">{description}</p>
            </div>
          ))}
        </div>

        {customSections.map((section) => (
          <CmsContentBlock key={section.sectionId} section={section} />
        ))}
      </div>
    </div>
  );
}
