"use client";

import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";
import { X, Send, Bot, MessageSquare, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Message {
  sender: "user" | "bot";
  text: string;
  timestamp: Date;
}

interface KnowledgeRule {
  keywords: string[];
  response: string;
  priority: number;
}

export default function FloatingBee() {
  const pathname = usePathname();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "bot",
      text: "Bzzzt! Hello, I am your Hive Assistant! How can I help you today?",
      timestamp: new Date(),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [knowledgeBase, setKnowledgeBase] = useState<any>(null);

  // Hidden on Auth pages
  const isAuthPage = pathname === "/portal/login" || pathname === "/portal/register";

  // Fetch updated chatbot knowledge base on load
  useEffect(() => {
    if (isAuthPage) return;
    
    const fetchKnowledge = async () => {
      try {
        const res = await fetch("/api/v1/assistant/sync-knowledge");
        if (res.ok) {
          const data = await res.json();
          setKnowledgeBase(data);
        }
      } catch (err) {
        console.error("Chatbot knowledge base sync failed:", err);
      }
    };
    fetchKnowledge();
  }, [isAuthPage]);

  // Auto-scroll on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  if (isAuthPage) return null;

  // Local Keyword Scoring NLP Algorithm
  const getBotResponse = (userInput: string): string => {
    const sanitized = userInput.toLowerCase().replace(/[^\w\s]/g, "");
    const words = sanitized.split(/\s+/);
    
    let bestResponse = "";
    let highestScore = 0;

    const rules: KnowledgeRule[] = knowledgeBase?.rules || [
      {
        keywords: ["join", "membership", "recruit", "register"],
        response: "To join BEE-IT HIVE as a member, fill out the Membership form on our Contact page or register for an account in the Portal!",
        priority: 2
      },
      {
        keywords: ["event", "hackathon", "workshop", "calendar"],
        response: "You can discover upcoming hackathons and workshops on our Events page. General members can register for them inside their dashboard.",
        priority: 2
      },
      {
        keywords: ["contact", "office", "secretariat", "email"],
        response: "You can contact the BEE-IT HIVE office via our Contact page or by emailing beeithive@gandakiuniversity.edu.np.",
        priority: 1
      },
      {
        keywords: ["team", "committee", "president"],
        response: "You can find our executive committee members and general body lists on the Team page.",
        priority: 1
      }
    ];

    const fallback = knowledgeBase?.fallback || "I'm not sure about that, but you can reach the Secretariat via the Contact page!";

    for (const rule of rules) {
      let score = 0;
      for (const kw of rule.keywords) {
        if (words.includes(kw) || sanitized.includes(kw)) {
          score += rule.priority;
        }
      }
      if (score > highestScore) {
        highestScore = score;
        bestResponse = rule.response;
      }
    }

    return highestScore > 0 ? bestResponse : fallback;
  };

  const handleSend = (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    // Add user message
    const userMessage: Message = {
      sender: "user",
      text: messageText,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInput("");

    // Simulate typing
    setIsTyping(true);
    setTimeout(() => {
      const response = getBotResponse(messageText);
      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: response,
          timestamp: new Date(),
        },
      ]);
      setIsTyping(false);
    }, 1500);
  };

  const suggestionChips = [
    "Upcoming Events",
    "How to Join?",
    "Executive Team",
    "Contact Office"
  ];

  const handleSuggestClick = (suggestion: string) => {
    handleSend(suggestion);
  };

  return (
    <>
      {/* Floating Bee Trigger (FAB) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-40 p-4 bg-foreground text-background rounded-full shadow-lg border border-border/40 hover:scale-105 active:scale-95 transition-all cursor-pointer group"
        aria-label="Toggle Hive assistant"
      >
        <div className="relative">
          {/* Subtle pulse ring */}
          <span className="absolute -inset-1 rounded-full bg-foreground/10 animate-ping group-hover:duration-75" />
          <MessageSquare className="h-6 w-6 relative z-10" />
        </div>
      </button>

      {/* Portal Chat Interface */}
      {isOpen &&
        createPortal(
          <div className="fixed bottom-24 right-6 w-96 z-50 rounded-lg border border-border bg-background shadow-xl text-foreground flex flex-col max-h-[500px] h-[450px] overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border bg-muted/40">
              <div className="flex items-center space-x-2">
                <Bot className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold text-sm">Hive Assistant</span>
                <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1 rounded-sm hover:bg-muted text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Message Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-muted/10">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 text-xs leading-relaxed ${
                      m.sender === "user"
                        ? "bg-foreground text-background"
                        : "bg-muted border border-border text-foreground"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-muted border border-border rounded-lg px-3 py-2 text-xs flex items-center space-x-1">
                    <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="h-1.5 w-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions */}
            <div className="p-2 border-t border-border/40 bg-muted/10 flex flex-wrap gap-1">
              {suggestionChips.map((chip) => (
                <button
                  key={chip}
                  onClick={() => handleSuggestClick(chip)}
                  className="text-[10px] bg-background hover:bg-muted border border-border/80 rounded-full px-2 py-1 cursor-pointer transition-colors"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 border-t border-border flex items-center space-x-2"
            >
              <input
                type="text"
                placeholder="Ask me something..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 h-9 rounded-md border border-border bg-background px-3 py-1 text-xs focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
              />
              <Button type="submit" size="sm" className="h-9 w-9 p-0" variant="default">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>,
          document.body
        )}
    </>
  );
}
