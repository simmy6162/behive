import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { ContactEntry } from "@/features/db/models";

export async function POST(request: Request) {
  try {
    await connectDB();
    const body = await request.json();
    const { category, answers } = body;

    if (!category || !answers) {
      return NextResponse.json({ error: "Missing category or form data" }, { status: 400 });
    }

    if (!["membership", "event", "general"].includes(category)) {
      return NextResponse.json({ error: "Invalid intent category" }, { status: 400 });
    }

    // Rate Limiting Check: Max 3 submissions per hour per IP
    const clientIp = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);

    const recentSubmissionsCount = await ContactEntry.countDocuments({
      "data.ipAddress": clientIp,
      submittedAt: { $gte: oneHourAgo }
    });

    if (recentSubmissionsCount >= 3) {
      return NextResponse.json(
        { error: "Too many submissions. Rate limit exceeded (Max 3 submissions/hour). Please try again later." },
        { status: 429 }
      );
    }

    // Category-specific validation
    if (category === "membership") {
      const { name, email, rollNo, statement } = answers;
      if (!name || !email || !rollNo || !statement) {
        return NextResponse.json({ error: "Missing required fields for membership application" }, { status: 400 });
      }
    } else if (category === "event") {
      const { title, description, type, expectedAttendees } = answers;
      if (!title || !description || !type || !expectedAttendees) {
        return NextResponse.json({ error: "Missing required fields for event suggestion" }, { status: 400 });
      }
    } else if (category === "general") {
      const { name, email, subject, message } = answers;
      if (!name || !email || !subject || !message) {
        return NextResponse.json({ error: "Missing required fields for general inquiry" }, { status: 400 });
      }
    }

    // Store in DB
    const entryData = {
      ...answers,
      ipAddress: clientIp,
    };

    const entry = await ContactEntry.create({
      category,
      data: entryData,
      submittedAt: new Date(),
    });

    // Determine expected response time by category
    let responseTimeText = "";
    if (category === "membership") {
      responseTimeText = "We review recruitment forms during active enrollment cycles. Expect responses within 7 business days.";
    } else if (category === "event") {
      responseTimeText = "Our event coordination board reviews suggestions weekly. Expect responses within 5 business days.";
    } else {
      responseTimeText = "The Secretariat office answers general inquiries within 48 hours.";
    }

    return NextResponse.json({
      success: true,
      message: "Form submitted successfully",
      responseTime: responseTimeText,
      entryId: entry._id,
    });
  } catch (error: any) {
    console.error("Contact form error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
