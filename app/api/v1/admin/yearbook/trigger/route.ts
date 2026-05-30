import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Event, User } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { startDate, endDate } = await request.json();

    const query: any = {};
    if (startDate || endDate) {
      query["datetime.start"] = {};
      if (startDate) query["datetime.start"].$gte = new Date(startDate);
      if (endDate) query["datetime.start"].$lte = new Date(endDate);
    }

    // Fetch completed events within range
    const events = await Event.find({
      ...query,
      status: "completed"
    });

    // Fetch team directory members
    const team = await User.find(
      { role: { $in: ["committee", "admin"] }, privacyToggle: false },
      "name role email"
    );

    // Compile Digital Yearbook Schema output (STR-04)
    const yearbook = {
      tenure: `${new Date(startDate || Date.now()).getFullYear()} - ${new Date(endDate || Date.now()).getFullYear()}`,
      compiledAt: new Date(),
      executiveSummary: `Yearbook compilation summarizing BEE-IT HIVE student tenure accomplishments. Powered by automated audit trail compiling.`,
      highlights: events.map(e => ({
        eventId: e.id,
        title: e.title,
        type: e.type,
        date: e.datetime.start,
        location: e.location.name,
      })),
      committee: team.map(t => ({
        name: t.name,
        role: t.role,
        email: t.email
      })),
      statistics: {
        totalEventsCompleted: events.length,
        totalCommitteeMembers: team.length
      }
    };

    return NextResponse.json({ success: true, yearbook });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
