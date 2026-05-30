import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Event, Registration } from "@/features/db/models";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const { slug } = await params;

    const event = await Event.findOne({ id: slug });
    if (!event) {
      return NextResponse.json({ error: "Event not found" }, { status: 404 });
    }

    // Aggregate registrations and waitlist counts
    const registeredCount = await Registration.countDocuments({
      eventId: event._id,
      status: "registered",
    });

    const waitlistedCount = await Registration.countDocuments({
      eventId: event._id,
      status: "waitlisted",
    });

    return NextResponse.json({
      success: true,
      event,
      stats: {
        registered: registeredCount,
        waitlisted: waitlistedCount,
        spotsLeft: Math.max(0, Number(event.capacity) - registeredCount),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
