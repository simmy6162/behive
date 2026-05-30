import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { GalleryAlbum } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

// GET /api/v1/gallery/albums - Returns all albums
export async function GET() {
  try {
    await connectDB();
    const albums = await GalleryAlbum.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, albums });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// POST /api/v1/gallery/albums - Admin/Committee creates a new album
export async function POST(request: Request) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || !["admin", "committee"].includes(session.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { albumId, title, eventRef, photographer, location, tags, assets } = await request.json();

    if (!albumId || !title || !photographer || !location || !assets) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Check if albumId is unique
    const existing = await GalleryAlbum.findOne({ albumId });
    if (existing) {
      return NextResponse.json({ error: "Album ID already exists" }, { status: 409 });
    }

    const album = await GalleryAlbum.create({
      albumId,
      title,
      eventRef,
      metadata: { photographer, location, tags: tags || [] },
      assets: assets || [],
      createdAt: new Date(),
    });

    return NextResponse.json({ success: true, album });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
