import { NextResponse } from "next/server";

export async function GET() {
  const knowledgeBase = {
    version: "1.0.0",
    lastUpdated: "2026-05-30T12:00:00Z",
    rules: [
      {
        keywords: ["join", "membership", "recruit", "register", "signup"],
        response: "To join BEE-IT HIVE as a general member, fill out the Membership category form on our Contact page or register for an account in our student Portal!",
        priority: 2
      },
      {
        keywords: ["event", "hackathon", "workshop", "calendar", "seminar"],
        response: "You can discover all upcoming and past activities on the Events page. General members can register for events directly from their dashboard.",
        priority: 2
      },
      {
        keywords: ["president", "committee", "team", "nirajan", "amrit", "saroj"],
        response: "Our executive committee consists of Nirajan Dhakal (President), Amrit Poudel (Coordinator), and Er. Saroj Giri (Dean). You can read about the full team on the Team page.",
        priority: 2
      },
      {
        keywords: ["contact", "email", "phone", "help", "support"],
        response: "You can submit an inquiry through our smart Contact form on the Contact page, or email us at beeithive@gandakiuniversity.edu.np.",
        priority: 1
      },
      {
        keywords: ["location", "place", "where", "university", "pokhara", "map"],
        response: "We are based at Gandaki University, BIT Program, Gyankunja, Pokhara-32. Find detailed map coordinates in our footer!",
        priority: 1
      },
      {
        keywords: ["yearbook", "journey", "timeline"],
        response: "Explore our interactive timeline on the Homepage and log into the student portal to view your customized Member Journey SVG mapping!",
        priority: 1
      }
    ],
    fallback: "I'm not sure about that, but you can reach the Secretariat via the Contact page or send an inquiry through our contact form!"
  };

  return NextResponse.json(knowledgeBase, {
    headers: {
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=3600"
    }
  });
}
