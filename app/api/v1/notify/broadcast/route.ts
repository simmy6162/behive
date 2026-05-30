import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { Notification, User } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized access" }, { status: 401 });
    }

    const { tier, priority, subject, body, actionUrl, segment } = await request.json();

    if (!tier || !priority || !subject || !body) {
      return NextResponse.json({ error: "Missing required notification fields" }, { status: 400 });
    }

    // If segment is specified (e.g., 'committee' or 'members'), we insert notifications for those users.
    // If segment is 'all', we set userId: null (global broadcast)
    if (segment === "all" || !segment) {
      await Notification.create({
        userId: undefined, // Null represents global broadcast
        tier,
        priority,
        content: { subject, body, action_url: actionUrl || "" },
        delivery: { email_fallback: true, sent_at: new Date() },
      });
    } else {
      // Find all users in segment
      const query: any = {};
      if (segment === "committee") query.role = "committee";
      if (segment === "member") query.role = "member";

      const users = await User.find(query);
      const notificationsToInsert = users.map(user => ({
        userId: user._id,
        tier,
        priority,
        content: { subject, body, action_url: actionUrl || "" },
        delivery: { email_fallback: true, sent_at: new Date() },
      }));

      if (notificationsToInsert.length > 0) {
        await Notification.insertMany(notificationsToInsert);
      }
    }

    return NextResponse.json({ success: true, message: "Broadcast sent successfully" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
