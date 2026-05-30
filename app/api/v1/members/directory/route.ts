import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { User } from "@/features/db/models";

export async function GET() {
  try {
    await connectDB();
    
    // Fetch users who are members, committee, or admins (excluding guest/public users)
    const members = await User.find(
      { role: { $in: ["member", "committee", "admin"] } },
      "name email role bio avatar linkedIn privacyToggle createdAt"
    ).sort({ createdAt: 1 });

    // Sanitize based on privacyToggle
    const sanitizedMembers = members.map((member) => {
      if (member.privacyToggle) {
        return {
          id: (member._id as string).toString(),
          name: "Active Member",
          role: member.role,
          avatar: null,
          bio: "This member has chosen to keep their profile details private.",
          linkedIn: null,
          privacyToggle: true,
        };
      }
      return {
        id: (member._id as string).toString(),
        name: member.name,
        email: member.email,
        role: member.role,
        bio: member.bio,
        avatar: member.avatar,
        linkedIn: member.linkedIn,
        privacyToggle: false,
      };
    });

    return NextResponse.json({ success: true, members: sanitizedMembers });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
