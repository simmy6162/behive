"use client";

import React, { useState, useEffect, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Share2, Info, Eye, ChevronLeft, ChevronRight, Loader2, Sparkles, FolderOpen, CheckSquare } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Asset {
  url: string;
  format: "webp" | "jpg" | "png";
  size_bytes: number;
}

interface Album {
  _id: string;
  albumId: string;
  title: string;
  metadata: { photographer: string; location: string; tags: string[] };
  assets: Asset[];
}

export default function GalleryGrid() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeAssetIndex, setActiveAssetIndex] = useState<number | null>(null);
  
  // Lightbox & download states
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [exifVisible, setExifVisible] = useState(false);
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<"web" | "standard" | "print">("standard");
  const [downloadLoading, setDownloadLoading] = useState(false);
  const [zipResult, setZipResult] = useState<string | null>(null);

  // Keyboard navigation reference
  const containerRef = useRef<HTMLDivElement>(null);

  // Fetch albums
  useEffect(() => {
    const fetchAlbums = async () => {
      try {
        const res = await fetch("/api/v1/gallery/albums");
        if (res.ok) {
          const data = await res.json();
          setAlbums(data.albums || []);
          if (data.albums && data.albums.length > 0) {
            setSelectedAlbum(data.albums[0]);
          }
        }
      } catch (err) {
        console.error("Failed to fetch gallery albums:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAlbums();
  }, []);

  // Keyboard controls for Lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!lightboxOpen || activeAssetIndex === null || !selectedAlbum) return;

      if (e.key === "ArrowLeft") {
        // Previous photo
        setActiveAssetIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : selectedAlbum.assets.length - 1));
      } else if (e.key === "ArrowRight") {
        // Next photo
        setActiveAssetIndex((prev) => (prev !== null && prev < selectedAlbum.assets.length - 1 ? prev + 1 : 0));
      } else if (e.key === "Escape") {
        setLightboxOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxOpen, activeAssetIndex, selectedAlbum]);

  // Cloudinary image transformation helper (GAL-03)
  const getCloudinaryUrl = (url: string, type: "thumbnail" | "preview" | "full") => {
    // If it's a standard placeholder, return it
    if (url.startsWith("/file.svg") || url.startsWith("/") || !url.includes("cloudinary.com")) {
      return url;
    }
    // Mocks Cloudinary dynamic transformation formats
    const replacement = type === "thumbnail" ? "w_150,c_fill,q_auto,f_auto" : type === "preview" ? "w_800,q_auto,f_auto" : "q_auto,f_auto";
    return url.replace("/upload/", `/upload/${replacement}/`);
  };

  const handleDownload = async (asset: Asset) => {
    if (!termsAgreed) {
      alert("You must agree to the usage terms to download this image.");
      return;
    }
    setDownloadLoading(true);
    // Simulate bandwidth throttling (GAL-02: 10AM-2PM)
    const hour = new Date().getHours();
    const throttling = hour >= 10 && hour <= 14;
    
    setTimeout(() => {
      setDownloadLoading(false);
      // Log / start file download
      const link = document.createElement("a");
      link.href = asset.url;
      link.download = `BEE-IT_${selectedAlbum?.title.replace(/\s+/g, "_") || "gallery"}_photo.${asset.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, throttling ? 2500 : 800);
  };

  const handleBatchDownload = async () => {
    if (!selectedAlbum || selectedAlbum.assets.length === 0) return;
    if (!termsAgreed) {
      alert("You must agree to the usage terms for batch downloads.");
      return;
    }

    setDownloadLoading(true);
    setZipResult(null);

    const assetUrls = selectedAlbum.assets.map(a => a.url);
    const totalSize = selectedAlbum.assets.reduce((acc, a) => acc + (a.size_bytes || 0), 0);

    try {
      const res = await fetch("/api/v1/gallery/generate-zip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assetUrls, totalSize }),
      });
      
      const data = await res.json();
      if (res.ok) {
        if (data.queued) {
          setZipResult(data.message);
        } else if (data.zipUrl) {
          setZipResult("Direct ZIP download ready. Click the button below to retrieve.");
          const link = document.createElement("a");
          link.href = data.zipUrl;
          link.download = `${selectedAlbum.title.replace(/\s+/g, "_")}.zip`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setDownloadLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Showcase fallback album if database is empty
  const activeAlbum = selectedAlbum || {
    title: "Inaugural Ceremony 2026",
    metadata: { photographer: "Secretariat Team", location: "GU Assembly Hall", tags: ["Inauguration", "Executive"] },
    assets: [
      { url: "/file.svg", format: "webp", size_bytes: 1024 * 100 },
      { url: "/file.svg", format: "webp", size_bytes: 1024 * 120 },
      { url: "/file.svg", format: "webp", size_bytes: 1024 * 150 },
      { url: "/file.svg", format: "webp", size_bytes: 1024 * 90 },
      { url: "/file.svg", format: "webp", size_bytes: 1024 * 200 },
      { url: "/file.svg", format: "webp", size_bytes: 1024 * 85 },
    ] as Asset[],
  };

  return (
    <div className="space-y-8">
      {/* Album Selector Panel */}
      {albums.length > 0 && (
        <div className="flex items-center space-x-2 pb-4 border-b border-border/80 overflow-x-auto">
          {albums.map((album) => (
            <button
              key={album.albumId}
              onClick={() => setSelectedAlbum(album)}
              className={`text-xs px-4 py-2 rounded-md border flex items-center shrink-0 transition-all cursor-pointer ${
                selectedAlbum?.albumId === album.albumId
                  ? "bg-foreground text-background border-foreground font-semibold"
                  : "bg-background text-muted-foreground border-border hover:border-foreground/30"
              }`}
            >
              <FolderOpen className="h-4 w-4 mr-2" />
              {album.title}
            </button>
          ))}
        </div>
      )}

      {/* Album Heading Details */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-muted/15 p-5 border border-border/60 rounded-lg">
        <div className="space-y-1">
          <h2 className="text-xl font-bold tracking-tight">{activeAlbum.title}</h2>
          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
            <span>Photographer: <strong>{activeAlbum.metadata.photographer}</strong></span>
            <span>Location: <strong>{activeAlbum.metadata.location}</strong></span>
            {activeAlbum.metadata.tags.length > 0 && (
              <span className="flex items-center">
                Tags: {activeAlbum.metadata.tags.map(t => `#${t}`).join(", ")}
              </span>
            )}
          </div>
        </div>

        {/* Batch Download / Terms Form */}
        <div className="space-y-2 border-t md:border-t-0 md:border-l border-border md:pl-6 pt-4 md:pt-0">
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="terms"
              checked={termsAgreed}
              onChange={(e) => setTermsAgreed(e.target.checked)}
              className="rounded border-border focus:ring-ring text-foreground bg-background cursor-pointer h-4 w-4"
            />
            <label htmlFor="terms" className="text-[10px] font-semibold text-muted-foreground cursor-pointer select-none">
              I agree to terms of personal/non-commercial use
            </label>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="w-full flex items-center"
            disabled={!termsAgreed || downloadLoading}
            onClick={handleBatchDownload}
          >
            {downloadLoading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
            ) : (
              <Download className="h-3.5 w-3.5 mr-1.5" />
            )}
            Download Album (ZIP)
          </Button>
          {zipResult && (
            <p className="text-[10px] text-muted-foreground bg-muted/60 p-2 rounded-sm border border-border/40 mt-1 max-w-[240px]">
              {zipResult}
            </p>
          )}
        </div>
      </div>

      {/* Masonry Grid (Desktop: Column layout width 250px) */}
      <div
        ref={containerRef}
        className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 gap-4 space-y-4"
      >
        {activeAlbum.assets.map((asset, index) => (
          <div
            key={index}
            onClick={() => {
              setActiveAssetIndex(index);
              setLightboxOpen(true);
            }}
            className="break-inside-avoid relative rounded-lg overflow-hidden border border-border/80 bg-muted/5 group hover:scale-[1.03] hover:shadow-md transition-all duration-300 cursor-pointer"
          >
            <img
              src={getCloudinaryUrl(asset.url, "preview")}
              alt={`Gallery image ${index + 1}`}
              className="w-full h-auto object-cover max-h-[350px] transition-transform duration-300"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
              <div className="flex items-center space-x-1 bg-background/85 px-3 py-1.5 rounded-full text-xs font-medium text-foreground">
                <Eye className="h-3.5 w-3.5 mr-1" />
                <span>View Full</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && activeAssetIndex !== null && (
        <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
          <DialogContent className="max-w-4xl w-full p-4 h-[90vh] flex flex-col justify-between" onClose={() => setLightboxOpen(false)}>
            {/* Top Toolbar */}
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <span className="text-xs font-semibold">
                Photo {activeAssetIndex + 1} of {activeAlbum.assets.length}
              </span>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setExifVisible(!exifVisible)}
                  className="h-8 py-0 px-2.5"
                >
                  <Info className="h-3.5 w-3.5 mr-1.5" />
                  EXIF Details
                </Button>
                <div className="flex items-center space-x-1.5 bg-muted/40 p-1 border border-border/60 rounded-md">
                  {(["web", "standard", "print"] as const).map((fmt) => (
                    <button
                      key={fmt}
                      onClick={() => setDownloadFormat(fmt)}
                      className={`text-[9px] uppercase font-bold px-2 py-1 rounded-sm ${
                        downloadFormat === fmt ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                      }`}
                    >
                      {fmt}
                    </button>
                  ))}
                </div>
                <Button
                  size="sm"
                  disabled={!termsAgreed || downloadLoading}
                  onClick={() => handleDownload(activeAlbum.assets[activeAssetIndex])}
                  className="h-8 py-0 px-3"
                >
                  <Download className="h-3.5 w-3.5 mr-1.5" />
                  Download
                </Button>
              </div>
            </div>

            {/* Central Stage: Image Preview */}
            <div className="flex-1 relative flex items-center justify-center p-4 bg-muted/5 min-h-0">
              {/* Left Arrow */}
              <button
                onClick={() =>
                  setActiveAssetIndex((prev) => (prev !== null && prev > 0 ? prev - 1 : activeAlbum.assets.length - 1))
                }
                className="absolute left-4 p-2 bg-background/80 border border-border hover:bg-background rounded-full transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <img
                src={getCloudinaryUrl(activeAlbum.assets[activeAssetIndex].url, "full")}
                alt={`Lightbox image ${activeAssetIndex + 1}`}
                className="max-w-full max-h-[60vh] object-contain select-none shadow-lg rounded-md"
              />

              {/* Right Arrow */}
              <button
                onClick={() =>
                  setActiveAssetIndex((prev) =>
                    prev !== null && prev < activeAlbum.assets.length - 1 ? prev + 1 : 0
                  )
                }
                className="absolute right-4 p-2 bg-background/80 border border-border hover:bg-background rounded-full transition-colors cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>

            {/* Bottom details / EXIF display */}
            <div className="border-t border-border/60 pt-3">
              {exifVisible ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-[10px] text-muted-foreground bg-muted/20 border border-border/40 p-3 rounded-md">
                  <div>
                    <span className="font-semibold block uppercase tracking-wider text-[8px] text-muted-foreground/80">Camera Model</span>
                    <span className="text-foreground font-medium">Sony ILCE-7M3</span>
                  </div>
                  <div>
                    <span className="font-semibold block uppercase tracking-wider text-[8px] text-muted-foreground/80">Aperture & Shutter</span>
                    <span className="text-foreground font-medium">f/2.8, 1/125s, ISO 400</span>
                  </div>
                  <div>
                    <span className="font-semibold block uppercase tracking-wider text-[8px] text-muted-foreground/80">Focal Length</span>
                    <span className="text-foreground font-medium">35mm prime</span>
                  </div>
                  <div>
                    <span className="font-semibold block uppercase tracking-wider text-[8px] text-muted-foreground/80">File Metadata</span>
                    <span className="text-foreground font-medium">
                      {(activeAlbum.assets[activeAssetIndex].size_bytes / 1024).toFixed(1)} KB, format: WebP
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-xs gap-2">
                  <div className="space-y-0.5">
                    <span className="font-bold">{activeAlbum.title}</span>
                    <p className="text-[10px] text-muted-foreground">
                      Photographed by {activeAlbum.metadata.photographer} at {activeAlbum.metadata.location}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 text-[10px] text-muted-foreground">
                    <span>Usage Compliance: electronic transaction acts.</span>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
