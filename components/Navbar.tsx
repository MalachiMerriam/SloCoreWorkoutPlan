"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/feed",       label: "Feed",     icon: "🏠" },
  { href: "/my-workout", label: "My Plan",  icon: "📋" },
  { href: "/log",        label: "Log",      icon: "✅" },
  { href: "/team",       label: "Team",     icon: "🏆" },
];

export default function Navbar({ userId }: { userId: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/auth/login");
    router.refresh();
  }

  return (
    <>
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-gray-950/90 backdrop-blur border-b border-gray-800">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link href="/feed" className="flex items-center gap-2 font-bold text-white">
            <span className="text-xl">🥏</span>
            <span>Frisbee Fit</span>
          </Link>
          <button
            onClick={handleSignOut}
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Sign out
          </button>
        </div>
      </header>

      {/* Bottom nav (mobile-style) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-gray-950/95 backdrop-blur border-t border-gray-800">
        <div className="max-w-2xl mx-auto flex">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex-1 flex flex-col items-center justify-center py-3 gap-0.5 text-xs font-medium transition-colors",
                  active
                    ? "text-brand-400"
                    : "text-gray-500 hover:text-gray-300"
                )}
              >
                <span className="text-lg leading-none">{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Bottom padding so content isn't hidden behind nav */}
      <div className="h-16" />
    </>
  );
}
