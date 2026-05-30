import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { User } from "@/features/db/models";
import { hashPassword, signToken } from "@/features/auth/auth";

export async function POST(request: Request) {
  try {
    await connectDB();
    const { name, email, password } = await request.json();

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters" }, { status: 400 });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    // If this is the first user, make them admin; otherwise default to member
    const userCount = await User.countDocuments();
    const role = userCount === 0 ? "admin" : "member";

    const passwordHash = await hashPassword(password);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role,
      privacyToggle: false,
    });

    const sessionData = {
      userId: (user._id as string).toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const token = await signToken(sessionData);

    const response = NextResponse.json({
      success: true,
      user: {
        id: sessionData.userId,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });

    // Set secure auth cookie
    response.cookies.set({
      name: "auth-token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Registration error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
