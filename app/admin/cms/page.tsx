"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ArrowLeft,
  FileText,
  ImageIcon,
  Loader2,
  Plus,
  Save,
  Trash,
  Shield,
} from "lucide-react";
import type { CmsPageSlug, CmsSection } from "@/features/cms/defaults";
import { isCustomSection } from "@/features/cms/defaults";

const PAGE_LABELS: Record<CmsPageSlug, string> = {
  home: "Home Page",
  about: "About Page",
};

const SECTION_LABELS: Record<string, string> = {
  hero: "Hero Banner",
  spotlight: "Spotlight Header",
  header: "Page Header",
  purpose: "Purpose Section",
  "value-1": "Value Card 1",
  "value-2": "Value Card 2",
  "value-3": "Value Card 3",
};

interface GalleryAlbum {
  albumId: string;
  title: string;
  metadata: { photographer: string; location: string; tags: string[] };
  assets: { url: string; format: string; size_bytes: number }[];
}

export default function AdminCmsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("content");
  const [pageSlug, setPageSlug] = useState<CmsPageSlug>("home");
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [contentLoading, setContentLoading] = useState(false);
  const [contentSaving, setContentSaving] = useState(false);
  const [contentMsg, setContentMsg] = useState("");

  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [selectedAlbumId, setSelectedAlbumId] = useState("");
  const [newAlbum, setNewAlbum] = useState({
    albumId: "",
    title: "",
    photographer: "",
    location: "",
  });
  const [newImageUrl, setNewImageUrl] = useState("");
  const [gallerySaving, setGallerySaving] = useState(false);
  const [galleryMsg, setGalleryMsg] = useState("");

  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (!data.authenticated || data.user.role !== "admin") {
          router.push("/portal/dashboard");
          return;
        }
      } catch {
        router.push("/portal/dashboard");
      } finally {
        setLoading(false);
      }
    };
    checkAdmin();
  }, [router]);

  const fetchPageContent = async (slug: CmsPageSlug) => {
    setContentLoading(true);
    setContentMsg("");
    try {
      const res = await fetch(`/api/v1/cms/pages/${slug}`);
      if (res.ok) {
        const data = await res.json();
        setSections(data.page?.sections || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setContentLoading(false);
    }
  };

  const fetchAlbums = async () => {
    setGalleryLoading(true);
    try {
      const res = await fetch("/api/v1/gallery/albums");
      if (res.ok) {
        const data = await res.json();
        const list = data.albums || [];
        setAlbums(list);
        if (list.length > 0 && !selectedAlbumId) {
          setSelectedAlbumId(list[0].albumId);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGalleryLoading(false);
    }
  };

  useEffect(() => {
    if (loading) return;
    if (activeTab === "content") {
      fetchPageContent(pageSlug);
    } else if (activeTab === "gallery") {
      fetchAlbums();
    }
  }, [loading, activeTab, pageSlug]);

  const updateSection = (sectionId: string, field: keyof CmsSection, value: string) => {
    setSections((prev) =>
      prev.map((section) =>
        section.sectionId === sectionId ? { ...section, [field]: value } : section
      )
    );
  };

  const handleAddSection = () => {
    const newSection: CmsSection = {
      sectionId: `custom_${Date.now()}`,
      title: "New Section",
      description: "",
      order: sections.length,
    };
    setSections((prev) => [...prev, newSection]);
    setContentMsg("");
  };

  const handleRemoveSection = (sectionId: string) => {
    if (!isCustomSection(sectionId)) return;
    setSections((prev) =>
      prev
        .filter((section) => section.sectionId !== sectionId)
        .map((section, index) => ({ ...section, order: index }))
    );
    setContentMsg("");
  };

  const handleSaveContent = async () => {
    setContentSaving(true);
    setContentMsg("");
    try {
      const res = await fetch(`/api/v1/cms/pages/${pageSlug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections }),
      });
      const data = await res.json();
      if (res.ok) {
        setSections(data.page?.sections || sections);
        setContentMsg("Page content saved successfully.");
      } else {
        setContentMsg(data.error || "Failed to save content.");
      }
    } catch (e) {
      console.error(e);
      setContentMsg("Failed to save content.");
    } finally {
      setContentSaving(false);
    }
  };

  const handleCreateAlbum = async (e: React.FormEvent) => {
    e.preventDefault();
    setGallerySaving(true);
    setGalleryMsg("");
    try {
      const res = await fetch("/api/v1/gallery/albums", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAlbum,
          tags: [],
          assets: [],
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setGalleryMsg("Album created.");
        setNewAlbum({ albumId: "", title: "", photographer: "", location: "" });
        await fetchAlbums();
        setSelectedAlbumId(data.album.albumId);
      } else {
        setGalleryMsg(data.error || "Failed to create album.");
      }
    } catch (e) {
      console.error(e);
      setGalleryMsg("Failed to create album.");
    } finally {
      setGallerySaving(false);
    }
  };

  const handleAddImage = async () => {
    if (!selectedAlbumId || !newImageUrl.trim()) return;
    setGallerySaving(true);
    setGalleryMsg("");
    try {
      const res = await fetch(`/api/v1/gallery/albums/${selectedAlbumId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          addAssets: [{ url: newImageUrl.trim() }],
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewImageUrl("");
        setGalleryMsg("Image added to album.");
        await fetchAlbums();
      } else {
        setGalleryMsg(data.error || "Failed to add image.");
      }
    } catch (e) {
      console.error(e);
      setGalleryMsg("Failed to add image.");
    } finally {
      setGallerySaving(false);
    }
  };

  const handleRemoveImage = async (url: string) => {
    if (!selectedAlbumId) return;
    setGallerySaving(true);
    setGalleryMsg("");
    try {
      const res = await fetch(`/api/v1/gallery/albums/${selectedAlbumId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ removeAssetUrls: [url] }),
      });
      if (res.ok) {
        setGalleryMsg("Image removed.");
        await fetchAlbums();
      } else {
        const data = await res.json();
        setGalleryMsg(data.error || "Failed to remove image.");
      }
    } catch (e) {
      console.error(e);
      setGalleryMsg("Failed to remove image.");
    } finally {
      setGallerySaving(false);
    }
  };

  const selectedAlbum = albums.find((a) => a.albumId === selectedAlbumId);

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-foreground">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-6 border-b border-border/80 mb-8">
        <div>
          <Link
            href="/admin"
            className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5 mr-1" />
            Back to Admin
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center">
            <Shield className="mr-3 h-8 w-8 text-muted-foreground" />
            Content CMS
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Edit home and about page content, and manage gallery images.
          </p>
        </div>
      </div>

      <Tabs defaultValue="content" onValueChange={setActiveTab}>
        <div className="flex overflow-x-auto pb-2 border-b border-border/40 mb-6">
          <TabsList className="bg-muted p-1">
            <TabsTrigger value="content" className="flex items-center">
              <FileText className="h-4 w-4 mr-1.5" /> Page Content
            </TabsTrigger>
            <TabsTrigger value="gallery" className="flex items-center">
              <ImageIcon className="h-4 w-4 mr-1.5" /> Gallery
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="content" className="space-y-8 mt-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-xl border border-border/80 bg-muted/20 p-5">
            <div className="flex flex-wrap gap-3">
              {(Object.keys(PAGE_LABELS) as CmsPageSlug[]).map((slug) => (
                <Button
                  key={slug}
                  type="button"
                  variant={pageSlug === slug ? "default" : "outline"}
                  size="default"
                  onClick={() => setPageSlug(slug)}
                >
                  {PAGE_LABELS[slug]}
                </Button>
              ))}
            </div>
            <Button type="button" onClick={handleAddSection} disabled={contentLoading} className="shrink-0">
              <Plus className="mr-2 h-4 w-4" />
              Add Section
            </Button>
          </div>

          {contentLoading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-8 pb-28">
              <p className="text-sm text-muted-foreground">
                {sections.length} section{sections.length !== 1 ? "s" : ""} on this page. Built-in sections cannot be removed; custom sections can be deleted.
              </p>

              {sections.map((section, index) => (
                <Card key={section.sectionId} className="border-border shadow-sm">
                  <CardHeader className="border-b border-border/60 bg-muted/10 px-6 py-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            Section {index + 1}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider rounded-full px-2 py-0.5 ${
                              isCustomSection(section.sectionId)
                                ? "bg-blue-500/10 text-blue-500"
                                : "bg-muted text-muted-foreground"
                            }`}
                          >
                            {isCustomSection(section.sectionId) ? "Custom" : "Built-in"}
                          </span>
                        </div>
                        <CardTitle className="text-xl font-bold">
                          {SECTION_LABELS[section.sectionId] || section.title || "Untitled Section"}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          Edit the title, description, and optional image for this section.
                        </CardDescription>
                      </div>
                      {isCustomSection(section.sectionId) && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleRemoveSection(section.sectionId)}
                          className="shrink-0 text-red-500 hover:text-red-600"
                        >
                          <Trash className="mr-1.5 h-4 w-4" />
                          Remove
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="px-6 py-8">
                    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor={`title-${section.sectionId}`} className="text-sm font-semibold">
                            Title
                          </Label>
                          <Input
                            id={`title-${section.sectionId}`}
                            value={section.title}
                            onChange={(e) => updateSection(section.sectionId, "title", e.target.value)}
                            className="h-11"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor={`desc-${section.sectionId}`} className="text-sm font-semibold">
                            Description
                          </Label>
                          <textarea
                            id={`desc-${section.sectionId}`}
                            value={section.description}
                            onChange={(e) => updateSection(section.sectionId, "description", e.target.value)}
                            rows={6}
                            className="flex min-h-[160px] w-full rounded-md border border-border bg-background px-4 py-3 text-sm leading-relaxed ring-offset-background placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                          />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <Label htmlFor={`img-${section.sectionId}`} className="text-sm font-semibold">
                          Image URL (optional)
                        </Label>
                        <Input
                          id={`img-${section.sectionId}`}
                          placeholder="https://example.com/image.jpg"
                          value={section.imageUrl || ""}
                          onChange={(e) => updateSection(section.sectionId, "imageUrl", e.target.value)}
                          className="h-11"
                        />
                        <div className="flex min-h-[220px] items-center justify-center rounded-lg border border-dashed border-border bg-muted/10 p-4">
                          {section.imageUrl ? (
                            <img
                              src={section.imageUrl}
                              alt={section.title}
                              className="max-h-56 w-full rounded-md border border-border object-contain"
                            />
                          ) : (
                            <p className="text-sm text-muted-foreground text-center">
                              No image yet. Paste a URL above to preview it here.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {sections.length === 0 && (
                <div className="rounded-xl border border-dashed border-border p-12 text-center">
                  <p className="text-muted-foreground mb-4">No sections yet.</p>
                  <Button type="button" onClick={handleAddSection}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Section
                  </Button>
                </div>
              )}

              {contentMsg && (
                <div className="p-4 text-sm bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-lg">
                  {contentMsg}
                </div>
              )}
            </div>
          )}

          {!contentLoading && (
            <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-background/95 backdrop-blur-md px-4 py-4 sm:px-6">
              <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
                <p className="hidden text-sm text-muted-foreground sm:block">
                  Editing {PAGE_LABELS[pageSlug]}
                </p>
                <Button onClick={handleSaveContent} disabled={contentSaving} size="lg" className="ml-auto">
                  {contentSaving ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save {PAGE_LABELS[pageSlug]}
                </Button>
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="gallery" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Create Album</CardTitle>
                <CardDescription>Group gallery images into albums</CardDescription>
              </CardHeader>
              <form onSubmit={handleCreateAlbum}>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="albumId">Album ID</Label>
                    <Input
                      id="albumId"
                      placeholder="album_2026_hackathon"
                      required
                      value={newAlbum.albumId}
                      onChange={(e) => setNewAlbum((p) => ({ ...p, albumId: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="albumTitle">Title</Label>
                    <Input
                      id="albumTitle"
                      placeholder="Hackathon 2026"
                      required
                      value={newAlbum.title}
                      onChange={(e) => setNewAlbum((p) => ({ ...p, title: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="photographer">Photographer</Label>
                    <Input
                      id="photographer"
                      required
                      value={newAlbum.photographer}
                      onChange={(e) => setNewAlbum((p) => ({ ...p, photographer: e.target.value }))}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="location">Location</Label>
                    <Input
                      id="location"
                      required
                      value={newAlbum.location}
                      onChange={(e) => setNewAlbum((p) => ({ ...p, location: e.target.value }))}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={gallerySaving} className="w-full">
                    <Plus className="mr-2 h-4 w-4" />
                    Create Album
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg font-bold">Add Images</CardTitle>
                <CardDescription>Add image URLs to an existing album</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {galleryLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  </div>
                ) : albums.length === 0 ? (
                  <p className="text-sm text-muted-foreground">Create an album first, then add images.</p>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <Label htmlFor="selectAlbum">Select Album</Label>
                      <select
                        id="selectAlbum"
                        value={selectedAlbumId}
                        onChange={(e) => setSelectedAlbumId(e.target.value)}
                        className="flex h-10 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      >
                        {albums.map((album) => (
                          <option key={album.albumId} value={album.albumId}>
                            {album.title}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="imageUrl">Image URL</Label>
                      <Input
                        id="imageUrl"
                        placeholder="https://example.com/photo.jpg"
                        value={newImageUrl}
                        onChange={(e) => setNewImageUrl(e.target.value)}
                      />
                    </div>
                    <Button
                      type="button"
                      onClick={handleAddImage}
                      disabled={gallerySaving || !newImageUrl.trim()}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Image
                    </Button>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {galleryMsg && (
            <div className="p-3 text-xs bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-md">
              {galleryMsg}
            </div>
          )}

          {selectedAlbum && (
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="text-lg font-bold">{selectedAlbum.title}</CardTitle>
                <CardDescription>
                  {selectedAlbum.assets.length} image{selectedAlbum.assets.length !== 1 ? "s" : ""} in this album
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedAlbum.assets.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No images yet. Add one above.</p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {selectedAlbum.assets.map((asset) => (
                      <div key={asset.url} className="relative group border border-border rounded-lg overflow-hidden">
                        <img
                          src={asset.url}
                          alt=""
                          className="h-32 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(asset.url)}
                          className="absolute top-2 right-2 p-1.5 rounded-md bg-background/90 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          aria-label="Remove image"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
