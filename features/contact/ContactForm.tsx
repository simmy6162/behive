"use client";

import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { CheckCircle2, Loader2, Sparkles, AlertTriangle } from "lucide-react";

export default function ContactForm() {
  const [category, setCategory] = useState<"membership" | "event" | "general">("general");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [responseTime, setResponseTime] = useState("");

  // Load draft from localStorage on mount
  useEffect(() => {
    const savedCategory = localStorage.getItem("contact-category") as any;
    const savedAnswers = localStorage.getItem("contact-answers");

    if (savedCategory) setCategory(savedCategory);
    if (savedAnswers) {
      try {
        setAnswers(JSON.parse(savedAnswers));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Save draft on change
  useEffect(() => {
    localStorage.setItem("contact-category", category);
    localStorage.setItem("contact-answers", JSON.stringify(answers));
  }, [category, answers]);

  const handleInputChange = (fieldId: string, value: string) => {
    setAnswers((prev) => ({
      ...prev,
      [fieldId]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const res = await fetch("/api/v1/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category,
          answers,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Form submission failed");
      }

      setSuccessMsg(data.message);
      setResponseTime(data.responseTime);

      // Clear draft on success
      setAnswers({});
      localStorage.removeItem("contact-answers");
    } catch (err: any) {
      setError(err.message || "An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-xl mx-auto border-border shadow-xs">
      <CardHeader>
        <CardTitle className="text-xl font-bold flex items-center">
          <Sparkles className="mr-2 h-5 w-5 text-muted-foreground" />
          Smart Contact Desk
        </CardTitle>
        <CardDescription>
          Select your inquiry category. The form will adapt dynamically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {successMsg ? (
          <div className="py-6 text-center space-y-4">
            <div className="h-12 w-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-md">{successMsg}</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              {responseTime}
            </p>
            <div className="pt-4">
              <Button onClick={() => setSuccessMsg("")} variant="outline" size="sm">
                Submit Another Message
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 text-xs bg-red-500/10 border border-red-500/20 text-red-600 rounded-md flex items-center">
                <AlertTriangle className="h-4 w-4 mr-2 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Category Select */}
            <div className="space-y-1.5">
              <Label htmlFor="category" className="text-xs font-semibold">Select Category</Label>
              <Select
                id="category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value as any);
                  setAnswers({}); // Clear answers since form changes
                }}
              >
                <option value="general">General Inquiry</option>
                <option value="membership">Membership Recruitment</option>
                <option value="event">Suggest an Event</option>
              </Select>
            </div>

            {/* General Fields */}
            {category === "general" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="genName">Full Name</Label>
                  <Input
                    id="genName"
                    type="text"
                    required
                    value={answers.name || ""}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="genEmail">Email Address</Label>
                  <Input
                    id="genEmail"
                    type="email"
                    required
                    value={answers.email || ""}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="genSubject">Subject</Label>
                  <Input
                    id="genSubject"
                    type="text"
                    required
                    value={answers.subject || ""}
                    onChange={(e) => handleInputChange("subject", e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="genMessage">Message</Label>
                  <textarea
                    id="genMessage"
                    rows={4}
                    required
                    value={answers.message || ""}
                    onChange={(e) => handleInputChange("message", e.target.value)}
                    className="flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            {/* Membership Fields */}
            {category === "membership" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="memName">Full Name</Label>
                    <Input
                      id="memName"
                      type="text"
                      required
                      value={answers.name || ""}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="memEmail">Email Address</Label>
                    <Input
                      id="memEmail"
                      type="email"
                      required
                      value={answers.email || ""}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="memDept">Department</Label>
                    <Input
                      id="memDept"
                      type="text"
                      placeholder="BIT"
                      required
                      value={answers.department || ""}
                      onChange={(e) => handleInputChange("department", e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="memRoll">Roll Number / Student ID</Label>
                    <Input
                      id="memRoll"
                      type="text"
                      required
                      value={answers.rollNo || ""}
                      onChange={(e) => handleInputChange("rollNo", e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="memSOP">Statement of Purpose (Why join BEE-IT HIVE?)</Label>
                  <textarea
                    id="memSOP"
                    rows={4}
                    required
                    placeholder="Briefly tell us how you want to contribute to the IT community..."
                    value={answers.statement || ""}
                    onChange={(e) => handleInputChange("statement", e.target.value)}
                    className="flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            {/* Event Suggestions Fields */}
            {category === "event" && (
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="evtTitle">Proposed Event Title</Label>
                  <Input
                    id="evtTitle"
                    type="text"
                    required
                    value={answers.title || ""}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="evtType">Event Type</Label>
                    <Select
                      id="evtType"
                      value={answers.type || "workshop"}
                      onChange={(e) => handleInputChange("type", e.target.value)}
                    >
                      <option value="workshop">Technical Workshop</option>
                      <option value="hackathon">Hackathon / Codefest</option>
                      <option value="seminar">Guest Lecture</option>
                      <option value="social">Social Meetup</option>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="evtAttendees">Expected Attendees</Label>
                    <Input
                      id="evtAttendees"
                      type="number"
                      placeholder="e.g. 50"
                      required
                      value={answers.expectedAttendees || ""}
                      onChange={(e) => handleInputChange("expectedAttendees", e.target.value)}
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="evtDesc">Event Description & Outline</Label>
                  <textarea
                    id="evtDesc"
                    rows={4}
                    required
                    placeholder="Provide event details, objectives, speaker details, and requirements..."
                    value={answers.description || ""}
                    onChange={(e) => handleInputChange("description", e.target.value)}
                    className="flex w-full rounded-md border border-border bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
                  />
                </div>
              </div>
            )}

            <Button type="submit" className="w-full mt-4" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Submitting...
                </>
              ) : (
                "Submit Request"
              )}
            </Button>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
