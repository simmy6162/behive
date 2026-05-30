"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { ArrowLeft, Loader2, QrCode, CheckCircle2, AlertCircle, ShieldAlert, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function ScannerPage() {
  const router = useRouter();
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Scan state
  const [qrHash, setQrHash] = useState("");
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scanResult, setScanResult] = useState<any>(null);

  // Authenticate session
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated && ["admin", "committee"].includes(data.user.role)) {
          setSession(data.user);
        } else {
          router.push("/portal/dashboard");
        }
      } catch (e) {
        router.push("/portal/dashboard");
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, [router]);

  const handleScanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrHash.trim()) return;

    setScanLoading(true);
    setScanError("");
    setScanResult(null);

    try {
      const res = await fetch("/api/v1/events/check-in", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ qrHash }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Check-in failed");
      }

      setScanResult(data.participant);
      setQrHash(""); // Reset input
    } catch (err: any) {
      setScanError(err.message || "Invalid QR Code or unauthorized scan check.");
    } finally {
      setScanLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-16 text-foreground">
      <Link
        href="/portal/dashboard"
        className="mb-8 flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Dashboard
      </Link>

      <Card className="border-border shadow-xs">
        <CardHeader>
          <CardTitle className="text-xl font-bold flex items-center">
            <QrCode className="mr-2 h-5 w-5 text-muted-foreground" />
            Check-In Scanner Terminal
          </CardTitle>
          <CardDescription>
            Admin & Committee Access: Scan or enter QR token IDs to record event attendance
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Scan Results Panel */}
          {scanResult && (
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 rounded-md flex items-start space-x-3 animate-in fade-in duration-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <span className="text-xs font-bold block uppercase tracking-wider">Attendance Checked In!</span>
                <div className="flex items-center space-x-2 pt-1 pb-1">
                  <div className="h-6 w-6 rounded-full bg-emerald-500/25 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-600">
                    {scanResult.name.substring(0, 1)}
                  </div>
                  <span className="text-sm font-bold text-foreground">{scanResult.name}</span>
                </div>
                <p className="text-[10px] text-muted-foreground">Email: {scanResult.email}</p>
                <span className="text-[9px] uppercase tracking-wider font-semibold bg-emerald-500/15 text-emerald-600 border border-emerald-500/20 rounded-full px-2 py-0.5 inline-block mt-1">
                  Status: {scanResult.status}
                </span>
              </div>
            </div>
          )}

          {scanError && (
            <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-600 rounded-md flex items-start space-x-3 animate-in fade-in duration-200">
              <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <span className="text-xs font-bold block uppercase tracking-wider">Scan Error</span>
                <p className="text-xs leading-normal">{scanError}</p>
              </div>
            </div>
          )}

          {/* Code input form */}
          <form onSubmit={handleScanSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="qrCodeInput">QR Hash / Pass ID</Label>
              <Input
                id="qrCodeInput"
                type="text"
                placeholder="Enter 64-char HMAC QR code string..."
                value={qrHash}
                onChange={(e) => setQrHash(e.target.value)}
                disabled={scanLoading}
                required
                className="font-mono text-xs"
              />
            </div>
            <Button type="submit" className="w-full" disabled={scanLoading || !qrHash.trim()}>
              {scanLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Verifying...
                </>
              ) : (
                "Verify Check-In"
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-between items-center text-[10px] text-muted-foreground border-t border-border/40 pt-4 mt-2">
          <span className="flex items-center"><ShieldCheck className="h-3.5 w-3.5 mr-1" /> Secure check-in validation</span>
          <span>Logged by: {session?.email}</span>
        </CardFooter>
      </Card>
    </div>
  );
}
