"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UserIcon, Award, Shield, Calendar, ArrowRight, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface MemberNode {
  id: string;
  name: string;
  role: string;
  bio?: string;
  avatar?: string;
  linkedIn?: string;
  privacyToggle: boolean;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  date: string;
  type: string;
}

export default function MemberJourney() {
  const [members, setMembers] = useState<MemberNode[]>([]);
  const [selectedMember, setSelectedMember] = useState<MemberNode | null>(null);
  const [journeyMilestones, setJourneyMilestones] = useState<Milestone[]>([]);
  const [loading, setLoading] = useState(true);
  const [milestonesLoading, setMilestonesLoading] = useState(false);

  // Fetch member directory
  useEffect(() => {
    const fetchDirectory = async () => {
      try {
        const res = await fetch("/api/v1/members/directory");
        if (res.ok) {
          const data = await res.json();
          setMembers(data.members || []);
          if (data.members && data.members.length > 0) {
            setSelectedMember(data.members[0]);
          }
        }
      } catch (err) {
        console.error("Failed to load member directory:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDirectory();
  }, []);

  // Fetch milestones when selected member changes
  useEffect(() => {
    if (!selectedMember) return;
    
    const fetchJourney = async () => {
      setMilestonesLoading(true);
      try {
        const res = await fetch(`/api/v1/members/journey/${selectedMember.id}`);
        if (res.ok) {
          const data = await res.json();
          setJourneyMilestones(data.milestones || []);
        }
      } catch (err) {
        console.error("Failed to load member journey:", err);
        setJourneyMilestones([]);
      } finally {
        setMilestonesLoading(false);
      }
    };

    fetchJourney();
  }, [selectedMember]);

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Fallback if no members have registered yet
  if (members.length === 0) {
    return (
      <div className="py-16 text-center border border-dashed border-border rounded-lg bg-muted/10 max-w-xl mx-auto px-6">
        <UserIcon className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
        <h3 className="text-md font-bold">No Active Journeys Found</h3>
        <p className="text-xs text-muted-foreground mt-2 max-w-sm mx-auto">
          Currently there are no members in the database. Create an account in the portal to begin logging your journey!
        </p>
        <div className="mt-5">
          <Button onClick={() => window.location.href = "/portal/register"}>
            Register in Portal
          </Button>
        </div>
      </div>
    );
  }

  // Calculate nodes coordinates along an SVG path (sine wave width)
  const pathWidth = 600;
  const pathHeight = 120;
  const nodeCount = members.length;
  
  const nodes = members.map((member, i) => {
    // Distribute nodes evenly along X axis, alternate Y axis as a wave
    const x = nodeCount > 1 ? (i / (nodeCount - 1)) * (pathWidth - 80) + 40 : pathWidth / 2;
    const y = nodeCount > 1 ? Math.sin((i / (nodeCount - 1)) * Math.PI * 2) * 30 + pathHeight / 2 : pathHeight / 2;
    return { ...member, x, y };
  });

  // Build the SVG path string (cubic bezier curve connecting nodes)
  let dPath = "";
  if (nodes.length > 1) {
    dPath = `M ${nodes[0].x} ${nodes[0].y}`;
    for (let i = 1; i < nodes.length; i++) {
      const prev = nodes[i - 1];
      const curr = nodes[i];
      const cpX1 = prev.x + (curr.x - prev.x) / 2;
      const cpY1 = prev.y;
      const cpX2 = prev.x + (curr.x - prev.x) / 2;
      const cpY2 = curr.y;
      dPath += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
    }
  }

  return (
    <section className="py-16 bg-background text-foreground w-full border-t border-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold tracking-tight">Hive Network & Journeys</h2>
          <p className="mt-4 max-w-2xl mx-auto text-sm text-muted-foreground">
            Follow the pathways of our committee. Click nodes along the path to trace their learning journeys and contributions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Path Visualization (2 Columns on Large Screens) */}
          <div className="lg:col-span-2 border border-border rounded-lg p-6 bg-muted/10 overflow-x-auto select-none">
            <div className="min-w-[600px] h-[200px] relative flex justify-center items-center">
              <svg viewBox={`0 0 ${pathWidth} ${pathHeight}`} className="w-full h-full">
                {/* Connecting Path */}
                {nodes.length > 1 && (
                  <motion.path
                    d={dPath}
                    fill="none"
                    stroke="var(--border)"
                    strokeWidth="2"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                  />
                )}

                {/* Nodes */}
                {nodes.map((node, index) => {
                  const isSelected = selectedMember?.id === node.id;
                  return (
                    <g key={node.id} className="cursor-pointer" onClick={() => setSelectedMember(node)}>
                      {/* Outer pulse circle if selected */}
                      {isSelected && (
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r="22"
                          className="fill-foreground/5 stroke-foreground/20 animate-pulse"
                        />
                      )}
                      
                      {/* Interactive Node */}
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="16"
                        className={`transition-colors duration-200 ${
                          isSelected
                            ? "fill-foreground stroke-background"
                            : "fill-background stroke-border hover:stroke-foreground"
                        }`}
                        strokeWidth="2"
                      />

                      {/* Icon inner */}
                      <foreignObject
                        x={node.x - 10}
                        y={node.y - 10}
                        width="20"
                        height="20"
                        className="pointer-events-none"
                      >
                        <div className={`flex items-center justify-center w-full h-full ${isSelected ? "text-background" : "text-muted-foreground"}`}>
                          {node.role === "admin" ? (
                            <Shield className="h-3.5 w-3.5" />
                          ) : node.role === "committee" ? (
                            <Award className="h-3.5 w-3.5" />
                          ) : (
                            <UserIcon className="h-3.5 w-3.5" />
                          )}
                        </div>
                      </foreignObject>

                      {/* Tooltip Label */}
                      <text
                        x={node.x}
                        y={node.y - 24}
                        textAnchor="middle"
                        className={`text-[9px] font-bold select-none transition-colors ${
                          isSelected ? "fill-foreground" : "fill-muted-foreground"
                        }`}
                      >
                        {node.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            
            <div className="flex justify-between items-center text-[10px] text-muted-foreground px-4 border-t border-border/40 pt-4 mt-2">
              <span className="flex items-center"><Shield className="h-3 w-3 mr-1" /> Admin</span>
              <span className="flex items-center"><Award className="h-3 w-3 mr-1" /> Committee</span>
              <span className="flex items-center"><UserIcon className="h-3 w-3 mr-1" /> General Member</span>
            </div>
          </div>

          {/* Details Panel (1 Column) */}
          <div className="w-full">
            <AnimatePresence mode="wait">
              {selectedMember && (
                <motion.div
                  key={selectedMember.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="border-border shadow-xs">
                    <CardHeader className="pb-3">
                      <div className="flex items-center space-x-3">
                        <div className="h-10 w-10 rounded-full border border-border flex items-center justify-center bg-muted">
                          {selectedMember.avatar && !selectedMember.privacyToggle ? (
                            <img
                              src={selectedMember.avatar}
                              alt={selectedMember.name}
                              className="h-full w-full rounded-full object-cover"
                            />
                          ) : (
                            <UserIcon className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <CardTitle className="text-md font-bold">{selectedMember.name}</CardTitle>
                          <CardDescription className="text-xs capitalize font-semibold tracking-wider text-muted-foreground flex items-center">
                            {selectedMember.role === "admin" && <Shield className="h-3 w-3 mr-1" />}
                            {selectedMember.role === "committee" && <Award className="h-3 w-3 mr-1" />}
                            {selectedMember.role}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {selectedMember.bio && (
                        <p className="text-xs text-muted-foreground leading-relaxed italic bg-muted/20 p-3 rounded-md border border-border/40">
                          "{selectedMember.bio}"
                        </p>
                      )}

                      {/* Journey Milestone list */}
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block">
                          Journey Milestones
                        </span>
                        
                        {milestonesLoading ? (
                          <div className="flex items-center space-x-2 text-xs text-muted-foreground py-2">
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Tracing logs...</span>
                          </div>
                        ) : journeyMilestones.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic">No milestones registered yet.</p>
                        ) : (
                          <div className="relative border-l border-border/80 pl-4 ml-2 space-y-4">
                            {journeyMilestones.map((m) => (
                              <div key={m.id} className="relative">
                                {/* Dot indicator */}
                                <div className="absolute -left-[21px] top-1.5 h-2 w-2 rounded-full border border-background bg-foreground" />
                                <div className="space-y-0.5">
                                  <span className="text-[10px] font-bold leading-none block">{m.title}</span>
                                  <p className="text-[10px] text-muted-foreground leading-normal">{m.description}</p>
                                  <span className="text-[9px] text-muted-foreground flex items-center pt-0.5">
                                    <Calendar className="h-2.5 w-2.5 mr-1" />
                                    {new Date(m.date).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
