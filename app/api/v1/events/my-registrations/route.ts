import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Registration } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

export async function GET(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session) {
      return NextResponse.json({ authenticated: false, registrations: [] });
    }

    const registrations = await Registration.find({ email: session.email.toLowerCase() })
      .populate("eventId", "title type datetime location")
      .sort({ registeredAt: -1 });

    return NextResponse.json({ success: true, registrations });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
