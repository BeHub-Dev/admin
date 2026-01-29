"use client";

import { useEffect } from "react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import Image from "next/image";
import { usePathname } from "next/navigation";


function NavItem({
  href,
  label,
  icon,
  onClick,
}: {
  href: string;
  label: string;
  icon: string;
  onClick?: () => void;
}) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`
        flex items-center gap-3
        px-3 py-2 rounded-md
        transition
        ${
          isActive
            ? "bg-[#FFB320]/20 text-gray-900"
            : "text-gray-700 hover:bg-[#FFB320]/10 hover:text-gray-900"
        }
      `}
    >
      <Image src={icon} alt={label} width={18} height={18} />
      <span>{label}</span>
    </Link>
  );
}


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    if (!isLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  if (isLoading || !user) return <p className="p-6">Loading...</p>;

  return (
    <div className="min-h-screen flex bg-gray-50 relative">
      {/* DARK OVERLAY */}
      {isMobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/80 z-40 md:hidden"
          onClick={() => setIsMobileNavOpen(false)}
        />
      )}
      {/* SIDENAV */}
      <aside
        className={`
    fixed md:static
    top-0 left-0 z-50
    h-full md:h-auto
    w-64
    bg-gray-50 border-r border-gray
    py-6
    transform
    transition-transform
    duration-300
    ${isMobileNavOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
  `}
      >
        {/* Logo */}
        <div className="h-10 flex items-center gap-2 px-6 pb-6 border-b border-gray-200">
          <Image
            src="/logo.png"
            alt="BeHub logo"
            width={32}
            height={32}
            priority
          />
          <span className="font-bold text-lg text-black">BeHub Admin</span>
        </div>

        {/* Nav */}
        <nav className="space-y-2 px-4 py-4">
          <NavItem
            href="/dashboard"
            label="Dashboard"
            icon="/icons/home.png"
            onClick={() => setIsMobileNavOpen(false)}
          />
          <NavItem
            href="/service-types"
            label="Service Types"
            icon="/icons/star.png"
            onClick={() => setIsMobileNavOpen(false)}
          />
          <NavItem
            href="/profile"
            label="Profile"
            icon="/icons/profile.png"
            onClick={() => setIsMobileNavOpen(false)}
          />
        </nav>
      </aside>

      {/* MAIN */}
      <div className="flex-1 flex flex-col">
        {/* TOP BAR */}
        <header className="h-16 bg-gray-50 border-b border-gray-200 px-6 flex items-center justify-between">
          <button
            onClick={() => setIsMobileNavOpen(true)}
            className="md:hidden p-2 cursor-pointer"
          >
            <Image
              src="/icons/hamburger.png"
              alt="Open navigation"
              width={20}
              height={20}
            />
          </button>
          <h1 className="text-lg font-bold text-black">
            Welcome, {user.fullName}
          </h1>

          {/* RIGHT: Theme toggle + logout */}
          <div className="flex items-center gap-4">
            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              className="cursor-pointer"
            >
              <Image
                src={theme === "light" ? "/icons/moon.png" : "/icons/sun.png"}
                alt="Toggle theme"
                width={20}
                height={20}
              />
            </button>

            <button
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="text-sm font-semibold text-white bg-[#FFB320] p-2 rounded-sm cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
