import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { AuditLog } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

export async function GET(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
    return NextResponse.json({ success: true, logs });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
