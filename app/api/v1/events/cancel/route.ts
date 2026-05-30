import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Event, Registration, Notification, AuditLog } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { eventSlugId } = await request.json();

    if (!eventSlugId) {
      return NextResponse.json({ error: "Missing Event Slug ID" }, { status: 400 });
    }

    const event = await Event.findOne({ id: eventSlugId });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Find user's active registration
    const registration = await Registration.findOne({
      eventId: event._id,
      email: session.email.toLowerCase(),
    });

    if (!registration) {
      return NextResponse.json({ error: "No registration found for this event" }, { status: 400 });
    }

    const previousStatus = registration.status;

    // Remove registration (or mark as cancelled)
    await Registration.deleteOne({ _id: registration._id });

    // Audit Log cancellation
    await AuditLog.create({
      actorId: session.userId,
      email: session.email,
      action: `Cancelled registration for event: ${event.title}`,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      userAgent: request.headers.get("user-agent") || "Unknown",
      contentHash: crypto.createHash("sha256").update(`${session.email}:cancel:${event.id}`).digest("hex"),
    });

    // If the cancelled registration occupied a space, promote the next waitlisted user
    if (previousStatus === "registered") {
      const nextInLine = await Registration.findOne({
        eventId: event._id,
        status: "waitlisted",
      }).sort({ priorityScore: 1 }); // FIFO

      if (nextInLine) {
        // Promote to registered
        nextInLine.status = "registered";
        await nextInLine.save();

        // Create an alert notification for the promoted user
        await Notification.create({
          userId: nextInLine.userId || undefined,
          tier: "personal",
          priority: "urgent",
          content: {
            subject: `Waitlist Promotion: ${event.title}`,
            body: `Good news! A spot opened up and you have been promoted from the waitlist for ${event.title}. Your check-in QR code is now active.`,
            action_url: `/portal/dashboard`,
          },
          delivery: {
            email_fallback: true,
            sent_at: new Date(),
          },
        });

        // Audit Log promotion
        await AuditLog.create({
          actorId: undefined,
          email: "system-event-coordinator",
          action: `Promoted user ${nextInLine.email} from waitlist to registered for event: ${event.title}`,
          ipAddress: "127.0.0.1",
          userAgent: "System background worker",
          contentHash: crypto.createHash("sha256").update(`promote:${nextInLine.email}:${event.id}`).digest("hex"),
        });
      }
    }

    return NextResponse.json({ success: true, message: "Registration cancelled successfully" });
  } catch (error: any) {
    console.error("Event cancellation error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
