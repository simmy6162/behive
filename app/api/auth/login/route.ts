import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { User } from "@/features/db/models";
import { comparePassword, signToken } from "@/features/auth/auth";

export async function POST(request: Request) {
  try {
    await connectDB();
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Missing email or password" }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const passwordMatch = await comparePassword(password, user.passwordHash);
    if (!passwordMatch) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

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
    console.error("Login error:", error);
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
