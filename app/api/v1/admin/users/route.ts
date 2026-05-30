import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { User, AuditLog } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";
import crypto from "crypto";

// GET /api/v1/admin/users - Returns list of all registered users
export async function GET(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const users = await User.find({}, "name email role bio avatar linkedIn privacyToggle createdAt").sort({ name: 1 });
    return NextResponse.json({ success: true, users });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// PATCH /api/v1/admin/users - Updates a user's role
export async function PATCH(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { targetUserId, newRole } = await request.json();

    if (!targetUserId || !newRole) {
      return NextResponse.json({ error: "Missing Target User ID or New Role" }, { status: 400 });
    }

    if (!["public", "member", "committee", "admin"].includes(newRole)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Security: Prevents demoting oneself
    if (targetUserId === session.userId) {
      return NextResponse.json({ error: "Access Denied: You cannot change your own role settings." }, { status: 403 });
    }

    const user = await User.findById(targetUserId);
    if (!user) {
      return NextResponse.json({ error: "Target user not found" }, { status: 404 });
    }

    const previousRole = user.role;
    user.role = newRole;
    await user.save();

    // Log administrative action (S-03 Audit Trail)
    await AuditLog.create({
      actorId: session.userId,
      email: session.email,
      action: `Updated role of user ${user.email} from ${previousRole} to ${newRole}`,
      ipAddress: request.headers.get("x-forwarded-for") || "127.0.0.1",
      userAgent: request.headers.get("user-agent") || "Unknown",
      contentHash: crypto.createHash("sha256").update(`${user.email}:${newRole}`).digest("hex"),
    });

    return NextResponse.json({
      success: true,
      message: `User role updated from ${previousRole} to ${newRole} successfully.`,
      user: {
        id: user._id,
        name: user.name,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("Admin user role edit error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
