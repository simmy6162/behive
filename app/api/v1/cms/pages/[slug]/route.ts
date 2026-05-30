import { NextResponse } from "next/server";
import { connectDB } from "@/features/db/db";
import { CmsPage } from "@/features/db/models";
import { getAuthSession } from "@/features/auth/auth";
import { getDefaultSections, isValidSectionId, type CmsPageSlug } from "@/features/cms/defaults";

function isValidSlug(slug: string): slug is CmsPageSlug {
  return slug === "home" || slug === "about";
}

async function getPageContent(slug: CmsPageSlug) {
  await connectDB();
  const page = await CmsPage.findOne({ slug });
  if (page) {
    return {
      slug: page.slug,
      sections: [...page.sections].sort((a, b) => a.order - b.order),
      updatedAt: page.updatedAt,
      source: "database" as const,
    };
  }

  return {
    slug,
    sections: getDefaultSections(slug),
    updatedAt: null,
    source: "defaults" as const,
  };
}

// GET /api/v1/cms/pages/[slug] - Public page content
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;
    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Invalid page slug" }, { status: 400 });
    }

    const content = await getPageContent(slug);
    return NextResponse.json({ success: true, page: content });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}

// PUT /api/v1/cms/pages/[slug] - Admin updates page sections
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const session = await getAuthSession(request);

    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { slug } = await params;
    if (!isValidSlug(slug)) {
      return NextResponse.json({ error: "Invalid page slug" }, { status: 400 });
    }

    const { sections } = await request.json();
    if (!Array.isArray(sections) || sections.length === 0) {
      return NextResponse.json({ error: "Sections array is required" }, { status: 400 });
    }

    const sanitizedSections = sections
      .filter((section: { sectionId?: string }) => section.sectionId && isValidSectionId(section.sectionId, slug))
      .map((section: { sectionId: string; title: string; description: string; imageUrl?: string; order: number }, index: number) => ({
        sectionId: section.sectionId,
        title: String(section.title || "").trim(),
        description: String(section.description || "").trim(),
        imageUrl: section.imageUrl ? String(section.imageUrl).trim() : undefined,
        order: typeof section.order === "number" ? section.order : index,
      }))
      .sort((a, b) => a.order - b.order);

    if (sanitizedSections.length === 0) {
      return NextResponse.json({ error: "No valid sections provided" }, { status: 400 });
    }

    const page = await CmsPage.findOneAndUpdate(
      { slug },
      { slug, sections: sanitizedSections, updatedAt: new Date() },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      page: {
        slug: page.slug,
        sections: [...page.sections].sort((a, b) => a.order - b.order),
        updatedAt: page.updatedAt,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || "Internal Server Error" }, { status: 500 });
  }
}
