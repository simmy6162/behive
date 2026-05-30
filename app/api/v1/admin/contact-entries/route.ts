import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { ContactEntry } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

export async function GET(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");

    const query: any = {};
    if (category) query.category = category;

    const entries = await ContactEntry.find(query).sort({ submittedAt: -1 });
    return NextResponse.json({ success: true, entries });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
