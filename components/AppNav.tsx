"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import {
  ScanText,
  UploadCloud,
  History,
  ChevronDown,
  LogOut,
  Settings,
  User,
  FlaskConical,
  Sparkles,
} from "lucide-react";
import HuggingFaceConfigModal from "./HuggingFaceConfigModal";

const NAV_ITEMS = [
  { href: "/app", label: "Extract", icon: UploadCloud, exact: true },
  { href: "/app/history", label: "History", icon: History, exact: false },
];

export default function AppNav() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [hfModalOpen, setHfModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);


  const isMock = !session;
  const displayName = session?.user?.name ?? session?.user?.email ?? "Demo User";
  const initials = displayName
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-40 h-14 bg-white border-b border-slate-200 flex items-center px-4 gap-4">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2 shrink-0 mr-2">
        <div className="w-7 h-7 rounded-md bg-brand-600 flex items-center justify-center">
          <ScanText className="w-4 h-4 text-white" strokeWidth={2} />
        </div>
        <span className="font-bold text-slate-900 tracking-tight">DocSense</span>
      </Link>

      {/* Nav tabs */}
      <nav className="flex items-center gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors
                ${active
                  ? "bg-slate-100 text-slate-900"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Hugging Face Model Badge */}
      <button
        onClick={() => setHfModalOpen(true)}
        className="hidden sm:inline-flex items-center gap-1.5 bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 text-xs font-semibold px-3 py-1 rounded-full transition-colors"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
        <span>HF: <span className="font-mono font-bold">xSjx/donut-receipts-final</span></span>
      </button>

      {/* Mock badge */}
      {isMock && (
        <span className="hidden md:inline-flex items-center gap-1 bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full">
          <FlaskConical className="w-3 h-3" /> Demo mode
        </span>
      )}

      <HuggingFaceConfigModal isOpen={hfModalOpen} onClose={() => setHfModalOpen(false)} />


      {/* User avatar / dropdown */}
      <div className="ml-auto relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen((v) => !v)}
          className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          {session?.user?.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={session.user.image}
              alt={displayName}
              className="w-7 h-7 rounded-full object-cover"
            />
          ) : (
            <div className="w-7 h-7 rounded-full bg-brand-600 text-white text-xs font-bold flex items-center justify-center">
              {initials}
            </div>
          )}
          <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[130px] truncate">
            {displayName}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-1.5 w-52 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-50 animate-fade-in">
            <div className="px-3.5 py-2.5 border-b border-slate-100 mb-1">
              <p className="text-sm font-semibold text-slate-900 truncate">{displayName}</p>
              {session?.user?.email && (
                <p className="text-xs text-slate-500 truncate">{session.user.email}</p>
              )}
            </div>
            <button className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
              <User className="w-4 h-4 text-slate-400" /> Profile
            </button>
            <button className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
              <Settings className="w-4 h-4 text-slate-400" /> Settings
            </button>
            <div className="border-t border-slate-100 mt-1 pt-1">
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
