"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import timelineData from "./timeline.json";
import { Calendar, Quote, ChevronRight, ChevronDown } from "lucide-react";

interface Milestone {
  year: number;
  milestone: string;
  summary: string;
  category: "hackathon" | "workshop" | "collaboration";
  media?: {
    type: "image" | "video";
    url: string;
    testimonial?: string;
  };
}

export default function Timeline() {
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  const getCategoryColor = (cat: string) => {
    switch (cat) {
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

  return (
    <section className="py-16 bg-background text-foreground w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight">Our Timeline</h2>
          <p className="mt-4 max-w-2xl mx-auto text-sm text-muted-foreground">
            Explore the historical milestones of BEE-IT HIVE at Gandaki University from establishment to current activities.
          </p>
        </div>

        {/* Desktop View: Horizontal Scroll Snap */}
        <div className="hidden md:flex overflow-x-auto pb-8 scroll-snap-x gap-6 px-4 select-none scrollbar-thin scrollbar-thumb-muted">
          {(timelineData as Milestone[]).map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="min-w-[320px] max-w-[320px] flex-shrink-0 border border-border/80 bg-background rounded-lg p-6 scroll-snap-align-start flex flex-col justify-between shadow-xs hover:border-foreground/30 transition-all cursor-pointer"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold tracking-tight text-muted-foreground/60">{item.year}</span>
                  <span className={`text-[10px] uppercase tracking-wider font-semibold border rounded-full px-2 py-0.5 ${getCategoryColor(item.category)}`}>
                    {item.category}
                  </span>
                </div>
                
                <h3 className="text-md font-bold leading-tight">{item.milestone}</h3>
                <p className="text-xs text-muted-foreground leading-relaxed line-clamp-3">
                  {item.summary}
                </p>
              </div>

              {expandedIndex === index && item.media?.testimonial && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="mt-4 pt-4 border-t border-border/60 text-[11px] text-muted-foreground italic flex items-start space-x-2"
                >
                  <Quote className="h-3 w-3 mt-0.5 shrink-0 text-muted-foreground/80" />
                  <span>"{item.media.testimonial}"</span>
                </motion.div>
              )}

              <div className="mt-4 flex items-center justify-end text-[10px] text-muted-foreground font-semibold hover:text-foreground">
                <span>{expandedIndex === index ? "Collapse details" : "Expand details"}</span>
                <ChevronRight className={`ml-1 h-3.5 w-3.5 transition-transform ${expandedIndex === index ? "rotate-90" : ""}`} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Mobile View: Vertical Timeline */}
        <div className="md:hidden space-y-6">
          {(timelineData as Milestone[]).map((item, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="border border-border bg-background rounded-lg p-5 flex flex-col space-y-3 cursor-pointer"
              onClick={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <div className="flex items-center justify-between">
                <span className="text-xl font-bold text-muted-foreground">{item.year}</span>
                <span className={`text-[10px] uppercase font-semibold border rounded-full px-2.5 py-0.5 ${getCategoryColor(item.category)}`}>
                  {item.category}
                </span>
              </div>
              <h3 className="text-sm font-bold">{item.milestone}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.summary}</p>
              
              {expandedIndex === index && item.media?.testimonial && (
                <div className="pt-3 border-t border-border text-[11px] text-muted-foreground italic flex items-start space-x-2">
                  <Quote className="h-3 w-3 mt-0.5 shrink-0" />
                  <span>"{item.media.testimonial}"</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
