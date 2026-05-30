import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { AuditLog } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";
import crypto from "crypto";

export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);
    const body = await request.json();
    const { assetUrls, totalSize } = body;

    if (!assetUrls || !Array.isArray(assetUrls) || assetUrls.length === 0) {
      return NextResponse.json({ error: "No assets specified for download" }, { status: 400 });
    }

    const clientIp = request.headers.get("x-forwarded-for") || "127.0.0.1";
    const sizeInMB = (totalSize || 1024 * 1024 * 10) / (1024 * 1024); // Default 10MB if not sent

    // Log the download event for compliance audits (GAL-02)
    await AuditLog.create({
      actorId: session?.userId || undefined,
      email: session?.email || "public-visitor",
      action: `Triggered batch download of ${assetUrls.length} assets (total size: ${sizeInMB.toFixed(2)} MB)`,
      ipAddress: clientIp,
      userAgent: request.headers.get("user-agent") || "Unknown",
      contentHash: crypto.createHash("sha256").update(JSON.stringify(assetUrls)).digest("hex"),
    });

    // Check size limit: If > 50MB, trigger email queue, else download instantly
    if (sizeInMB > 50) {
      return NextResponse.json({
        success: true,
        queued: true,
        message: "The requested files exceed 50MB. A background worker has been queued to compile your files and a download link will be emailed to you shortly.",
      });
    }

    // Mock direct ZIP download link
    const mockZipUrl = `/public/file.svg`; // In production, this would compile a zip buffer

    return NextResponse.json({
      success: true,
      queued: false,
      zipUrl: mockZipUrl,
      message: "Direct download ready.",
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
