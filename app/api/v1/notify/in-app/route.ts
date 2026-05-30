import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Notification } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

export async function GET(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session) {
      return NextResponse.json({ authenticated: false, notifications: [] });
    }

    // Query in-app notifications (both personal alerts and global system/community broadcasts)
    const notifications = await Notification.find({
      $or: [
        { userId: session.userId },
        { userId: null }, // Global broadcast alerts
      ]
    }).sort({ "delivery.sent_at": -1 });

    // Fallback: If no notifications exist, return a few default welcome notices
    if (notifications.length === 0) {
      const defaultNotifs = [
        {
          _id: "default_system_1",
          tier: "system",
          priority: "general",
          content: {
            subject: "Welcome to BEE-IT HIVE Portal!",
            body: "You have successfully registered. Explore the Events tab to register for upcoming hackathons, and check out the interactive SVG Journey path!",
            action_url: "/portal/dashboard",
          },
          delivery: { email_fallback: false, sent_at: new Date() },
          read: false,
        }
      ];
      return NextResponse.json({ success: true, notifications: defaultNotifs });
    }

    return NextResponse.json({ success: true, notifications });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
