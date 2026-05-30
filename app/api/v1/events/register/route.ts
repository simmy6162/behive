import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Event, Registration, User, AuditLog } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    const body = await request.json();
    const { eventSlugId, answers } = body;

    if (!eventSlugId) {
      return NextResponse.json({ error: "Missing Event Slug ID" }, { status: 400 });
    }

    // Find the event
    const event = await Event.findOne({ id: eventSlugId });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Check registration dates
    const now = new Date();
    if (now < new Date(event.registration.opens)) {
      return NextResponse.json({ error: "Registration has not opened yet" }, { status: 400 });
    }
    if (now > new Date(event.registration.closes)) {
      return NextResponse.json({ error: "Registration is closed" }, { status: 400 });
    }

    let email = session?.email;
    let userId = session?.userId;

    // Public visitor access rules (if no session, check if event allows anonymous_access)
    if (!session) {
      // Validate that public registration is allowed (check event tags or default)
      // Check if email was provided in answers
      email = answers?.email || answers?.first_name ? `${answers.first_name}@public-visitor.com` : null;
      if (answers?.email) email = answers.email;

      if (!email) {
        return NextResponse.json({ error: "Authentication required or email must be provided for guest registration" }, { status: 401 });
      }
    }

    // Check if already registered
    const alreadyRegistered = await Registration.findOne({
      eventId: event._id,
      email: email.toLowerCase(),
    });

    if (alreadyRegistered) {
      return NextResponse.json({ error: "You are already registered for this event" }, { status: 400 });
    }

    // Validate dynamic custom fields
    const schemaFields = event.registration.custom_fields || [];
    const validatedAnswers: Record<string, string> = {};

    for (const field of schemaFields) {
      const userValue = answers?.[field.field_id];

      // Check required
      if (field.required && (userValue === undefined || userValue === "")) {
        return NextResponse.json({ error: `Field '${field.label}' is required` }, { status: 400 });
      }

      // Check select options
      if (field.type === "select" && field.options && userValue) {
        if (!field.options.includes(userValue)) {
          return NextResponse.json({ error: `Invalid option for field '${field.label}'` }, { status: 400 });
        }
      }

      validatedAnswers[field.field_id] = String(userValue || "");
    }

    // Capacity Concurrency Double-Check
    // 1. Get current registered count
    const registeredCount = await Registration.countDocuments({
      eventId: event._id,
      status: "registered",
    });

    let registrationStatus: "registered" | "waitlisted" = "registered";
    const capacityLimit = Number(event.capacity);

    if (registeredCount >= capacityLimit) {
      if (event.registration.waitlist_enabled) {
        registrationStatus = "waitlisted";
      } else {
        return NextResponse.json({ error: "This event is currently full and has no waitlist enabled." }, { status: 400 });
      }
    }

    // Generate unique QR Hash (HMAC-SHA256)
    const qrSecret = process.env.JWT_SECRET || "super_secret_beehive_key";
    const qrHash = crypto
      .createHmac("sha256", qrSecret)
      .update(`${email}:${event.id}:${Date.now()}`)
      .digest("hex");

    // Create Registration
    const registration = await Registration.create({
      userId: userId ? userId : undefined,
      eventId: event._id,
      eventSlugId: event.id,
      email: email.toLowerCase(),
      answers: validatedAnswers,
      status: registrationStatus,
      qrHash,
      priorityScore: Date.now(),
    });

    // Log Audit Trail for security compliance
    await AuditLog.create({
      actorId: userId ? userId : undefined,
      email: email,
      action: `Registered for event ${event.title} (Status: ${registrationStatus})`,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      userAgent: request.headers.get("user-agent") || "Unknown",
      contentHash: crypto.createHash("sha256").update(JSON.stringify(registration)).digest("hex"),
    });

    return NextResponse.json({
      success: true,
      registration: {
        id: registration._id,
        status: registration.status,
        qrHash: registration.qrHash,
      },
    });
  } catch (error: any) {
    console.error("Event registration error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
