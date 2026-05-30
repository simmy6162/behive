import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { GalleryAlbum } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";

function detectFormat(url: string): "webp" | "jpg" | "png" {
  const lower = url.toLowerCase();
  if (lower.endsWith(".webp")) return "webp";
  if (lower.endsWith(".png")) return "png";
  return "jpg";
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;

    const album = await GalleryAlbum.findOne({ albumId: id });
    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, album });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// PATCH /api/v1/gallery/albums/[id] - Admin adds images or updates album metadata
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || !["admin", "committee"].includes(session.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const album = await GalleryAlbum.findOne({ albumId: id });
    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    const body = await request.json();
    const { title, photographer, location, tags, addAssets, removeAssetUrls } = body;

    if (title) album.title = title;
    if (photographer) album.metadata.photographer = photographer;
    if (location) album.metadata.location = location;
    if (Array.isArray(tags)) album.metadata.tags = tags;

    if (Array.isArray(addAssets) && addAssets.length > 0) {
      const newAssets = addAssets
        .filter((asset: { url?: string }) => asset.url)
        .map((asset: { url: string; format?: string; size_bytes?: number }) => ({
          url: asset.url.trim(),
          format: (["webp", "jpg", "png"].includes(asset.format || "")
            ? asset.format
            : detectFormat(asset.url)) as "webp" | "jpg" | "png",
          size_bytes: typeof asset.size_bytes === "number" ? asset.size_bytes : 0,
        }));

      album.assets.push(...newAssets);
    }

    if (Array.isArray(removeAssetUrls) && removeAssetUrls.length > 0) {
      const removeSet = new Set(removeAssetUrls);
      album.assets = album.assets.filter((asset) => !removeSet.has(asset.url));
    }

    await album.save();
    return NextResponse.json({ success: true, album });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// DELETE /api/v1/gallery/albums/[id] - Admin deletes an album
export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const album = await GalleryAlbum.findOneAndDelete({ albumId: id });
    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Album deleted" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
