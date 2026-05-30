import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { User, Registration, AuditLog } from "@/features/db/models";
import mongoose from "mongoose";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  try {
    await connectDB();
    const { userId } = await params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return NextResponse.json({ error: "Invalid User ID" }, { status: 400 });
    }

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const milestones: any[] = [];

    // Milestone 1: Joining the HIVE
    milestones.push({
      id: "joined",
      title: "Joined the Hive",
      description: `Officially became a ${user.role} of BEE-IT HIVE.`,
      date: user.createdAt,
      type: "membership",
    });

    // Milestone 2: Event Registrations
    const registrations = await Registration.find({ userId: new mongoose.Types.ObjectId(userId) })
      .populate("eventId", "title type")
      .sort({ registeredAt: 1 });

    registrations.forEach((reg: any) => {
      if (reg.eventId) {
        milestones.push({
          id: `reg_${reg._id}`,
          title: `Registered for ${reg.eventId.title}`,
          description: `Joined as a participant (${reg.eventId.type}). Status: ${reg.status}.`,
          date: reg.registeredAt,
          type: "event",
        });
        
        if (reg.status === "attended") {
          milestones.push({
            id: `att_${reg._id}`,
            title: `Attended ${reg.eventId.title}`,
            description: "Completed attendance check-in successfully.",
            date: reg.registeredAt, // In production, this would use check-in audit log timestamp
            type: "checkin",
          });
        }
      }
    });

    // Milestone 3: Roles & Admin promotions via Audit logs
    const auditLogs = await AuditLog.find({
      actorId: new mongoose.Types.ObjectId(userId),
      action: { $regex: /role|promote|demote/i }
    }).sort({ timestamp: 1 });

    auditLogs.forEach((log) => {
      milestones.push({
        id: `audit_${log._id}`,
        title: "Role Updated",
        description: log.action,
        date: log.timestamp,
        type: "promotion",
      });
    });

    // Sort all chronologically
    milestones.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return NextResponse.json({
      success: true,
      user: {
        name: user.privacyToggle ? "Active Member" : user.name,
        role: user.role,
        privacyToggle: user.privacyToggle,
      },
      milestones,
    });
  } catch (error: any) {
    console.error("Journey API error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
