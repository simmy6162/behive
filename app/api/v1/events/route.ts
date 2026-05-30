import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Event } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

// GET /api/v1/events - Returns paginated list of published/completed events
export async function GET(request: Request) {
  try {
    await connectDB();
    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type");
    const status = searchParams.get("status") || "published";
    
    const query: any = {};
    if (type) query.type = type;
    if (status) query.status = status;

    const events = await Event.find(query).sort({ "datetime.start": 1 });
    return NextResponse.json({ success: true, events });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// POST /api/v1/events - Admin creates a new event
export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || !["admin", "committee"].includes(session.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { id, title, type, status, start, end, locationName, locationCoords, capacity, opens, closes, waitlistEnabled, customFields, tags, feedbackSurveyUrl } = body;

    if (!id || !title || !type || !start || !end || !locationName || capacity === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Custom format validation for ID (evt_YYYY_slug)
    const idRegex = /^evt_[0-9]{4}_.*$/;
    if (!idRegex.test(id)) {
      return NextResponse.json({ error: "Event ID must match pattern 'evt_YYYY_slug'" }, { status: 400 });
    }

    // Check if ID is unique
    const existing = await Event.findOne({ id });
    if (existing) {
      return NextResponse.json({ error: "Event ID already exists" }, { status: 409 });
    }

    const event = await Event.create({
      id,
      title,
      type,
      status: status || "draft",
      datetime: {
        start: new Date(start),
        end: new Date(end),
      },
      location: {
        name: locationName,
        coordinates: locationCoords,
      },
      capacity: Number(capacity),
      registration: {
        opens: new Date(opens || Date.now()),
        closes: new Date(closes || start),
        waitlist_enabled: waitlistEnabled !== undefined ? waitlistEnabled : true,
        custom_fields: customFields || [],
      },
      tags: tags || [],
      organizers: [session.email],
      feedback: {
        survey_url: feedbackSurveyUrl || "",
        is_anonymous: true,
      },
    });

    return NextResponse.json({ success: true, event });
  } catch (error: any) {
    console.error("Event creation error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
