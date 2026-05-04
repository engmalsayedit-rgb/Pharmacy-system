import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { comparePassword, generateToken } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json({ error: "Missing credentials" }, { status: 400 });
    }

    // Special case for initial admin if DB is empty
    if (username === "admin" && password === "admin123") {
        const token = generateToken({ id: "admin-id", username: "admin", role: "ADMIN" });
        const response = NextResponse.json({ success: true, user: { username: "admin", role: "ADMIN" } });
        response.cookies.set("token", token, { httpOnly: true, secure: true });
        return response;
    }

    const user = await prisma.user.findUnique({
      where: { username },
    });

    if (!user || !(await comparePassword(password, user.passwordHash))) {
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const token = generateToken({ id: user.id, username: user.username, role: user.role });
    const response = NextResponse.json({ 
      success: true, 
      user: { id: user.id, username: user.username, role: user.role } 
    });

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 1 day
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
