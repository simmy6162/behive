"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAccessibility } from "./AccessibilityContext";
import { Sun, Moon, Accessibility, Bell, Menu, X, LogOut, LayoutDashboard, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/features/navigation/BrandLogo";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const {
    theme,
    setTheme,
    textSize,
    setTextSize,
    highContrast,
    setHighContrast,
    reduceMotion,
    setReduceMotion,
    dyslexicFont,
    setDyslexicFont,
  } = useAccessibility();

  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accessMenuOpen, setAccessMenuOpen] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [notifications, setNotifications] = useState<any[]>([]);

  // Hide nav on login/register routes to avoid clutter
  const isAuthRoute = pathname === "/portal/login" || pathname === "/portal/register";

  useEffect(() => {
    if (isAuthRoute) return;

    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isAuthRoute]);

  // Fetch session & notifications
  useEffect(() => {
    if (isAuthRoute) return;

    const checkSession = async () => {
      try {
        const res = await fetch("/api/auth/session");
        const data = await res.json();
        if (data.authenticated) {
          setSession(data.user);
          // Fetch notifications for the user
          const notifRes = await fetch("/api/v1/notify/in-app");
          if (notifRes.ok) {
            const notifData = await notifRes.json();
            setNotifications(notifData.notifications || []);
          }
        } else {
          setSession(null);
        }
      } catch (err) {
        setSession(null);
      }
    };

    checkSession();
    // Re-check on path change
  }, [pathname, isAuthRoute]);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setSession(null);
      router.push("/");
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  if (isAuthRoute) return null;

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Events", path: "/events" },
    { name: "Team", path: "/team" },
    { name: "Gallery", path: "/gallery" },
    { name: "Articles", path: "/articles" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b border-border/20 ${
        scrolled
          ? "py-2 bg-background/85 backdrop-blur-md shadow-xs border-border/80"
          : "py-4 bg-background/40 backdrop-blur-xs"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        {/* Brand Logo */}
        <BrandLogo />

        {/* Desktop navigation */}
        <nav className="hidden md:flex space-x-6">
          {navLinks.map((link) => {
            const isActive = pathname === link.path || (link.path !== "/" && pathname.startsWith(link.path));
            return (
              <Link
                key={link.name}
                href={link.path}
                className={`text-sm font-medium transition-colors hover:text-foreground select-none ${
                  isActive ? "text-foreground font-semibold" : "text-muted-foreground"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Action Icons */}
        <div className="flex items-center space-x-3">
          {/* Notifications Bell */}
          {session && (
            <Link href="/portal/dashboard?tab=notifications" className="relative p-2 text-muted-foreground hover:text-foreground transition-colors">
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </Link>
          )}

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="p-2 text-muted-foreground hover:text-foreground rounded-md transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

          {/* Accessibility Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => setAccessMenuOpen(!accessMenuOpen)}
              className={`p-2 text-muted-foreground hover:text-foreground rounded-md transition-colors cursor-pointer ${
                accessMenuOpen ? "text-foreground bg-muted" : ""
              }`}
              aria-label="Accessibility settings"
              aria-expanded={accessMenuOpen}
            >
              <Accessibility className="h-5 w-5" />
            </button>

            {accessMenuOpen && (
              <div className="absolute right-0 mt-2 w-72 origin-top-right rounded-md border border-border bg-background p-4 shadow-md ring-1 ring-black/5 z-50 text-foreground">
                <div className="flex justify-between items-center pb-2 border-b border-border mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Accessibility Suite
                  </span>
                  <button
                    onClick={() => setAccessMenuOpen(false)}
                    className="p-1 rounded-sm hover:bg-muted"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>

                <div className="space-y-4 text-sm">
                  {/* Text Size */}
                  <div className="flex flex-col space-y-1.5">
                    <span className="font-medium text-xs">Adjust Text Size</span>
                    <div className="grid grid-cols-4 gap-1 bg-muted p-1 rounded-md">
                      {(["sm", "md", "lg", "xl"] as const).map((sz) => (
                        <button
                          key={sz}
                          onClick={() => setTextSize(sz)}
                          className={`text-xs py-1 rounded-sm uppercase font-semibold ${
                            textSize === sz ? "bg-background text-foreground shadow-xs" : "text-muted-foreground"
                          }`}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contrast */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs">High Contrast Mode</span>
                    <input
                      type="checkbox"
                      checked={highContrast}
                      onChange={(e) => setHighContrast(e.target.checked)}
                      className="rounded border-border focus:ring-ring h-4 w-4 text-foreground bg-background cursor-pointer"
                    />
                  </div>

                  {/* Dyslexic Font */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs">Dyslexic Font</span>
                    <input
                      type="checkbox"
                      checked={dyslexicFont}
                      onChange={(e) => setDyslexicFont(e.target.checked)}
                      className="rounded border-border focus:ring-ring h-4 w-4 text-foreground bg-background cursor-pointer"
                    />
                  </div>

                  {/* Motion reduction */}
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs">Reduce Motion</span>
                    <input
                      type="checkbox"
                      checked={reduceMotion}
                      onChange={(e) => setReduceMotion(e.target.checked)}
                      className="rounded border-border focus:ring-ring h-4 w-4 text-foreground bg-background cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* User Section / Login Button */}
          {session ? (
            <div className="hidden sm:flex items-center space-x-2">
              <Link href="/portal/dashboard">
                <Button variant="outline" size="sm" className="flex items-center">
                  <LayoutDashboard className="mr-2 h-4 w-4" />
                  Dashboard
                </Button>
              </Link>
              {session.role === "admin" && (
                <>
                  <Link href="/admin">
                    <Button variant="outline" size="sm">
                      Admin
                    </Button>
                  </Link>
                  <Link href="/admin/cms">
                    <Button variant="outline" size="sm">
                      CMS
                    </Button>
                  </Link>
                </>
              )}
              {["committee", "admin"].includes(session.role) && (
                <Link href="/portal/scanner">
                  <Button variant="outline" size="sm">
                    Scanner
                  </Button>
                </Link>
              )}
              <Button variant="ghost" size="sm" onClick={handleLogout} className="p-2">
                <LogOut className="h-4 w-4 text-muted-foreground hover:text-foreground" />
              </Button>
            </div>
          ) : (
            <div className="hidden sm:block">
              <Link href="/portal/login">
                <Button size="sm">Member Login</Button>
              </Link>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border/80 bg-background/95 backdrop-blur-md py-4 px-4 space-y-3 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-medium ${
                  pathname === link.path ? "text-foreground font-semibold" : "text-muted-foreground"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border pt-4 flex flex-col space-y-2">
            {session ? (
              <>
                <Link href="/portal/dashboard" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full flex items-center justify-center">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Dashboard
                  </Button>
                </Link>
                {session.role === "admin" && (
                  <>
                    <Link href="/admin" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Admin Panel
                      </Button>
                    </Link>
                    <Link href="/admin/cms" onClick={() => setMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full">
                        Content CMS
                      </Button>
                    </Link>
                  </>
                )}
                {["committee", "admin"].includes(session.role) && (
                  <Link href="/portal/scanner" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full">
                      QR Scanner
                    </Button>
                  </Link>
                )}
                <Button variant="destructive" className="w-full" onClick={handleLogout}>
                  Log Out
                </Button>
              </>
            ) : (
              <Link href="/portal/login" onClick={() => setMobileMenuOpen(false)}>
                <Button className="w-full">Member Login</Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
