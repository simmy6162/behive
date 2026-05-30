import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Registration, User, AuditLog } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";
import crypto from "crypto";

export async function PATCH(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    // Committee or Admin check
    if (!session || !["admin", "committee"].includes(session.role)) {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { qrHash } = await request.json();

    if (!qrHash) {
      return NextResponse.json({ error: "Missing QR code hash" }, { status: 400 });
    }

    // Find registration matching QR code
    const registration = await Registration.findOne({ qrHash }).populate("userId", "name avatar email");

    if (!registration) {
      return NextResponse.json({ error: "Invalid QR Code - Registration not found" }, { status: 404 });
    }

    if (registration.status === "attended") {
      return NextResponse.json({
        error: "User has already checked in",
        user: registration.userId || { name: "Guest", email: registration.email },
      }, { status: 400 });
    }

    // Update status to attended
    registration.status = "attended";
    await registration.save();

    // Log check-in action
    await AuditLog.create({
      actorId: session.userId,
      email: session.email,
      action: `Scanned check-in for registration: ${registration._id} (email: ${registration.email})`,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      userAgent: request.headers.get("user-agent") || "Unknown",
      contentHash: crypto.createHash("sha256").update(`checkin:${qrHash}`).digest("hex"),
    });

    const participantName = (registration.userId as any)?.name || "Guest";
    const participantAvatar = (registration.userId as any)?.avatar || null;
    const participantEmail = (registration.userId as any)?.email || registration.email;

    return NextResponse.json({
      success: true,
      message: "Check-in successful",
      participant: {
        name: participantName,
        avatar: participantAvatar,
        email: participantEmail,
        status: "attended",
      },
    });
  } catch (error: any) {
    console.error("Check-in error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
